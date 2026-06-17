package config

import (
	"log"
	"os"

	"github.com/joho/godotenv"
)

// Config 保存应用运行所需的全部配置，均可通过环境变量覆盖。
type Config struct {
	Port      string
	JWTSecret string
	DBPath    string
	UploadDir string

	// 阿里云 OSS（可选，未配置时使用本地上传降级方案）
	OSSEndpoint        string
	OSSBucket          string
	OSSAccessKeyID     string
	OSSAccessKeySecret string

	// 阿里云百炼 AI 生图（可选，未配置时返回占位图）
	DashScopeAPIKey string
}

func getEnv(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}

// Load 从环境变量读取配置并填充默认值。
func Load() *Config {
	// 自动加载当前目录下的 .env 文件（若存在）。已存在的系统环境变量优先级更高。
	if err := godotenv.Load(); err != nil {
		log.Println("未找到 .env 文件，使用系统环境变量或默认值")
	} else {
		log.Println("已加载 .env 配置文件")
	}

	return &Config{
		Port:      getEnv("PORT", "8080"),
		JWTSecret: getEnv("JWT_SECRET", "poster-designer-dev-secret-change-me"),
		DBPath:    getEnv("DB_PATH", "poster.db"),
		UploadDir: getEnv("UPLOAD_DIR", "uploads"),

		OSSEndpoint:        os.Getenv("OSS_ENDPOINT"),
		OSSBucket:          os.Getenv("OSS_BUCKET"),
		OSSAccessKeyID:     os.Getenv("OSS_ACCESS_KEY_ID"),
		OSSAccessKeySecret: os.Getenv("OSS_ACCESS_KEY_SECRET"),

		DashScopeAPIKey: os.Getenv("DASHSCOPE_API_KEY"),
	}
}

// OSSEnabled 判断是否配置了 OSS 直传。
func (c *Config) OSSEnabled() bool {
	return c.OSSEndpoint != "" && c.OSSBucket != "" && c.OSSAccessKeyID != "" && c.OSSAccessKeySecret != ""
}
