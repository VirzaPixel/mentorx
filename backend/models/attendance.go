package models

import (
	"database/sql/driver"
	"fmt"
	"time"
)

// DateOnly represents a date without time component
type DateOnly struct {
	time.Time
}

// Scan implements sql.Scanner interface
func (d *DateOnly) Scan(value interface{}) error {
	if value == nil {
		return nil
	}

	switch v := value.(type) {
	case time.Time:
		d.Time = time.Date(v.Year(), v.Month(), v.Day(), 0, 0, 0, 0, time.UTC)
		return nil
	case []byte:
		t, err := time.Parse("2006-01-02", string(v))
		if err != nil {
			return err
		}
		d.Time = time.Date(t.Year(), t.Month(), t.Day(), 0, 0, 0, 0, time.UTC)
		return nil
	case string:
		t, err := time.Parse("2006-01-02", v)
		if err != nil {
			return err
		}
		d.Time = time.Date(t.Year(), t.Month(), t.Day(), 0, 0, 0, 0, time.UTC)
		return nil
	}

	return fmt.Errorf("cannot scan %T into DateOnly", value)
}

// Value implements driver.Valuer interface
func (d DateOnly) Value() (driver.Value, error) {
	if d.Time.IsZero() {
		return nil, nil
	}
	// Return as string in YYYY-MM-DD format
	return d.Time.Format("2006-01-02"), nil
}

type Attendance struct {
	ID      uint     `gorm:"primaryKey" json:"id"`
	UserID  uint     `gorm:"not null;index" json:"user_id"`
	User    User     `gorm:"foreignKey:UserID" json:"user,omitempty"`
	MajorID uint     `json:"major_id"`
	Major   Major    `gorm:"foreignKey:MajorID" json:"major,omitempty"`
	Date    DateOnly `gorm:"type:date;not null" json:"date"`

	// Morning
	MorningCheckIn *time.Time `json:"morning_check_in"`
	MorningStatus  string     `gorm:"type:varchar(20)" json:"morning_status"` // "Hadir", "Telat"
	MorningPhoto   []byte     `gorm:"type:longblob" json:"morning_photo,omitempty"`

	// Afternoon
	AfternoonCheckIn *time.Time `json:"afternoon_check_in"`
	AfternoonStatus  string     `gorm:"type:varchar(20)" json:"afternoon_status"` // "Hadir", "Telat"
	AfternoonPhoto   []byte     `gorm:"type:longblob" json:"afternoon_photo,omitempty"`

	Notes     string    `json:"notes,omitempty"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
