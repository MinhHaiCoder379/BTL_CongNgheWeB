namespace PhongKhamRangHamMat.Models;

/// <summary>Chi tiết 1 răng theo ký hiệu FDI (11–48).</summary>
public class ChiTietSoDoRang
{
    public int Id { get; set; }
    public int SoDoRangId { get; set; }
    /// <summary>FDI tooth number, ví dụ 11, 36</summary>
    public int MaRang { get; set; }
    public string TrangThai { get; set; } = string.Empty;
    public string? MoTa { get; set; }

    public SoDoRang SoDoRang { get; set; } = null!;
}
