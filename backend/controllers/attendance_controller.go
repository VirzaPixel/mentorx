package controllers

import (
	"errors"
	"fmt"
	"io"
	"net/http"
	"strconv"
	"time"

	"pkl-backend/config"
	"pkl-backend/dto"
	"pkl-backend/models"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// GetAttendances godoc
// @Summary Get all attendances (Guru)
// @Description Mendapatkan semua data absensi (hanya untuk guru)
// @Tags Attendance
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param user_id query string false "Filter by user ID"
// @Param date query string false "Filter by date (YYYY-MM-DD)"
// @Success 200 {object} gin.H{success=bool,data=[]dto.AttendanceResponse,count=int}
// @Failure 401 {object} map[string]string
// @Failure 403 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/guru/attendances [get]

// GetMyAttendances godoc
// @Summary Get user's attendances
// @Description Mendapatkan daftar absensi milik user yang login
// @Tags Attendance
// @Accept json
// @Produce json
// @Security BearerAuth
// @Success 200 {object} gin.H{success=bool,data=[]dto.AttendanceResponse,count=int}
// @Failure 401 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/siswa/attendances/me [get]

// CreateAttendance godoc
// @Summary Create attendance
// @Description Membuat absensi baru
// @Tags Attendance
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body dto.AttendanceCreateRequest true "Attendance data"
// @Success 201 {object} gin.H{success=bool,message=string,data=dto.AttendanceResponse}
// @Failure 400 {object} map[string]string
// @Failure 401 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/siswa/attendances [post]

// UpdateAttendance godoc
// @Summary Update attendance
// @Description Mengupdate data absensi
// @Tags Attendance
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path string true "Attendance ID"
// @Param request body dto.AttendanceUpdateRequest true "Update data"
// @Success 200 {object} gin.H{success=bool,message=string,data=dto.AttendanceResponse}
// @Failure 400 {object} map[string]string
// @Failure 401 {object} map[string]string
// @Failure 403 {object} map[string]string
// @Failure 404 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/siswa/attendances/{id} [put]

// DeleteAttendance godoc
// @Summary Delete attendance
// @Description Menghapus data absensi
// @Tags Attendance
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path string true "Attendance ID"
// @Success 200 {object} gin.H{success=bool,message=string}
// @Failure 401 {object} map[string]string
// @Failure 403 {object} map[string]string
// @Failure 404 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/siswa/attendances/{id} [delete]

// Helper to map model to DTO
func mapAttendanceToResponse(a models.Attendance) dto.AttendanceResponse {
	// Use full_name if available, otherwise fallback to username
	displayName := a.User.FullName
	if displayName == "" {
		displayName = a.User.Username
	}

	resp := dto.AttendanceResponse{
		ID:        a.ID,
		UserID:    a.UserID,
		FullName:  displayName, // Use displayName instead of direct FullName
		MajorName: a.Major.Name,
		Date:      a.Date.Format("2006-01-02"), // YYYY-MM-DD
		Notes:     a.Notes,
		CreatedAt: a.CreatedAt,
		UpdatedAt: a.UpdatedAt,
		// Initialize empty strings for optional fields
		MorningCheckIn:    "",
		MorningStatus:     "",
		MorningPhotoURL:   "",
		AfternoonCheckIn:  "",
		AfternoonStatus:   "",
		AfternoonPhotoURL: "",
	}

	if a.MorningCheckIn != nil {
		resp.MorningCheckIn = a.MorningCheckIn.Format("15:04")
		resp.MorningStatus = a.MorningStatus
		if len(a.MorningPhoto) > 0 {
			resp.MorningPhotoURL = fmt.Sprintf("/api/attendances/photo/%d?type=morning", a.ID)
		}
	}

	if a.AfternoonCheckIn != nil {
		resp.AfternoonCheckIn = a.AfternoonCheckIn.Format("15:04")
		resp.AfternoonStatus = a.AfternoonStatus
		if len(a.AfternoonPhoto) > 0 {
			resp.AfternoonPhotoURL = fmt.Sprintf("/api/attendances/photo/%d?type=afternoon", a.ID)
		}
	}

	return resp
}

func GetAttendances(c *gin.Context) {
	var attendances []models.Attendance
	query := config.DB.Preload("User").Preload("Major").
		Joins("JOIN users ON users.id = attendances.user_id").
		Where("users.role = ?", "siswa") // Only show attendance from students

	// Filter by user_id
	if studentID := c.Query("user_id"); studentID != "" {
		id, _ := strconv.ParseUint(studentID, 10, 64)
		query = query.Where("attendances.user_id = ?", id)
	}

	// Filter by date
	if date := c.Query("date"); date != "" {
		query = query.Where("DATE(attendances.date) = DATE(?)", date)
	}

	// Filter by date range
	if startDate := c.Query("start_date"); startDate != "" {
		query = query.Where("attendances.date >= ?", startDate)
	}
	if endDate := c.Query("end_date"); endDate != "" {
		query = query.Where("attendances.date <= ?", endDate)
	}

	// Filter by major
	if majorID := c.Query("major_id"); majorID != "" {
		id, _ := strconv.ParseUint(majorID, 10, 64)
		query = query.Where("attendances.major_id = ?", id)
	}

	if err := query.Order("date DESC").Find(&attendances).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil data absensi"})
		return
	}

	// Debug logging
	fmt.Printf("📊 [ATTENDANCE] Found %d records\n", len(attendances))
	if len(attendances) > 0 {
		fmt.Printf("🔍 [ATTENDANCE] First record - UserID: %d, User.FullName: %s, Major.Name: %s\n",
			attendances[0].UserID, attendances[0].User.FullName, attendances[0].Major.Name)
	}

	var responses []dto.AttendanceResponse
	for _, a := range attendances {
		responses = append(responses, mapAttendanceToResponse(a))
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    responses,
	})
}

