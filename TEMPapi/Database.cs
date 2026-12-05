using Microsoft.EntityFrameworkCore;

namespace TEMPapi;

public class ShopDbContext(DbContextOptions<ShopDbContext> options) : DbContext(options)
{
    public DbSet<Users> Users => Set<Users>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderLine> OrderLines => Set<OrderLine>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        mb.Entity<Category>().HasData(
            new Category { Id = 1, Name = "Бег" },
            new Category { Id = 2, Name = "Тренажёрный зал" },
            new Category { Id = 3, Name = "Командные игры" }
        );

        mb.Entity<Product>().HasData(
            new Product { Id = 1, Name = "Кроссовки Pace", Description = "Для ежедневных пробежек", PriceInCents = 89900, Amount = 12, Photo = "red-shoe.jpg", CategoryId = 1 },
            new Product { Id = 2, Name = "Гиря 10 кг", Description = "Пара, неопреновое покрытие", PriceInCents = 64500, Amount = 5, Photo = "kettlebell.jpg", CategoryId = 2 },
            new Product { Id = 3, Name = "Тенисная ракетка", Description = "Для большого тениса", PriceInCents = 19900, Amount = 0, Photo = "tennis.jpg", CategoryId = 3 },
            new Product { Id = 4, Name = "Мяч баскетбольный", Description = "Размер 5, ручная сшивка", PriceInCents = 55000, Amount = 30, Photo = "basketball.jpg", CategoryId = 3 },
            new Product { Id = 5, Name = "Коврик для йоги", Description = "Есть разные размеры и расцветки", PriceInCents = 9900, Amount = 50, Photo = "mats.jpg", CategoryId = 2 },
            new Product { Id = 6, Name = "Гантели", Description = "Разборные (возможны разные комбинации веса)", PriceInCents = 30000, Amount = 10, Photo = "dumbbells.jpg", CategoryId = 2 }
        );

        mb.Entity<OrderLine>()
            .HasOne(l => l.Product)
            .WithMany()
            .HasForeignKey(l => l.ProductId)
            .OnDelete(DeleteBehavior.Restrict);

        mb.Entity<OrderLine>()
            .HasOne(l => l.Order)
            .WithMany(o => o.Lines)
            .HasForeignKey(l => l.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        mb.Entity<Product>()
            .HasOne(p => p.Category)
            .WithMany(c => c.Products)
            .HasForeignKey(p => p.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
