package controllers

import (
    "net/http"
    "os"
    "strconv"
    "log"
    "fmt"
    "homework/server/models"
    "homework/server/services"
    "github.com/gin-gonic/gin"
    "gorm.io/gorm"
)

type QuestionController struct {
    db         *gorm.DB
    aiService  *services.AIService
}

func NewQuestionController(db *gorm.DB, aiService *services.AIService) *QuestionController {
    return &QuestionController{
        db:        db,
        aiService: aiService,
    }
}

// GetQuestions 获取题目列表（分页+筛选）
func (ctrl *QuestionController) GetQuestions(c *gin.Context) {
    var pageReq models.PageRequest
    if err := c.ShouldBindQuery(&pageReq); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    if pageReq.Page == 0 {
        pageReq.Page = 1
    }
    if pageReq.PageSize == 0 {
        pageReq.PageSize = 10
    }

    if pageReq.Page < 1 {
        pageReq.Page = 1
    }
    if pageReq.PageSize < 1 {
        pageReq.PageSize = 10
    }
    if pageReq.PageSize > 50 {
        pageReq.PageSize = 50
    }
    
    var questions []models.Question
    var total int64
    
    query := ctrl.db.Model(&models.Question{})
    
    if pageReq.Type != "" {
        query = query.Where("type = ?", pageReq.Type)
    }
    
    if pageReq.Keyword != "" {
        query = query.Where("title LIKE ? OR content LIKE ?", 
            "%"+pageReq.Keyword+"%", "%"+pageReq.Keyword+"%")
    }
    
    query.Count(&total)
    offset := (pageReq.Page - 1) * pageReq.PageSize
    query.Limit(pageReq.PageSize).Offset(offset).Find(&questions)
    
    c.JSON(http.StatusOK, gin.H{
        "data":  questions,
        "total": total,
        "page":  pageReq.Page,
        "size":  pageReq.PageSize,
    })
}

func (ctrl *QuestionController) GenerateQuestions(c *gin.Context) {
    var req models.GenerateRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    // 调用AI服务生成题目
    questions, err := ctrl.aiService.GenerateQuestions(req)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{
        "data": questions, // 直接返回生成的题目
        "message": fmt.Sprintf("成功生成 %d 道题目", len(questions)),
        "total_generated": len(questions),
        "note": "请选择需要保存的题目，然后点击确认添加",
    })
}

// CreateQuestion 添加题目
func (ctrl *QuestionController) CreateQuestion(c *gin.Context) {
    var question models.Question
    
    log.Println("📥 收到创建题目请求")
    
    if err := c.ShouldBindJSON(&question); err != nil {
        log.Printf("❌ JSON解析失败: %v", err)
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    log.Printf("📝 解析的题目数据: Title=%s, Language=%s, Type=%s", 
        question.Title, question.Language, question.Type)
    
    // 检查必填字段
    if question.Title == "" {
        log.Println("❌ 标题不能为空")
        c.JSON(http.StatusBadRequest, gin.H{"error": "标题不能为空"})
        return
    }
    
    if question.Content == "" {
        log.Println("❌ 内容不能为空")
        c.JSON(http.StatusBadRequest, gin.H{"error": "内容不能为空"})
        return
    }
    
    // 检查唯一性约束
    var count int64
    ctrl.db.Model(&models.Question{}).
        Where("title = ? AND language = ?", question.Title, question.Language).
        Count(&count)
    
    if count > 0 {
        log.Printf("❌ 题目已存在: %s (%s)", question.Title, question.Language)
        c.JSON(http.StatusBadRequest, gin.H{"error": "相同标题和语言的题目已存在"})
        return
    }
    
    log.Println("💾 开始保存到数据库...")
    
    
    // 保存到数据库
    if err := ctrl.db.Create(&question).Error; err != nil {
        log.Printf("❌ 数据库保存失败: %v", err)
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    log.Printf("✅ 创建成功! ID=%d", question.ID)
    
    c.JSON(http.StatusOK, gin.H{
        "data": question,
        "message": "创建成功",
    })
}

// UpdateQuestion 更新题目
func (ctrl *QuestionController) UpdateQuestion(c *gin.Context) {
    id, err := strconv.Atoi(c.Param("id"))
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "无效的ID"})
        return
    }
    
    var question models.Question
    if err := ctrl.db.First(&question, id).Error; err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "题目不存在"})
        return
    }
    
    // 只更新允许的字段
    var updateData struct {
        Title       string `json:"title"`
        Content     string `json:"content"`
        Type        string `json:"type"`
        Difficulty  string `json:"difficulty"`
        Language    string `json:"language"`
        Options     string `json:"options"`
        Answer      string `json:"answer"`
        Explanation string `json:"explanation"`
    }
    
    if err := c.ShouldBindJSON(&updateData); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    // 更新字段
    if updateData.Title != "" {
        question.Title = updateData.Title
    }
    if updateData.Content != "" {
        question.Content = updateData.Content
    }
    if updateData.Type != "" {
        question.Type = models.QuestionType(updateData.Type)
    }
    if updateData.Difficulty != "" {
        question.Difficulty = models.Difficulty(updateData.Difficulty)
    }
    if updateData.Language != "" {
        question.Language = updateData.Language
    }
    if updateData.Options != "" {
        question.Options = updateData.Options
    }
    if updateData.Answer != "" {
        question.Answer = updateData.Answer
    }
    if updateData.Explanation != "" {
        question.Explanation = updateData.Explanation
    }
    
    if err := ctrl.db.Save(&question).Error; err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"data": question})
}