// GET /attendances/me - Siswa: Get absensi sendiri
func GetMyAttendances(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var attendances []models.Attendance
	query := config.DB.Where("user_id = ?", userID)

	// Filter by date
	if date := c.Query("date"); date != "" {
		query = query.Where("DATE(date) = DATE(?)", date)
	}

	// Filter by month
	if month := c.Query("month"); month != "" {
		query = query.Where("DATE_FORMAT(date, '%Y-%m') = ?", month)
	}

	if err := query.Order("date DESC").Find(&attendances).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil data absensi"})
		return
	}

	var responses []dto.AttendanceResponse
	for _, a := range attendances {
		responses = append(responses, mapAttendanceToResponse(a))
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    responses,
	})
}

// POST /attendances - Siswa: Upload dokumentasi absen
// Param: type (morning/afternoon), photo, notes, date (optional)
func CreateAttendance(c *gin.Context) {
	userID, _ := c.Get("user_id")

	// Parse Multipart Form
	form, err := c.MultipartForm()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Gagal membaca data form"})
		return
	}

	attendanceType := ""
	if vals := form.Value["type"]; len(vals) > 0 {
		attendanceType = vals[0]
	}

	if attendanceType != "morning" && attendanceType != "afternoon" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tipe absensi harus 'morning' atau 'afternoon'"})
		return
	}

	// Get values from form
	dateStr := ""
	if vals := form.Value["date"]; len(vals) > 0 {
		dateStr = vals[0]
	}
	notes := ""
	if vals := form.Value["notes"]; len(vals) > 0 {
		notes = vals[0]
	}

	// Parse date
	var date time.Time
	if dateStr != "" {
		// Try multiple formats including ISO8601
		formats := []string{
			"2006-01-02",
			time.RFC3339,
			"2006-01-02T15:04:05",
			"2006-01-02 15:04:05",
		}
		var parsed bool
		for _, f := range formats {
			if t, err := time.Parse(f, dateStr); err == nil {
				date = t
				parsed = true
				break
			}
		}
		if !parsed {
			// Try parsing as ISO8601 with fractional seconds manually if standard RFC3339 fails
			if t, err := time.Parse("2006-01-02T15:04:05.999999", dateStr); err == nil {
				date = t
				parsed = true
			}
		}

		// If still not parsed, fallback to now but log warning
		if !parsed {
			fmt.Printf("⚠️ Failed to parse date: %s, using current time\n", dateStr)
			date = time.Now()
		}
	} else {
		date = time.Now()
	}

	// Normalize date to YYYY-MM-DD in UTC to avoid timezone issues
	date = time.Date(date.Year(), date.Month(), date.Day(), 0, 0, 0, 0, time.UTC)

	// Handle Photo
	files := form.File["photo"]
	if len(files) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Foto harus diunggah"})
		return
	}
	file := files[0]
	f, err := file.Open()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal membuka foto"})
		return
	}
	defer f.Close()
	photoBytes, err := io.ReadAll(f)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal membaca foto"})
		return
	}

	// Check Logic Time
	currentTime := time.Now()

	status := "Hadir"
	hour := currentTime.Hour()

	if attendanceType == "morning" {
		// Morning Rule: 06:00 - 08:00 -> Hadir
		// < 06:00 -> Cannot checkin
		if hour < 6 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Absensi pagi belum dibuka (mulai 06:00)"})
			return
		}
		// >= 08:00 -> Telat
		if hour >= 8 {
			status = "Telat"
		}
	} else if attendanceType == "afternoon" {
		// Afternoon Rule: 12:00 - 14:00 -> Hadir
		// < 12:00 -> Cannot checkin
		if hour < 12 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Absensi sore belum dibuka (mulai 12:00)"})
			return
		}
		// >= 14:00 -> Telat
		if hour >= 14 {
			status = "Telat"
		}
	}

	uid := userID.(uint)

	// Find existing attendance for this day
	var attendance models.Attendance
	fmt.Printf("🔍 [ATTENDANCE] Searching for existing record: UserID=%d, Date=%v\n", uid, date)
	err = config.DB.Where("user_id = ? AND date = ?", uid, models.DateOnly{Time: date}).First(&attendance).Error

	isNew := false
	if err != nil {
		// Not found, create new
		if errors.Is(err, gorm.ErrRecordNotFound) {
			isNew = true
			fmt.Printf("📝 [ATTENDANCE] No existing record found, creating new\n")
		} else {
			// Other database error
			fmt.Printf("❌ [ATTENDANCE] Database error: %v\n", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil data absensi"})
			return
		}
	} else {
		fmt.Printf("✅ [ATTENDANCE] Found existing record ID=%d\n", attendance.ID)
	}

	if isNew {

		// Get user major
		var user models.User
		if err := config.DB.First(&user, uid).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil data user"})
			return
		}

		// Use MajorID if available, otherwise use 0 as default
		var majorID uint = 0
		if user.MajorID != nil {
			majorID = *user.MajorID
		} else {
			fmt.Printf("⚠️ [ATTENDANCE] User %d doesn't have MajorID, using default 0\n", uid)
		}

		attendance = models.Attendance{
			UserID:  uid,
			MajorID: majorID,
			Date:    models.DateOnly{Time: date},
		}
	}

	fmt.Printf("📝 [ATTENDANCE] Processing %s attendance for User %d\n", attendanceType, uid)

	// Update fields based on type
	if attendanceType == "morning" {
		if attendance.MorningCheckIn != nil && !isNew {
			c.JSON(http.StatusConflict, gin.H{"error": "Anda sudah absen pagi hari ini"})
			return
		}
		attendance.MorningCheckIn = &currentTime
		attendance.MorningStatus = status
		attendance.MorningPhoto = photoBytes
		fmt.Printf("✅ [ATTENDANCE] Morning data set: CheckIn=%v, Status=%s, PhotoSize=%d bytes\n",
			currentTime, status, len(photoBytes))
	} else {
		if attendance.AfternoonCheckIn != nil && !isNew {
			c.JSON(http.StatusConflict, gin.H{"error": "Anda sudah absen sore hari ini"})
			return
		}
		attendance.AfternoonCheckIn = &currentTime
		attendance.AfternoonStatus = status
		attendance.AfternoonPhoto = photoBytes
		fmt.Printf("✅ [ATTENDANCE] Afternoon data set: CheckIn=%v, Status=%s, PhotoSize=%d bytes\n",
			currentTime, status, len(photoBytes))
	}

	// Append notes
	if notes != "" {
		if attendance.Notes != "" {
			attendance.Notes += " | " + notes
		} else {
			attendance.Notes = notes
		}
	}

	fmt.Printf("💾 [ATTENDANCE] Attempting to save: ID=%d, UserID=%d, MajorID=%d, Date=%v, IsNew=%v\n",
		attendance.ID, attendance.UserID, attendance.MajorID, attendance.Date, isNew)

	if err := config.DB.Save(&attendance).Error; err != nil {
		fmt.Printf("❌ [ATTENDANCE] Database save error: %v\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menyimpan absensi"})
		return
	}

	fmt.Printf("✅ [ATTENDANCE] Successfully saved attendance ID=%d\n", attendance.ID)
	c.JSON(http.StatusCreated, dto.NewSuccessResponse(mapAttendanceToResponse(attendance), "Absensi berhasil"))
}

