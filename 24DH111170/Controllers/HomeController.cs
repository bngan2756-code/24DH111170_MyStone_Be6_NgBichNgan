using System.Web.Mvc;
using _24DH111170.Models;
using System.Linq;
using System;

public class HomeController : Controller
{
    private MyStoreEntities db = new MyStoreEntities();
    public ActionResult Index()
    {
        var newProduct = db.Products
            .OrderByDescending(p => p.ProductID)
            .FirstOrDefault();

        int? newProductId = newProduct?.ProductID;

        var featuredProductsQuery = db.Products.AsQueryable();
        if (newProductId.HasValue)
        {
            featuredProductsQuery = featuredProductsQuery.Where(p => p.ProductID != newProductId.Value);
        }

        var featuredProducts = featuredProductsQuery
            .OrderByDescending(p => p.ProductID)
            .Take(8)
            .ToList();

        ViewBag.NewProduct = newProduct;

        return View(featuredProducts);
    }

    public ActionResult Books(int page = 1, int pageSize = 8, int? categoryId = null, string sort = "", string search = "", decimal? minPrice = null, decimal? maxPrice = null)
    {
        var products = GetFilteredProducts(categoryId, search, sort, minPrice, maxPrice);

        int totalItems = products.Count();
        var items = products.Skip((page - 1) * pageSize).Take(pageSize).ToList();

        ViewBag.Categories = db.Categories.ToList();
        ViewBag.CurrentCategory = categoryId;
        ViewBag.CurrentSort = sort;
        ViewBag.CurrentPage = page;
        ViewBag.TotalPages = (int)Math.Ceiling((double)totalItems / pageSize);
        ViewBag.Search = search;
        ViewBag.MinPrice = minPrice ?? 0;
        ViewBag.MaxPrice = maxPrice ?? 5000000;

        return View(items);
    }

    public ActionResult BooksListPartial(int page = 1, int pageSize = 8, int? categoryId = null, string sort = "", string search = "", decimal? minPrice = null, decimal? maxPrice = null)
    {
        var products = GetFilteredProducts(categoryId, search, sort, minPrice, maxPrice);

        int totalItems = products.Count();
        var items = products.Skip((page - 1) * pageSize).Take(pageSize).ToList();

        ViewBag.CurrentPage = page;
        ViewBag.TotalPages = (int)Math.Ceiling((double)totalItems / pageSize);

        return PartialView("_BooksListPartial", items);
    }

    private IQueryable<Product> GetFilteredProducts(int? categoryId, string search, string sort, decimal? minPrice, decimal? maxPrice)
    {
        var products = db.Products.Include("Category").AsQueryable();

        if (categoryId.HasValue)
            products = products.Where(p => p.CategoryID == categoryId.Value);

        if (!string.IsNullOrEmpty(search))
            products = products.Where(p => p.ProductName.Contains(search));

        if (minPrice.HasValue)
            products = products.Where(p => p.ProductPrice >= minPrice.Value);

        if (maxPrice.HasValue)
            products = products.Where(p => p.ProductPrice <= maxPrice.Value);

        switch (sort)
        {
            case "PriceAsc":
                products = products.OrderBy(p => p.ProductPrice);
                break;
            case "PriceDesc":
                products = products.OrderByDescending(p => p.ProductPrice);
                break;
            default:
                products = products.OrderByDescending(p => p.ProductID);
                break;
        }

        return products;
    }

    public ActionResult Details(int id)
    {
        var product = db.Products
            .Include("Category")
            .FirstOrDefault(p => p.ProductID == id);

        if (product == null)
            return HttpNotFound();

        var relatedProducts = db.Products
            .Where(p => p.CategoryID == product.CategoryID && p.ProductID != product.ProductID)
            .OrderByDescending(p => p.ProductID)
            .Take(4)
            .ToList();

        ViewBag.RelatedProducts = relatedProducts;

        return View(product);
    }

    public ActionResult Cart()
    {
        return View();
    }

    public ActionResult Checkout()
    {
        return View();
    }

    public ActionResult MyAccount()
    {
        return View();
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing) db.Dispose();
        base.Dispose(disposing);
    }
}