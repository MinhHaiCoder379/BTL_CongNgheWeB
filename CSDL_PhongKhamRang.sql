-- =============================================
-- Script tạo database Phòng Khám Răng Hàm Mặt

-- =============================================

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'CSDL_PhongKhamRang')
    CREATE DATABASE CSDL_PhongKhamRang;
GO

USE CSDL_PhongKhamRang;
GO

-- Bảng Nhân viên
IF OBJECT_ID('dbo.NhanVien', 'U') IS NULL
CREATE TABLE dbo.NhanVien (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    MaNhanVien NVARCHAR(50) NOT NULL UNIQUE,
    HoTen NVARCHAR(200) NOT NULL,
    SoDienThoai NVARCHAR(20) NULL,
    Email NVARCHAR(100) NULL,
    NgayVaoLam DATE NULL
);

-- Bảng Bác sĩ
IF OBJECT_ID('dbo.BacSi', 'U') IS NULL
CREATE TABLE dbo.BacSi (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    MaBacSi NVARCHAR(50) NOT NULL UNIQUE,
    HoTen NVARCHAR(200) NOT NULL,
    SoDienThoai NVARCHAR(20) NULL,
    ChuyenMon NVARCHAR(200) NULL
);

-- Bảng Tài khoản (liên kết NhanVien hoặc BacSi, VaiTro: 0=Staff, 1=Owner)
IF OBJECT_ID('dbo.TaiKhoan', 'U') IS NULL
CREATE TABLE dbo.TaiKhoan (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    TenDangNhap NVARCHAR(100) NOT NULL UNIQUE,
    MatKhauHash NVARCHAR(500) NOT NULL,
    VaiTro INT NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    NhanVienId INT NULL,
    BacSiId INT NULL,
    CONSTRAINT FK_TaiKhoan_NhanVien FOREIGN KEY (NhanVienId) REFERENCES dbo.NhanVien(Id),
    CONSTRAINT FK_TaiKhoan_BacSi FOREIGN KEY (BacSiId) REFERENCES dbo.BacSi(Id)
);

-- Bảng Bệnh nhân
IF OBJECT_ID('dbo.BenhNhan', 'U') IS NULL
CREATE TABLE dbo.BenhNhan (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    MaBenhNhan NVARCHAR(50) NOT NULL UNIQUE,
    HoTen NVARCHAR(200) NOT NULL,
    SoDienThoai NVARCHAR(20) NULL,
    Email NVARCHAR(100) NULL,
    DiaChi NVARCHAR(500) NULL,
    NgaySinh DATE NULL,
    GhiChu NVARCHAR(MAX) NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);

-- Bảng Lịch hẹn (TrangThai: 0=Chờ, 1=Đang khám, 2=Đã khám, 3=Hủy)
IF OBJECT_ID('dbo.LichHen', 'U') IS NULL
CREATE TABLE dbo.LichHen (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    BenhNhanId INT NOT NULL,
    BacSiId INT NOT NULL,
    NgayGio DATETIME2 NOT NULL,
    MoTaDichVu NVARCHAR(500) NULL,
    TrangThai INT NOT NULL DEFAULT 0,
    GhiChu NVARCHAR(MAX) NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT FK_LichHen_BenhNhan FOREIGN KEY (BenhNhanId) REFERENCES dbo.BenhNhan(Id),
    CONSTRAINT FK_LichHen_BacSi FOREIGN KEY (BacSiId) REFERENCES dbo.BacSi(Id)
);

-- Bảng Hóa đơn (TrangThaiThanhToan: 0=Chưa, 1=Một phần, 2=Đã TT)
IF OBJECT_ID('dbo.HoaDon', 'U') IS NULL
CREATE TABLE dbo.HoaDon (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    MaHoaDon NVARCHAR(50) NOT NULL UNIQUE,
    BenhNhanId INT NOT NULL,
    NgayLap DATETIME2 NOT NULL,
    TongTien DECIMAL(18,2) NOT NULL DEFAULT 0,
    DaThanhToan DECIMAL(18,2) NOT NULL DEFAULT 0,
    TrangThaiThanhToan INT NOT NULL DEFAULT 0,
    GhiChu NVARCHAR(MAX) NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT FK_HoaDon_BenhNhan FOREIGN KEY (BenhNhanId) REFERENCES dbo.BenhNhan(Id)
);

