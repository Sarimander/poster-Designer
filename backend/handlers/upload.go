package handlers

import (
	"crypto/hmac"
	"crypto/sha1"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net/http"
	"path/filepath"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"poster-designer-backend/config"
)

// Upload 本地上传降级方案：接收 multipart 文件并保存到本地，返回可访问 URL。
// 当未配置阿里云 OSS 时，前端使用该接口完成图片上传。
func Upload(cfg *config.Config) gin.HandlerFunc {
	return func(c *gin.Context) {
		file, err := c.FormFile("file")
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "未接收到文件"})
			return
		}
		ext := strings.ToLower(filepath.Ext(file.Filename))
		name := fmt.Sprintf("%d%s", time.Now().UnixNano(), ext)
		dst := filepath.Join(cfg.UploadDir, name)
		if err := c.SaveUploadedFile(file, dst); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "保存文件失败"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"url": "/uploads/" + name})
	}
}

// OSSPolicy 生成阿里云 OSS 直传所需的 Policy 与签名（前端直传）。
// 未配置 OSS 时返回 ossEnabled=false，提示前端走本地上传。
func OSSPolicy(cfg *config.Config) gin.HandlerFunc {
	return func(c *gin.Context) {
		if !cfg.OSSEnabled() {
			c.JSON(http.StatusOK, gin.H{"ossEnabled": false})
			return
		}

		expire := time.Now().Add(30 * time.Minute).UTC().Format("2006-01-02T15:04:05Z")
		dir := "poster/" + time.Now().Format("20060102") + "/"

		policyMap := map[string]interface{}{
			"expiration": expire,
			"conditions": []interface{}{
				[]interface{}{"starts-with", "$key", dir},
				[]interface{}{"content-length-range", 0, 20 * 1024 * 1024},
			},
		}
		policyBytes, _ := json.Marshal(policyMap)
		policyBase64 := base64.StdEncoding.EncodeToString(policyBytes)

		h := hmac.New(sha1.New, []byte(cfg.OSSAccessKeySecret))
		h.Write([]byte(policyBase64))
		signature := base64.StdEncoding.EncodeToString(h.Sum(nil))

		host := fmt.Sprintf("https://%s.%s", cfg.OSSBucket, cfg.OSSEndpoint)
		c.JSON(http.StatusOK, gin.H{
			"ossEnabled":  true,
			"accessKeyId": cfg.OSSAccessKeyID,
			"policy":      policyBase64,
			"signature":   signature,
			"host":        host,
			"dir":         dir,
		})
	}
}
