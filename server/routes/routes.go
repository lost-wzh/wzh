package routes

import (
    "homework/server/controllers"

    "github.com/gin-gonic/gin"
)

func SetupRoutes(router *gin.Engine, questionCtrl *controllers.QuestionController) {
    api := router.Group("/api")
    {
        // 题目管理接口
        api.GET("/questions", questionCtrl.GetQuestions)                // 获取题目列表
        api.POST("/questions/generate", questionCtrl.GenerateQuestions) // AI生成题目
        api.POST("/questions", questionCtrl.CreateQuestion)             // 创建题目
        api.PUT("/questions/:id", questionCtrl.UpdateQuestion)          // 更新题目（使用ID）
        api.DELETE("/questions/:id", questionCtrl.DeleteQuestion)       // 删除单个题目（使用ID）
        api.DELETE("/questions/batch", questionCtrl.BatchDeleteQuestions) // 批量删除题目
        
        // 学习心得接口
        api.GET("/study-notes", questionCtrl.GetStudyNotes)
    }
}