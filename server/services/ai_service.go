// server/services/ai_service.go
package services

import (
    "bytes"
    "encoding/json"
    "fmt"
    "io"
    "net/http"
    "strings"
    "time"
    "homework/server/models"
    "log"
)

type AIService struct {
    APIKey       string
    BaseURL      string
    ModelName    string
    Timeout      time.Duration
    MaxRetries   int
    Debug        bool
}

type AIRequest struct {
    Model    string    `json:"model"`
    Messages []Message `json:"messages"`
    Stream   bool      `json:"stream"`
}

type Message struct {
    Role    string `json:"role"`
    Content string `json:"content"`
}

type AIResponse struct {
    Choices []struct {
        Message Message `json:"message"`
    } `json:"choices"`
    Error struct {
        Message string `json:"message"`
    } `json:"error"`
}

func NewAIService(apiKey, baseURL, modelName string, timeout time.Duration, maxRetries int, debug bool) *AIService {
    return &AIService{
        APIKey:     apiKey,
        BaseURL:    baseURL,
        ModelName:  modelName,
        Timeout:    timeout,
        MaxRetries: maxRetries,
        Debug:      debug,
    }
}

func (s *AIService) GenerateQuestions(req models.GenerateRequest) ([]models.Question, error) {
    maxRetries := 3
    var allQuestions []models.Question
    
    for attempt := 0; attempt < maxRetries; attempt++ {
        if attempt > 0 {
            log.Printf("🔄 第%d次尝试重新生成题目（避免重复）", attempt+1)
        }
        
        prompt := s.buildPrompt(req)
        
        aiReq := AIRequest{
            Model: s.ModelName,
            Messages: []Message{
                {
                    Role:    "user",
                    Content: prompt,
                },
            },
            Stream: false,
        }
        
        resp, err := s.callAI(aiReq)
        if err != nil {
            return nil, err
        }
        
        questions, err := s.parseResponse(resp, req)
        if err != nil {
            return nil, err
        }
        
        // 检查是否有重复标题，如果有则重新生成
        if !s.hasDuplicateTitles(questions) {
            allQuestions = questions
            break
        }
        
        // 有重复，继续下一次尝试
        log.Printf("⚠️ 检测到重复标题，重新生成...")
    }
    
    if len(allQuestions) == 0 {
        return nil, fmt.Errorf("生成失败：多次尝试后仍有重复标题")
    }
    
    return allQuestions, nil
}

// 检查是否有重复标题
func (s *AIService) hasDuplicateTitles(questions []models.Question) bool {
    titleSet := make(map[string]bool)
    for _, q := range questions {
        if titleSet[q.Title] {
            return true
        }
        titleSet[q.Title] = true
    }
    return false
}

