# Database: CSDL_PhongKhamRang

## 1) Connection string

Thiết lập trong `appsettings.json` / `appsettings.Development.json`:

- `ConnectionStrings:DefaultConnection`

## 2) Mở rộng Tâm Đức (DichVu, ToothChart, Phác đồ, cột LichHen)

Chạy thêm: `Data/Scripts/Schema_TamDuc_Extensions.sql`  
(Tạo bảng `DichVu`, `SoDoRang`, `ChiTietSoDoRang`, `PhacDoDieuTri`, `BuocPhacDo`; thêm `ThoiLuongPhut`, `DichVuId` vào `LichHen`; seed dịch vụ mẫu.)

## 3) Tạo schema bằng script (khuyến nghị)

File script: `Data/Scripts/CreateSchema_CSDL_PhongKhamRang.sql`

- Script **KHÔNG tạo database**.
- Chỉ tạo bảng/index/foreign key **nếu chưa có** (chạy lại an toàn).

Chạy trong SSMS:

1. Chọn đúng database `CSDL_PhongKhamRang`.
2. Mở script và Execute.

## 4) EF Core migrations (tùy chọn)

Project dùng EF Core (SQL Server). Nếu muốn dùng migrations:

```powershell
cd "d:\Cao Hai\BTL_CongNgheWeB\PhongKhamRHM-BE\PhongKhamRangHamMat"
dotnet ef migrations add InitialCreate
dotnet ef database update
```

