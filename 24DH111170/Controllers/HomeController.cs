using System.Web.Mvc;
using _24DH111170.Models;
using System.Linq;
using System;
using System.Collections.Generic;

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

    [HttpPost]
    public ActionResult AddToCart(int productId, int quantity = 1)
    {
        try
        {
            var product = db.Products
                .Include("Category")
                .FirstOrDefault(p => p.ProductID == productId);

            if (product == null)
            {
                return Json(new { success = false, message = "Sản phẩm không tồn tại" });
            }

            var cart = Session["Cart"] as List<CartItem> ?? new List<CartItem>();

            var existingItem = cart.FirstOrDefault(item => item.ProductID == productId);
            if (existingItem != null)
            {
                existingItem.Quantity += quantity;
            }
            else
            {
                cart.Add(new CartItem
                {
                    ProductID = product.ProductID,
                    ProductName = product.ProductName,
                    ProductImage = product.ProductImage,
                    CategoryName = product.Category?.CategoryName ?? "-",
                    Price = product.ProductPrice,
                    Quantity = quantity
                });
            }

            Session["Cart"] = cart;

            return Json(new
            {
                success = true,
                message = "Đã thêm vào giỏ hàng",
                cartCount = cart.Sum(item => item.Quantity)
            });
        }
        catch (Exception ex)
        {
            return Json(new { success = false, message = "Lỗi: " + ex.Message });
        }
    }

    public ActionResult Cart()
    {
        var cart = Session["Cart"] as List<CartItem> ?? new List<CartItem>();
        return View(cart);
    }

    [HttpPost]
    public ActionResult UpdateCart(int productId, int quantity)
    {
        try
        {
            var cart = Session["Cart"] as List<CartItem>;
            if (cart == null)
                return Json(new { success = false, message = "Giỏ hàng trống" });

            var item = cart.FirstOrDefault(x => x.ProductID == productId);
            if (item != null)
            {
                if (quantity <= 0)
                {
                    cart.Remove(item);
                }
                else
                {
                    item.Quantity = quantity;
                }

                Session["Cart"] = cart;
                return Json(new
                {
                    success = true,
                    cartCount = cart.Sum(i => i.Quantity),
                    total = cart.Sum(i => i.Total)
                });
            }

            return Json(new { success = false, message = "Sản phẩm không tồn tại trong giỏ hàng" });
        }
        catch (Exception ex)
        {
            return Json(new { success = false, message = "Lỗi: " + ex.Message });
        }
    }

    [HttpPost]
    public ActionResult RemoveFromCart(int productId)
    {
        try
        {
            var cart = Session["Cart"] as List<CartItem>;
            if (cart == null)
                return Json(new { success = false, message = "Giỏ hàng trống" });

            var item = cart.FirstOrDefault(x => x.ProductID == productId);
            if (item != null)
            {
                cart.Remove(item);
                Session["Cart"] = cart;

                return Json(new
                {
                    success = true,
                    message = "Đã xóa sản phẩm",
                    cartCount = cart.Sum(i => i.Quantity),
                    total = cart.Sum(i => i.Total)
                });
            }

            return Json(new { success = false, message = "Sản phẩm không tồn tại trong giỏ hàng" });
        }
        catch (Exception ex)
        {
            return Json(new { success = false, message = "Lỗi: " + ex.Message });
        }
    }

    public ActionResult GetCartInfo()
    {
        var cart = Session["Cart"] as List<CartItem> ?? new List<CartItem>();
        return Json(new
        {
            cartCount = cart.Sum(i => i.Quantity),
            total = cart.Sum(i => i.Total)
        }, JsonRequestBehavior.AllowGet);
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