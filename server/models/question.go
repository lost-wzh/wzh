package models

import (
    "time"
    "encoding/json"
    "gorm.io/gorm"
)

type QuestionType string
type Difficulty string

const (
    SingleChoice   QuestionType = "single_choice"
    MultipleChoice QuestionType = "multiple_choice"
    Programming    QuestionType = "programming"
)

const (
    Easy   Difficulty = "easy"
    Medium Difficulty = "medium"
    Hard   Difficulty = "hard"
)

// 选项结构体
type Option struct {
    Key   string `json:"key"`   // A, B, C, D
    Value string `json:"value"` // 选项内容
}

type Question struct {
    ID           uint           `json:"id" gorm:"primarykey"`
    CreatedAt    time.Time      `json:"created_at"`
    UpdatedAt    time.Time      `json:"updated_at"`
    DeletedAt    gorm.DeletedAt `json:"-" gorm:"index"`
    
    Type         QuestionType `json:"type" gorm:"type:varchar(20)"`
    Difficulty   Difficulty   `json:"difficulty" gorm:"type:varchar(10)"`
    Language     string       `json:"language" gorm:"type:varchar(20)"`
    Title        string       `json:"title" gorm:"type:text"`
    Content      string       `json:"content" gorm:"type:text"`
    Options      string       `json:"options" gorm:"type:text"` // JSON数组存储选项
    Answer       string       `json:"answer" gorm:"type:text"`  // 单选题: "A", 多选题: "A,B,C"
    Explanation  string       `json:"explanation" gorm:"type:text"`
}

// 获取选项列表
func (q *Question) GetOptions() ([]Option, error) {
    var options []Option
    if q.Options == "" {
        return options, nil
    }
    err := json.Unmarshal([]byte(q.Options), &options)
    return options, err
}

// 设置选项列表
func (q *Question) SetOptions(options []Option) error {
    data, err := json.Marshal(options)
    if err != nil {
        return err
    }
    q.Options = string(data)
    return nil
}

type GenerateRequest struct {
    Type       QuestionType `json:"type" binding:"required"`
    Count      int          `json:"count" binding:"required,min=1,max=10"`
    Difficulty Difficulty   `json:"difficulty" binding:"required"`
    Language   string       `json:"language" binding:"required"`
}

type PageRequest struct {
    Page     int    `form:"page" binding:"min=1"`
    PageSize int    `form:"page_size"`
    Type     string `form:"type"`
    Keyword  string `form:"keyword"`
}