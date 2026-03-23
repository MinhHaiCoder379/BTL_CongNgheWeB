using PhongKhamRangHamMat.Models.Enums;

namespace PhongKhamRangHamMat.Dtos.LichHen;

public record LichHenDto(
    int Id,
    int BenhNhanId,
    int BacSiId,
    int? DichVuId,
    DateTime NgayGio,
    int ThoiLuongPhut,
    string? MoTaDichVu,
    TrangThaiLichHen TrangThai,
    string? GhiChu,
    DateTime CreatedAt
);

public record CreateLichHenRequest(
    int BenhNhanId,
    int BacSiId,
    int? DichVuId,
    DateTime NgayGio,
    int ThoiLuongPhut,
    string? MoTaDichVu,
    string? GhiChu
);

public record UpdateLichHenRequest(
    int? DichVuId,
    DateTime NgayGio,
    int ThoiLuongPhut,
    string? MoTaDichVu,
    TrangThaiLichHen TrangThai,
    string? GhiChu
);