// buildPrompt - 构建提示词
func (s *AIService) buildPrompt(req models.GenerateRequest) string {
    var prompt string
    
    switch req.Type {
    case models.SingleChoice:
        prompt = fmt.Sprintf(`你是一个专业的编程题目生成专家。请严格按照以下要求生成JSON格式的单选题。

生成要求：
1. 题目数量：%d道
2. 难度级别：%s
3. 编程语言：%s
4. 题目类型：单选题

格式要求：
• 返回一个JSON数组，每个元素是一个题目对象
• 每个题目对象必须包含以下字段：
  - title: 题目标题（字符串）
  - content: 题目描述（字符串）
  - options: 选项数组，格式：[{"key":"A","value":"选项A内容"},{"key":"B","value":"选项B内容"},{"key":"C","value":"选项C内容"},{"key":"D","value":"选项D内容"}]
  - answer: 正确答案，单个字母如"A"、"B"、"C"或"D"
  - explanation: 答案解析（字符串）

题目要求：
• 题目内容必须围绕%s编程语言
• 难度要符合%s级别
• 选项要有区分度，不能有明显错误选项
• 答案解析要详细说明为什么选这个答案

请只返回JSON数组，不要有任何其他文本。`, req.Count, req.Difficulty, req.Language, req.Language, req.Difficulty)
        
    case models.MultipleChoice:
        prompt = fmt.Sprintf(`你是一个专业的编程题目生成专家。请严格按照以下要求生成JSON格式的多选题。

生成要求：
1. 题目数量：%d道
2. 难度级别：%s
3. 编程语言：%s
4. 题目类型：多选题

格式要求：
• 返回一个JSON数组，每个元素是一个题目对象
• 每个题目对象必须包含以下字段：
  - title: 题目标题（字符串）
  - content: 题目描述（字符串）
  - options: 选项数组，格式：[{"key":"A","value":"选项A内容"},{"key":"B","value":"选项B内容"},{"key":"C","value":"选项C内容"},{"key":"D","value":"选项D内容"}]
  - answer: 正确答案，多个字母用逗号分隔，如"A,B"或"A,C,D"
  - explanation: 答案解析（字符串）

题目要求：
• 正确答案必须至少包含2个选项，最多4个选项
• 题目内容必须围绕%s编程语言
• 难度要符合%s级别
• 答案解析要详细说明每个选项的对错原因

请只返回JSON数组，不要有任何其他文本。`, req.Count, req.Difficulty, req.Language, req.Language, req.Difficulty)
        
    case models.Programming:
        prompt = fmt.Sprintf(`你是一个专业的编程题目生成专家。请严格按照以下要求生成JSON格式的编程题。

生成要求：
1. 题目数量：%d道
2. 难度级别：%s
3. 编程语言：%s
4. 题目类型：编程题

格式要求：
• 返回一个JSON数组，每个元素是一个题目对象
• 每个题目对象必须包含以下字段：
  - title: 题目标题（字符串）
  - content: 题目描述和要求, 输入输出说明和示例（字符串）
  - options: 空数组[]
  - answer: 空字符串""
  - explanation: 空字符串""

题目要求：
• 题目必须是可以实际编程解决的问题
• 难度要符合%s级别
• 题目描述要清晰，包含具体的输入输出要求
• 在explanation中提供详细的输入输出示例

请只返回JSON数组，不要有任何其他文本。`, req.Count, req.Difficulty, req.Language, req.Difficulty)
    }
    
    return prompt
}

// callAI - 调用AI接口
func (s *AIService) callAI(req AIRequest) (string, error) {
    if s.Debug {
        fmt.Printf("🤖 AI请求: 模型=%s\n", s.ModelName)
    }
    
    jsonData, err := json.Marshal(req)
    if err != nil {
        return "", fmt.Errorf("序列化请求失败: %v", err)
    }
    
    if s.Debug {
        fmt.Printf("📤 请求数据: %s\n", string(jsonData))
    }
    
    // 带重试机制的请求
    var lastErr error
    for attempt := 0; attempt < s.MaxRetries; attempt++ {
        if attempt > 0 {
            time.Sleep(time.Duration(attempt) * time.Second) // 指数退避
        }
        
        httpReq, err := http.NewRequest("POST", s.BaseURL, bytes.NewBuffer(jsonData))
        if err != nil {
            lastErr = fmt.Errorf("创建请求失败: %v", err)
            continue
        }
        
        httpReq.Header.Set("Content-Type", "application/json")
        httpReq.Header.Set("Authorization", "Bearer "+s.APIKey)
        
        client := &http.Client{Timeout: s.Timeout}
        resp, err := client.Do(httpReq)
        if err != nil {
            lastErr = fmt.Errorf("网络请求失败: %v", err)
            continue
        }
        defer resp.Body.Close()
        
        body, err := io.ReadAll(resp.Body)
        if err != nil {
            lastErr = fmt.Errorf("读取响应失败: %v", err)
            continue
        }
        
        if s.Debug {
            fmt.Printf("📥 响应状态: %d\n", resp.StatusCode)
            if resp.StatusCode != 200 {
                fmt.Printf("📥 错误响应: %s\n", string(body))
            }
        }
        
        if resp.StatusCode != http.StatusOK {
            // 尝试解析错误信息
            var errorResp AIResponse
            if json.Unmarshal(body, &errorResp) == nil && errorResp.Error.Message != "" {
                lastErr = fmt.Errorf("AI服务错误: %s", errorResp.Error.Message)
            } else {
                lastErr = fmt.Errorf("AI服务错误: HTTP %d", resp.StatusCode)
            }
            continue
        }
        
        var aiResp AIResponse
        if err := json.Unmarshal(body, &aiResp); err != nil {
            lastErr = fmt.Errorf("解析响应失败: %v", err)
            continue
        }
        
        if len(aiResp.Choices) == 0 {
            lastErr = fmt.Errorf("AI返回空结果")
            continue
        }
        
        content := aiResp.Choices[0].Message.Content
        
        if s.Debug {
            fmt.Printf("✅ AI响应成功，内容长度: %d\n", len(content))
        }
        
        return content, nil
    }
    
    return "", fmt.Errorf("请求失败，重试%d次后仍错误: %v", s.MaxRetries, lastErr)
}

