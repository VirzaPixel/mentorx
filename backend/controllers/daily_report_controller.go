package controllers

import (
	"fmt"
	"io"
	"net/http"
	"strconv"
	"time"

	"pkl-backend/config"
	"pkl-backend/dto"
	"pkl-backend/models"

	"github.com/gin-gonic/gin"
)

func GetDailyReports(c *gin.Context) {
	var reports []models.DailyReport
	query := config.DB.Preload("Grade").Preload("User").Preload("Major")

	// Filter by user_id
	if userID := c.Query("user_id"); userID != "" {
		id, _ := strconv.ParseUint(userID, 10, 64)
		query = query.Where("user_id = ?", id)
	}

	// Filter by date
	if date := c.Query("date"); date != "" {
		query = query.Where("DATE(date) = DATE(?)", date)
	}

	// Filter by status
	if status := c.Query("status"); status != "" {
		if status == "graded" {
			query = query.Where("EXISTS (SELECT 1 FROM daily_report_grades WHERE daily_report_id = daily_reports.id)")
		} else {
			query = query.Where("status = ?", status).Where("NOT EXISTS (SELECT 1 FROM daily_report_grades WHERE daily_report_id = daily_reports.id)")
		}
	}

	// Filter by major
	if majorID := c.Query("major_id"); majorID != "" {
		id, _ := strconv.ParseUint(majorID, 10, 64)
		query = query.Where("major_id = ?", id)
	}

	if err := query.Order("date DESC").Find(&reports).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil laporan harian"})
		return
	}

	response := make([]dto.DailyReportResponse, len(reports))
	for i, report := range reports {
		effectiveStatus := report.Status
		var gradeVal string
		if report.Grade != nil {
			effectiveStatus = "graded"
			gradeVal = report.Grade.Grade
		}

		photoURL := ""
		if len(report.Photo) > 0 {
			photoURL = fmt.Sprintf("/api/reports/daily/photo/%d", report.ID)
		}

		response[i] = dto.DailyReportResponse{
			ID:         report.ID,
			UserID:     report.UserID,
			FullName:   report.User.FullName, // Include full name
			Date:       report.Date.Format("2006-01-02"),
			Activities: report.Activities,
			Activity:   report.Activity,
			PhotoURL:   photoURL,
			Status:     effectiveStatus,
			Grade:      gradeVal,
			CreatedAt:  report.CreatedAt,
			UpdatedAt:  report.UpdatedAt,
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    response,
		"count":   len(reports),
	})
}

func GetMyDailyReports(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var reports []models.DailyReport
	query := config.DB.Where("user_id = ?", userID).Preload("Grade")

	// Filter by date
	if date := c.Query("date"); date != "" {
		query = query.Where("DATE(date) = DATE(?)", date)
	}

	if err := query.Order("date DESC").Find(&reports).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil laporan harian"})
		return
	}

	response := make([]dto.DailyReportResponse, len(reports))
	for i, report := range reports {
		effectiveStatus := report.Status
		var gradeVal string
		if report.Grade != nil {
			effectiveStatus = "graded"
			gradeVal = report.Grade.Grade
		}

		photoURL := ""
		if len(report.Photo) > 0 {
			photoURL = fmt.Sprintf("/api/reports/daily/photo/%d", report.ID)
		}
		response[i] = dto.DailyReportResponse{
			ID:         report.ID,
			UserID:     report.UserID,
			Date:       report.Date.Format("2006-01-02"),
			Activities: report.Activities,
			Activity:   report.Activity,
			PhotoURL:   photoURL,
			Status:     effectiveStatus,
			Grade:      gradeVal,
			CreatedAt:  report.CreatedAt,
			UpdatedAt:  report.UpdatedAt,
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    response,
		"count":   len(response),
	})
}

