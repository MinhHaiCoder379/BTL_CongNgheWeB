-- Mở rộng schema cho Nha khoa Tâm Đức (chạy trên DB CSDL_PhongKhamRang)
USE CSDL_PhongKhamRang;
GO

-- Cột mở rộng LichHen: thời lượng slot + liên kết dịch vụ
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.LichHen') AND name = 'ThoiLuongPhut')
    ALTER TABLE dbo.LichHen ADD ThoiLuongPhut INT NOT NULL CONSTRAINT DF_LichHen_ThoiLuongPhut DEFAULT (30);
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.LichHen') AND name = 'DichVuId')
    ALTER TABLE dbo.LichHen ADD DichVuId INT NULL;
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
