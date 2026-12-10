using System.Net.Mail;
using System.Text.RegularExpressions;
using VerveStore.Domain.Entities;
using VerveStore.Domain.Enums;

namespace VerveStore.Application.Auth;

public class AuthService : IAuthService
{
    private readonly IUserRepository _users;
    private readonly IPasswordHasher _passwordHasher;
    private readonly ITokenService _tokenService;

    public AuthService(
        IUserRepository users,
        IPasswordHasher passwordHasher,
        ITokenService tokenService)
    {
        _users = users;
        _passwordHasher = passwordHasher;
        _tokenService = tokenService;
    }

    public async Task<CheckEmailResponse> CheckEmailAsync(CheckEmailRequest request, CancellationToken ct = default)
    {
        var email = NormalizeEmail(request.Email);
        if (!IsValidEmail(email))
            throw new AppException("Informe um endereço de e-mail válido.", 400);

        var exists = await _users.ExistsByEmailAsync(email, ct);
        return exists
            ? new CheckEmailResponse(email, false, "Já existe uma conta cadastrada com este e-mail.")
            : new CheckEmailResponse(email, true, "E-mail disponível para cadastro.");
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken ct = default)
    {
        var errors = ValidateRegister(request);
        if (errors.Count > 0)
            throw new AppException("Corrija os campos destacados antes de continuar.", 400, errors);

        var email = NormalizeEmail(request.Email);
        var cpf = OnlyDigits(request.Cpf);
        var phone = OnlyDigits(request.Phone);
        var zipCode = OnlyDigits(request.ZipCode);

        if (await _users.ExistsByEmailAsync(email, ct))
            throw new AppException("Já existe uma conta cadastrada com este e-mail.", 409);

        if (await _users.ExistsByCpfAsync(cpf, ct))
            throw new AppException("Já existe uma conta cadastrada com este CPF.", 409);

        var user = new User
        {
            FullName = request.FullName.Trim(),
            Cpf = cpf,
            Email = email,
            Phone = phone,
            PasswordHash = _passwordHasher.Hash(request.Password),
            Role = UserRole.Customer,
            MarketingOptIn = request.MarketingOptIn,
            Addresses = new List<Address>
            {
                new()
                {
                    ZipCode = zipCode,
                    Street = request.Street.Trim(),
                    Number = request.Number.Trim(),
                    Complement = string.IsNullOrWhiteSpace(request.Complement) ? null : request.Complement.Trim(),
                    Neighborhood = request.Neighborhood.Trim(),
                    City = request.City.Trim(),
                    State = request.State.Trim().ToUpperInvariant(),
                    IsDefault = true
                }
            }
        };

        await _users.AddUserAsync(user, ct);
        var refreshToken = _tokenService.GenerateRefreshToken(user.Id);
        await _users.AddRefreshTokenAsync(refreshToken, ct);
        await _users.SaveChangesAsync(ct);

        return BuildAuthResponse(user, refreshToken.Token);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(request.Login) || string.IsNullOrWhiteSpace(request.Password))
            throw new AppException("Informe seu login (e-mail ou CPF) e senha.", 400);

        var trimmed = request.Login.Trim();
        User? user;

        if (trimmed.Contains('@'))
        {
            user = await _users.GetByEmailAsync(NormalizeEmail(trimmed), ct);
        }
        else
        {
            var digits = OnlyDigits(trimmed);
            user = digits.Length == 11
                ? await _users.GetByCpfAsync(digits, ct)
                : await _users.GetByEmailAsync(NormalizeEmail(trimmed), ct);
        }

        if (user is null || !_passwordHasher.Verify(request.Password, user.PasswordHash))
            throw new AppException("Login ou senha inválidos.", 401);

        var refreshToken = _tokenService.GenerateRefreshToken(user.Id);
        await _users.AddRefreshTokenAsync(refreshToken, ct);
        await _users.SaveChangesAsync(ct);

