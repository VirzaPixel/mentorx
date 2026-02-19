package controllers

import (
	"fmt"
	"net/http"
	"strings"
	"time"

	"pkl-backend/config"
	"pkl-backend/models"
	"pkl-backend/utils"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// Login godoc
// @Summary Login user
// @Description Login dengan email dan password
// @Tags Auth
// @Accept json
// @Produce json
// @Param request body dto.LoginRequest true "Login credentials"
// @Success 200 {object} dto.LoginResponse
// @Failure 400 {object} map[string]string
// @Failure 401 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /auth/login [post]
type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

func Login(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		fmt.Printf("❌ Login validation error: %v\n", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "Format email atau password tidak valid"})
		return
	}

	// Trim whitespace
	email := strings.TrimSpace(req.Email)
	password := strings.TrimSpace(req.Password)

	fmt.Printf("🔍 Attempting login for identifier: [%s]\n", email)

	var user models.User
	// Cari berdasarkan email (case-insensitive) ATAU username sebagai fallback
	// Preload Major agar bisa mengirim nama jurusan
	result := config.DB.Preload("Major").Where("LOWER(email) = LOWER(?) OR username = ?", email, email).First(&user)

	if result.Error != nil {
		if result.Error == gorm.ErrRecordNotFound {
			fmt.Printf("❌ User not found for: %s\n", email)
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Email atau Gmail tidak terdaftar"})
		} else {
			fmt.Printf("❌ Database error: %v\n", result.Error)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Masalah koneksi database"})
		}
		return
	}

	// Cek password
	if !utils.VerifyPassword(user.Password, password) {
		fmt.Printf("❌ Wrong password for user: %s\n", user.Email)
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Password yang Anda masukkan salah"})
		return
	}

	fmt.Printf("✅ Login success: %s (Role: %s)\n", user.Email, user.Role)

	token, err := utils.GenerateJWT(user.ID, user.Role)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal generate token"})
		return
	}

	// Update last login time
	config.DB.Model(&user).Update("updated_at", time.Now())

	var majorName string
	if user.Major != nil {
		majorName = user.Major.Name
	}

	userData := gin.H{
		"id":         user.ID,
		"email":      user.Email,
		"username":   user.Username,
		"full_name":  user.FullName,
		"role":       user.Role,
		"major_id":   user.MajorID,
		"major_name": majorName,
	}

	if len(user.Photo) > 0 {
		userData["photo_url"] = "/api/profile/photo"       // For Web
		userData["profile_picture"] = "/api/profile/photo" // For Mobile
	}
	if len(user.Signature) > 0 {
		userData["signature_url"] = fmt.Sprintf("/api/profile/signature/%d", user.ID)
	}

	// Wrap in data object for mobile ApiResponse compatibility
	responseData := gin.H{
		"token": token,
		"user":  userData,
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Login berhasil",
		"data":    responseData,
	})
}
