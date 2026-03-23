-- =============================================
-- Schema script cho database: CSDL_PhongKhamRang
-- KHÔNG tạo database. Chỉ tạo bảng/index nếu chưa có.
-- Chạy trực tiếp trong SSMS khi đang chọn DB CSDL_PhongKhamRang
-- =============================================

USE CSDL_PhongKhamRang;
GO

-- ======================
-- NhanVien
-- ======================
IF OBJECT_ID('dbo.NhanVien', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.NhanVien (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        MaNhanVien NVARCHAR(50) NOT NULL UNIQUE,
        HoTen NVARCHAR(200) NOT NULL,
        SoDienThoai NVARCHAR(20) NULL,
        Email NVARCHAR(100) NULL,
        NgayVaoLam DATETIME2 NULL
    );
END
GO

-- ======================
-- BacSi
-- ======================
IF OBJECT_ID('dbo.BacSi', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.BacSi (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        MaBacSi NVARCHAR(50) NOT NULL UNIQUE,
        HoTen NVARCHAR(200) NOT NULL,
        SoDienThoai NVARCHAR(20) NULL,
        ChuyenMon NVARCHAR(200) NULL
    );
END
GO

-- ======================
-- TaiKhoan (VaiTro: 0=Staff, 1=Owner)
-- ======================
IF OBJECT_ID('dbo.TaiKhoan', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.TaiKhoan (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        TenDangNhap NVARCHAR(100) NOT NULL UNIQUE,
        MatKhauHash NVARCHAR(500) NOT NULL,
        VaiTro INT NOT NULL,
        IsActive BIT NOT NULL DEFAULT 1,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        NhanVienId INT NULL,
        BacSiId INT NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_TaiKhoan_NhanVien')
    ALTER TABLE dbo.TaiKhoan ADD CONSTRAINT FK_TaiKhoan_NhanVien
        FOREIGN KEY (NhanVienId) REFERENCES dbo.NhanVien(Id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_TaiKhoan_BacSi')
    ALTER TABLE dbo.TaiKhoan ADD CONSTRAINT FK_TaiKhoan_BacSi
        FOREIGN KEY (BacSiId) REFERENCES dbo.BacSi(Id);
GO

-- ======================
-- BenhNhan
-- ======================
IF OBJECT_ID('dbo.BenhNhan', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.BenhNhan (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        MaBenhNhan NVARCHAR(50) NOT NULL UNIQUE,
        HoTen NVARCHAR(200) NOT NULL,
        SoDienThoai NVARCHAR(20) NULL,
        Email NVARCHAR(100) NULL,
        DiaChi NVARCHAR(500) NULL,
        NgaySinh DATETIME2 NULL,
        GhiChu NVARCHAR(MAX) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
END
GO

-- ======================
-- LichHen (TrangThai: 0=Cho,1=DangKham,2=DaKham,3=Huy)
-- ======================
IF OBJECT_ID('dbo.LichHen', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.LichHen (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        BenhNhanId INT NOT NULL,
        BacSiId INT NOT NULL,
        NgayGio DATETIME2 NOT NULL,
        MoTaDichVu NVARCHAR(500) NULL,
        TrangThai INT NOT NULL DEFAULT 0,
        GhiChu NVARCHAR(MAX) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_LichHen_BenhNhan')
    ALTER TABLE dbo.LichHen ADD CONSTRAINT FK_LichHen_BenhNhan
        FOREIGN KEY (BenhNhanId) REFERENCES dbo.BenhNhan(Id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_LichHen_BacSi')
    ALTER TABLE dbo.LichHen ADD CONSTRAINT FK_LichHen_BacSi
        FOREIGN KEY (BacSiId) REFERENCES dbo.BacSi(Id);
GO

-- ======================
-- HoaDon (TrangThaiThanhToan: 0=Chua,1=MotPhan,2=DaThanhToan)
-- ======================
IF OBJECT_ID('dbo.HoaDon', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.HoaDon (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        MaHoaDon NVARCHAR(50) NOT NULL UNIQUE,
        BenhNhanId INT NOT NULL,
        NgayLap DATETIME2 NOT NULL,
        TongTien DECIMAL(18,2) NOT NULL DEFAULT 0,
        DaThanhToan DECIMAL(18,2) NOT NULL DEFAULT 0,
        TrangThaiThanhToan INT NOT NULL DEFAULT 0,
        GhiChu NVARCHAR(MAX) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_HoaDon_BenhNhan')
    ALTER TABLE dbo.HoaDon ADD CONSTRAINT FK_HoaDon_BenhNhan
        FOREIGN KEY (BenhNhanId) REFERENCES dbo.BenhNhan(Id);
GO

-- ======================
-- ChiTietHoaDon
-- ======================
IF OBJECT_ID('dbo.ChiTietHoaDon', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.ChiTietHoaDon (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        HoaDonId INT NOT NULL,
        TenDichVuVatTu NVARCHAR(200) NOT NULL,
        SoLuong INT NOT NULL DEFAULT 1,
        DonGia DECIMAL(18,2) NOT NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_ChiTietHoaDon_HoaDon')
    ALTER TABLE dbo.ChiTietHoaDon ADD CONSTRAINT FK_ChiTietHoaDon_HoaDon
        FOREIGN KEY (HoaDonId) REFERENCES dbo.HoaDon(Id) ON DELETE CASCADE;
GO

-- ======================
-- PhieuKham
-- ======================
IF OBJECT_ID('dbo.PhieuKham', 'U') IS NULL
BEGIN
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
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_PhieuKham_BenhNhan')
    ALTER TABLE dbo.PhieuKham ADD CONSTRAINT FK_PhieuKham_BenhNhan
        FOREIGN KEY (BenhNhanId) REFERENCES dbo.BenhNhan(Id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_PhieuKham_BacSi')
    ALTER TABLE dbo.PhieuKham ADD CONSTRAINT FK_PhieuKham_BacSi
        FOREIGN KEY (BacSiId) REFERENCES dbo.BacSi(Id);
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_PhieuKham_LichHen')
    ALTER TABLE dbo.PhieuKham ADD CONSTRAINT FK_PhieuKham_LichHen
        FOREIGN KEY (LichHenId) REFERENCES dbo.LichHen(Id);
GO

-- ======================
-- DonThuoc
-- ======================
IF OBJECT_ID('dbo.DonThuoc', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.DonThuoc (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        PhieuKhamId INT NOT NULL,
        NgayKe DATETIME2 NOT NULL,
        GhiChu NVARCHAR(MAX) NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_DonThuoc_PhieuKham')
    ALTER TABLE dbo.DonThuoc ADD CONSTRAINT FK_DonThuoc_PhieuKham
        FOREIGN KEY (PhieuKhamId) REFERENCES dbo.PhieuKham(Id) ON DELETE CASCADE;
GO

-- ======================
-- ChiTietDonThuoc
-- ======================
IF OBJECT_ID('dbo.ChiTietDonThuoc', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.ChiTietDonThuoc (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        DonThuocId INT NOT NULL,
        TenThuoc NVARCHAR(200) NOT NULL,
        SoLuong INT NOT NULL,
        DonVi NVARCHAR(50) NULL,
        CachDung NVARCHAR(500) NULL
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_ChiTietDonThuoc_DonThuoc')
    ALTER TABLE dbo.ChiTietDonThuoc ADD CONSTRAINT FK_ChiTietDonThuoc_DonThuoc
        FOREIGN KEY (DonThuocId) REFERENCES dbo.DonThuoc(Id) ON DELETE CASCADE;
GO

-- ======================
-- Indexes (tạo nếu chưa có)
-- ======================
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_LichHen_NgayGio' AND object_id = OBJECT_ID('dbo.LichHen'))
    CREATE NONCLUSTERED INDEX IX_LichHen_NgayGio ON dbo.LichHen(NgayGio);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_HoaDon_BenhNhanId' AND object_id = OBJECT_ID('dbo.HoaDon'))
    CREATE NONCLUSTERED INDEX IX_HoaDon_BenhNhanId ON dbo.HoaDon(BenhNhanId);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_HoaDon_NgayLap' AND object_id = OBJECT_ID('dbo.HoaDon'))
    CREATE NONCLUSTERED INDEX IX_HoaDon_NgayLap ON dbo.HoaDon(NgayLap);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_PhieuKham_BenhNhanId' AND object_id = OBJECT_ID('dbo.PhieuKham'))
    CREATE NONCLUSTERED INDEX IX_PhieuKham_BenhNhanId ON dbo.PhieuKham(BenhNhanId);
GO

PRINT N'Đã đảm bảo schema cho CSDL_PhongKhamRang.';
GO

