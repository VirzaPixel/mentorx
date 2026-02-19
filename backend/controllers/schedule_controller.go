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

// GetSchedules - Get semua jadwal mingguan
func GetSchedules(c *gin.Context) {
	var schedules []models.Schedule
	query := config.DB.Preload("Major").Preload("Days") // Preload data jurusan dan hari

	if majorID := c.Query("major_id"); majorID != "" {
		id, _ := strconv.ParseUint(majorID, 10, 64)
		query = query.Where("major_id = ?", id)
	}

	if title := c.Query("title"); title != "" {
		query = query.Where("title LIKE ?", "%"+title+"%")
	}

	if startDate := c.Query("start_date"); startDate != "" {
		query = query.Where("start_date >= ?", startDate)
	}
	if endDate := c.Query("end_date"); endDate != "" {
		query = query.Where("end_date <= ?", endDate)
	}

	if err := query.Order("start_date DESC").Find(&schedules).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil jadwal"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    schedules,
	})
}

// CreateSchedule - Guru: Buat jadwal mingguan
func CreateSchedule(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var req dto.CreateScheduleRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Validasi: Title tidak boleh kosong
	if req.Title == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Judul jadwal tidak boleh kosong"})
		return
	}

	// Parse dates
	var startDate, endDate time.Time
	formats := []string{
		"2006-01-02",
		"2006-01-02T15:04:05",
		"2006-01-02T15:04:05.000",
		"2006-01-02T15:04:05.000000",
		time.RFC3339,
	}

	var startParsed, endParsed bool
	for _, f := range formats {
		if !startParsed {
			if t, err := time.Parse(f, req.StartDate); err == nil {
				startDate = t
				startParsed = true
			}
		}
		if !endParsed {
			if t, err := time.Parse(f, req.EndDate); err == nil {
				endDate = t
				endParsed = true
			}
		}
		if startParsed && endParsed {
			break
		}
	}

	if !startParsed || !endParsed {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Format tanggal salah (gunakan YYYY-MM-DD)"})
		return
	}

	// Validasi: End date harus setelah start date
	if endDate.Before(startDate) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tanggal akhir harus setelah tanggal mulai"})
		return
	}

	// Buat pointer dari req.MajorID
	majorIDPtr := &req.MajorID

	// Create models.ScheduleDay objects from request
	var scheduleDays []models.ScheduleDay
	for _, dayReq := range req.Days {
		// Default times if empty
		if dayReq.WorkStartTime == "" {
			dayReq.WorkStartTime = "07:00"
		}
		if dayReq.WorkEndTime == "" {
			dayReq.WorkEndTime = "15:00"
		}
		if dayReq.BreakStartTime == "" {
			dayReq.BreakStartTime = "12:00"
		}
		if dayReq.BreakEndTime == "" {
			dayReq.BreakEndTime = "12:45"
		}

		dayDate, _ := time.Parse("2006-01-02", dayReq.Date)

		scheduleDays = append(scheduleDays, models.ScheduleDay{
			DayName:        dayReq.DayName,
			Date:           dayDate,
			WorkStartTime:  dayReq.WorkStartTime,
			WorkEndTime:    dayReq.WorkEndTime,
			BreakStartTime: dayReq.BreakStartTime,
			BreakEndTime:   dayReq.BreakEndTime,
			Activity:       dayReq.Activity,
		})
	}

	schedule := models.Schedule{
		MajorID:     majorIDPtr,
		Title:       req.Title,
		StartDate:   startDate,
		EndDate:     endDate,
		Description: req.Description,
		Days:        scheduleDays,
		CreatedBy:   userID.(uint),
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}

	if err := config.DB.Create(&schedule).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal membuat jadwal"})
		return
	}

	// Load data major untuk response
	config.DB.Preload("Major").First(&schedule, schedule.ID)

	c.JSON(http.StatusCreated, gin.H{
		"success": true,
		"message": "Jadwal berhasil dibuat",
		"data":    schedule,
	})
}

// GetScheduleByID - Get jadwal by ID
func GetScheduleByID(c *gin.Context) {
	id := c.Param("id")

	var schedule models.Schedule
	if err := config.DB.Preload("Major").Preload("Days").First(&schedule, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Jadwal tidak ditemukan"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    schedule,
	})
}

