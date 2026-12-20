using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Unicode;

namespace TEMPapi;

public static class DBSeedReader
{
    public static (List<Category>, List<Product>) LoadData(ISeedFileReader fileReader)
    {
        return fileReader.LoadData();
    }
}

public interface ISeedFileReader
{
    string CategoryDataPath { get; }
    string ProductDataPath { get; }

    (List<Category>, List<Product>) LoadData();
}

public class JsonSeedFileReader : ISeedFileReader
{
    public string CategoryDataPath { get; }
    public string ProductDataPath { get; }

    public JsonSeedFileReader(string categoryDataPath, string productDataPath)
    {
        CategoryDataPath = categoryDataPath;
        ProductDataPath = productDataPath;
    }

    public (List<Category>, List<Product>) LoadData()
    {
        List<Category> categories = Read<List<Category>>(CategoryDataPath);
        List<Product> products = Read<List<Product>>(ProductDataPath);

        return (categories, products);
    }

    private static T Read<T>(string filePath)
    {
        filePath = Path.Combine("DBseed", filePath);

        if (!File.Exists(filePath))
            throw new FileNotFoundException($"Файл {filePath} не найден.");

        JsonSerializerOptions options = new()
        {
            WriteIndented = true,
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            PropertyNameCaseInsensitive = true,
            Encoder = JavaScriptEncoder.Create(UnicodeRanges.BasicLatin, UnicodeRanges.Cyrillic)
        };

        string json = File.ReadAllText(filePath);

        return JsonSerializer.Deserialize<T>(json, options) ??
            throw new InvalidDataException("Не удалось прочитать файл.");
    }
}
