using System.ComponentModel.DataAnnotations;

namespace _24DH111170.Models
{
    [MetadataType(typeof(OrderDetailMetadata))]
    public partial class OrderDetail
    {
    }

    public class OrderDetailMetadata
    {
        [Key]
        public int ID { get; set; }

        [Display(Name = "Sản phẩm")]
        public int ProductID { get; set; }

        [Display(Name = "Đơn hàng")]
        public int OrderID { get; set; }

        [Required]
        [Display(Name = "Số lượng")]
        [Range(1, int.MaxValue, ErrorMessage = "Số lượng phải lớn hơn 0")]
        public int Quantity { get; set; }

        [Display(Name = "Đơn giá")]
        [DataType(DataType.Currency)]
        public decimal UnitPrice { get; set; }
    }
}
