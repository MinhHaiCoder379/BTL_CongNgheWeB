namespace PhongKhamRangHamMat.Models;

public class BacSi
{
    public int Id { get; set; }
    public string MaBacSi { get; set; } = string.Empty;
    public string HoTen { get; set; } = string.Empty;
    public string? SoDienThoai { get; set; }
    public string? ChuyenMon { get; set; }

    public TaiKhoan? TaiKhoan { get; set; }

    public ICollection<LichHen> LichHenList { get; set; } = new List<LichHen>();
    public ICollection<PhieuKham> PhieuKhamList { get; set; } = new List<PhieuKham>();
}