// PUT /attendances/{id} - Siswa: Update dokumentasi
func UpdateAttendance(c *gin.Context) {
	id := c.Param("id")
	userID, _ := c.Get("user_id")

	var attendance models.Attendance
	if err := config.DB.First(&attendance, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Absensi tidak ditemukan"})
		return
	}

	// Validate ownership
	if attendance.UserID != userID.(uint) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Akses ditolak"})
		return
	}

	// Helper function for multipart file
	getPhotoBytes := func(key string) []byte {
		file, err := c.FormFile(key)
		if err == nil {
			f, err := file.Open()
			if err == nil {
				defer f.Close()
				bytes, _ := io.ReadAll(f)
				return bytes
			}
		}
		return nil
	}

	updated := false

	// Update Notes
	if notes := c.PostForm("notes"); notes != "" {
		attendance.Notes = notes
		updated = true
	}

	// Update Morning Photo
	if bytes := getPhotoBytes("morning_photo"); bytes != nil {
		attendance.MorningPhoto = bytes
		updated = true
	}

	// Update Afternoon Photo
	if bytes := getPhotoBytes("afternoon_photo"); bytes != nil {
		attendance.AfternoonPhoto = bytes
		updated = true
	}

	// Optional: Handle Check-In times if sent (ignoring for now as it risks cheating, unless app requires it)
	// Mobile code sends morning_check_in / afternoon_check_in.
	// If needed, parse them (expecting HH:mm or RFC3339?)
	// Let's assume server time is authority for NEW checkins, but for updates (fixes), maybe?
	// For now, let's just stick to updating photos and notes to be safe.

	if updated {
		if err := config.DB.Save(&attendance).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal update absensi"})
			return
		}
	}

	c.JSON(http.StatusOK, dto.NewSuccessResponse(mapAttendanceToResponse(attendance), "Absensi berhasil diupdate"))
}

