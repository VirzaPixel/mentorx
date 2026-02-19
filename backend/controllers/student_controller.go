package controllers

import (
	"net/http"
	"strconv"

	"pkl-backend/config"
	"pkl-backend/dto"
	"pkl-backend/models"
	"pkl-backend/utils"

	"github.com/gin-gonic/gin"
)

// GetAllStudents godoc
// @Summary Get all students (Guru)
// @Description Mendapatkan semua data siswa (hanya untuk guru)
// @Tags Students
// @Accept json
// @Produce json
// @Security BearerAuth
// @Success 200 {object} gin.H{success=bool,data=[]dto.StudentResponse,count=int}
// @Failure 401 {object} map[string]string
// @Failure 403 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/guru/students [get]
func GetAllStudents(c *gin.Context) {
	var students []models.User
	query := config.DB.Where("role = ?", "siswa").Preload("Major") // Tambahkan Preload

	// Filter by major_id
	if majorID := c.Query("major_id"); majorID != "" {
		id, _ := strconv.ParseUint(majorID, 10, 64)
		query = query.Where("major_id = ?", id)
	}

	// Search by name or email
	if search := c.Query("search"); search != "" {
		query = query.Where("full_name LIKE ? OR email LIKE ?", "%"+search+"%", "%"+search+"%")
	}

	if err := query.Order("full_name ASC").Find(&students).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil data siswa"})
		return
	}

	// Map ke StudentResponse dengan MajorName
	var studentResponses []dto.StudentResponse
	for _, student := range students {
		// Buat variabel untuk menyimpan major name
		var majorName string
		if student.Major != nil {
			majorName = student.Major.Name
		}

		studentResponse := dto.StudentResponse{
			ID:        student.ID,
			Email:     student.Email,
			Username:  student.Username,
			FullName:  student.FullName,
			NIS:       student.NIS,
			Role:      student.Role,
			MajorID:   student.MajorID,
			MajorName: majorName, // Tambahkan major name
			CreatedAt: student.CreatedAt,
		}
		studentResponses = append(studentResponses, studentResponse)
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    studentResponses,
		"count":   len(studentResponses),
	})
}

// GetStudentDetail godoc
// @Summary Get student detail (Guru)
// @Description Mendapatkan detail siswa (hanya untuk guru)
// @Tags Students
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path string true "Student ID"
// @Success 200 {object} gin.H{success=bool,data=dto.StudentResponse}
// @Failure 401 {object} map[string]string
// @Failure 403 {object} map[string]string
// @Failure 404 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/guru/students/{id} [get]
func GetStudentDetail(c *gin.Context) {
	id := c.Param("id")

	var student models.User
	if err := config.DB.Preload("Major").First(&student, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Siswa tidak ditemukan"})
		return
	}

	if student.Role != "siswa" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "User bukan siswa"})
		return
	}

	// Buat variabel untuk menyimpan major name
	var majorName string
	if student.Major != nil {
		majorName = student.Major.Name
	}

	// Convert ke StudentResponse dengan MajorName
	studentResponse := dto.StudentResponse{
		ID:        student.ID,
		Email:     student.Email,
		Username:  student.Username,
		FullName:  student.FullName,
		NIS:       student.NIS,
		Role:      student.Role,
		MajorID:   student.MajorID,
		MajorName: majorName, // Tambahkan major name
		CreatedAt: student.CreatedAt,
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    studentResponse,
	})
}

