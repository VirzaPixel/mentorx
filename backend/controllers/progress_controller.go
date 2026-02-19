package controllers

import (
	"net/http"
	"strconv"
	"time"

	"pkl-backend/config"
	"pkl-backend/dto"
	"pkl-backend/models"

	"github.com/gin-gonic/gin"
)

// GetMyProgress godoc
// @Summary Get user's progress
// @Description Mendapatkan progress PKL milik user yang login
// @Tags Progress
// @Accept json
// @Produce json
// @Security BearerAuth
// @Success 200 {object} gin.H{success=bool,data=dto.ProgressResponse}
// @Failure 401 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/siswa/progress/me [get]

// GetStudentProgress godoc
// @Summary Get student progress (Guru)
// @Description Mendapatkan progress siswa tertentu (hanya untuk guru)
// @Tags Progress
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param user_id query string true "User ID"
// @Success 200 {object} gin.H{success=bool,data=dto.ProgressResponse}
// @Failure 400 {object} map[string]string
// @Failure 401 {object} map[string]string
// @Failure 403 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/guru/progress [get]
func GetMyProgress(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var progress models.ProgressTracking
	// HAPUS Preload
	// Always calculate fresh progress
	progress = calculateProgress(userID.(uint))

	// Map ke DTO bersih
	response := dto.ProgressResponse{
		ID:                 progress.ID,
		UserID:             progress.UserID, // GANTI: StudentID → UserID
		TotalDays:          progress.TotalDays,
		CompletedDays:      progress.CompletedDays,
		AttendanceCount:    progress.AttendanceCount,
		DailyReportCount:   progress.DailyReportCount,
		ProgressPercentage: progress.ProgressPercentage,
		LastUpdated:        progress.LastUpdated.Format("2006-01-02"),
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    response,
	})
}

// GET /progress - Guru: Get progress siswa tertentu
func GetStudentProgress(c *gin.Context) {
	userID := c.Query("user_id") // GANTI: user_id → user_id

	if userID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Parameter user_id diperlukan"})
		return
	}

	id, err := strconv.ParseUint(userID, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "user_id tidak valid"})
		return
	}

	var progress models.ProgressTracking
	// HAPUS Preload
	// Always calculate fresh progress
	progress = calculateProgress(uint(id))

	// Map ke DTO bersih
	response := dto.ProgressResponse{
		ID:                 progress.ID,
		UserID:             progress.UserID,
		TotalDays:          progress.TotalDays,
		CompletedDays:      progress.CompletedDays,
		AttendanceCount:    progress.AttendanceCount,
		DailyReportCount:   progress.DailyReportCount,
		ProgressPercentage: progress.ProgressPercentage,
		LastUpdated:        progress.LastUpdated.Format("2006-01-02"),
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    response,
	})
}

// Helper function untuk menghitung progress
func calculateProgress(userID uint) models.ProgressTracking {
	// Hitung total attendance
	var attendanceCount int64
	config.DB.Model(&models.Attendance{}).Where("user_id = ?", userID).Count(&attendanceCount)

	// Hitung daily reports
	var dailyReportCount int64
	config.DB.Model(&models.DailyReport{}).Where("user_id = ?", userID).Count(&dailyReportCount)

	// Hitung daily report grades (nilai laporan)
	var dailyReportGradedCount int64
	config.DB.Model(&models.DailyReportGrade{}).
		Joins("JOIN daily_reports ON daily_report_grades.daily_report_id = daily_reports.id").
		Where("daily_reports.user_id = ?", userID).
		Count(&dailyReportGradedCount)

	// Calculate progress percentage
	totalDays := 180
	completedDays := int(attendanceCount)
	if completedDays > totalDays {
		completedDays = totalDays
	}

	progressPercentage := float64(completedDays) / float64(totalDays) * 100

	progress := models.ProgressTracking{
		UserID:                 userID,
		TotalDays:              totalDays,
		CompletedDays:          completedDays,
		AttendanceCount:        int(attendanceCount),
		DailyReportCount:       int(dailyReportCount),
		DailyReportGradedCount: int(dailyReportGradedCount), // GANTI: WeeklyReportCount → DailyReportGradedCount
		ProgressPercentage:     progressPercentage,
		LastUpdated:            time.Now(),
	}

	// Save or update progress tracking
	var existingProgress models.ProgressTracking
	if err := config.DB.Where("user_id = ?", userID).First(&existingProgress).Error; err == nil {
		existingProgress.TotalDays = progress.TotalDays
		existingProgress.CompletedDays = progress.CompletedDays
		existingProgress.AttendanceCount = progress.AttendanceCount
		existingProgress.DailyReportCount = progress.DailyReportCount
		existingProgress.DailyReportGradedCount = progress.DailyReportGradedCount
		existingProgress.ProgressPercentage = progress.ProgressPercentage
		existingProgress.LastUpdated = progress.LastUpdated
		config.DB.Save(&existingProgress)
		return existingProgress
	} else {
		config.DB.Create(&progress)
		return progress
	}
}
