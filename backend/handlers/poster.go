package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"poster-designer-backend/database"
	"poster-designer-backend/models"
)

type posterPayload struct {
	Name      string `json:"name"`
	Data      string `json:"data"`
	Thumbnail string `json:"thumbnail"`
}

// ListPosters 返回当前用户的所有海报（不含完整 data，减小体积）。
func ListPosters(c *gin.Context) {
	uid := c.GetUint("userID")
	var posters []models.Poster
	database.DB.Where("user_id = ?", uid).Order("updated_at desc").Find(&posters)

	list := make([]gin.H, 0, len(posters))
	for _, p := range posters {
		list = append(list, gin.H{
			"id":        p.ID,
			"name":      p.Name,
			"thumbnail": p.Thumbnail,
			"updatedAt": p.UpdatedAt,
			"createdAt": p.CreatedAt,
		})
	}
	c.JSON(http.StatusOK, gin.H{"posters": list})
}

// GetPoster 返回单个海报的完整内容。
func GetPoster(c *gin.Context) {
	uid := c.GetUint("userID")
	var poster models.Poster
	if err := database.DB.Where("id = ? AND user_id = ?", c.Param("id"), uid).First(&poster).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "海报不存在"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"poster": poster})
}

// CreatePoster 新建海报。
func CreatePoster(c *gin.Context) {
	uid := c.GetUint("userID")
	var req posterPayload
	_ = c.ShouldBindJSON(&req)
	if req.Name == "" {
		req.Name = "未命名海报"
	}
	poster := models.Poster{UserID: uid, Name: req.Name, Data: req.Data, Thumbnail: req.Thumbnail}
	if err := database.DB.Create(&poster).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "创建失败"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"poster": poster})
}

// UpdatePoster 更新（自动保存）海报内容。
func UpdatePoster(c *gin.Context) {
	uid := c.GetUint("userID")
	var poster models.Poster
	if err := database.DB.Where("id = ? AND user_id = ?", c.Param("id"), uid).First(&poster).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "海报不存在"})
		return
	}
	var req posterPayload
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数错误"})
		return
	}
	updates := map[string]interface{}{"data": req.Data, "thumbnail": req.Thumbnail}
	if req.Name != "" {
		updates["name"] = req.Name
	}
	database.DB.Model(&poster).Updates(updates)
	c.JSON(http.StatusOK, gin.H{"poster": poster})
}

// DeletePoster 删除海报。
func DeletePoster(c *gin.Context) {
	uid := c.GetUint("userID")
	if err := database.DB.Where("id = ? AND user_id = ?", c.Param("id"), uid).Delete(&models.Poster{}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "删除失败"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}
