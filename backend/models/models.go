package models

import "time"

// User 用户表
type User struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	Username     string    `gorm:"uniqueIndex;size:64;not null" json:"username"`
	PasswordHash string    `gorm:"not null" json:"-"`
	CreatedAt    time.Time `json:"createdAt"`
	Posters      []Poster  `gorm:"constraint:OnDelete:CASCADE" json:"-"`
}

// Poster 海报，归属于某个用户。Data 字段保存画布的完整 JSON 状态。
type Poster struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	UserID    uint      `gorm:"index;not null" json:"userId"`
	Name      string    `gorm:"size:128;not null;default:'未命名海报'" json:"name"`
	Data      string    `gorm:"type:text" json:"data"`
	Thumbnail string    `gorm:"type:text" json:"thumbnail"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}
