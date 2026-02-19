package routes

import (
	"pkl-backend/controllers"
	"pkl-backend/middleware"

	"github.com/gin-gonic/gin"
)

// SetupRouter configures all routes for the PKL Backend API
func SetupRouter() *gin.Engine {
	r := gin.Default()

	// ================== CUSTOM CORS MIDDLEWARE ==================
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers",
			"Content-Type, Content-Length, Accept-Encoding, Authorization, "+
				"X-CSRF-Token, X-Requested-With, Accept, Origin, Cache-Control")
		c.Writer.Header().Set("Access-Control-Allow-Methods",
			"POST, OPTIONS, GET, PUT, DELETE, PATCH")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	r.Use(gin.Recovery())
	// ===========================================================

	// Public routes (Shared)
	r.GET("/", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"message": "Server is running",
			"time":    "2026-02-09T20:01:24+07:00",
		})
	})

	r.GET("/api/attendances/photo/:id", controllers.GetAttendancePhoto)
	r.GET("/api/reports/daily/photo/:id", controllers.GetDailyReportPhoto)
	r.GET("/api/profile/signature/:id", controllers.GetSignatureByID)

	// API Group
	api := r.Group("/api")

	// Auth (public within api group)
	api.POST("/auth/login", controllers.Login)

	api.Use(middleware.AuthMiddleware())

	// Profile (shared)
	api.GET("/profile", controllers.GetProfile)
	api.PUT("/profile", controllers.UpdateProfile)
	api.GET("/profile/signature", controllers.GetSignature)
	api.GET("/profile/photo", controllers.GetProfilePhoto)

	// Jadwal (shared) - HANYA WEEKLY SCHEDULE SAJA
	api.GET("/schedules", controllers.GetSchedules)

	// ============ ROUTES GURU ============
	guru := api.Group("/guru")
	guru.Use(middleware.RoleMiddleware("guru"))
	{
		// Jadwal PKL - Guru (HANYA WEEKLY)
		guru.POST("/schedules", controllers.CreateSchedule)
		guru.PUT("/schedules/:id", controllers.UpdateSchedule)
		guru.DELETE("/schedules/:id", controllers.DeleteSchedule)

		// Absensi - Guru
		guru.GET("/attendances", controllers.GetAttendances)

		// Laporan Harian - Guru
		guru.GET("/reports/daily", controllers.GetDailyReports)
		guru.POST("/reports/daily/:id/grade", controllers.GradeDailyReport)

		// Progress - Guru
		guru.GET("/progress", controllers.GetStudentProgress)

		// Master Data - Guru
		guru.GET("/students", controllers.GetAllStudents)
		guru.GET("/students/:id", controllers.GetStudentDetail)
		guru.POST("/students", controllers.CreateStudent)
		guru.PUT("/students/:id", controllers.UpdateStudent)
		guru.DELETE("/students/:id", controllers.DeleteStudent)

		guru.GET("/majors", controllers.GetAllMajors)
		guru.POST("/majors", controllers.CreateMajor)
		guru.PUT("/majors/:id", controllers.UpdateMajor)
		guru.DELETE("/majors/:id", controllers.DeleteMajor)
	}

	// ============ ROUTES SISWA ============
	siswa := api.Group("/siswa")
	siswa.Use(middleware.RoleMiddleware("siswa"))
	{
		// Absensi - Siswa
		siswa.GET("/attendances/me", controllers.GetMyAttendances)
		siswa.POST("/attendances", controllers.CreateAttendance)
		siswa.PUT("/attendances/:id", controllers.UpdateAttendance)
		siswa.DELETE("/attendances/:id", controllers.DeleteAttendance)

		// Laporan Harian - Siswa
		siswa.GET("/reports/daily/me", controllers.GetMyDailyReports)
		siswa.POST("/reports/daily", controllers.CreateDailyReport)
		siswa.PUT("/reports/daily/:id", controllers.UpdateDailyReport)
		siswa.DELETE("/reports/daily/:id", controllers.DeleteDailyReport)

		// Progress - Siswa
		siswa.GET("/progress/me", controllers.GetMyProgress)
	}

	// ============ SHARED ROUTES ============
	api.GET("/reports/daily/:id/grade", controllers.GetDailyReportGrade)

	return r
}
