package main

import (
	"fmt"
	"pkl-backend/config"
	"pkl-backend/models"
	"time"
)

func main() {
	config.ConnectDB()

	fmt.Println("🌱 Seeding Hadir Attendance for User 1...")

	now := time.Now()
	dateOnly := models.DateOnly{Time: time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC)}

	morningIn := time.Date(now.Year(), now.Month(), now.Day(), 7, 30, 0, 0, time.Local)
	afternoonIn := time.Date(now.Year(), now.Month(), now.Day(), 12, 15, 0, 0, time.Local)

	attendance := models.Attendance{
		UserID:           1,
		MajorID:          1,
		Date:             dateOnly,
		MorningCheckIn:   &morningIn,
		MorningStatus:    "Hadir",
		AfternoonCheckIn: &afternoonIn,
		AfternoonStatus:  "Hadir",
		Notes:            "Seed data: Hadir protokol terverifikasi",
	}

	// Check if already exists
	var existing models.Attendance
	if err := config.DB.Where("user_id = ? AND date = ?", 1, dateOnly).First(&existing).Error; err == nil {
		fmt.Println("⚠️ Record already exists. Updating...")
		attendance.ID = existing.ID
		config.DB.Save(&attendance)
	} else {
		config.DB.Create(&attendance)
		fmt.Println("✅ Created new Hadir attendance record.")
	}

	fmt.Println("🚀 Seeding complete.")
}
