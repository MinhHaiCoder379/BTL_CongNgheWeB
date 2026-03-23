namespace PhongKhamRangHamMat.Models;

public class BenhNhan
{
    public int Id { get; set; }
    public string MaBenhNhan { get; set; } = string.Empty;
    public string HoTen { get; set; } = string.Empty;
    public string? SoDienThoai { get; set; }
    public string? Email { get; set; }
    public string? DiaChi { get; set; }
    public DateTime? NgaySinh { get; set; }
    public string? GhiChu { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<LichHen> LichHenList { get; set; } = new List<LichHen>();
    public ICollection<HoaDon> HoaDonList { get; set; } = new List<HoaDon>();
    public ICollection<PhieuKham> PhieuKhamList { get; set; } = new List<PhieuKham>();
}

