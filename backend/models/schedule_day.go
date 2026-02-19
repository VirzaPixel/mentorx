package models

import "time"

type ScheduleDay struct {
	ID             uint      `gorm:"primaryKey" json:"id"`
	ScheduleID     uint      `gorm:"not null;index" json:"schedule_id"`
	DayName        string    `gorm:"size:20;not null" json:"day_name"` // e.g., "Senin", "Selasa", etc.
	Date           time.Time `gorm:"type:date;not null" json:"date"`
	WorkStartTime  string    `gorm:"size:5;default:'07:00'" json:"work_start_time"`
	WorkEndTime    string    `gorm:"size:5;default:'15:00'" json:"work_end_time"`
	BreakStartTime string    `gorm:"size:5;default:'12:00'" json:"break_start_time"`
	BreakEndTime   string    `gorm:"size:5;default:'12:45'" json:"break_end_time"`
	Activity       string    `gorm:"type:text" json:"activity,omitempty"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}
