package main

import (
	"fmt"
	"os"
	"strings"

	_ "pkl-backend/docs" // Import docs

	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"

	"pkl-backend/config"
	"pkl-backend/models"
	"pkl-backend/routes"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

// @title PKL Backend API
// @version 1.0
// @description API Documentation untuk Sistem PKL
// @termsOfService http://swagger.io/terms/

// @contact.name API Support
// @contact.email support@pkl.com

// @license.name MIT
// @license.url https://opensource.org/licenses/MIT

// @host localhost:8080
// @BasePath /
// @schemes http

// @securityDefinitions.apikey BearerAuth
// @in header
// @name Authorization
// @description JWT Authorization header using the Bearer scheme. Example: "Bearer {token}"

func main() {
	// Load environment variables
	godotenv.Load()

	// Connect DB
	config.ConnectDB()

	// Auto migrate
	config.DB.AutoMigrate(&models.Major{})
	config.DB.AutoMigrate(
		&models.User{},
		&models.Schedule{},
		&models.ScheduleDay{},
		&models.Attendance{},
		&models.DailyReport{},
		&models.DailyReportGrade{},
		&models.ProgressTracking{},
	)

	// ===== SET GIN MODE KE RELEASE =====
	gin.SetMode(gin.ReleaseMode)

	// Setup router dari package routes
	r := routes.SetupRouter()

	// Serve static files
	r.Static("/uploads", "./uploads")

	// Pastikan direktori upload ada
	os.MkdirAll("./uploads/reports", 0755)

	// Tambahkan Swagger route
	r.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler))

	// Get host and port
	host := os.Getenv("SERVER_HOST")
	if host == "" {
		host = "0.0.0.0" // Listen on all interfaces
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	// Print server info
	printServerInfo(host, port)

	r.Run(host + ":" + port)
}

func printServerInfo(host, port string) {
	cyan := "\033[36m"
	green := "\033[32m"
	reset := "\033[0m"

	fmt.Println("\n" + strings.Repeat("═", 50))
	fmt.Printf("%s🚀 PKL Backend Server%s\n", green, reset)
	fmt.Println(strings.Repeat("═", 50))
	fmt.Printf("%s🔌 Port:%s %s\n", cyan, reset, port)
	fmt.Printf("%s📍 Host:%s %s\n", cyan, reset, host)
	fmt.Printf("%s🌐 URL:%s  http://%s:%s\n", cyan, reset, host, port)
	fmt.Println(strings.Repeat("═", 50))
	fmt.Printf("%s📡 Server is running...%s\n", cyan, reset)
	fmt.Printf("%s🛑 Press Ctrl+C to stop%s\n", cyan, reset)
	fmt.Println(strings.Repeat("═", 50) + "\n")
}
