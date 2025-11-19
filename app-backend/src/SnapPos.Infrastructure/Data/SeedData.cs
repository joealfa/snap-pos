using SnapPos.Domain.Entities;
using SnapPos.Domain.Enums;
using SnapPos.Infrastructure.Persistence.DbContexts;

namespace SnapPos.Infrastructure.Data;

public static class SeedData
{
    private static readonly Random _random = new();

    public static async Task SeedAsync(ApplicationDbContext context)
    {
        // Check if data already exists
        if (context.Categories.Any())
        {
            return; // Database has been seeded
        }

        // Seed Categories
        var categories = CreateCategories();
        await context.Categories.AddRangeAsync(categories);
        await context.SaveChangesAsync();

        // Seed Products
        var products = CreateProducts(categories);
        await context.Products.AddRangeAsync(products);
        await context.SaveChangesAsync();

        // Seed Customers
        var customers = CreateCustomers();
        await context.Customers.AddRangeAsync(customers);
        await context.SaveChangesAsync();

        // Seed Sales
        var sales = CreateSales(customers, products);
        await context.Sales.AddRangeAsync(sales);
        await context.SaveChangesAsync();
    }

    private static List<Category> CreateCategories()
    {
        var categories = new List<Category>
        {
            new() { Id = Guid.NewGuid(), Name = "Electronics", Description = "Electronic devices and accessories", IsActive = true },
            new() { Id = Guid.NewGuid(), Name = "Clothing", Description = "Apparel and fashion items", IsActive = true },
            new() { Id = Guid.NewGuid(), Name = "Food & Beverages", Description = "Groceries and drinks", IsActive = true },
            new() { Id = Guid.NewGuid(), Name = "Home & Garden", Description = "Home improvement and gardening supplies", IsActive = true },
            new() { Id = Guid.NewGuid(), Name = "Sports & Outdoors", Description = "Sports equipment and outdoor gear", IsActive = true },
            new() { Id = Guid.NewGuid(), Name = "Books & Media", Description = "Books, magazines, and media content", IsActive = true },
            new() { Id = Guid.NewGuid(), Name = "Toys & Games", Description = "Toys, games, and entertainment", IsActive = true },
            new() { Id = Guid.NewGuid(), Name = "Health & Beauty", Description = "Health products and cosmetics", IsActive = true },
            new() { Id = Guid.NewGuid(), Name = "Office Supplies", Description = "Office and school supplies", IsActive = true },
            new() { Id = Guid.NewGuid(), Name = "Automotive", Description = "Car parts and accessories", IsActive = true }
        };

        return categories;
    }