// DeleteQuestion 删除题目
func (ctrl *QuestionController) DeleteQuestion(c *gin.Context) {
    id, err := strconv.Atoi(c.Param("id"))
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "无效的ID"})
        return
    }
    
    result := ctrl.db.Unscoped().Delete(&models.Question{}, id)
    if result.Error != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
        return
    }
    
    if result.RowsAffected == 0 {
        c.JSON(http.StatusNotFound, gin.H{"error": "题目不存在"})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "删除成功"})
}

// BatchDeleteQuestions 批量删除题目
func (ctrl *QuestionController) BatchDeleteQuestions(c *gin.Context) {
    var ids []int
    if err := c.ShouldBindJSON(&ids); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    if len(ids) == 0 {
        c.JSON(http.StatusBadRequest, gin.H{"error": "请提供要删除的题目ID"})
        return
    }
    
    result := ctrl.db.Where("id IN ?", ids).Unscoped().Delete(&models.Question{})
    if result.Error != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{
        "message": "批量删除成功",
        "deleted_count": result.RowsAffected,
    })
}

func (ctrl *QuestionController) GetStudyNotes(c *gin.Context) {
    // 从 server 目录到 homework 目录的相对路径
    filePath := "../学习心得.md"
    
    content, err := os.ReadFile(filePath)
    if err != nil {
        // 如果失败，尝试其他可能的相对路径
        paths := []string{
            "../学习心得.md",           // 上一级目录
            "../../学习心得.md",          // 上两级目录（备用）
            "./学习心得.md",             // 当前目录
            "学习心得.md",               // 当前目录
        }
        
        var foundPath string
        for _, path := range paths {
            content, err = os.ReadFile(path)
            if err == nil {
                foundPath = path
                break
            }
        }
        
        if err != nil {
            // 所有路径都失败，返回错误信息
            c.JSON(http.StatusOK, gin.H{
                "data": `# 学习心得文件未找到

                尝试的路径:
                1. ../学习心得.md (从server目录向上一级)
                2. ../../学习心得.md
                3. ./学习心得.md
                4. 学习心得.md

                当前工作目录: ` + getCurrentDir() + `

                请确保 学习心得.md 文件存在于 homework 目录中。
                `,
                "success": false,
                "current_dir": getCurrentDir(),
            })
            return
        }
        filePath = foundPath
    }
    
    c.JSON(http.StatusOK, gin.H{
        "data": string(content),
        "success": true,
        "path": filePath,
    })
}

// 辅助函数：获取当前工作目录
func getCurrentDir() string {
    dir, err := os.Getwd()
    if err != nil {
        return "获取目录失败: " + err.Error()
    }
    return dir
}