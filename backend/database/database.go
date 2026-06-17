package database

import (
	"log"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"

	"poster-designer-backend/models"
)

var DB *gorm.DB

// Init 打开 SQLite 数据库并自动迁移表结构。
func Init(dbPath string) {
	db, err := gorm.Open(sqlite.Open(dbPath), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Warn),
	})
	if err != nil {
		log.Fatalf("无法连接数据库: %v", err)
	}

	if err := db.AutoMigrate(&models.User{}, &models.Poster{}); err != nil {
		log.Fatalf("数据库迁移失败: %v", err)
	}

	DB = db
	log.Println("数据库已就绪:", dbPath)
}