// parseResponse - 解析AI返回的JSON
func (s *AIService) parseResponse(content string, req models.GenerateRequest) ([]models.Question, error) {
    // 清理内容，提取JSON部分
    content = strings.TrimSpace(content)
    
    // 尝试找到JSON数组的开始和结束
    jsonStart := strings.Index(content, "[")
    jsonEnd := strings.LastIndex(content, "]")
    
    if jsonStart == -1 || jsonEnd == -1 {
        return nil, fmt.Errorf("AI返回格式错误，未找到JSON数组")
    }
    
    jsonStr := content[jsonStart : jsonEnd+1]
    
    if s.Debug {
        fmt.Printf("📝 提取的JSON: %s\n", jsonStr)
    }
    
    var rawQuestions []struct {
        Title       string          `json:"title"`
        Content     string          `json:"content"`
        Options     []models.Option `json:"options"`
        Answer      string          `json:"answer"`
        Explanation string          `json:"explanation"`
    }
    
    if err := json.Unmarshal([]byte(jsonStr), &rawQuestions); err != nil {
        if s.Debug {
            fmt.Printf("❌ JSON解析失败: %v\n", err)
        }
        return nil, fmt.Errorf("解析AI返回的JSON失败: %v", err)
    }
    
    if len(rawQuestions) == 0 {
        return nil, fmt.Errorf("AI没有生成任何题目")
    }
    
    if s.Debug {
        fmt.Printf("📊 成功解析 %d 道题目\n", len(rawQuestions))
    }
    
    var questions []models.Question
    for i, raw := range rawQuestions {
        // 验证必要字段
        if raw.Title == "" {
            raw.Title = fmt.Sprintf("%s编程题-%d", req.Language, i+1)
        }
        if raw.Content == "" {
            return nil, fmt.Errorf("第%d题缺少内容描述", i+1)
        }
        
        question := models.Question{
            Type:        req.Type,
            Difficulty:  req.Difficulty,
            Language:    req.Language,
            Title:       raw.Title,
            Content:     raw.Content,
            Answer:      raw.Answer,
            Explanation: raw.Explanation,
        }
        
        // 验证答案格式
        if req.Type == models.SingleChoice {
            // 单选题答案应该是单个字母 A,B,C,D
            answer := strings.TrimSpace(raw.Answer)
            if len(answer) != 1 || (answer < "A" || answer > "D") {
                // 尝试清理答案
                if len(answer) > 0 {
                    question.Answer = string(answer[0])
                } else {
                    question.Answer = "A" // 默认值
                }
            }
        } else if req.Type == models.MultipleChoice {
            // 多选题答案应该是逗号分隔的字母
            answer := strings.TrimSpace(raw.Answer)
            if answer == "" {
                question.Answer = "A,B" // 默认值
            }
        }
        
        // 设置选项
        if req.Type == models.SingleChoice || req.Type == models.MultipleChoice {
            if len(raw.Options) == 0 {
                // 如果没有选项，创建默认选项
                raw.Options = []models.Option{
                    {Key: "A", Value: "选项A"},
                    {Key: "B", Value: "选项B"},
                    {Key: "C", Value: "选项C"},
                    {Key: "D", Value: "选项D"},
                }
            }
            
            if err := question.SetOptions(raw.Options); err != nil {
                return nil, fmt.Errorf("设置选项失败: %v", err)
            }
        } else if req.Type == models.Programming {
            // 编程题不需要选项
            question.Options = "[]"
            question.Answer = ""
        }
        
        questions = append(questions, question)
        
        if s.Debug {
            fmt.Printf("📝 题目 %d: %s (选项数: %d)\n", 
                i+1, question.Title, len(raw.Options))
        }
    }
    
    return questions, nil
}