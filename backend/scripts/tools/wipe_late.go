package main

import (
	"fmt"
	"pkl-backend/config"
	"pkl-backend/models"
)

func main() {
	config.ConnectDB()

	fmt.Println("🧹 Initiating Database Cleanup: Purging 'Telat' records from system matrix...")

	// Find and delete records that are marked as 'Telat'
	result := config.DB.Where("morning_status = ? OR afternoon_status = ?", "Telat", "Telat").Delete(&models.Attendance{})

	if result.Error != nil {
		fmt.Printf("❌ Protocol Failure: %v\n", result.Error)
		return
	}

	fmt.Printf("✅ Success: Purged %d records from the attendance logistics network.\n", result.RowsAffected)
	fmt.Println("🚀 System matrix stabilized. 'Absensi Telat' node reset to 0.")
}