-- Bảng Chi tiết hóa đơn
IF OBJECT_ID('dbo.ChiTietHoaDon', 'U') IS NULL
CREATE TABLE dbo.ChiTietHoaDon (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    HoaDonId INT NOT NULL,
    TenDichVuVatTu NVARCHAR(200) NOT NULL,
    SoLuong INT NOT NULL DEFAULT 1,
    DonGia DECIMAL(18,2) NOT NULL,
    CONSTRAINT FK_ChiTietHoaDon_HoaDon FOREIGN KEY (HoaDonId) REFERENCES dbo.HoaDon(Id) ON DELETE CASCADE
);

-- Bảng Phiếu khám
IF OBJECT_ID('dbo.PhieuKham', 'U') IS NULL
CREATE TABLE dbo.PhieuKham (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    BenhNhanId INT NOT NULL,
    BacSiId INT NOT NULL,
    LichHenId INT NULL,
    NgayKham DATETIME2 NOT NULL,
    TrieuChung NVARCHAR(MAX) NULL,
    ChanDoan NVARCHAR(MAX) NULL,
    KetLuan NVARCHAR(MAX) NULL,
    GhiChu NVARCHAR(MAX) NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT FK_PhieuKham_BenhNhan FOREIGN KEY (BenhNhanId) REFERENCES dbo.BenhNhan(Id),
    CONSTRAINT FK_PhieuKham_BacSi FOREIGN KEY (BacSiId) REFERENCES dbo.BacSi(Id),
    CONSTRAINT FK_PhieuKham_LichHen FOREIGN KEY (LichHenId) REFERENCES dbo.LichHen(Id)
);

-- Bảng Đơn thuốc
IF OBJECT_ID('dbo.DonThuoc', 'U') IS NULL
CREATE TABLE dbo.DonThuoc (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    PhieuKhamId INT NOT NULL,
    NgayKe DATETIME2 NOT NULL,
    GhiChu NVARCHAR(MAX) NULL,
    CONSTRAINT FK_DonThuoc_PhieuKham FOREIGN KEY (PhieuKhamId) REFERENCES dbo.PhieuKham(Id) ON DELETE CASCADE
);

-- Bảng Chi tiết đơn thuốc
IF OBJECT_ID('dbo.ChiTietDonThuoc', 'U') IS NULL
CREATE TABLE dbo.ChiTietDonThuoc (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    DonThuocId INT NOT NULL,
    TenThuoc NVARCHAR(200) NOT NULL,
    SoLuong INT NOT NULL,
    DonVi NVARCHAR(50) NULL,
    CachDung NVARCHAR(500) NULL,
    CONSTRAINT FK_ChiTietDonThuoc_DonThuoc FOREIGN KEY (DonThuocId) REFERENCES dbo.DonThuoc(Id) ON DELETE CASCADE
);

-- Index hỗ trợ tra cứu (chỉ tạo nếu chưa có)
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_LichHen_NgayGio' AND object_id = OBJECT_ID('dbo.LichHen'))
    CREATE NONCLUSTERED INDEX IX_LichHen_NgayGio ON dbo.LichHen(NgayGio);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_HoaDon_BenhNhanId' AND object_id = OBJECT_ID('dbo.HoaDon'))
    CREATE NONCLUSTERED INDEX IX_HoaDon_BenhNhanId ON dbo.HoaDon(BenhNhanId);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_HoaDon_NgayLap' AND object_id = OBJECT_ID('dbo.HoaDon'))
    CREATE NONCLUSTERED INDEX IX_HoaDon_NgayLap ON dbo.HoaDon(NgayLap);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_PhieuKham_BenhNhanId' AND object_id = OBJECT_ID('dbo.PhieuKham'))
    CREATE NONCLUSTERED INDEX IX_PhieuKham_BenhNhanId ON dbo.PhieuKham(BenhNhanId);

PRINT N'Đã tạo xong database CSDL_PhongKhamRang và các bảng.';
GO

