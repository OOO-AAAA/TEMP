namespace TEMPapi;

public class Users
{
    public int Id { get; set; }
    public string Login { get; set; } = "";
    public string Password { get; set; } = "";
    public int BalanceInCents { get; set; } = 0;
}

public class Category
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public List<Product> Products { get; set; } = [];
}

public class Product
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public int PriceInCents { get; set; }
    public int Amount { get; set; }
    public string Photo { get; set; } = "";

    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;
}

public class Order
{
    public int Id { get; set; }
    public string Customer { get; set; } = "";
    public string Contact { get; set; } = "";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public List<OrderLine> Lines { get; set; } = [];
}

public class OrderLine
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public Order Order { get; set; } = null!;
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public int Quantity { get; set; }
    public int PriceInCents { get; set; }
}
