using Microsoft.EntityFrameworkCore;

namespace TEMPapi;

public class ShopDbContext(DbContextOptions<ShopDbContext> options) : DbContext(options)
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderLine> OrderLines => Set<OrderLine>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        mb.Entity<Category>().HasData(
            new Category { Id = 1, Name = "Бег" },
            new Category { Id = 2, Name = "Тренажёрный зал" },
            new Category { Id = 3, Name = "Командные игры" },
            new Category { Id = 4, Name = "Йога и восстановление" },
            new Category { Id = 5, Name = "Тренажёры" },
            new Category { Id = 6, Name = "Теннис и бадминтон" },
            new Category { Id = 7, Name = "Спортивная одежда" },
            new Category { Id = 8, Name = "Аксессуары" }
        );

        mb.Entity<Product>().HasData(
            new Product { Id = 1,   Name = "Кроссовки Pace",            Description = "Для ежедневных пробежек",                            PriceInCents = 89900,   Amount = 12, Photo = "red-shoe.jpg", CategoryId = 1 },
            new Product { Id = 2,   Name = "Гиря 10 кг",                Description = "Пара, неопреновое покрытие",                         PriceInCents = 64500,   Amount = 5,  Photo = "kettlebell.jpg", CategoryId = 2 },
            new Product { Id = 3,   Name = "Тенисная ракетка",          Description = "Для большого тениса",                                PriceInCents = 19900,   Amount = 0,  Photo = "tennis.jpg", CategoryId = 3 },
            new Product { Id = 4,   Name = "Мяч баскетбольный",         Description = "Размер 5, ручная сшивка",                            PriceInCents = 55000,   Amount = 30, Photo = "basketball.jpg", CategoryId = 3 },
            new Product { Id = 5,   Name = "Коврик для йоги",           Description = "Есть разные размеры и расцветки",                    PriceInCents = 9900,    Amount = 50, Photo = "mats.jpg", CategoryId = 2 },
            new Product { Id = 6,   Name = "Гантели",                   Description = "Разборные (возможны разные комбинации веса)",        PriceInCents = 30000,   Amount = 10, Photo = "dumbbells.jpg", CategoryId = 2 },
            new Product { Id = 7,   Name = "Гексагональные гантели",    Description = "Пара гантелей с обрезиненными гранями",              PriceInCents = 7900,    Amount = 23, Photo = "hex-dumbbells.jpg", CategoryId = 2 },
            new Product { Id = 8,   Name = "Чугунная гиря 16 кг",       Description = "Литая гиря для силовых тренировок",                  PriceInCents = 11900,   Amount = 4,  Photo = "iron-kettlebell.jpg", CategoryId = 2 },
            new Product { Id = 9,   Name = "Фитнес-резинки",            Description = "Набор лент разного сопротивления",                   PriceInCents = 2900,    Amount = 6,  Photo = "fitness-bands.jpg", CategoryId = 2 },
            new Product { Id = 10,  Name = "Упоры для отжиманий",       Description = "Пара нескользящих упоров для упражнений",            PriceInCents = 2900,    Amount = 58, Photo = "push-up-bars.jpg", CategoryId = 2 },
            new Product { Id = 11,  Name = "Коврик для йоги TPE",       Description = "Мягкий коврик для практики дома и в зале",           PriceInCents = 4490,    Amount = 34, Photo = "yoga-mat-tpe.jpg", CategoryId = 4 },
            new Product { Id = 12,  Name = "Блоки для йоги",            Description = "Два блока для опоры и растяжки",                     PriceInCents = 2900,    Amount = 86, Photo = "yoga-blocks.jpg", CategoryId = 4 },
            new Product { Id = 13,  Name = "Массажный ролл",            Description = "Рельефный ролик для восстановления после нагрузки",  PriceInCents = 3900,    Amount = 93, Photo = "foam-roller.jpg", CategoryId = 4 },
            new Product { Id = 14,  Name = "Асфальтовые кроссовки",     Description = "Беговая обувь с мягкой амортизацией",                PriceInCents = 18900,   Amount = 45, Photo = "road-shoes.jpg", CategoryId = 1 },
            new Product { Id = 15,  Name = "Трейловые кроссовки",       Description = "Рельефная подошва для грунта и троп",                PriceInCents = 21900,   Amount = 23, Photo = "trail-shoes.jpg", CategoryId = 1 },
            new Product { Id = 16,  Name = "Беговой пояс",              Description = "Компактный пояс для телефона и ключей",              PriceInCents = 3290,    Amount = 98, Photo = "running-belt.jpg", CategoryId = 1 },
            new Product { Id = 17,  Name = "Футбольный мяч",            Description = "Тренировочный мяч для поля",                         PriceInCents = 6490,    Amount = 65, Photo = "football-training.jpg", CategoryId = 3 },
            new Product { Id = 18,  Name = "Волейбольный мяч",          Description = "Мяч для игр и тренировок в зале",                    PriceInCents = 5900,    Amount = 57, Photo = "volleyball.jpg", CategoryId = 3 },
            new Product { Id = 19,  Name = "Теннисная ракетка",         Description = "Лёгкая ракетка для любительской игры",               PriceInCents = 10900,   Amount = 67, Photo = "tennis-racket.jpg", CategoryId = 6 },
            new Product { Id = 20,  Name = "Набор для бадминтона",      Description = "Две ракетки, воланы и чехол",                        PriceInCents = 5900,    Amount = 68, Photo = "badminton-set.jpg", CategoryId = 6 },
            new Product { Id = 21,  Name = "Складная беговая дорожка",  Description = "Компактная модель для спокойных домашних пробежек",  PriceInCents = 45900,   Amount = 69, Photo = "treadmill.jpg", CategoryId = 5 },
            new Product { Id = 22,  Name = "Велотренажёр",              Description = "Домашний тренажёр с регулируемым сиденьем",          PriceInCents = 49900,   Amount = 34, Photo = "exercise-bike.jpg", CategoryId = 5 },
            new Product { Id = 23,  Name = "Спортивная футболка",       Description = "Лёгкая футболка для повседневных тренировок",        PriceInCents = 3900,    Amount = 32, Photo = "training-shirt.jpg", CategoryId = 7 },
            new Product { Id = 24,  Name = "Спортивная ветровка",       Description = "Лёгкая куртка для занятий на улице",                 PriceInCents = 9900,    Amount = 43, Photo = "windbreaker.jpg", CategoryId = 7 },
            new Product { Id = 25,  Name = "Бутылка для воды",          Description = "Спортивная бутылка с закрывающейся крышкой",         PriceInCents = 2490,    Amount = 53, Photo = "water-bottle.jpg", CategoryId = 8 },
            new Product { Id = 26,  Name = "Спортивная сумка",          Description = "Сумка для формы и обуви",                            PriceInCents = 6900,    Amount = 52, Photo = "sports-bag.jpg", CategoryId = 8 }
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
