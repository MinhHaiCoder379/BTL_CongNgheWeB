using System.ComponentModel.DataAnnotations.Schema;
using PhongKhamRangHamMat.Models.Enums;

namespace PhongKhamRangHamMat.Models;

public class HoaDon
{
    public int Id { get; set; }
    public string MaHoaDon { get; set; } = string.Empty;
    public int BenhNhanId { get; set; }
    public DateTime NgayLap { get; set; }
    public decimal TongTien { get; set; }
    public decimal DaThanhToan { get; set; }

    [NotMapped]
    public decimal ConNo => TongTien - DaThanhToan;

    public TrangThaiThanhToan TrangThaiThanhToan { get; set; }
    public string? GhiChu { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public BenhNhan BenhNhan { get; set; } = null!;
    public ICollection<ChiTietHoaDon> ChiTietHoaDonList { get; set; } = new List<ChiTietHoaDon>();
}

