package controllers

import (
    "net/http"
    
    "github.com/gin-gonic/gin"
    "pkl-backend/config"
    "pkl-backend/models"
)
// GetAllMajors godoc
// @Summary Get all majors (Guru)
// @Description Mendapatkan semua data jurusan (hanya untuk guru)
// @Tags Majors
// @Accept json
// @Produce json
// @Security BearerAuth
// @Success 200 {object} gin.H{success=bool,data=[]dto.MajorResponse,count=int}
// @Failure 401 {object} map[string]string
// @Failure 403 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/guru/majors [get]

// CreateMajor godoc
// @Summary Create major (Guru)
// @Description Membuat data jurusan baru (hanya untuk guru)
// @Tags Majors
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body dto.CreateMajorRequest true "Major data"
// @Success 201 {object} gin.H{success=bool,message=string,data=dto.MajorResponse}
// @Failure 400 {object} map[string]string
// @Failure 401 {object} map[string]string
// @Failure 403 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/guru/majors [post]

// UpdateMajor godoc
// @Summary Update major (Guru)
// @Description Mengupdate data jurusan (hanya untuk guru)
// @Tags Majors
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path string true "Major ID"
// @Param request body dto.CreateMajorRequest true "Update data"
// @Success 200 {object} gin.H{success=bool,message=string,data=dto.MajorResponse}
// @Failure 400 {object} map[string]string
// @Failure 401 {object} map[string]string
// @Failure 403 {object} map[string]string
// @Failure 404 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/guru/majors/{id} [put]

// DeleteMajor godoc
// @Summary Delete major (Guru)
// @Description Menghapus data jurusan (hanya untuk guru)
// @Tags Majors
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param id path string true "Major ID"
// @Success 200 {object} gin.H{success=bool,message=string}
// @Failure 401 {object} map[string]string
// @Failure 403 {object} map[string]string
// @Failure 404 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/guru/majors/{id} [delete]
func GetAllMajors(c *gin.Context) {
    var majors []models.Major
    
    if err := config.DB.Order("name ASC").Find(&majors).Error; err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil data jurusan"})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{
        "success": true,
        "data":    majors,
    })
}

// POST /majors - Tambah jurusan
func CreateMajor(c *gin.Context) {
    var req struct {
        Name        string `json:"name" binding:"required"`
        Description string `json:"description,omitempty"`
    }
    
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    // Check if major already exists
    var existingMajor models.Major
    if err := config.DB.Where("name = ?", req.Name).First(&existingMajor).Error; err == nil {
        c.JSON(http.StatusConflict, gin.H{"error": "Jurusan sudah ada"})
        return
    }
    
    major := models.Major{
        Name:        req.Name,
        Description: req.Description,
    }
    
    if err := config.DB.Create(&major).Error; err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal membuat jurusan"})
        return
    }
    
    c.JSON(http.StatusCreated, gin.H{
        "success": true,
        "message": "Jurusan berhasil dibuat",
        "data":    major,
    })
}

// PUT /majors/{id} - Update jurusan
func UpdateMajor(c *gin.Context) {
    id := c.Param("id")
    
    var req struct {
        Name        *string `json:"name,omitempty"`
        Description *string `json:"description,omitempty"`
    }
    
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    var major models.Major
    if err := config.DB.First(&major, id).Error; err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Jurusan tidak ditemukan"})
        return
    }
    
    if req.Name != nil && *req.Name != major.Name {
        // Check if new name is already taken
        var existingMajor models.Major
        if err := config.DB.Where("name = ?", *req.Name).First(&existingMajor).Error; err == nil {
            c.JSON(http.StatusConflict, gin.H{"error": "Nama jurusan sudah digunakan"})
            return
        }
        major.Name = *req.Name
    }
    
    if req.Description != nil {
        major.Description = *req.Description
    }
    
    if err := config.DB.Save(&major).Error; err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal update jurusan"})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{
        "success": true,
        "message": "Jurusan berhasil diupdate",
        "data":    major,
    })
}

// DELETE /majors/{id} - Hapus jurusan
func DeleteMajor(c *gin.Context) {
    id := c.Param("id")
    
    var major models.Major
    if err := config.DB.First(&major, id).Error; err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Jurusan tidak ditemukan"})
        return
    }
    
    // Check if major has students
    var studentCount int64
    config.DB.Model(&models.User{}).Where("major_id = ? AND role = ?", id, "siswa").Count(&studentCount)
    
    if studentCount > 0 {
        c.JSON(http.StatusBadRequest, gin.H{
            "error": "Tidak dapat menghapus jurusan yang memiliki siswa",
            "student_count": studentCount,
        })
        return
    }
    
    // Check if major has schedules
    var scheduleCount int64
    config.DB.Model(&models.Schedule{}).Where("major_id = ?", id).Count(&scheduleCount)
    
    if scheduleCount > 0 {
        c.JSON(http.StatusBadRequest, gin.H{
            "error": "Tidak dapat menghapus jurusan yang memiliki jadwal",
            "schedule_count": scheduleCount,
        })
        return
    }
    
    if err := config.DB.Delete(&major).Error; err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menghapus jurusan"})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{
        "success": true,
        "message": "Jurusan berhasil dihapus",
    })
}