    private static List<Product> CreateProducts(List<Category> categories)
    {
        var products = new List<Product>();
        var productData = new[]
        {
            // Electronics
            ("Wireless Mouse", "Ergonomic wireless mouse with USB receiver", 29.99m, 19.99m, "WM-001"),
            ("USB-C Cable", "6ft USB-C charging cable", 12.99m, 7.99m, "UC-001"),
            ("Bluetooth Headphones", "Over-ear wireless headphones", 79.99m, 49.99m, "BH-001"),
            ("Phone Case", "Protective silicone phone case", 15.99m, 8.99m, "PC-001"),
            ("Screen Protector", "Tempered glass screen protector", 9.99m, 4.99m, "SP-001"),
            ("Power Bank", "10000mAh portable charger", 34.99m, 22.99m, "PB-001"),
            ("HDMI Cable", "4K HDMI cable 6ft", 18.99m, 11.99m, "HC-001"),
            ("Laptop Stand", "Adjustable aluminum laptop stand", 39.99m, 25.99m, "LS-001"),
            ("Webcam", "1080p HD webcam with microphone", 59.99m, 39.99m, "WC-001"),
            ("USB Hub", "4-port USB 3.0 hub", 24.99m, 14.99m, "UH-001"),

            // Clothing
            ("Cotton T-Shirt", "100% cotton crew neck t-shirt", 19.99m, 8.99m, "CT-001"),
            ("Blue Jeans", "Classic fit denim jeans", 49.99m, 29.99m, "BJ-001"),
            ("Hoodie", "Fleece pullover hoodie", 39.99m, 24.99m, "HD-001"),
            ("Running Shoes", "Lightweight running shoes", 89.99m, 54.99m, "RS-001"),
            ("Baseball Cap", "Adjustable baseball cap", 24.99m, 12.99m, "BC-001"),
            ("Socks (3-pack)", "Cotton crew socks", 12.99m, 6.99m, "SK-001"),
            ("Leather Belt", "Genuine leather belt", 29.99m, 17.99m, "LB-001"),
            ("Winter Jacket", "Insulated winter jacket", 129.99m, 79.99m, "WJ-001"),
            ("Yoga Pants", "Moisture-wicking yoga pants", 44.99m, 27.99m, "YP-001"),
            ("Dress Shirt", "Wrinkle-free dress shirt", 39.99m, 24.99m, "DS-001"),

            // Food & Beverages
            ("Organic Coffee", "Fair trade organic coffee beans 1lb", 14.99m, 9.99m, "OC-001"),
            ("Green Tea", "Premium green tea bags 100ct", 12.99m, 7.99m, "GT-001"),
            ("Dark Chocolate", "70% cocoa dark chocolate bar", 4.99m, 2.99m, "DC-001"),
            ("Protein Bars", "High protein energy bars 12-pack", 24.99m, 16.99m, "PR-001"),
            ("Almond Milk", "Unsweetened almond milk 1L", 5.99m, 3.99m, "AM-001"),
            ("Olive Oil", "Extra virgin olive oil 500ml", 16.99m, 11.99m, "OO-001"),
            ("Honey", "Raw organic honey 16oz", 13.99m, 8.99m, "HN-001"),
            ("Trail Mix", "Mixed nuts and dried fruit 1lb", 11.99m, 7.99m, "TM-001"),
            ("Sparkling Water", "Natural sparkling water 12-pack", 8.99m, 5.99m, "SW-001"),
            ("Pasta", "Premium Italian pasta 1lb", 6.99m, 3.99m, "PA-001"),

            // Home & Garden
            ("LED Light Bulbs", "Energy-efficient LED bulbs 4-pack", 19.99m, 12.99m, "LB-002"),
            ("Garden Hose", "50ft expandable garden hose", 34.99m, 22.99m, "GH-001"),
            ("Tool Set", "25-piece household tool set", 49.99m, 32.99m, "TS-001"),
            ("Throw Pillow", "Decorative throw pillow", 24.99m, 14.99m, "TP-001"),
            ("Curtains", "Blackout curtains 2-panel set", 44.99m, 29.99m, "CR-001"),
            ("Picture Frame", "8x10 wood picture frame", 14.99m, 8.99m, "PF-001"),
            ("Storage Bins", "Plastic storage containers 3-pack", 29.99m, 19.99m, "SB-001"),
            ("Area Rug", "5x7 soft area rug", 89.99m, 59.99m, "AR-001"),
            ("Plant Pot", "Ceramic plant pot with drainage", 18.99m, 11.99m, "PP-001"),
            ("Cleaning Supplies", "Multi-surface cleaning kit", 34.99m, 22.99m, "CS-001"),

            // Sports & Outdoors
            ("Yoga Mat", "Non-slip exercise yoga mat", 29.99m, 19.99m, "YM-001"),
            ("Dumbbells", "Adjustable dumbbells set", 89.99m, 59.99m, "DB-001"),
            ("Water Bottle", "Insulated stainless steel bottle", 24.99m, 15.99m, "WB-001"),
            ("Camping Tent", "4-person camping tent", 149.99m, 99.99m, "CT-002"),
            ("Sleeping Bag", "All-season sleeping bag", 59.99m, 39.99m, "SB-002"),
            ("Backpack", "40L hiking backpack", 79.99m, 52.99m, "BP-001"),
            ("Bike Helmet", "Safety certified bike helmet", 44.99m, 29.99m, "BH-002"),
            ("Jump Rope", "Speed jump rope", 14.99m, 8.99m, "JR-001"),
            ("Resistance Bands", "Exercise resistance bands set", 19.99m, 12.99m, "RB-001"),
            ("Tennis Racket", "Lightweight tennis racket", 69.99m, 44.99m, "TR-001"),

            // Books & Media
            ("Fiction Novel", "Bestselling fiction book", 16.99m, 10.99m, "FN-001"),
            ("Cookbook", "Healthy recipes cookbook", 24.99m, 16.99m, "CB-001"),
            ("Magazine Subscription", "Monthly magazine 12 issues", 39.99m, 29.99m, "MS-001"),
            ("Puzzle Book", "Crossword puzzle book", 9.99m, 5.99m, "PB-002"),
            ("Audio Book", "Digital audio book download", 14.99m, 9.99m, "AB-001"),
            ("Comic Book", "Collector's edition comic", 12.99m, 7.99m, "CB-002"),
            ("Art Book", "Photography art book", 34.99m, 24.99m, "AB-002"),
            ("Children's Book", "Illustrated children's story", 11.99m, 6.99m, "CB-003"),
            ("Travel Guide", "Destination travel guide", 19.99m, 13.99m, "TG-001"),
            ("Journal", "Hardcover blank journal", 18.99m, 11.99m, "JN-001"),

            // Toys & Games
            ("Board Game", "Family strategy board game", 39.99m, 26.99m, "BG-001"),
            ("Puzzle", "1000-piece jigsaw puzzle", 19.99m, 12.99m, "PZ-001"),
            ("Action Figure", "Collectible action figure", 24.99m, 15.99m, "AF-001"),
            ("Building Blocks", "Creative building blocks set", 44.99m, 29.99m, "BB-001"),
            ("Remote Control Car", "RC racing car", 49.99m, 32.99m, "RC-001"),
            ("Stuffed Animal", "Plush stuffed animal", 19.99m, 11.99m, "SA-001"),
            ("Card Game", "Popular card game deck", 14.99m, 8.99m, "CG-001"),
            ("Art Supplies", "Kids art supplies kit", 29.99m, 19.99m, "AS-001"),
            ("Outdoor Playset", "Sandbox and tools set", 54.99m, 36.99m, "OP-001"),
            ("Educational Toy", "STEM learning toy", 34.99m, 22.99m, "ET-001"),

            // Health & Beauty
            ("Shampoo", "Moisturizing shampoo 16oz", 12.99m, 7.99m, "SH-001"),
            ("Conditioner", "Hydrating conditioner 16oz", 12.99m, 7.99m, "CN-001"),
            ("Body Lotion", "Vitamin E body lotion", 14.99m, 9.99m, "BL-001"),
            ("Face Cream", "Anti-aging face cream", 29.99m, 19.99m, "FC-001"),
            ("Toothbrush", "Electric toothbrush", 39.99m, 26.99m, "TB-001"),
            ("Vitamins", "Daily multivitamin 90ct", 24.99m, 16.99m, "VT-001"),
            ("Sunscreen", "SPF 50 sunscreen lotion", 16.99m, 10.99m, "SS-001"),
            ("Hand Sanitizer", "Antibacterial hand sanitizer 8oz", 7.99m, 4.99m, "HS-001"),
            ("Makeup Kit", "Essential makeup collection", 49.99m, 32.99m, "MK-001"),
            ("Hair Dryer", "Professional hair dryer", 59.99m, 39.99m, "HD-002"),

            // Office Supplies
            ("Notebook", "College ruled notebook 5-pack", 14.99m, 8.99m, "NB-001"),
            ("Pens", "Ballpoint pens 12-pack", 9.99m, 5.99m, "PN-001"),
            ("Stapler", "Heavy duty stapler", 19.99m, 12.99m, "ST-001"),
            ("Paper Clips", "Paper clips 1000ct", 6.99m, 3.99m, "PC-002"),
            ("Sticky Notes", "Sticky notes multi-pack", 11.99m, 6.99m, "SN-001"),
            ("Desk Organizer", "Multi-compartment desk organizer", 24.99m, 15.99m, "DO-001"),
            ("File Folders", "Manila file folders 100ct", 19.99m, 12.99m, "FF-001"),
            ("Printer Paper", "Copy paper 500 sheets", 14.99m, 9.99m, "PP-002"),
            ("Calculator", "Scientific calculator", 24.99m, 16.99m, "CL-001"),
            ("Whiteboard", "Magnetic dry erase board", 34.99m, 22.99m, "WB-002"),

            // Automotive
            ("Car Charger", "Dual USB car charger", 16.99m, 10.99m, "CC-001"),
            ("Air Freshener", "Car air freshener 3-pack", 8.99m, 4.99m, "AF-002"),
            ("Floor Mats", "All-weather floor mats set", 44.99m, 29.99m, "FM-001"),
            ("Phone Mount", "Dashboard phone mount", 19.99m, 12.99m, "PM-001"),
            ("Jumper Cables", "Heavy duty jumper cables", 29.99m, 19.99m, "JC-001"),
            ("Tire Pressure Gauge", "Digital tire pressure gauge", 14.99m, 8.99m, "TG-002"),
            ("Car Wash Kit", "Complete car cleaning kit", 39.99m, 26.99m, "CW-001"),
            ("Seat Covers", "Universal seat covers set", 54.99m, 36.99m, "SC-001"),
            ("Emergency Kit", "Roadside emergency kit", 49.99m, 32.99m, "EK-001"),
            ("Oil Filter", "Engine oil filter", 12.99m, 7.99m, "OF-001")
        };

        int productIndex = 0;
        foreach (var category in categories)
        {
            // Add 10 products per category
            for (int i = 0; i < 10 && productIndex < productData.Length; i++)
            {
                var (name, description, price, costPrice, skuSuffix) = productData[productIndex];
                products.Add(new Product
                {
                    Id = Guid.NewGuid(),
                    Sku = skuSuffix,
                    Name = name,
                    Description = description,
                    Barcode = $"BAR{skuSuffix}",
                    Price = price,
                    CostPrice = costPrice,
                    StockQuantity = _random.Next(10, 200),
                    MinStockLevel = _random.Next(5, 20),
                    IsActive = true,
                    CategoryId = category.Id,
                    Category = category,
                    CreatedAt = DateTime.UtcNow.AddDays(-_random.Next(1, 365))
                });
                productIndex++;
            }
        }

        return products;
    }

