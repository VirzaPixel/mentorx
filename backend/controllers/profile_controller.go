package controllers

import (
	"fmt"
	"io"
	"net/http"

	"pkl-backend/config"
	"pkl-backend/dto"
	"pkl-backend/models"
	"pkl-backend/utils"

	"github.com/gin-gonic/gin"
)

// GetProfile godoc
// @Summary Get user profile
// @Description Mendapatkan profil user yang login
// @Tags Profile
// @Accept json
// @Produce json
// @Security BearerAuth
// @Success 200 {object} gin.H{success=bool,data=dto.ProfileResponse}
// @Failure 401 {object} map[string]string
// @Failure 404 {object} map[string]string
// @Router /api/profile [get]
func GetProfile(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var user models.User
	// Tambahkan Preload untuk mengambil data Major
	if err := config.DB.Preload("Major").First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User tidak ditemukan"})
		return
	}

	// Buat variabel untuk menyimpan major name
	var majorName string
	if user.Major != nil {
		majorName = user.Major.Name
	}

	// Convert ke DTO dengan MajorName
	profileResponse := dto.ProfileResponse{
		ID:        user.ID,
		Email:     user.Email,
		Username:  user.Username,
		FullName:  user.FullName,
		NIS:       user.NIS,
		Role:      user.Role,
		MajorID:   user.MajorID,
		MajorName: majorName, // Tambahkan major name
		CreatedAt: user.CreatedAt,
		UpdatedAt: user.UpdatedAt,
	}

	if len(user.Signature) > 0 {
		profileResponse.SignatureURL = fmt.Sprintf("/api/profile/signature/%d", user.ID)
	}
	if len(user.Photo) > 0 {
		profileResponse.PhotoURL = "/api/profile/photo"
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    profileResponse,
	})
}

// UpdateProfile godoc
// @Summary Update user profile
// @Description Mengupdate profil user yang login
// @Tags Profile
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body dto.UpdateProfileRequest true "Update data"
// @Success 200 {object} gin.H{success=bool,message=string,data=dto.ProfileResponse}
// @Failure 400 {object} map[string]string
// @Failure 401 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/profile [put]
func UpdateProfile(c *gin.Context) {
	userID, _ := c.Get("user_id")

	// Check if it's a multipart form (for signature)
	contentType := c.GetHeader("Content-Type")

	var user models.User
	if err := config.DB.Preload("Major").First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User tidak ditemukan"})
		return
	}

	if contentType != "" && len(contentType) >= 19 && contentType[:19] == "multipart/form-data" {
		form, err := c.MultipartForm()
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Gagal membaca form data"})
			return
		}

		updates := make(map[string]interface{})

		if vals := form.Value["full_name"]; len(vals) > 0 {
			updates["full_name"] = vals[0]
		}
		if vals := form.Value["nis"]; len(vals) > 0 {
			updates["nis"] = vals[0]
		}
		if vals := form.Value["username"]; len(vals) > 0 {
			updates["username"] = vals[0]
		}
		if vals := form.Value["password"]; len(vals) > 0 && vals[0] != "" {
			updates["password"] = utils.HashPassword(vals[0])
		}

		// Handle Signature Photo
		if files := form.File["signature"]; len(files) > 0 {
			file := files[0]
			f, err := file.Open()
			if err == nil {
				defer f.Close()
				sigBytes, err := io.ReadAll(f)
				if err == nil {
					updates["signature"] = sigBytes
				}
			}
		}

		// Handle Profile Photo
		if files := form.File["photo"]; len(files) > 0 {
			file := files[0]
			f, err := file.Open()
			if err == nil {
				defer f.Close()
				photoBytes, err := io.ReadAll(f)
				if err == nil {
					updates["photo"] = photoBytes
				}
			}
		}

		if len(updates) > 0 {
			if err := config.DB.Model(&user).Updates(updates).Error; err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal update profile"})
				return
			}
		}
	} else {
		var req struct {
			FullName string `json:"full_name,omitempty"`
			Username string `json:"username,omitempty"`
			NIS      string `json:"nis,omitempty"`
			Password string `json:"password,omitempty"`
		}

		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		updates := make(map[string]interface{})
		if req.FullName != "" {
			updates["full_name"] = req.FullName
		}
		if req.Username != "" {
			updates["username"] = req.Username
		}
		if req.NIS != "" {
			updates["nis"] = req.NIS
		}
		if req.Password != "" {
			updates["password"] = utils.HashPassword(req.Password)
		}

		if len(updates) > 0 {
			if err := config.DB.Model(&user).Updates(updates).Error; err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal update profile"})
				return
			}
		}
	}

	// Reload data user
	config.DB.Preload("Major").First(&user, userID)

	var majorName string
	if user.Major != nil {
		majorName = user.Major.Name
	}

	profileResponse := dto.ProfileResponse{
		ID:        user.ID,
		Email:     user.Email,
		Username:  user.Username,
		FullName:  user.FullName,
		NIS:       user.NIS,
		Role:      user.Role,
		MajorID:   user.MajorID,
		MajorName: majorName,
		CreatedAt: user.CreatedAt,
		UpdatedAt: user.UpdatedAt,
	}

	if len(user.Signature) > 0 {
		profileResponse.SignatureURL = fmt.Sprintf("/api/profile/signature/%d", user.ID)
	}
	if len(user.Photo) > 0 {
		profileResponse.PhotoURL = "/api/profile/photo"
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Profile berhasil diupdate",
		"data":    profileResponse,
	})
}

// GetSignatureByID godoc
func GetSignatureByID(c *gin.Context) {
	id := c.Param("id")
	fmt.Printf("🔍 Fetching signature for User ID: %s\n", id)

	var user models.User
	if err := config.DB.First(&user, id).Error; err != nil {
		fmt.Printf("❌ User with ID %s not found\n", id)
		c.JSON(http.StatusNotFound, gin.H{"error": "User tidak ditemukan"})
		return
	}

	if len(user.Signature) == 0 {
		fmt.Printf("⚠️ User %s (%s) does not have a signature in DB\n", id, user.FullName)
		c.JSON(http.StatusNotFound, gin.H{"error": "Signature tidak ditemukan"})
		return
	}

	fmt.Printf("✅ Serving signature for User %s (%s), size: %d bytes\n", id, user.FullName, len(user.Signature))
	c.Data(http.StatusOK, "image/png", user.Signature)
}

// GetSignature godoc
func GetSignature(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var user models.User
	if err := config.DB.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User tidak ditemukan"})
		return
	}

	if len(user.Signature) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Signature tidak ditemukan"})
		return
	}

	c.Data(http.StatusOK, "image/png", user.Signature)
}

// GetProfilePhoto godoc
func GetProfilePhoto(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var user models.User
	if err := config.DB.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User tidak ditemukan"})
		return
	}

	if len(user.Photo) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Photo tidak ditemukan"})
		return
	}

	c.Data(http.StatusOK, "image/jpeg", user.Photo)
}
