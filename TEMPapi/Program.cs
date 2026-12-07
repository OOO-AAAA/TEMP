using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace TEMPapi;

public class Program
{
    public static void Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);
        var port = Environment.GetEnvironmentVariable("PORT");
        if (port is not null)
            builder.WebHost.UseUrls($"http://0.0.0.0:{port}");

        Directory.CreateDirectory(Path.Combine(Directory.GetCurrentDirectory(), "data"));

        builder.Services.AddDbContext<ShopDbContext>(options =>
            options.UseSqlite("Data Source=data/shop.db")
                .UseSeeding((context, _) => CatalogSeed.AddMissing((ShopDbContext)context)));

        builder.Services.ConfigureHttpJsonOptions(o =>
            o.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower);

        var app = builder.Build();

        using (var scope = app.Services.CreateScope())
            scope.ServiceProvider.GetRequiredService<ShopDbContext>().Database.EnsureCreated();

        app.UseDefaultFiles();
        app.UseStaticFiles();

        app.MapFallback("/api/{**path}", () => Results.NotFound(new { error = "Адрес не найден." }));
        app.MapGet("/api/catalog", Catalog);
        app.MapPost("/api/orders", CreateOrder);

        app.Run();
    }

    private static IResult Catalog(ShopDbContext db, string? search, string? sort, int? categoryId)
    {
        IQueryable<Product> query = db.Products;

        if (categoryId is > 0)
            query = query.Where(p => p.CategoryId == categoryId);

        var products = query
            .Select(p => new ProductDto(p.Id, p.Name, p.Description, p.PriceInCents, p.Amount, p.Photo, p.CategoryId))
            .ToList();

        if (!string.IsNullOrWhiteSpace(search))
        {
            string term = search.Trim();
            products = products.Where(p => p.Name.Contains(term, StringComparison.OrdinalIgnoreCase)
                || p.Description.Contains(term, StringComparison.OrdinalIgnoreCase)).ToList();
        }

        products = sort switch
        {
            "asc" => products.OrderBy(p => p.PriceInCents).ThenBy(p => p.Id).ToList(),
            "desc" => products.OrderByDescending(p => p.PriceInCents).ThenBy(p => p.Id).ToList(),
            _ => products.OrderBy(p => p.Id).ToList()
        };

        var categories = db.Categories
            .OrderBy(c => c.Name)
            .Select(c => new CategoryDto(c.Id, c.Name))
            .ToList();

        return Results.Ok(new CatalogResponse(categories, products));
    }

    private static async Task<IResult> CreateOrder(ShopDbContext db, OrderRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Customer))
            return Results.BadRequest(new { error = "Укажите имя." });
        if (string.IsNullOrWhiteSpace(request.Contact))
            return Results.BadRequest(new { error = "Укажите контакт." });
        if (request.Items is not { Count: > 0 })
            return Results.BadRequest(new { error = "Корзина пуста." });

        await using var tx = await db.Database.BeginTransactionAsync();

        var ids = request.Items.Select(i => i.Id).Distinct().ToList();

        var products = await db.Products
            .Where(p => ids.Contains(p.Id))
            .ToDictionaryAsync(p => p.Id);

        var lines = new List<OrderLine>();
        int total = 0;

        foreach (var item in request.Items)
        {
            if (item.Quantity < 1)
                return Results.BadRequest(new { error = "Количество должно быть больше нуля." });
            if (!products.TryGetValue(item.Id, out var product))
                return Results.BadRequest(new { error = "Товара с таким id нет." });
            if (product.Amount < item.Quantity)
                return Results.BadRequest(new { error = $"«{product.Name}»: в наличии {product.Amount} шт." });

            product.Amount -= item.Quantity;
            total += product.PriceInCents * item.Quantity;

            lines.Add(new OrderLine
            {
                ProductId = product.Id,
                Quantity = item.Quantity,
                PriceInCents = product.PriceInCents
            });
        }

        var order = new Order
        {
            Customer = request.Customer.Trim(),
            Contact = request.Contact.Trim(),
            CreatedAt = DateTime.UtcNow,
            Lines = lines
        };

        db.Orders.Add(order);
        await db.SaveChangesAsync();
        await tx.CommitAsync();

        return Results.Ok(new OrderResponse(order.Id, total));
    }

    public record OrderItemDto(int Id, int Quantity);
    public record OrderRequest(string? Customer, string? Contact, List<OrderItemDto>? Items);
    public record OrderResponse(int Id, int Total);
}

public record CategoryDto(int Id, string Name);

public record ProductDto( int Id, string Name, string Description, int PriceInCents, int Stock, string Photo, int CategoryId);

public record CatalogResponse(List<CategoryDto> Categories, List<ProductDto> Products);