// UpdateSchedule - Guru: Update jadwal mingguan
func UpdateSchedule(c *gin.Context) {
	id := c.Param("id")

	var req dto.UpdateScheduleRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var schedule models.Schedule
	if err := config.DB.First(&schedule, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Jadwal tidak ditemukan"})
		return
	}

	// Validasi: Title tidak boleh kosong jika diupdate
	if req.Title != nil && *req.Title == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Judul jadwal tidak boleh kosong"})
		return
	}

	// Track changes for validation
	var newStartDate, newEndDate time.Time
	var hasDateChange bool

	if req.StartDate != nil {
		startDate, err := time.Parse("2006-01-02", *req.StartDate)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Format start_date salah"})
			return
		}
		newStartDate = startDate
		hasDateChange = true
	} else {
		newStartDate = schedule.StartDate
	}

	if req.EndDate != nil {
		endDate, err := time.Parse("2006-01-02", *req.EndDate)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Format end_date salah"})
			return
		}
		newEndDate = endDate
		hasDateChange = true
	} else {
		newEndDate = schedule.EndDate
	}

	// Validasi jika ada perubahan tanggal
	if hasDateChange {
		if newEndDate.Before(newStartDate) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Tanggal akhir harus setelah tanggal mulai"})
			return
		}

		// Cek overlap jika majorID berubah atau tetap
		majorIDToCheck := schedule.MajorID
		if req.MajorID != nil {
			majorIDToCheck = req.MajorID
		}

		if majorIDToCheck != nil {
			var existingSchedule models.Schedule
			if err := config.DB.Where("id != ? AND major_id = ? AND ((start_date <= ? AND end_date >= ?) OR (start_date <= ? AND end_date >= ?))",
				id, *majorIDToCheck, newEndDate, newStartDate, newStartDate, newEndDate).First(&existingSchedule).Error; err == nil {
				c.JSON(http.StatusConflict, gin.H{"error": "Sudah ada jadwal untuk jurusan ini dalam periode tersebut"})
				return
			}
		}

		schedule.StartDate = newStartDate
		schedule.EndDate = newEndDate
	}

	// Update field yang diubah
	if req.MajorID != nil {
		schedule.MajorID = req.MajorID
	}

	if req.Title != nil {
		schedule.Title = *req.Title
	}

	if req.Description != nil {
		schedule.Description = *req.Description
	}

	// TODO: Handle nested days update if needed
	// For now, focusing on creation and basic fetching

	schedule.UpdatedAt = time.Now()

	if err := config.DB.Save(&schedule).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal update jadwal"})
		return
	}

	// Load data major untuk response
	config.DB.Preload("Major").First(&schedule, schedule.ID)

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Jadwal berhasil diupdate",
		"data":    schedule,
	})
}

// DeleteSchedule - Guru: Hapus jadwal mingguan
func DeleteSchedule(c *gin.Context) {
	id := c.Param("id")

	var schedule models.Schedule
	if err := config.DB.First(&schedule, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Jadwal tidak ditemukan"})
		return
	}

	if err := config.DB.Delete(&schedule).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menghapus jadwal"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Jadwal berhasil dihapus",
	})
}

// GetMySchedule - Siswa: Get jadwal berdasarkan jurusan siswa
func GetMySchedule(c *gin.Context) {
	userID, _ := c.Get("user_id")

	// Get user data
	var user models.User
	if err := config.DB.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User tidak ditemukan"})
		return
	}

	if user.MajorID == nil {
		c.JSON(http.StatusOK, gin.H{
			"success": true,
			"data":    []models.Schedule{},
			"message": "Siswa tidak memiliki jurusan",
		})
		return
	}

	var schedules []models.Schedule
	query := config.DB.Preload("Major").Preload("Days").Where("major_id = ?", *user.MajorID)

	// Filter by current date
	if showCurrent := c.Query("current"); showCurrent == "true" {
		currentDate := time.Now().Format("2006-01-02")
		query = query.Where("start_date <= ? AND end_date >= ?", currentDate, currentDate)
	}

	// Filter by title (search)
	if title := c.Query("title"); title != "" {
		query = query.Where("title LIKE ?", "%"+title+"%")
	}

	if err := query.Order("start_date DESC").Find(&schedules).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil jadwal"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    schedules,
	})
}
