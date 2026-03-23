namespace PhongKhamRangHamMat.Dtos.Public;

/// <summary>Khoảng thời gian đã có lịch (để hiển thị trên lịch công khai).</summary>
public record BusySlotDto(DateTime Start, DateTime End);

/// <summary>Đặt lịch khách hàng — không cần đăng nhập; tạo/tìm bệnh nhân theo SĐT.</summary>
public record PublicDatLichRequest(
    string HoTen,
    string SoDienThoai,
    string? Email,
    int BacSiId,
    int? DichVuId,
    DateTime NgayGio,
    int ThoiLuongPhut,
    string? GhiChu
);
