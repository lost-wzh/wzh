package main

import (
    "log"
    "os"
    "strings"
    "path/filepath"
    "homework/server/config"
    "homework/server/controllers"
    "homework/server/models"
    "homework/server/routes"
    "homework/server/services"

    "github.com/gin-gonic/gin"
    "github.com/joho/godotenv"
    "gorm.io/driver/sqlite"
    "gorm.io/gorm"
)

func maskString(s string, showLen int) string {
    if s == "" {
        return "[空]"
    }
    if len(s) <= showLen {
        return "[已设置]"
    }
    return s[:showLen] + "..."
}

func main() {
    // 加载环境变量
    envFiles := []string{
        ".env",                    // 当前目录
        "../.env",                 // 父目录
        "server/.env",             // server目录
        filepath.Join("..", "server", ".env"), // 从父目录的server
    }
    
    var envLoaded bool
    for _, envFile := range envFiles {
        if _, err := os.Stat(envFile); err == nil {
            if err := godotenv.Load(envFile); err == nil {
                log.Printf("✅ 从 %s 加载环境变量", envFile)
                envLoaded = true
                break
            }
        }
    }
    
    if !envLoaded {
        log.Println("⚠️  未找到 .env 文件, 使用环境变量或默认配置")
    }
    
    // 加载配置
    cfg := config.LoadConfig()
    
    // 打印配置信息
    log.Println("🎯 配置信息:")
    log.Printf("  服务端口: %s", cfg.Port)
    log.Printf("  数据库文件: %s", cfg.DatabaseURL)
    log.Printf("  AI模型: %s", cfg.AIModel)
    log.Printf("  AI超时: %v", cfg.AITimeout)
    log.Printf("  最大重试: %d", cfg.MaxRetries)
    log.Printf("  调试模式: %v", cfg.Debug)
    
    if cfg.AIAPIKey != "" {
        log.Printf("  ✅ AI API Key: %s...", maskString(cfg.AIAPIKey, 8))
    } else {
        log.Println("  ❌ AI API Key: 未配置！")
    }
    
    // 初始化数据库
    log.Printf("📂 连接数据库: %s", cfg.DatabaseURL)
    
    db, err := gorm.Open(sqlite.Open(cfg.DatabaseURL), &gorm.Config{})
    if err != nil {
        log.Fatal("❌ 数据库连接失败:", err)
    }
    
    log.Println("✅ 数据库连接成功")
    
    // 自动迁移表结构
    log.Println("🔄 迁移数据库表结构...")
    if err := db.AutoMigrate(&models.Question{}); err != nil {
        log.Fatal("❌ 数据库迁移失败:", err)
    }
    log.Println("✅ 数据库表结构迁移完成")
    
    // 检查表数据
    var count int64
    db.Model(&models.Question{}).Count(&count)
    log.Printf("📊 当前题目数量: %d", count)
    
    // 初始化AI服务
    aiService := services.NewAIService(
        cfg.AIAPIKey,
        cfg.AIBaseURL,
        cfg.AIModel,
        cfg.AITimeout,
        cfg.MaxRetries,
        cfg.Debug,
    )
    
    // 初始化控制器
    questionCtrl := controllers.NewQuestionController(db, aiService)
    
    // 创建Gin路由
    router := gin.Default()

    // 设置路由
    routes.SetupRoutes(router, questionCtrl)

    
    // 添加CORS中间件（前端访问需要）
    router.Use(func(c *gin.Context) {
        c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
        c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
        c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
        c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE, PATCH")
        
        if c.Request.Method == "OPTIONS" {
            c.AbortWithStatus(204)
            return
        }
        
        c.Next()
    })

     // ✅ 静态文件处理
    frontendPath := "../client/dist"
    indexPath := filepath.Join(frontendPath, "index.html")
    
    if _, err := os.Stat(frontendPath); err == nil {
        log.Printf("✅ 找到前端目录: %s", frontendPath)
        
        // 方法1：直接检查文件并响应
        router.Use(func(c *gin.Context) {
            path := c.Request.URL.Path
            
            // 跳过API请求
            if strings.HasPrefix(path, "/api") {
                c.Next()
                return
            }
            
            // 根路径返回index.html
            if path == "/" || path == "" {
                c.File(indexPath)
                c.Abort()
                return
            }
            
            // 尝试提供静态文件
            filePath := filepath.Join(frontendPath, path)
            if _, err := os.Stat(filePath); err == nil {
                c.File(filePath)
                c.Abort()
                return
            }
            
            // 否则返回index.html（SPA）
            c.File(indexPath)
            c.Abort()
        })
    }
    
    // 启动服务
    log.Printf("🚀 服务启动在 http://localhost:%s", cfg.Port)
    if err := router.Run(":" + cfg.Port); err != nil {
        log.Fatal("❌ 服务启动失败:", err)
    }
}