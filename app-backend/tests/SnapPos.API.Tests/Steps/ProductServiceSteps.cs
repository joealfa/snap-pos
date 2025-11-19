using Reqnroll;
using SnapPos.API.Tests.Fakes;
using SnapPos.Application.DTOs;
using SnapPos.Application.Services;
using SnapPos.Domain.Entities;
using Xunit;

namespace SnapPos.API.Tests.Steps;

[Binding]
public class ProductServiceSteps
{
    private readonly FakeProductRepository _productRepo = new();
    private readonly FakeCategoryRepository _categoryRepo = new();
    private ProductService _service = null!;
    private Exception? _caught;
    private IEnumerable<ProductDto>? _lowStockResults;

    private readonly Dictionary<string, Guid> _ids = new();

    [BeforeScenario]
    public void Setup()
    {
        // Provide stub sale & customer repos (not used in product tests)
        var saleRepo = new FakeSaleRepository();
        var customerRepo = new FakeCustomerRepository();
        _service = new ProductService(new FakeUnitOfWork(_productRepo, _categoryRepo, saleRepo, customerRepo));
    }

    [Given("an empty product catalog")]
    public void GivenEmptyCatalog() { /* already empty */ }

    [Given("the following categories exist:")]
    public void GivenCategoriesExist(Table table)
    {
        foreach (var row in table.Rows)
        {
            var idToken = row["Id"].Trim();
            var id = Guid.NewGuid();
            if (idToken.StartsWith("{")) { _ids[idToken.Trim()] = id; }
            _categoryRepo.AddAsync(new Category { Id = id, Name = row["Name"], IsActive = true });
        }
    }

    [Given("a product exists with SKU {string} in category {string}")]
    public async Task GivenProductExists(string sku, string catToken)
    {
        var catId = _ids[catToken.Trim()];
        await _productRepo.AddAsync(new Product { Id = Guid.NewGuid(), Sku = sku, Name = sku, CategoryId = catId, MinStockLevel = 5, StockQuantity = 5 });
    }

    [When("I attempt to create a product with SKU {string} in category {string}")]
    public async Task WhenICreateProduct(string sku, string catToken)
    {
        var categoryId = catToken.Trim();
        Guid catId;
        if (categoryId.StartsWith("{"))
        {
            if (!_ids.TryGetValue(categoryId, out catId)) catId = Guid.NewGuid();
        }
        else catId = Guid.Parse(categoryId);

        var dto = new CreateProductDto
        {
            Sku = sku,
            Name = sku,
            Description = "Test",
            Barcode = sku,
            Price = 10m,
            CostPrice = 5m,
            StockQuantity = 5,
            MinStockLevel = 5,
            IsActive = true,
            ImageUrl = null,
            CategoryId = catId
        };
        try { await _service.CreateProductAsync(dto); }
        catch (Exception ex) { _caught = ex; }
    }

    [Then("the creation should fail with message containing {string}")]
    public void ThenCreationShouldFail(string fragment)
    {
        Assert.NotNull(_caught);
        Assert.Contains(fragment, _caught!.Message);
    }

    [When("I delete the product with SKU {string}")]
    public async Task WhenIDeleteProduct(string sku)
    {
        var existing = await _productRepo.GetBySkuAsync(sku);
        Assert.NotNull(existing);
        await _service.DeleteProductAsync(existing!.Id);
    }

    [Then("the product should be marked deleted")]
    public async Task ThenProductDeleted()
    {
        var all = await _productRepo.GetAllAsync();
        Assert.All(all, p => Assert.False(p.Sku == "SKU-300")); // since soft deleted filtered out
    }

    [Given("products exist:")]
    public async Task GivenProductsExist(Table table)
    {
        foreach (var row in table.Rows)
        {
            var sku = row["Sku"]; var stock = int.Parse(row["Stock"]); var min = int.Parse(row["Min"]); var catToken = row["CategoryId"].Trim();
            var catId = _ids[catToken];
            await _productRepo.AddAsync(new Product { Id = Guid.NewGuid(), Sku = sku, Name = sku, CategoryId = catId, StockQuantity = stock, MinStockLevel = min });
        }
    }

    [When("I query low stock products")]
    public async Task WhenQueryLowStock()
    { _lowStockResults = await _service.GetLowStockProductsAsync(); }

    [Then("the result should contain only SKU {string}")]
    public void ThenLowStock(string sku)
    {
        Assert.NotNull(_lowStockResults);
        Assert.Single(_lowStockResults!);
        Assert.Equal(sku, _lowStockResults!.First().Sku);
    }
}