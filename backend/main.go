package main

import (
	"log"
	"os"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"poster-designer-backend/config"
	"poster-designer-backend/database"
	"poster-designer-backend/handlers"
	"poster-designer-backend/middleware"
)

func main() {
	cfg := config.Load()

	// 确保上传目录存在
	if err := os.MkdirAll(cfg.UploadDir, 0o755); err != nil {
		log.Fatalf("无法创建上传目录: %v", err)
	}

	database.Init(cfg.DBPath)

	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowAllOrigins:  true,
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: false,
		MaxAge:           12 * time.Hour,
	}))

	// 静态文件：本地上传的图片
	r.Static("/uploads", cfg.UploadDir)

	api := r.Group("/api")
	{
		api.POST("/register", handlers.Register(cfg))
		api.POST("/login", handlers.Login(cfg))

		authed := api.Group("")
		authed.Use(middleware.AuthRequired(cfg.JWTSecret))
		{
			authed.GET("/me", handlers.Me)

			authed.GET("/posters", handlers.ListPosters)
			authed.POST("/posters", handlers.CreatePoster)
			authed.GET("/posters/:id", handlers.GetPoster)
			authed.PUT("/posters/:id", handlers.UpdatePoster)
			authed.DELETE("/posters/:id", handlers.DeletePoster)

			authed.POST("/upload", handlers.Upload(cfg))
			authed.GET("/oss/policy", handlers.OSSPolicy(cfg))
			authed.POST("/ai/image", handlers.AIGenerate(cfg))
		}
	}

	log.Printf("服务启动于 http://localhost:%s", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatalf("服务启动失败: %v", err)
	}
}