func CreateDailyReport(c *gin.Context) {
	userID, _ := c.Get("user_id")

	// Use PostForm for multipart/form-data support (for photo upload)
	dateStr := c.PostForm("date")
	activities := c.PostForm("activities")
	activity := c.PostForm("activity")

	if dateStr == "" || activities == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tanggal dan aktivitas harus diisi"})
		return
	}

	// Parse date
	var date time.Time
	formats := []string{
		"2006-01-02",
		"2006-01-02T15:04:05",
		"2006-01-02T15:04:05.000",
		"2006-01-02T15:04:05.000000",
		time.RFC3339,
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
		c.JSON(http.StatusBadRequest, gin.H{"error": "Format tanggal salah (gunakan YYYY-MM-DD atau ISO8601)"})
		return
	}

	// Check if report already exists for this date (ignoring time)
	var existingReport models.DailyReport
	uid, _ := userID.(uint)
	if err := config.DB.Where("user_id = ? AND DATE(date) = DATE(?)", uid, dateStr).First(&existingReport).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Sudah ada laporan untuk tanggal ini"})
		return
	}

	// Get user major
	var user models.User
	if err := config.DB.First(&user, uid).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User tidak ditemukan"})
		return
	}

	// Handle Photo Upload
	var photoBytes []byte
	file, err := c.FormFile("photo")
	if err == nil {
		f, err := file.Open()
		if err == nil {
			defer f.Close()
			photoBytes, _ = io.ReadAll(f)
		}
	}

	// Buat report
	report := models.DailyReport{
		UserID:     uid,
		Date:       date,
		Activities: activities,
		Activity:   activity,
		Photo:      photoBytes,
		Status:     "pending",
		CreatedAt:  time.Now(),
		UpdatedAt:  time.Now(),
	}

	// Jika user punya major, assign ke report
	if user.MajorID != nil {
		report.MajorID = user.MajorID
	}

	if err := config.DB.Create(&report).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":  "Gagal membuat laporan harian",
			"detail": err.Error(),
		})
		return
	}

	response := dto.DailyReportResponse{
		ID:         report.ID,
		UserID:     report.UserID,
		Date:       report.Date.Format("2006-01-02"),
		Activities: report.Activities,
		Activity:   report.Activity,
		Status:     report.Status,
		CreatedAt:  report.CreatedAt,
		UpdatedAt:  report.UpdatedAt,
	}

	if len(report.Photo) > 0 {
		response.PhotoURL = fmt.Sprintf("/api/reports/daily/photo/%d", report.ID)
	}

	c.JSON(http.StatusCreated, gin.H{
		"success": true,
		"message": "Laporan harian berhasil dibuat",
		"data":    response,
	})
}

// GET /reports/daily/photo/:id - Serve daily report photo
func GetDailyReportPhoto(c *gin.Context) {
	id := c.Param("id")
	var report models.DailyReport
	if err := config.DB.First(&report, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Laporan tidak ditemukan"})
		return
	}

	if len(report.Photo) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Foto tidak ditemukan"})
		return
	}

	c.Data(http.StatusOK, "image/jpeg", report.Photo)
}

func UpdateDailyReport(c *gin.Context) {
	id := c.Param("id")
	userID, _ := c.Get("user_id")

	activities := c.PostForm("activities")

	var report models.DailyReport
	if err := config.DB.First(&report, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Laporan tidak ditemukan"})
		return
	}

	// Check if user owns this report
	if report.UserID != userID.(uint) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Tidak memiliki akses untuk laporan ini"})
		return
	}

	// Check if report has been graded
	var grade models.DailyReportGrade
	if err := config.DB.Where("daily_report_id = ?", report.ID).First(&grade).Error; err == nil {
		c.JSON(http.StatusForbidden, gin.H{"error": "Laporan sudah dinilai dan tidak dapat diubah"})
		return
	}

	if activities != "" {
		report.Activities = activities
	}

	// Handle Photo Update
	file, err := c.FormFile("photo")
	if err == nil {
		f, err := file.Open()
		if err == nil {
			defer f.Close()
			photoBytes, _ := io.ReadAll(f)
			report.Photo = photoBytes
		}
	}

	if err := config.DB.Save(&report).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal update laporan"})
		return
	}

	photoURL := ""
	if len(report.Photo) > 0 {
		photoURL = fmt.Sprintf("/api/reports/daily/photo/%d", report.ID)
	}

	response := dto.DailyReportResponse{
		ID:         report.ID,
		UserID:     report.UserID,
		Status:     report.Status,
		Date:       report.Date.Format("2006-01-02"),
		Activities: report.Activities,
		PhotoURL:   photoURL,
		CreatedAt:  report.CreatedAt,
		UpdatedAt:  report.UpdatedAt,
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Laporan harian berhasil diupdate",
		"data":    response,
	})
}

// DELETE /reports/daily/{id} - Siswa: Hapus laporan
func DeleteDailyReport(c *gin.Context) {
	id := c.Param("id")
	userID, _ := c.Get("user_id")

	var report models.DailyReport
	if err := config.DB.First(&report, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Laporan tidak ditemukan"})
		return
	}

	// Check if user owns this report
	if report.UserID != userID.(uint) { // GANTI: StudentID → UserID
		c.JSON(http.StatusForbidden, gin.H{"error": "Tidak memiliki akses untuk menghapus laporan ini"})
		return
	}

	// Check if report has been graded
	var grade models.DailyReportGrade
	if err := config.DB.Where("daily_report_id = ?", report.ID).First(&grade).Error; err == nil {
		c.JSON(http.StatusForbidden, gin.H{"error": "Laporan sudah dinilai dan tidak dapat dihapus"})
		return
	}

	if err := config.DB.Delete(&report).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menghapus laporan"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Laporan harian berhasil dihapus",
	})
}

