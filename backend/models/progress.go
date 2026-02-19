package models

import "time"

type ProgressTracking struct {
    ID                    uint      `gorm:"primaryKey" json:"id"`
    UserID                uint      `gorm:"not null;uniqueIndex" json:"user_id"`
    User                  User      `gorm:"foreignKey:UserID" json:"user,omitempty"`
    TotalDays             int       `gorm:"default:120" json:"total_days"`
    CompletedDays         int       `gorm:"default:0" json:"completed_days"`
    AttendanceCount       int       `gorm:"default:0" json:"attendance_count"`
    DailyReportCount      int       `gorm:"default:0" json:"daily_report_count"`
    DailyReportGradedCount int      `gorm:"default:0" json:"daily_report_graded_count"`
    ProgressPercentage    float64   `gorm:"type:decimal(5,2);default:0.00;index" json:"progress_percentage"`
    LastUpdated           time.Time `gorm:"type:date;not null" json:"last_updated"`
    CreatedAt             time.Time `json:"created_at"`
    UpdatedAt             time.Time `json:"updated_at"`
}

