# PKL Backend API - Quick Start Guide

## 🚀 Akses Dokumentasi

### 1. Swagger UI (Recommended)
Swagger UI menyediakan interface interaktif untuk testing API:

**URL:** `http://localhost:8080/swagger/index.html`

**Fitur:**
- 📖 Dokumentasi lengkap semua endpoints
- 🧪 Test API langsung dari browser
- 🔐 Built-in authentication support
- 📝 Request/Response examples
- 🎨 Beautiful, interactive UI

### 2. Swagger JSON/YAML
Untuk import ke tools lain (Postman, Insomnia, dll):

- **JSON:** `http://localhost:8080/swagger/doc.json`
- **YAML:** `/docs/swagger.yaml`

### 3. Postman Collection
Import file berikut ke Postman:
```
docs/PKL_Backend_API.postman_collection.json
```

## 🔑 Quick Authentication Guide

### Step 1: Login
```bash
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "email": "siswa@test.com",
  "password": "password123"
}
```

### Step 2: Copy Token
Response akan berisi JWT token:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { ... }
}
```

### Step 3: Authorize in Swagger
1. Klik tombol **"Authorize"** 🔒 di Swagger UI
2. Input: `Bearer <your-token>`
3. Klik **"Authorize"** lalu **"Close"**

Sekarang Anda bisa test semua protected endpoints! ✅

## 📚 Dokumentasi Lengkap

Lihat file `SWAGGER_README.md` untuk dokumentasi lengkap yang mencakup:
- Semua endpoint groups
- Request/Response formats
- Authentication guide
- Attendance rules
- Sample requests
- Error handling

## 🛠️ Generate Swagger Docs

Jika Anda membuat perubahan pada annotations:

```bash
cd backend
swag init -g main.go --parseDependency --parseInternal
```

## 📋 API Overview

### Public Routes
- ✅ Health check
- 🖼️ Get photos & signatures

### Auth
- 🔐 Login (guru/siswa)

### Profile (Shared)
- 👤 Get/Update profile
- 🖼️ Photo & signature

### Schedules (Shared)
- 📅 View weekly schedules

### Guru Routes
- 📅 Schedule management
- 📊 Attendance monitoring
- 📝 Daily report grading
- 👨‍🎓 Student management
- 🎓 Major management
- 📈 Progress tracking

### Siswa Routes
- ✅ Attendance submission
- 📝 Daily reports
- 📈 Personal progress

## ⏰ Attendance Rules

### Morning (Pagi)
- ⏰ **06:00 - 07:59** → ✅ Hadir
- ⏰ **08:00+** → ⚠️ Telat
- ❌ **Before 06:00** → Belum dibuka

### Afternoon (Sore)
- ⏰ **12:00 - 13:59** → ✅ Hadir
- ⏰ **14:00+** → ⚠️ Telat
- ❌ **Before 12:00** → Belum dibuka

## 💡 Tips

1. **Use Swagger UI** untuk eksplor dan test API dengan mudah
2. **Import Postman Collection** untuk automated testing
3. **Check SWAGGER_README.md** untuk dokumentasi detail
4. **Regenerate docs** setelah update annotations

## 🔗 Useful Links

- Swagger UI: http://localhost:8080/swagger/index.html
- API Base URL: http://localhost:8080
- Health Check: http://localhost:8080/

## 📞 Support

Untuk pertanyaan atau issues, hubungi tim development.

---

**Happy Testing! 🎉**
