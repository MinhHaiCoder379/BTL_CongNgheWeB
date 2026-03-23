using System.ComponentModel.DataAnnotations.Schema;

namespace PhongKhamRangHamMat.Models;

public class ChiTietHoaDon
{
    public int Id { get; set; }
    public int HoaDonId { get; set; }
    public string TenDichVuVatTu { get; set; } = string.Empty;
    public int SoLuong { get; set; } = 1;
    public decimal DonGia { get; set; }

    [NotMapped]
    public decimal ThanhTien => SoLuong * DonGia;

    public HoaDon HoaDon { get; set; } = null!;
}