// GET /attendances/photo/{id} - Serve photo bytes
// Query: type=morning|afternoon (default: morning)
func GetAttendancePhoto(c *gin.Context) {
	id := c.Param("id")
	photoType := c.Query("type") // morning or afternoon

	var attendance models.Attendance
	if err := config.DB.First(&attendance, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Foto tidak ditemukan"})
		return
	}

	var photo []byte
	if photoType == "afternoon" {
		photo = attendance.AfternoonPhoto
	} else {
		photo = attendance.MorningPhoto
		// Fallback or explicit? Default to morning implies index 0 usually.
	}

	if len(photo) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Foto kosong"})
		return
	}

	c.Data(http.StatusOK, "image/jpeg", photo)
}

// DELETE /attendances/{id}
func DeleteAttendance(c *gin.Context) {
	id := c.Param("id")
	userID, _ := c.Get("user_id")

	var attendance models.Attendance
	if err := config.DB.First(&attendance, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Absensi tidak ditemukan"})
		return
	}

	// Validate ownership - users can only delete their own attendance
	if attendance.UserID != userID.(uint) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Akses ditolak"})
		return
	}

	// Photos are stored as bytes in DB, so they'll be deleted automatically with the record
	config.DB.Delete(&attendance)
	c.JSON(http.StatusOK, dto.NewSuccessResponse(nil, "Absensi berhasil dihapus"))
}
