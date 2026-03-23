namespace PhongKhamRangHamMat.Models;

public class DonThuoc
{
    public int Id { get; set; }
    public int PhieuKhamId { get; set; }
    public DateTime NgayKe { get; set; }
    public string? GhiChu { get; set; }

    public PhieuKham PhieuKham { get; set; } = null!;
    public ICollection<ChiTietDonThuoc> ChiTietDonThuocList { get; set; } = new List<ChiTietDonThuoc>();
}

