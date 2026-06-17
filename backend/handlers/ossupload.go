package handlers

import (
	"bytes"
	"crypto/hmac"
	"crypto/sha1"
	"encoding/base64"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"

	"poster-designer-backend/config"
)

// putToOSS 使用 OSS PutObject 接口（服务端签名）上传字节流，返回可访问的对象 URL。
// 参考：https://help.aliyun.com/zh/oss/developer-reference/put-object
func putToOSS(cfg *config.Config, objectKey string, data []byte, contentType string) (string, error) {
	if contentType == "" {
		contentType = "application/octet-stream"
	}
	date := time.Now().UTC().Format(http.TimeFormat)

	// 构造待签名字符串：
	// VERB\nContent-MD5\nContent-Type\nDate\nCanonicalizedResource
	resource := "/" + cfg.OSSBucket + "/" + objectKey
	stringToSign := strings.Join([]string{
		http.MethodPut,
		"",
		contentType,
		date,
		resource,
	}, "\n")

	h := hmac.New(sha1.New, []byte(cfg.OSSAccessKeySecret))
	h.Write([]byte(stringToSign))
	signature := base64.StdEncoding.EncodeToString(h.Sum(nil))

	host := fmt.Sprintf("https://%s.%s", cfg.OSSBucket, cfg.OSSEndpoint)
	reqURL := host + "/" + objectKey

	req, err := http.NewRequest(http.MethodPut, reqURL, bytes.NewReader(data))
	if err != nil {
		return "", err
	}
	req.Header.Set("Content-Type", contentType)
	req.Header.Set("Date", date)
	req.Header.Set("Authorization", fmt.Sprintf("OSS %s:%s", cfg.OSSAccessKeyID, signature))

	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return "", fmt.Errorf("OSS 上传失败(%d): %s", resp.StatusCode, string(body))
	}
	return reqURL, nil
}

// downloadImage 下载远程图片，返回字节内容与 Content-Type。
func downloadImage(srcURL string) ([]byte, string, error) {
	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Get(srcURL)
	if err != nil {
		return nil, "", err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, "", fmt.Errorf("下载图片失败: %d", resp.StatusCode)
	}
	data, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, "", err
	}
	ct := resp.Header.Get("Content-Type")
	if ct == "" {
		ct = "image/png"
	}
	return data, ct, nil
}
