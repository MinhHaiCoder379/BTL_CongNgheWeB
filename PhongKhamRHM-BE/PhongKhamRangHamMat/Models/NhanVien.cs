namespace PhongKhamRangHamMat.Models;

public class NhanVien
{
    public int Id { get; set; }
    public string MaNhanVien { get; set; } = string.Empty;
    public string HoTen { get; set; } = string.Empty;
    public string? SoDienThoai { get; set; }
    public string? Email { get; set; }
    public DateTime? NgayVaoLam { get; set; }

    public TaiKhoan? TaiKhoan { get; set; }
}

