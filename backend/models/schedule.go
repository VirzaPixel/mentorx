package models

import "time"

type Schedule struct {
	ID          uint          `gorm:"primaryKey" json:"id"`
	MajorID     *uint         `json:"major_id,omitempty"`
	Major       *Major        `gorm:"foreignKey:MajorID" json:"major,omitempty"`
	Title       string        `gorm:"size:100;not null" json:"title"`
	Description string        `gorm:"type:text" json:"description,omitempty"`
	StartDate   time.Time     `gorm:"type:date;not null" json:"start_date"`
	EndDate     time.Time     `gorm:"type:date;not null" json:"end_date"`
	Days        []ScheduleDay `gorm:"foreignKey:ScheduleID" json:"days"`
	CreatedBy   uint          `gorm:"not null" json:"created_by"`
	CreatedAt   time.Time     `json:"created_at"`
	UpdatedAt   time.Time     `json:"updated_at"`
}