-- DichVu (danh mục dịch vụ & giá)
IF OBJECT_ID('dbo.DichVu', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.DichVu (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        MaDichVu NVARCHAR(50) NOT NULL UNIQUE,
        Ten NVARCHAR(200) NOT NULL,
        MoTa NVARCHAR(MAX) NULL,
        Gia DECIMAL(18,2) NOT NULL DEFAULT 0,
        Active BIT NOT NULL DEFAULT 1,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
END
GO

-- Cột mở rộng LichHen: thời lượng slot + liên kết dịch vụ
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.LichHen') AND name = 'ThoiLuongPhut')
    ALTER TABLE dbo.LichHen ADD ThoiLuongPhut INT NOT NULL CONSTRAINT DF_LichHen_ThoiLuongPhut DEFAULT (30);
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.LichHen') AND name = 'DichVuId')
    ALTER TABLE dbo.LichHen ADD DichVuId INT NULL;
GO


IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_LichHen_DichVu')
    ALTER TABLE dbo.LichHen ADD CONSTRAINT FK_LichHen_DichVu
        FOREIGN KEY (DichVuId) REFERENCES dbo.DichVu(Id);
GO

-- SoDoRang + ChiTietSoDoRang
IF OBJECT_ID('dbo.SoDoRang', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.SoDoRang (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        BenhNhanId INT NOT NULL,
        PhieuKhamId INT NULL,
        BacSiId INT NULL,
        NgayGhi DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        GhiChu NVARCHAR(MAX) NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_SoDoRang_BenhNhan')
    ALTER TABLE dbo.SoDoRang ADD CONSTRAINT FK_SoDoRang_BenhNhan
        FOREIGN KEY (BenhNhanId) REFERENCES dbo.BenhNhan(Id);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_SoDoRang_PhieuKham')
    ALTER TABLE dbo.SoDoRang ADD CONSTRAINT FK_SoDoRang_PhieuKham
        FOREIGN KEY (PhieuKhamId) REFERENCES dbo.PhieuKham(Id);
GO
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_SoDoRang_BacSi')
    ALTER TABLE dbo.SoDoRang ADD CONSTRAINT FK_SoDoRang_BacSi
        FOREIGN KEY (BacSiId) REFERENCES dbo.BacSi(Id);
GO

IF OBJECT_ID('dbo.ChiTietSoDoRang', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.ChiTietSoDoRang (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        SoDoRangId INT NOT NULL,
        MaRang INT NOT NULL, -- FDI: 11-48
        TrangThai NVARCHAR(50) NOT NULL,
        MoTa NVARCHAR(500) NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_ChiTietSoDoRang_SoDoRang')
    ALTER TABLE dbo.ChiTietSoDoRang ADD CONSTRAINT FK_ChiTietSoDoRang_SoDoRang
        FOREIGN KEY (SoDoRangId) REFERENCES dbo.SoDoRang(Id) ON DELETE CASCADE;
GO

-- PhacDoDieuTri + BuocPhacDo
IF OBJECT_ID('dbo.PhacDoDieuTri', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.PhacDoDieuTri (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        PhieuKhamId INT NOT NULL,
        TrangThai NVARCHAR(50) NOT NULL DEFAULT N'Đang thực hiện',
        GhiChu NVARCHAR(MAX) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_PhacDoDieuTri_PhieuKham')
    ALTER TABLE dbo.PhacDoDieuTri ADD CONSTRAINT FK_PhacDoDieuTri_PhieuKham
        FOREIGN KEY (PhieuKhamId) REFERENCES dbo.PhieuKham(Id) ON DELETE CASCADE;
GO

IF OBJECT_ID('dbo.BuocPhacDo', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.BuocPhacDo (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        PhacDoDieuTriId INT NOT NULL,
        ThuTu INT NOT NULL,
        MoTa NVARCHAR(MAX) NOT NULL,
        NgayThucHien DATETIME2 NULL,
        VatTuTieuHaoJson NVARCHAR(MAX) NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_BuocPhacDo_PhacDo')
    ALTER TABLE dbo.BuocPhacDo ADD CONSTRAINT FK_BuocPhacDo_PhacDo
        FOREIGN KEY (PhacDoDieuTriId) REFERENCES dbo.PhacDoDieuTri(Id) ON DELETE CASCADE;
GO

-- Dữ liệu mẫu dịch vụ (chỉ insert nếu chưa có)
IF NOT EXISTS (SELECT 1 FROM dbo.DichVu WHERE MaDichVu = N'DV_KHAM_TQ')
    INSERT INTO dbo.DichVu (MaDichVu, Ten, MoTa, Gia, Active) VALUES
    (N'DV_KHAM_TQ', N'Khám tổng quát', N'Khám và tư vấn', 200000, 1),
    (N'DV_NHO_RANG', N'Nhổ răng', N'Nhổ răng khôn / răng hư', 500000, 1),
    (N'DV_TAY_TRANG', N'Tẩy trắng răng', N'Tẩy trắng tại phòng', 2500000, 1);

PRINT N'Đã áp dụng Schema_TamDuc_Extensions.';
GO

