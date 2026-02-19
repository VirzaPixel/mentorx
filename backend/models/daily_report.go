package models

import "time"

type DailyReport struct {
	ID         uint              `gorm:"primaryKey" json:"id"`
	UserID     uint              `gorm:"not null;index" json:"user_id"`
	User       User              `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Date       time.Time         `gorm:"type:date;not null;index" json:"date"`
	Activities string            `gorm:"type:text;not null" json:"activities"`
	Activity   string            `gorm:"type:text" json:"activity,omitempty"`
	Photo      []byte            `gorm:"type:longblob" json:"photo,omitempty"`
	MajorID    *uint             `json:"major_id,omitempty"`
	Major      *Major            `gorm:"foreignKey:MajorID" json:"major,omitempty"`
	Status     string            `gorm:"size:20;default:'pending'" json:"status"`
	ReviewedBy *uint             `json:"reviewed_by,omitempty"`
	Reviewer   *User             `gorm:"foreignKey:ReviewedBy" json:"reviewer,omitempty"`
	ReviewedAt *time.Time        `json:"reviewed_at,omitempty"`
	Grade      *DailyReportGrade `gorm:"foreignKey:DailyReportID" json:"grade,omitempty"`
	CreatedAt  time.Time         `json:"created_at"`
	UpdatedAt  time.Time         `json:"updated_at"`
}

type DailyReportGrade struct {
	ID            uint        `gorm:"primaryKey" json:"id"`
	DailyReportID uint        `gorm:"not null;uniqueIndex" json:"daily_report_id"`
	DailyReport   DailyReport `gorm:"foreignKey:DailyReportID" json:"daily_report,omitempty"`
	Grade         string      `gorm:"size:5;not null" json:"grade"`
	Notes         string      `gorm:"type:text" json:"notes,omitempty"`
	GradedBy      uint        `gorm:"not null" json:"graded_by"`
	GradedByUser  User        `gorm:"foreignKey:GradedBy" json:"graded_by_user,omitempty"`
	SignatureURL  string      `gorm:"size:255" json:"signature_url,omitempty"`
	CreatedAt     time.Time   `json:"created_at"`
	UpdatedAt     time.Time   `json:"updated_at"`
}
