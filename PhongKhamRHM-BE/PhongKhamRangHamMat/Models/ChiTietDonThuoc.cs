namespace PhongKhamRangHamMat.Models;

public class ChiTietDonThuoc
{
    public int Id { get; set; }
    public int DonThuocId { get; set; }
    public string TenThuoc { get; set; } = string.Empty;
    public int SoLuong { get; set; }
    public string? DonVi { get; set; }
    public string? CachDung { get; set; }

    public DonThuoc DonThuoc { get; set; } = null!;
}

