using PhongKhamRangHamMat.Models.Enums;

namespace PhongKhamRangHamMat.Models;

public class TaiKhoan
{
    public int Id { get; set; }
    public string TenDangNhap { get; set; } = string.Empty;
    public string MatKhauHash { get; set; } = string.Empty;
    public VaiTro VaiTro { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public int? NhanVienId { get; set; }
    public NhanVien? NhanVien { get; set; }

    public int? BacSiId { get; set; }
    public BacSi? BacSi { get; set; }
}

