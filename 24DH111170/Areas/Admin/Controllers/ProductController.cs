using System;
using System.IO;
using System.Linq;
using System.Net;
using System.Web;
using System.Web.Mvc;
using _24DH111170.Models;
using PagedList;
using System.Data.Entity;

namespace _24DH111170.Areas.Admin.Controllers
{
    public class ProductController : Controller
    {
        private MyStoreEntities db = new MyStoreEntities();

        public ActionResult Index(string searchString, string sortOrder, int? page)
        {
            var products = db.Products.Include(p => p.Category).AsQueryable();

            if (!string.IsNullOrEmpty(searchString))
            {
                products = products.Where(p => p.ProductName.Contains(searchString));
            }

            ViewBag.CurrentSort = sortOrder;

            switch (sortOrder)
            {
                case "name_asc":
                    products = products.OrderBy(p => p.ProductName);
                    break;
                case "name_desc":
                    products = products.OrderByDescending(p => p.ProductName);
                    break;
                case "price_asc":
                    products = products.OrderBy(p => p.ProductPrice);
                    break;
                case "price_desc":
                    products = products.OrderByDescending(p => p.ProductPrice);
                    break;
                default:
                    products = products.OrderBy(p => p.ProductID);
                    break;
            }

            int pageSize = 5;
            int pageNumber = (page ?? 1);
            return View(products.ToPagedList(pageNumber, pageSize));
        }

        public ActionResult Create()
        {
            ViewBag.CategoryID = new SelectList(db.Categories, "CategoryID", "CategoryName");
            return View(new Product());
        }

        [HttpPost]
        public ActionResult Create(Product product, HttpPostedFileBase ProductImageFile)
        {
            if (ProductImageFile != null && ProductImageFile.ContentLength > 0)
            {
                string ext = Path.GetExtension(ProductImageFile.FileName);
                string fileName = $"{Guid.NewGuid()}{ext}";
                string path = Path.Combine(Server.MapPath("~/Content/images"), fileName);
                ProductImageFile.SaveAs(path);
                product.ProductImage = fileName;
            }

            db.Products.Add(product);
            db.SaveChanges();
            return RedirectToAction("Index");
        }

        public ActionResult Edit(int? id)
        {
            if (id == null) return new HttpStatusCodeResult(HttpStatusCode.BadRequest);

            Product product = db.Products.Find(id);
            if (product == null) return HttpNotFound();

            ViewBag.CategoryID = new SelectList(db.Categories, "CategoryID", "CategoryName", product.CategoryID);

            return View(product);
        }


        [HttpPost]
        public ActionResult Edit(Product product, HttpPostedFileBase ProductImageFile)
        {
            if (product == null || product.ProductID == 0)
                return new HttpStatusCodeResult(HttpStatusCode.BadRequest);

            var existingProduct = db.Products.Find(product.ProductID);
            if (existingProduct == null)
                return HttpNotFound();

            existingProduct.ProductName = product.ProductName;
            existingProduct.ProductPrice = product.ProductPrice;
            existingProduct.ProductDecription = product.ProductDecription;
            existingProduct.CategoryID = product.CategoryID;

            if (ProductImageFile != null && ProductImageFile.ContentLength > 0)
            {
                if (!string.IsNullOrEmpty(existingProduct.ProductImage))
                {
                    string oldPath = Path.Combine(Server.MapPath("~/Content/images"), existingProduct.ProductImage);
                    if (System.IO.File.Exists(oldPath))
                        System.IO.File.Delete(oldPath);
                }

                string ext = Path.GetExtension(ProductImageFile.FileName);
                string fileName = $"{Guid.NewGuid()}{ext}";
                string path = Path.Combine(Server.MapPath("~/Content/images"), fileName);
                ProductImageFile.SaveAs(path);
                existingProduct.ProductImage = fileName;
            }

            db.SaveChanges();
            return RedirectToAction("Index");
        }

        public ActionResult Delete(int? id)
        {
            if (id == null)
                return new HttpStatusCodeResult(HttpStatusCode.BadRequest);

            Product product = db.Products.Find(id);
            if (product == null)
                return HttpNotFound();

            return View(product);
        }

        [HttpPost]
        public ActionResult DeleteConfirmed(int ProductID)
        {
            Product product = db.Products.Find(ProductID);
            if (product != null)
            {
                if (!string.IsNullOrEmpty(product.ProductImage))
                {
                    string path = Path.Combine(Server.MapPath("~/Content/images"), product.ProductImage);
                    if (System.IO.File.Exists(path))
                    {
                        System.IO.File.Delete(path);
                    }
                }
                db.Products.Remove(product);
                db.SaveChanges();
            }
            return RedirectToAction("Index");
        }

        protected override void Dispose(bool disposing)
        {
            if (disposing) db.Dispose();
            base.Dispose(disposing);
        }
    }
}
