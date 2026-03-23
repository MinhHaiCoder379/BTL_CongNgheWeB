namespace PhongKhamRangHamMat.Dtos.BacSi;

public record BacSiDto(
    int Id,
    string MaBacSi,
    string HoTen,
    string? SoDienThoai,
    string? ChuyenMon
);

public record CreateBacSiRequest(
    string MaBacSi,
    string HoTen,
    string? SoDienThoai,
    string? ChuyenMon
);

public record UpdateBacSiRequest(
    string HoTen,
    string? SoDienThoai,
    string? ChuyenMon
);