// CreateStudent godoc
// @Summary Create student (Guru)
// @Description Membuat data siswa baru (hanya untuk guru)
// @Tags Students
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body dto.CreateStudentRequest true "Student data"
// @Success 201 {object} gin.H{success=bool,message=string,data=dto.StudentResponse}
// @Failure 400 {object} map[string]string
// @Failure 401 {object} map[string]string
// @Failure 403 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/guru/students [post]
func CreateStudent(c *gin.Context) {
	var req struct {
		Email    string `json:"email" binding:"required,email"`
		Username string `json:"username,omitempty"`
		Password string `json:"password" binding:"required,min=6"`
		FullName string `json:"full_name" binding:"required"`
		NIS      string `json:"nis,omitempty"`
		MajorID  *uint  `json:"major_id,omitempty"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Check if email already exists
	var existingUser models.User
	if err := config.DB.Where("email = ?", req.Email).First(&existingUser).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Email sudah terdaftar"})
		return
	}

	// Check if major exists (if provided) dan ambil data major
	var major models.Major
	var majorName string
	if req.MajorID != nil && *req.MajorID != 0 {
		if err := config.DB.First(&major, *req.MajorID).Error; err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Jurusan tidak ditemukan"})
			return
		}
		majorName = major.Name
	}

	student := models.User{
		Email:    req.Email,
		Username: req.Username,
		Password: utils.HashPassword(req.Password),
		FullName: req.FullName,
		NIS:      req.NIS,
		Role:     "siswa",
		MajorID:  req.MajorID,
	}

	if err := config.DB.Create(&student).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal membuat siswa"})
		return
	}

	// Preload Major untuk mendapatkan data yang lengkap
	config.DB.Preload("Major").First(&student, student.ID)

	// Update majorName jika student.Major ada
	if student.Major != nil {
		majorName = student.Major.Name
	}

	// Response dengan StudentResponse yang lengkap
	studentResponse := dto.StudentResponse{
		ID:        student.ID,
		Email:     student.Email,
		Username:  student.Username,
		FullName:  student.FullName,
		NIS:       student.NIS,
		Role:      student.Role,
		MajorID:   student.MajorID,
		MajorName: majorName, // Tambahkan major name
		CreatedAt: student.CreatedAt,
	}

	c.JSON(http.StatusCreated, gin.H{
		"success": true,
		"message": "Siswa berhasil dibuat",
		"data":    studentResponse,
	})
}

// UpdateStudent godoc
// @Summary Update student (Guru)
// @Description Mengupdate data siswa (hanya untuk guru)
// @Tags Students
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path string true "Student ID"
// @Param request body dto.UpdateStudentRequest true "Update data"
// @Success 200 {object} gin.H{success=bool,message=string,data=dto.StudentResponse}
// @Failure 400 {object} map[string]string
// @Failure 401 {object} map[string]string
// @Failure 403 {object} map[string]string
// @Failure 404 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/guru/students/{id} [put]
func UpdateStudent(c *gin.Context) {
	id := c.Param("id")

	var req struct {
		Email    *string `json:"email,omitempty"`
		Username *string `json:"username,omitempty"`
		Password *string `json:"password,omitempty"`
		FullName *string `json:"full_name,omitempty"`
		NIS      *string `json:"nis,omitempty"`
		MajorID  *uint   `json:"major_id,omitempty"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var student models.User
	if err := config.DB.Preload("Major").First(&student, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Siswa tidak ditemukan"})
		return
	}

	if student.Role != "siswa" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "User bukan siswa"})
		return
	}

	if req.Email != nil && *req.Email != student.Email {
		// Check if new email is already taken
		var existingUser models.User
		if err := config.DB.Where("email = ?", *req.Email).First(&existingUser).Error; err == nil {
			c.JSON(http.StatusConflict, gin.H{"error": "Email sudah digunakan"})
			return
		}
		student.Email = *req.Email
	}

	if req.FullName != nil {
		student.FullName = *req.FullName
	}

	if req.NIS != nil {
		student.NIS = *req.NIS
	}

	if req.Username != nil {
		student.Username = *req.Username
	}

	if req.Password != nil && *req.Password != "" {
		student.Password = utils.HashPassword(*req.Password)
	}

	if req.MajorID != nil {
		// Check if major exists
		if *req.MajorID != 0 {
			var major models.Major
			if err := config.DB.First(&major, *req.MajorID).Error; err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Jurusan tidak ditemukan"})
				return
			}
		}
		student.MajorID = req.MajorID
	}

	if err := config.DB.Save(&student).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal update siswa"})
		return
	}

	// Reload data dengan Preload untuk mendapatkan Major yang diperbarui
	config.DB.Preload("Major").First(&student, id)

	// Buat variabel untuk menyimpan major name
	var majorName string
	if student.Major != nil {
		majorName = student.Major.Name
	}

	// Response dengan StudentResponse yang lengkap
	studentResponse := dto.StudentResponse{
		ID:        student.ID,
		Email:     student.Email,
		Username:  student.Username,
		FullName:  student.FullName,
		NIS:       student.NIS,
		Role:      student.Role,
		MajorID:   student.MajorID,
		MajorName: majorName, // Tambahkan major name
		CreatedAt: student.CreatedAt,
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Data siswa berhasil diupdate",
		"data":    studentResponse,
	})
}

// DeleteStudent godoc
// @Summary Delete student (Guru)
// @Description Menghapus data siswa (hanya untuk guru)
// @Tags Students
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path string true "Student ID"
// @Success 200 {object} gin.H{success=bool,message=string}
// @Failure 401 {object} map[string]string
// @Failure 403 {object} map[string]string
// @Failure 404 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/guru/students/{id} [delete]
func DeleteStudent(c *gin.Context) {
	id := c.Param("id")

	var student models.User
	if err := config.DB.First(&student, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Siswa tidak ditemukan"})
		return
	}

	if student.Role != "siswa" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "User bukan siswa"})
		return
	}

	if err := config.DB.Delete(&student).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menghapus siswa"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Siswa berhasil dihapus",
	})
}
