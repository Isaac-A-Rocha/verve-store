using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using VerveStore.Application.Auth;
using VerveStore.Domain.Entities;
using VerveStore.Infrastructure.Data;

namespace VerveStore.Infrastructure.Auth;

public class JwtSettings
{
    public const string SectionName = "Jwt";
    public string SecretKey { get; set; } = string.Empty;
    public string Issuer { get; set; } = "VerveStore.Api";
    public string Audience { get; set; } = "VerveStore.Web";
    public int AccessTokenMinutes { get; set; } = 60;
    public int RefreshTokenDays { get; set; } = 7;
}

public class BcryptPasswordHasher : IPasswordHasher
{
    public string Hash(string password) => BCrypt.Net.BCrypt.HashPassword(password, workFactor: 11);
    public bool Verify(string password, string passwordHash) => BCrypt.Net.BCrypt.Verify(password, passwordHash);
}

public class JwtTokenService : ITokenService
{
    private readonly JwtSettings _settings;

    public JwtTokenService(IOptions<JwtSettings> options)
    {
        _settings = options.Value;
    }

    public (string Token, DateTime ExpiresAt) GenerateAccessToken(User user)
    {
        var expiresAt = DateTime.UtcNow.AddMinutes(_settings.AccessTokenMinutes);
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_settings.SecretKey));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim(ClaimTypes.Name, user.FullName),
            new Claim(ClaimTypes.Role, user.Role.ToString()),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var token = new JwtSecurityToken(
            issuer: _settings.Issuer,
            audience: _settings.Audience,
            claims: claims,
            expires: expiresAt,
            signingCredentials: credentials
        );

        return (new JwtSecurityTokenHandler().WriteToken(token), expiresAt);
    }

    public RefreshToken GenerateRefreshToken(Guid userId) => new()
    {
        UserId = userId,
        Token = GenerateSecureCode(48),
        ExpiresAt = DateTime.UtcNow.AddDays(_settings.RefreshTokenDays)
    };

    public string GenerateSecureCode(int byteLength = 24)
    {
        var bytes = RandomNumberGenerator.GetBytes(byteLength);
        return Convert.ToBase64String(bytes)
            .Replace('+', '-')
            .Replace('/', '_')
            .TrimEnd('=');
    }
}

public class UserRepository : IUserRepository
{
    private readonly AppDbContext _db;

    public UserRepository(AppDbContext db) => _db = db;

    public Task<User?> GetByIdAsync(Guid id, CancellationToken ct = default) =>
        _db.Users.Include(u => u.Addresses).FirstOrDefaultAsync(u => u.Id == id, ct);

    public Task<User?> GetByEmailAsync(string normalizedEmail, CancellationToken ct = default) =>
        _db.Users.Include(u => u.Addresses).FirstOrDefaultAsync(u => u.Email == normalizedEmail, ct);

    public Task<User?> GetByCpfAsync(string normalizedCpf, CancellationToken ct = default) =>
        _db.Users.Include(u => u.Addresses).FirstOrDefaultAsync(u => u.Cpf == normalizedCpf, ct);

    public Task<bool> ExistsByEmailAsync(string normalizedEmail, CancellationToken ct = default) =>
        _db.Users.AnyAsync(u => u.Email == normalizedEmail, ct);

    public Task<bool> ExistsByCpfAsync(string normalizedCpf, CancellationToken ct = default) =>
        _db.Users.AnyAsync(u => u.Cpf == normalizedCpf, ct);

    public async Task AddUserAsync(User user, CancellationToken ct = default) =>
        await _db.Users.AddAsync(user, ct);

    public Task<RefreshToken?> GetRefreshTokenAsync(string token, CancellationToken ct = default) =>
        _db.RefreshTokens
            .Include(t => t.User)
            .ThenInclude(u => u.Addresses)
            .FirstOrDefaultAsync(t => t.Token == token, ct);

    public async Task AddRefreshTokenAsync(RefreshToken refreshToken, CancellationToken ct = default) =>
        await _db.RefreshTokens.AddAsync(refreshToken, ct);

    public Task<PasswordResetToken?> GetValidPasswordResetTokenAsync(Guid userId, string token, CancellationToken ct = default) =>
        _db.PasswordResetTokens
            .FirstOrDefaultAsync(t => t.UserId == userId && t.Token == token && t.UsedAt == null, ct);

    public async Task AddPasswordResetTokenAsync(PasswordResetToken resetToken, CancellationToken ct = default) =>
        await _db.PasswordResetTokens.AddAsync(resetToken, ct);

    public Task SaveChangesAsync(CancellationToken ct = default) => _db.SaveChangesAsync(ct);
}
