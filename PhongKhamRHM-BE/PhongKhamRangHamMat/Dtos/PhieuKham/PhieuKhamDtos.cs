namespace PhongKhamRangHamMat.Dtos.PhieuKham;

public record PhieuKhamDto(
    int Id,
    int BenhNhanId,
    int BacSiId,
    int? LichHenId,
    DateTime NgayKham,
    string? TrieuChung,
    string? ChanDoan,
    string? KetLuan,
    string? GhiChu,
    DateTime CreatedAt
);

public record CreatePhieuKhamRequest(
    int BenhNhanId,
    int BacSiId,
    int? LichHenId,
    DateTime NgayKham,
    string? TrieuChung,
    string? ChanDoan,
    string? KetLuan,
    string? GhiChu
);

public record UpdatePhieuKhamRequest(
    DateTime NgayKham,
    string? TrieuChung,
    string? ChanDoan,
    string? KetLuan,
    string? GhiChu
);

