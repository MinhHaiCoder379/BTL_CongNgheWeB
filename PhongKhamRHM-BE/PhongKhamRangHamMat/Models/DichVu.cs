namespace PhongKhamRangHamMat.Models;

public class DichVu
{
    public int Id { get; set; }
    public string MaDichVu { get; set; } = string.Empty;
    public string Ten { get; set; } = string.Empty;
    public string? MoTa { get; set; }
    public decimal Gia { get; set; }
    public bool Active { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<LichHen> LichHenList { get; set; } = new List<LichHen>();
}
