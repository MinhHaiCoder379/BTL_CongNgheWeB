namespace PhongKhamRangHamMat.Dtos.DichVu;

public record DichVuDto(int Id, string MaDichVu, string Ten, string? MoTa, decimal Gia, bool Active);

public record CreateDichVuRequest(string MaDichVu, string Ten, string? MoTa, decimal Gia, bool Active);

public record UpdateDichVuRequest(string Ten, string? MoTa, decimal Gia, bool Active);