// GET /reports/daily/{id}/grade - Get nilai laporan
func GetDailyReportGrade(c *gin.Context) {
	id := c.Param("id")

	var grade models.DailyReportGrade
	// HAPUS Preload
	if err := config.DB.Where("daily_report_id = ?", id).First(&grade).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Nilai belum diberikan"})
		return
	}

	// Map ke DTO bersih
	sigURL := grade.SignatureURL
	if sigURL == "/api/profile/signature" {
		sigURL = fmt.Sprintf("/api/profile/signature/%d", grade.GradedBy)
	}

	response := dto.DailyReportGradeResponse{
		ID:            grade.ID,
		DailyReportID: grade.DailyReportID,
		Grade:         grade.Grade,
		Notes:         grade.Notes,
		GradedBy:      grade.GradedBy,
		SignatureURL:  sigURL,
		CreatedAt:     grade.CreatedAt,
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    response,
	})
}

// POST /reports/daily/{id}/grade - Guru: Beri nilai
func GradeDailyReport(c *gin.Context) {
	reportID := c.Param("id")
	graderID, _ := c.Get("user_id")

	var req struct {
		Grade        string `json:"grade" binding:"required"`
		Notes        string `json:"notes,omitempty"`
		SignatureURL string `json:"signature_url,omitempty"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Check if report exists
	var report models.DailyReport
	if err := config.DB.First(&report, reportID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Laporan tidak ditemukan"})
		return
	}

	// Check if already graded
	var existingGrade models.DailyReportGrade
	if err := config.DB.Where("daily_report_id = ?", reportID).First(&existingGrade).Error; err == nil {
		// Update existing grade
		existingGrade.Grade = req.Grade
		existingGrade.Notes = req.Notes
		existingGrade.SignatureURL = req.SignatureURL
		existingGrade.GradedBy = graderID.(uint)

		if err := config.DB.Save(&existingGrade).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal update nilai"})
			return
		}

		// Update report status to 'graded'
		config.DB.Model(&report).Update("status", "graded")

		// Response DTO
		sigURL := existingGrade.SignatureURL
		if sigURL == "/api/profile/signature" {
			sigURL = fmt.Sprintf("/api/profile/signature/%d", existingGrade.GradedBy)
		}

		response := dto.DailyReportGradeResponse{
			ID:            existingGrade.ID,
			DailyReportID: existingGrade.DailyReportID,
			Grade:         existingGrade.Grade,
			Notes:         existingGrade.Notes,
			GradedBy:      existingGrade.GradedBy,
			SignatureURL:  sigURL,
			CreatedAt:     existingGrade.CreatedAt,
		}

		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"message": "Nilai berhasil diupdate",
			"data":    response,
		})
		return
	}

	// Create new grade
	grade := models.DailyReportGrade{
		DailyReportID: report.ID,
		Grade:         req.Grade,
		Notes:         req.Notes,
		GradedBy:      graderID.(uint),
		SignatureURL:  req.SignatureURL,
	}

	if err := config.DB.Create(&grade).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal memberikan nilai"})
		return
	}

	// Update report status to 'graded'
	if err := config.DB.Model(&report).Update("status", "graded").Error; err != nil {
		fmt.Printf("❌ Failed to update report status to graded: %v\n", err)
	} else {
		fmt.Printf("✅ Report %d status updated to graded\n", report.ID)
	}

	// Response DTO
	sigURL := grade.SignatureURL
	if sigURL == "/api/profile/signature" {
		sigURL = fmt.Sprintf("/api/profile/signature/%d", grade.GradedBy)
	}

	response := dto.DailyReportGradeResponse{
		ID:            grade.ID,
		DailyReportID: grade.DailyReportID,
		Grade:         grade.Grade,
		Notes:         grade.Notes,
		GradedBy:      grade.GradedBy,
		SignatureURL:  sigURL,
		CreatedAt:     grade.CreatedAt,
	}

	c.JSON(http.StatusCreated, gin.H{
		"success": true,
		"message": "Nilai berhasil diberikan",
		"data":    response,
	})
}