        return BuildAuthResponse(user, refreshToken.Token);
    }

    public async Task<AuthResponse> RefreshAsync(RefreshTokenRequest request, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(request.RefreshToken))
            throw new AppException("Refresh token é obrigatório.", 400);

        var stored = await _users.GetRefreshTokenAsync(request.RefreshToken.Trim(), ct);
        if (stored is null || !stored.IsActive)
            throw new AppException("Sessão expirada. Faça login novamente.", 401);

        stored.RevokedAt = DateTime.UtcNow;

        var newRefresh = _tokenService.GenerateRefreshToken(stored.UserId);
        await _users.AddRefreshTokenAsync(newRefresh, ct);
        await _users.SaveChangesAsync(ct);

        return BuildAuthResponse(stored.User, newRefresh.Token);
    }

    public async Task LogoutAsync(Guid userId, LogoutRequest request, CancellationToken ct = default)
    {
        if (!string.IsNullOrWhiteSpace(request.RefreshToken))
        {
            var stored = await _users.GetRefreshTokenAsync(request.RefreshToken.Trim(), ct);
            if (stored is not null && stored.UserId == userId && stored.RevokedAt is null)
            {
                stored.RevokedAt = DateTime.UtcNow;
                await _users.SaveChangesAsync(ct);
            }
        }
    }

    public async Task<UserProfileResponse> GetProfileAsync(Guid userId, CancellationToken ct = default)
    {
        var user = await _users.GetByIdAsync(userId, ct)
            ?? throw new AppException("Usuário não encontrado.", 404);

        return MapProfile(user);
    }

    public async Task<ForgotPasswordResponse> ForgotPasswordAsync(
        ForgotPasswordRequest request,
        bool includeDevToken,
        CancellationToken ct = default)
    {
        var email = NormalizeEmail(request.Email);
        if (!IsValidEmail(email))
            throw new AppException("Informe um endereço de e-mail válido.", 400);

        const string genericMsg = "Se o e-mail informado estiver cadastrado, enviamos as instruções para redefinir sua senha.";
        var user = await _users.GetByEmailAsync(email, ct);
        if (user is null)
            return new ForgotPasswordResponse(genericMsg);

        var resetToken = new PasswordResetToken
        {
            UserId = user.Id,
            Token = _tokenService.GenerateSecureCode(18),
            ExpiresAt = DateTime.UtcNow.AddMinutes(30)
        };

        await _users.AddPasswordResetTokenAsync(resetToken, ct);
        await _users.SaveChangesAsync(ct);

        return new ForgotPasswordResponse(genericMsg, includeDevToken ? resetToken.Token : null);
    }

    public async Task ResetPasswordAsync(ResetPasswordRequest request, CancellationToken ct = default)
    {
        var email = NormalizeEmail(request.Email);
        if (string.IsNullOrWhiteSpace(request.Token))
            throw new AppException("Código de redefinição inválido.", 400);

        ValidatePasswordStrength(request.NewPassword, request.ConfirmPassword);

        var user = await _users.GetByEmailAsync(email, ct)
            ?? throw new AppException("Código de redefinição inválido ou expirado.", 400);

        var token = await _users.GetValidPasswordResetTokenAsync(user.Id, request.Token.Trim(), ct);
        if (token is null || !token.IsValid)
            throw new AppException("Código de redefinição inválido ou expirado.", 400);

        user.PasswordHash = _passwordHasher.Hash(request.NewPassword);
        user.UpdatedAt = DateTime.UtcNow;
        token.UsedAt = DateTime.UtcNow;

        await _users.SaveChangesAsync(ct);
    }

    // --- Helpers ---

    private AuthResponse BuildAuthResponse(User user, string refreshToken)
    {
        var (accessToken, expiresAt) = _tokenService.GenerateAccessToken(user);
        return new AuthResponse(accessToken, refreshToken, expiresAt, MapProfile(user));
    }

    private static UserProfileResponse MapProfile(User user)
    {
        var addr = user.Addresses.FirstOrDefault(a => a.IsDefault) ?? user.Addresses.FirstOrDefault();
        return new UserProfileResponse(
            user.Id,
            user.FullName,
            FormatCpf(user.Cpf),
            user.Email,
            FormatPhone(user.Phone),
            user.Role.ToString(),
            user.MarketingOptIn,
            addr is null
                ? null
                : new AddressDto(
                    FormatZip(addr.ZipCode),
                    addr.Street,
                    addr.Number,
                    addr.Complement,
                    addr.Neighborhood,
                    addr.City,
                    addr.State
                )
        );
    }

    private static Dictionary<string, string[]> ValidateRegister(RegisterRequest req)
    {
        var errors = new Dictionary<string, string[]>();

        if (string.IsNullOrWhiteSpace(req.FullName) || req.FullName.Trim().Length < 3)
            errors["fullName"] = ["Informe seu nome completo."];

        var cpf = OnlyDigits(req.Cpf);
        if (!IsValidCpf(cpf))
            errors["cpf"] = ["Informe um CPF válido."];

        if (!IsValidEmail(NormalizeEmail(req.Email)))
            errors["email"] = ["Informe um e-mail válido."];

        var phone = OnlyDigits(req.Phone);
        if (phone.Length < 10 || phone.Length > 11)
            errors["phone"] = ["Informe um número de celular válido com DDD."];

        if (string.IsNullOrWhiteSpace(req.Password) || req.Password.Length < 6)
            errors["password"] = ["A senha deve ter pelo menos 6 caracteres."];
        else if (req.Password != req.ConfirmPassword)
            errors["confirmPassword"] = ["As senhas não coincidem."];

        if (OnlyDigits(req.ZipCode).Length != 8)
            errors["zipCode"] = ["Informe um CEP válido com 8 dígitos."];

        if (string.IsNullOrWhiteSpace(req.Street))
            errors["street"] = ["Informe o endereço."];

        if (string.IsNullOrWhiteSpace(req.Number))
            errors["number"] = ["Informe o número."];

        if (string.IsNullOrWhiteSpace(req.Neighborhood))
            errors["neighborhood"] = ["Informe o bairro."];

        if (string.IsNullOrWhiteSpace(req.City))
            errors["city"] = ["Informe a cidade."];

        if (string.IsNullOrWhiteSpace(req.State) || req.State.Trim().Length != 2)
            errors["state"] = ["Informe a UF com 2 letras (ex.: CE, SP)."];

        return errors;
    }

    private static void ValidatePasswordStrength(string password, string confirmPassword)
    {
        if (string.IsNullOrWhiteSpace(password) || password.Length < 6)
            throw new AppException("A nova senha deve ter pelo menos 6 caracteres.", 400);

        if (password != confirmPassword)
            throw new AppException("As senhas não coincidem.", 400);
    }

    private static string NormalizeEmail(string? email) => (email ?? string.Empty).Trim().ToLowerInvariant();

    private static string OnlyDigits(string? value) =>
        string.IsNullOrEmpty(value) ? string.Empty : Regex.Replace(value, "[^0-9]", "");

    private static bool IsValidEmail(string email)
    {
        if (string.IsNullOrWhiteSpace(email)) return false;
        try
        {
            var addr = new MailAddress(email);
            return addr.Address == email && email.Contains('.');
        }
        catch
        {
            return false;
        }
    }

    public static bool IsValidCpf(string cpf)
    {
        if (cpf.Length != 11) return false;
        if (cpf.Distinct().Count() == 1) return false;

        int sum1 = 0;
        for (int i = 0; i < 9; i++)
            sum1 += (cpf[i] - '0') * (10 - i);
        int rem1 = sum1 % 11;
        int d1 = rem1 < 2 ? 0 : 11 - rem1;
        if ((cpf[9] - '0') != d1) return false;

        int sum2 = 0;
        for (int i = 0; i < 10; i++)
            sum2 += (cpf[i] - '0') * (11 - i);
        int rem2 = sum2 % 11;
        int d2 = rem2 < 2 ? 0 : 11 - rem2;
        return (cpf[10] - '0') == d2;
    }

    private static string FormatCpf(string digits) =>
        digits.Length == 11 ? $"{digits[..3]}.{digits[3..6]}.{digits[6..9]}-{digits[9..]}" : digits;

    private static string FormatZip(string digits) =>
        digits.Length == 8 ? $"{digits[..5]}-{digits[5..]}" : digits;

    private static string FormatPhone(string digits) =>
        digits.Length == 11
            ? $"({digits[..2]}) {digits[2..7]}-{digits[7..]}"
            : digits.Length == 10
                ? $"({digits[..2]}) {digits[2..6]}-{digits[6..]}"
                : digits;
}
