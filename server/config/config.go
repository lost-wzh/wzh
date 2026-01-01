package config

import (
    "os"
    "strconv"
    "time"
)

type Config struct {
    Port        string
    DatabaseURL string
    AIAPIKey    string
    AIBaseURL   string
    AIModel     string
    Debug       bool
    AITimeout   time.Duration  // 使用 time 包
    MaxRetries  int
}

func LoadConfig() *Config {
    return &Config{
        Port:        getEnv("PORT", "8080"),
        DatabaseURL: getEnv("DATABASE_URL", "questions.db"),
        AIAPIKey:    getEnv("AI_API_KEY", ""),
        AIBaseURL:   getEnv("AI_BASE_URL", "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions"),
        AIModel:     getEnv("AI_MODEL", "qwen-max"),
        Debug:       getBoolEnv("DEBUG", false),
        AITimeout:   getDurationEnv("AI_TIMEOUT", 30*time.Second),
        MaxRetries:  getIntEnv("AI_MAX_RETRIES", 3),
    }
}

func getEnv(key, defaultValue string) string {
    if value := os.Getenv(key); value != "" {
        return value
    }
    return defaultValue
}

func getIntEnv(key string, defaultValue int) int {
    if value := os.Getenv(key); value != "" {
        if intValue, err := strconv.Atoi(value); err == nil {
            return intValue
        }
    }
    return defaultValue
}

func getBoolEnv(key string, defaultValue bool) bool {
    if value := os.Getenv(key); value != "" {
        if boolValue, err := strconv.ParseBool(value); err == nil {
            return boolValue
        }
    }
    return defaultValue
}

func getDurationEnv(key string, defaultValue time.Duration) time.Duration {
    if value := os.Getenv(key); value != "" {
        if intValue, err := strconv.Atoi(value); err == nil {
            return time.Duration(intValue) * time.Second
        }
    }
    return defaultValue
}