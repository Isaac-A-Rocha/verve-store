using VerveStore.Domain.Entities;

namespace VerveStore.Application.Auth;

// --- Exceptions ---

public class AppException : Exception
{
    public int StatusCode { get; }
    public IDictionary<string, string[]>? Errors { get; }

    public AppException(string message, int statusCode = 400, IDictionary<string, string[]>? errors = null)
        : base(message)
    {
        StatusCode = statusCode;
        Errors = errors;
    }
}

// --- DTOs ---

public record CheckEmailRequest(string Email);

public record CheckEmailResponse(string Email, bool Available, string Message);

public record RegisterRequest(
    string FullName,
    string Cpf,
    string Email,
    string Phone,
    string Password,
    string ConfirmPassword,
    bool MarketingOptIn,
    string ZipCode,
    string Street,
    string Number,
    string? Complement,
    string Neighborhood,
    string City,
    string State
);

public record LoginRequest(string Login, string Password);

public record RefreshTokenRequest(string RefreshToken);

public record LogoutRequest(string? RefreshToken);

public record ForgotPasswordRequest(string Email);

public record ForgotPasswordResponse(string Message, string? DevResetToken = null);

public record ResetPasswordRequest(string Email, string Token, string NewPassword, string ConfirmPassword);

public record AddressDto(
    string ZipCode,
    string Street,
    string Number,
    string? Complement,
    string Neighborhood,
    string City,
    string State
);

public record UserProfileResponse(
    Guid Id,
    string FullName,
    string Cpf,
    string Email,
    string Phone,
    string Role,
    bool MarketingOptIn,
    AddressDto? Address
);

public record AuthResponse(
    string AccessToken,
    string RefreshToken,
    DateTime ExpiresAt,
    UserProfileResponse User
);

// --- Interfaces ---

public interface IUserRepository
{
    Task<User?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<User?> GetByEmailAsync(string normalizedEmail, CancellationToken ct = default);
    Task<User?> GetByCpfAsync(string normalizedCpf, CancellationToken ct = default);
    Task<bool> ExistsByEmailAsync(string normalizedEmail, CancellationToken ct = default);
    Task<bool> ExistsByCpfAsync(string normalizedCpf, CancellationToken ct = default);
    Task AddUserAsync(User user, CancellationToken ct = default);
    Task<RefreshToken?> GetRefreshTokenAsync(string token, CancellationToken ct = default);
    Task AddRefreshTokenAsync(RefreshToken refreshToken, CancellationToken ct = default);
    Task<PasswordResetToken?> GetValidPasswordResetTokenAsync(Guid userId, string token, CancellationToken ct = default);
    Task AddPasswordResetTokenAsync(PasswordResetToken resetToken, CancellationToken ct = default);
    Task SaveChangesAsync(CancellationToken ct = default);
}

public interface IPasswordHasher
{
    string Hash(string password);
    bool Verify(string password, string passwordHash);
}

public interface ITokenService
{
    (string Token, DateTime ExpiresAt) GenerateAccessToken(User user);
    RefreshToken GenerateRefreshToken(Guid userId);
    string GenerateSecureCode(int byteLength = 24);
}

public interface IAuthService
{
    Task<CheckEmailResponse> CheckEmailAsync(CheckEmailRequest request, CancellationToken ct = default);
    Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken ct = default);
    Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken ct = default);
    Task<AuthResponse> RefreshAsync(RefreshTokenRequest request, CancellationToken ct = default);
    Task LogoutAsync(Guid userId, LogoutRequest request, CancellationToken ct = default);
    Task<UserProfileResponse> GetProfileAsync(Guid userId, CancellationToken ct = default);
    Task<ForgotPasswordResponse> ForgotPasswordAsync(ForgotPasswordRequest request, bool includeDevToken, CancellationToken ct = default);
    Task ResetPasswordAsync(ResetPasswordRequest request, CancellationToken ct = default);
}