    private static List<Customer> CreateCustomers()
    {
        var firstNames = new[] { "James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda", "William", "Elizabeth",
            "David", "Barbara", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Christopher", "Karen",
            "Daniel", "Nancy", "Matthew", "Lisa", "Anthony", "Betty", "Mark", "Margaret", "Donald", "Sandra",
            "Steven", "Ashley", "Paul", "Kimberly", "Andrew", "Emily", "Joshua", "Donna", "Kenneth", "Michelle",
            "Kevin", "Carol", "Brian", "Amanda", "George", "Melissa", "Timothy", "Deborah", "Ronald", "Stephanie",
            "Edward", "Dorothy", "Jason", "Rebecca", "Jeffrey", "Sharon", "Ryan", "Laura", "Jacob", "Cynthia",
            "Gary", "Kathleen", "Nicholas", "Amy", "Eric", "Angela", "Jonathan", "Shirley", "Stephen", "Anna",
            "Larry", "Brenda", "Justin", "Pamela", "Scott", "Emma", "Brandon", "Nicole", "Benjamin", "Helen",
            "Samuel", "Samantha", "Raymond", "Katherine", "Gregory", "Christine", "Frank", "Debra", "Alexander", "Rachel",
            "Patrick", "Carolyn", "Jack", "Janet", "Dennis", "Catherine", "Jerry", "Maria", "Tyler", "Heather"
        };

        var lastNames = new[] { "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez",
            "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin",
            "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson",
            "Walker", "Young", "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores",
            "Green", "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell", "Mitchell", "Carter", "Roberts",
            "Gomez", "Phillips", "Evans", "Turner", "Diaz", "Parker", "Cruz", "Edwards", "Collins", "Reyes",
            "Stewart", "Morris", "Morales", "Murphy", "Cook", "Rogers", "Gutierrez", "Ortiz", "Morgan", "Cooper",
            "Peterson", "Bailey", "Reed", "Kelly", "Howard", "Ramos", "Kim", "Cox", "Ward", "Richardson",
            "Watson", "Brooks", "Chavez", "Wood", "James", "Bennett", "Gray", "Mendoza", "Ruiz", "Hughes",
            "Price", "Alvarez", "Castillo", "Sanders", "Patel", "Myers", "Long", "Ross", "Foster", "Jimenez"
        };

        var customers = new List<Customer>();

        for (int i = 0; i < 100; i++)
        {
            var firstName = firstNames[i % firstNames.Length];
            var lastName = lastNames[i % lastNames.Length];
            
            customers.Add(new Customer
            {
                Id = Guid.NewGuid(),
                FirstName = firstName,
                LastName = lastName,
                Email = $"{firstName.ToLower()}.{lastName.ToLower()}{i}@email.com",
                PhoneNumber = $"+1{_random.Next(200, 999)}{_random.Next(100, 999)}{_random.Next(1000, 9999)}",
                Address = $"{_random.Next(100, 9999)} Main Street",
                City = new[] { "New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia", "San Antonio", "San Diego", "Dallas", "San Jose" }[_random.Next(10)],
                PostalCode = $"{_random.Next(10000, 99999)}",
                LoyaltyPoints = _random.Next(0, 1000),
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddDays(-_random.Next(1, 730))
            });
        }

        return customers;
    }

