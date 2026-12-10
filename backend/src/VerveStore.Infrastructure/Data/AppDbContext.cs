using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using VerveStore.Application.Auth;
using VerveStore.Domain.Entities;
using VerveStore.Domain.Enums;

namespace VerveStore.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Address> Addresses => Set<Address>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<PasswordResetToken> PasswordResetTokens => Set<PasswordResetToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(e =>
        {
            e.ToTable("Users");
            e.HasKey(u => u.Id);
            e.Property(u => u.FullName).HasMaxLength(160).IsRequired();
            e.Property(u => u.Cpf).HasMaxLength(11).IsUnicode(false).IsRequired();
            e.Property(u => u.Email).HasMaxLength(180).IsRequired();
            e.Property(u => u.Phone).HasMaxLength(20).IsUnicode(false).IsRequired();
            e.Property(u => u.PasswordHash).HasMaxLength(255).IsRequired();
            e.Property(u => u.Role).HasConversion<string>().HasMaxLength(20).IsRequired();

            e.HasIndex(u => u.Email).IsUnique();
            e.HasIndex(u => u.Cpf).IsUnique();
        });

        modelBuilder.Entity<Address>(e =>
        {
            e.ToTable("Addresses");
            e.HasKey(a => a.Id);
            e.Property(a => a.ZipCode).HasMaxLength(8).IsUnicode(false).IsRequired();
            e.Property(a => a.Street).HasMaxLength(200).IsRequired();
            e.Property(a => a.Number).HasMaxLength(20).IsRequired();
            e.Property(a => a.Complement).HasMaxLength(120);
            e.Property(a => a.Neighborhood).HasMaxLength(120).IsRequired();
            e.Property(a => a.City).HasMaxLength(120).IsRequired();
            e.Property(a => a.State).HasMaxLength(2).IsUnicode(false).IsRequired();

            e.HasOne(a => a.User)
                .WithMany(u => u.Addresses)
                .HasForeignKey(a => a.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<RefreshToken>(e =>
        {
            e.ToTable("RefreshTokens");
            e.HasKey(t => t.Id);
            e.Property(t => t.Token).HasMaxLength(128).IsUnicode(false).IsRequired();
            e.HasIndex(t => t.Token).IsUnique();

            e.HasOne(t => t.User)
                .WithMany(u => u.RefreshTokens)
                .HasForeignKey(t => t.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PasswordResetToken>(e =>
        {
            e.ToTable("PasswordResetTokens");
            e.HasKey(t => t.Id);
            e.Property(t => t.Token).HasMaxLength(128).IsUnicode(false).IsRequired();
            e.HasIndex(t => t.Token).IsUnique();

            e.HasOne(t => t.User)
                .WithMany(u => u.PasswordResetTokens)
                .HasForeignKey(t => t.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}

public static class DbInitializer
{
    public static async Task InitializeAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<AppDbContext>>();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher>();

        try
        {
            await db.Database.EnsureCreatedAsync();

            if (!await db.Users.AnyAsync())
            {
                var demoCustomer = new User
                {
                    FullName = "Francisco Antonio Pereira",
                    Cpf = "52998224725",
                    Email = "cliente@vervestore.com.br",
                    Phone = "85999998888",
                    PasswordHash = hasher.Hash("Verve@123"),
                    Role = UserRole.Customer,
                    MarketingOptIn = true,
                    Addresses = new List<Address>
                    {
                        new()
                        {
                            ZipCode = "60150161",
                            Street = "Av. Santos Dumont",
                            Number = "1510",
                            Complement = "1º andar",
                            Neighborhood = "Aldeota",
                            City = "Fortaleza",
                            State = "CE",
                            IsDefault = true
                        }
                    }
                };

                var adminUser = new User
                {
                    FullName = "Administrador Verve Store",
                    Cpf = "11144477735",
                    Email = "admin@vervestore.com.br",
                    Phone = "85988887777",
                    PasswordHash = hasher.Hash("Admin@123"),
                    Role = UserRole.Admin,
                    MarketingOptIn = false
                };

                db.Users.AddRange(demoCustomer, adminUser);
                await db.SaveChangesAsync();
                logger.LogInformation("Banco de dados VerveStoreDb inicializado com contas de demonstração.");
            }
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Não foi possível conectar ao SQL Server durante a inicialização. Verifique se o container/serviço SQL Server está em execução.");
        }
    }
}
