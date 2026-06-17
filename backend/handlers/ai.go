package handlers

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"poster-designer-backend/config"
)

type aiRequest struct {
	Prompt string `json:"prompt" binding:"required"`
	Size   string `json:"size"`
}

// AIGenerate AI 生图代理。
// 已配置 DASHSCOPE_API_KEY 时调用阿里云百炼文生图模型；否则返回占位图，保证流程可演示。
func AIGenerate(cfg *config.Config) gin.HandlerFunc {
	return func(c *gin.Context) {
		var req aiRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "请输入提示词"})
			return
		}
		size := req.Size
		if size == "" {
			size = "1024*1024"
		}

		if cfg.DashScopeAPIKey == "" {
			// 降级：返回占位图（带提示词文案的随机图）。
			placeholder := "https://picsum.photos/seed/" + url.QueryEscape(req.Prompt) + "/1024/1024"
			c.JSON(http.StatusOK, gin.H{
				"url":      placeholder,
				"fallback": true,
				"message":  "未配置百炼 API Key，返回占位图。配置 DASHSCOPE_API_KEY 后即可真实生成。",
			})
			return
		}

		imgURL, err := callDashScope(cfg.DashScopeAPIKey, req.Prompt, size)
		if err != nil {
			c.JSON(http.StatusBadGateway, gin.H{"error": "AI 生图失败: " + err.Error()})
			return
		}

		// 百炼返回的是临时 URL（约 24 小时失效），转存为持久地址。
		persistURL := persistAIImage(cfg, imgURL)
		c.JSON(http.StatusOK, gin.H{"url": persistURL, "fallback": false})
	}
}

// persistAIImage 将百炼临时图片转存为持久地址：
// 已配置 OSS 时转存到自有 OSS；否则保存到本地 uploads；任何环节失败则回退原始临时 URL。
func persistAIImage(cfg *config.Config, srcURL string) string {
	data, contentType, err := downloadImage(srcURL)
	if err != nil {
		return srcURL
	}

	ext := ".png"
	if strings.Contains(contentType, "jpeg") {
		ext = ".jpg"
	} else if strings.Contains(contentType, "webp") {
		ext = ".webp"
	}
	name := fmt.Sprintf("%d%s", time.Now().UnixNano(), ext)

	if cfg.OSSEnabled() {
		key := "poster/ai/" + time.Now().Format("20060102") + "/" + name
		if url, err := putToOSS(cfg, key, data, contentType); err == nil {
			return url
		}
	}

	// 本地回退
	dst := filepath.Join(cfg.UploadDir, name)
	if err := os.WriteFile(dst, data, 0o644); err != nil {
		return srcURL
	}
	return "/uploads/" + name
}

// callDashScope 调用百炼异步文生图任务并轮询结果。
func callDashScope(apiKey, prompt, size string) (string, error) {
	createBody := map[string]interface{}{
		"model": "wanx2.1-t2i-turbo",
		"input": map[string]interface{}{"prompt": prompt},
		"parameters": map[string]interface{}{
			"size": size,
			"n":    1,
		},
	}
	bodyBytes, _ := json.Marshal(createBody)
	createReq, _ := http.NewRequest(http.MethodPost,
		"https://dashscope.aliyuncs.com/api/v1/services/aigc/text2image/image-synthesis",
		bytes.NewReader(bodyBytes))
	createReq.Header.Set("Authorization", "Bearer "+apiKey)
	createReq.Header.Set("Content-Type", "application/json")
	createReq.Header.Set("X-DashScope-Async", "enable")

	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(createReq)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()
	data, _ := io.ReadAll(resp.Body)

	var createResp struct {
		Output struct {
			TaskID string `json:"task_id"`
		} `json:"output"`
		Message string `json:"message"`
	}
	if err := json.Unmarshal(data, &createResp); err != nil {
		return "", err
	}
	if createResp.Output.TaskID == "" {
		return "", fmt.Errorf("创建任务失败: %s", createResp.Message)
	}

	// 轮询任务结果，最多 60 秒。
	taskURL := "https://dashscope.aliyuncs.com/api/v1/tasks/" + createResp.Output.TaskID
	for i := 0; i < 30; i++ {
		time.Sleep(2 * time.Second)
		queryReq, _ := http.NewRequest(http.MethodGet, taskURL, nil)
		queryReq.Header.Set("Authorization", "Bearer "+apiKey)
		qResp, err := client.Do(queryReq)
		if err != nil {
			continue
		}
		qData, _ := io.ReadAll(qResp.Body)
		qResp.Body.Close()

		var qResult struct {
			Output struct {
				TaskStatus string `json:"task_status"`
				Results    []struct {
					URL string `json:"url"`
				} `json:"results"`
			} `json:"output"`
		}
		if err := json.Unmarshal(qData, &qResult); err != nil {
			continue
		}
		switch qResult.Output.TaskStatus {
		case "SUCCEEDED":
			if len(qResult.Output.Results) > 0 {
				return qResult.Output.Results[0].URL, nil
			}
			return "", fmt.Errorf("任务成功但无结果")
		case "FAILED":
			return "", fmt.Errorf("生图任务失败")
		}
	}
	return "", fmt.Errorf("生图超时")
}