    private static List<Sale> CreateSales(List<Customer> customers, List<Product> products)
    {
        var sales = new List<Sale>();
        var saleCounter = 1;

        // Create 50 completed sales
        for (int i = 0; i < 50; i++)
        {
            var customer = _random.Next(100) < 70 ? customers[_random.Next(customers.Count)] : null; // 70% have customers
            var saleDate = DateTime.UtcNow.AddDays(-_random.Next(1, 180));
            
            var sale = new Sale
            {
                Id = Guid.NewGuid(),
                SaleNumber = $"SALE-{saleCounter:D6}",
                SaleDate = saleDate,
                CustomerId = customer?.Id,
                Customer = customer,
                Status = SaleStatus.Completed,
                CreatedAt = saleDate
            };

            // Add 1-5 items per sale
            var itemCount = _random.Next(1, 6);
            var saleItems = new List<SaleItem>();
            decimal subtotal = 0;
            decimal totalDiscount = 0;

            for (int j = 0; j < itemCount; j++)
            {
                var product = products[_random.Next(products.Count)];
                var quantity = _random.Next(1, 5);
                var discount = _random.Next(100) < 20 ? _random.Next(1, 10) : 0; // 20% chance of discount
                var itemTotal = (product.Price * quantity) - discount;
                
                subtotal += product.Price * quantity;
                totalDiscount += discount;

                saleItems.Add(new SaleItem
                {
                    Id = Guid.NewGuid(),
                    ProductId = product.Id,
                    Product = product,
                    Quantity = quantity,
                    UnitPrice = product.Price,
                    DiscountAmount = discount,
                    TotalPrice = itemTotal,
                    SaleId = sale.Id
                });
            }

            var taxAmount = (subtotal - totalDiscount) * 0.10m;
            var totalAmount = subtotal - totalDiscount + taxAmount;

            sale.Subtotal = subtotal;
            sale.TaxAmount = taxAmount;
            sale.DiscountAmount = totalDiscount;
            sale.TotalAmount = totalAmount;
            sale.SaleItems = saleItems;

            // Add payment
            var paymentMethods = new[] { PaymentMethod.Cash, PaymentMethod.CreditCard, PaymentMethod.DebitCard };
            sale.Payments = new List<Payment>
            {
                new()
                {
                    Id = Guid.NewGuid(),
                    Amount = totalAmount,
                    PaymentMethod = paymentMethods[_random.Next(paymentMethods.Length)],
                    PaymentDate = saleDate,
                    TransactionReference = $"TXN-{Guid.NewGuid():N}",
                    Status = PaymentStatus.Completed,
                    SaleId = sale.Id
                }
            };

            sales.Add(sale);
            saleCounter++;
        }

        // Create 10 pending sales
        for (int i = 0; i < 10; i++)
        {
            var customer = customers[_random.Next(customers.Count)];
            var saleDate = DateTime.UtcNow.AddHours(-_random.Next(1, 48));
            
            var sale = new Sale
            {
                Id = Guid.NewGuid(),
                SaleNumber = $"SALE-{saleCounter:D6}",
                SaleDate = saleDate,
                CustomerId = customer.Id,
                Customer = customer,
                Status = SaleStatus.Pending,
                CreatedAt = saleDate
            };

            var itemCount = _random.Next(1, 4);
            var saleItems = new List<SaleItem>();
            decimal subtotal = 0;

            for (int j = 0; j < itemCount; j++)
            {
                var product = products[_random.Next(products.Count)];
                var quantity = _random.Next(1, 3);
                var itemTotal = product.Price * quantity;
                
                subtotal += itemTotal;

                saleItems.Add(new SaleItem
                {
                    Id = Guid.NewGuid(),
                    ProductId = product.Id,
                    Product = product,
                    Quantity = quantity,
                    UnitPrice = product.Price,
                    DiscountAmount = 0,
                    TotalPrice = itemTotal,
                    SaleId = sale.Id
                });
            }

            var taxAmount = subtotal * 0.10m;
            var totalAmount = subtotal + taxAmount;

            sale.Subtotal = subtotal;
            sale.TaxAmount = taxAmount;
            sale.DiscountAmount = 0;
            sale.TotalAmount = totalAmount;
            sale.SaleItems = saleItems;
            sale.Payments = new List<Payment>();

            sales.Add(sale);
            saleCounter++;
        }

        return sales;
    }
}
