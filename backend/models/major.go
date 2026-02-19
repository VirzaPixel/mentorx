package models

import "time"

type Major struct {
    ID          uint      `gorm:"primaryKey" json:"id"`
    Name        string    `gorm:"size:50;unique;not null" json:"name"`
    Description string    `gorm:"type:text" json:"description,omitempty"`
    CreatedAt   time.Time `json:"created_at"`
    UpdatedAt   time.Time `json:"updated_at"`
}

