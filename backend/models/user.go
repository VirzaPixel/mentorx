package models

import "time"

type User struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Email     string    `gorm:"unique;size:100;not null" json:"email"`
	Username  string    `gorm:"size:50" json:"username"`
	Password  string    `gorm:"size:255;not null" json:"-"`
	FullName  string    `gorm:"size:100;not null" json:"full_name"`
	NIS       string    `gorm:"size:20" json:"nis,omitempty"`
	Role      string    `gorm:"size:20;default:'siswa';index" json:"role"`
	MajorID   *uint     `json:"major_id,omitempty"`
	Major     *Major    `gorm:"foreignKey:MajorID;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;" json:"major,omitempty"`
	Signature []byte    `gorm:"type:longblob" json:"signature,omitempty"`
	Photo     []byte    `gorm:"type:longblob" json:"photo,omitempty"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}