namespace TEMPapi;

internal static class CatalogSeed
{
    private static readonly (int Id, string Name)[] Categories =
    [
        (4, "Йога и восстановление"),
        (5, "Тренажёры"),
        (6, "Теннис и бадминтон"),
        (7, "Спортивная одежда"),
        (8, "Аксессуары"),
    ];

    public static void AddMissing(ShopDbContext db)
    {
        var categoryIds = db.Categories.Select(category => category.Id).ToHashSet();
        foreach (var category in Categories)
        {
            if (!categoryIds.Contains(category.Id))
                db.Categories.Add(new Category { Id = category.Id, Name = category.Name });
        }

        var productIds = db.Products.Select(product => product.Id).ToHashSet();
        foreach (var product in CreateProducts())
        {
            if (!productIds.Contains(product.Id))
                db.Products.Add(product);
        }

        db.SaveChanges();
    }

    private static Product[] CreateProducts() =>
    [
        Item(7, 2, "Гексагональные гантели", "Пара гантелей с обрезиненными гранями", 7900, 10, "hex-dumbbells.jpg"),
        Item(8, 2, "Чугунная гиря 16 кг", "Литая гиря для силовых тренировок", 11900, 10, "iron-kettlebell.jpg"),
        Item(9, 2, "Фитнес-резинки", "Набор лент разного сопротивления", 2900, 10, "fitness-bands.jpg"),
        Item(10, 2, "Упоры для отжиманий", "Пара нескользящих упоров для упражнений", 2900, 10, "push-up-bars.jpg"),
        Item(11, 4, "Коврик для йоги TPE", "Мягкий коврик для практики дома и в зале", 4490, 10, "yoga-mat-tpe.jpg"),
        Item(12, 4, "Блоки для йоги", "Два блока для опоры и растяжки", 2900, 10, "yoga-blocks.jpg"),
        Item(13, 4, "Массажный ролл", "Рельефный ролик для восстановления после нагрузки", 3900, 10, "foam-roller.jpg"),
        Item(14, 1, "Асфальтовые кроссовки", "Беговая обувь с мягкой амортизацией", 18900, 10, "road-shoes.jpg"),
        Item(15, 1, "Трейловые кроссовки", "Рельефная подошва для грунта и троп", 21900, 10, "trail-shoes.jpg"),
        Item(16, 1, "Беговой пояс", "Компактный пояс для телефона и ключей", 3290, 10, "running-belt.jpg"),
        Item(17, 3, "Футбольный мяч", "Тренировочный мяч для поля", 6490, 10, "football-training.jpg"),
        Item(18, 3, "Волейбольный мяч", "Мяч для игр и тренировок в зале", 5900, 10, "volleyball.jpg"),
        Item(19, 6, "Теннисная ракетка", "Лёгкая ракетка для любительской игры", 10900, 10, "tennis-racket.jpg"),
        Item(20, 6, "Набор для бадминтона", "Две ракетки, воланы и чехол", 5900, 10, "badminton-set.jpg"),
        Item(21, 5, "Складная беговая дорожка", "Компактная модель для спокойных домашних пробежек", 99900, 4, "treadmill.jpg"),
        Item(22, 5, "Велотренажёр", "Домашний тренажёр с регулируемым сиденьем", 45900, 4, "exercise-bike.jpg"),
        Item(23, 7, "Спортивная футболка", "Лёгкая футболка для повседневных тренировок", 3900, 10, "training-shirt.jpg"),
        Item(24, 7, "Спортивная ветровка", "Лёгкая куртка для занятий на улице", 9900, 10, "windbreaker.jpg"),
        Item(25, 8, "Бутылка для воды", "Спортивная бутылка с закрывающейся крышкой", 2490, 10, "water-bottle.jpg"),
        Item(26, 8, "Спортивная сумка", "Сумка для формы и обуви", 6900, 10, "sports-bag.jpg"),
    ];

    private static Product Item(int id, int category, string name, string description, int price, int amount,
        string photo) => new()
    {
        Id = id,
        CategoryId = category,
        Name = name,
        Description = description,
        PriceInCents = price,
        Amount = amount,
        Photo = photo
    };
}
