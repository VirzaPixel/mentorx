# Swagger API Documentation - PKL Backend

## Overview
API documentation untuk Sistem PKL (Praktik Kerja Lapangan) menggunakan Swagger/OpenAPI.

## Accessing Swagger UI

Setelah server berjalan, akses Swagger UI di:
```
http://localhost:8080/swagger/index.html
```

## Base URL
```
http://localhost:8080
```

## Authentication

API ini menggunakan JWT Bearer Token authentication untuk endpoints yang memerlukan autentikasi.

### Cara Menggunakan Authentication di Swagger UI:

1. **Login terlebih dahulu**:
   - Gunakan endpoint `POST /api/auth/login`
   - Input email dan password
   - Copy token dari response

2. **Authorize di Swagger UI**:
   - Klik tombol **"Authorize"** di pojok kanan atas
   - Masukkan: `Bearer <your-token-here>`
   - Klik **"Authorize"**
   - Klik **"Close"**

3. **Test Protected Endpoints**:
   - Sekarang Anda bisa test semua protected endpoints
   - Token akan otomatis disertakan di setiap request

## API Groups

### 1. Public Routes
- `GET /` - Health check
- `GET /api/attendances/photo/{id}` - Get attendance photo
- `GET /api/reports/daily/photo/{id}` - Get daily report photo
- `GET /api/profile/signature/{id}` - Get signature by ID

### 2. Auth
- `POST /api/auth/login` - User login (guru/siswa)

### 3. Profile (Shared - Guru & Siswa)
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update profile (supports multipart/form-data)
- `GET /api/profile/signature` - Get user signature
- `GET /api/profile/photo` - Get profile photo

### 4. Schedules (Shared - Guru & Siswa)
- `GET /api/schedules` - Get weekly schedules

### 5. Guru Routes

#### Schedules Management
- `POST /api/guru/schedules` - Create schedule
- `PUT /api/guru/schedules/{id}` - Update schedule
- `DELETE /api/guru/schedules/{id}` - Delete schedule

#### Attendance Management
- `GET /api/guru/attendances` - Get all student attendances (with filters)

#### Daily Reports Management
- `GET /api/guru/reports/daily` - Get all student daily reports
- `POST /api/guru/reports/daily/{id}/grade` - Grade a daily report

#### Progress Tracking
- `GET /api/guru/progress` - Get student progress

#### Student Management
- `GET /api/guru/students` - Get all students
- `GET /api/guru/students/{id}` - Get student detail
- `POST /api/guru/students` - Create student
- `PUT /api/guru/students/{id}` - Update student
- `DELETE /api/guru/students/{id}` - Delete student

#### Major Management
- `GET /api/guru/majors` - Get all majors
- `POST /api/guru/majors` - Create major
- `PUT /api/guru/majors/{id}` - Update major
- `DELETE /api/guru/majors/{id}` - Delete major

### 6. Siswa Routes

#### My Attendance
- `GET /api/siswa/attendances/me` - Get my attendances
- `POST /api/siswa/attendances` - Create attendance (morning/afternoon)
- `PUT /api/siswa/attendances/{id}` - Update attendance
- `DELETE /api/siswa/attendances/{id}` - Delete attendance

#### My Daily Reports
- `GET /api/siswa/reports/daily/me` - Get my daily reports
- `POST /api/siswa/reports/daily` - Create daily report
- `PUT /api/siswa/reports/daily/{id}` - Update daily report
- `DELETE /api/siswa/reports/daily/{id}` - Delete daily report

#### My Progress
- `GET /api/siswa/progress/me` - Get my progress

### 7. Shared Routes
- `GET /api/reports/daily/{id}/grade` - Get daily report grade

## Attendance Rules

### Morning Attendance
- **Start Time**: 06:00
- **On Time**: 06:00 - 07:59 → Status: "Hadir"
- **Late**: 08:00 onwards → Status: "Telat"
- **Cannot check-in**: Before 06:00

### Afternoon Attendance
- **Start Time**: 12:00
- **On Time**: 12:00 - 13:59 → Status: "Hadir"
- **Late**: 14:00 onwards → Status: "Telat"
- **Cannot check-in**: Before 12:00

## Sample Request Examples

### Login
```json
POST /api/auth/login
{
  "email": "siswa@test.com",
  "password": "password123"
}
```

### Create Attendance (Siswa)
```
POST /api/siswa/attendances
Content-Type: multipart/form-data

type: morning / afternoon
photo: [file upload]
date: 2026-02-13 (optional, default: today)
notes: "Catatan absensi" (optional)
```

### Create Daily Report (Siswa)
```
POST /api/siswa/reports/daily
Content-Type: multipart/form-data

date: 2026-02-13 (optional)
activity: "Membuat dokumentasi API"
notes: "Catatan tambahan" (optional)
photo: [file upload] (optional)
```

### Grade Daily Report (Guru)
```json
POST /api/guru/reports/daily/{id}/grade
{
  "grade": "85",
  "feedback": "Good work!",
  "signature": "base64-encoded-signature" (optional)
}
```

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "error": "Error message description"
}
```

## File Upload Endpoints

Endpoints yang menerima file upload menggunakan `multipart/form-data`:
- `PUT /api/profile` - Profile photo & signature
- `POST /api/siswa/attendances` - Attendance photo
- `PUT /api/siswa/attendances/{id}` - Update attendance photos
- `POST /api/siswa/reports/daily` - Daily report photo
- `PUT /api/siswa/reports/daily/{id}` - Update daily report photo

## Regenerating Swagger Docs

Jika Anda membuat perubahan pada annotations, regenerate docs dengan:

```bash
swag init -g main.go --parseDependency --parseInternal
```

Atau jalankan script build jika tersedia:
```bash
./start.bat
```

## Technologies Used
- **Swagger/OpenAPI 2.0**
- **swaggo/swag** - Swagger generator for Go
- **swaggo/gin-swagger** - Gin middleware for Swagger UI
- **Gin Framework** - HTTP web framework

## Notes
- Semua endpoints protected memerlukan JWT token di header: `Authorization: Bearer <token>`
- Guru hanya bisa mengakses `/api/guru/*` routes
- Siswa hanya bisa mengakses `/api/siswa/*` routes
- Beberapa endpoints shared dapat diakses oleh keduanya (Profile, Schedules, dll)
- File photos disimpan sebagai BLOB di database SQLite
- Date format: `YYYY-MM-DD`
- Time format: `HH:mm` atau `HH:mm:ss`

## Support
Untuk pertanyaan atau issues, hubungi tim development.
