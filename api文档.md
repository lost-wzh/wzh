后端routes.go:
 // 题目管理接口
        api.GET("/questions", questionCtrl.GetQuestions)                // 获取题目列表
        api.POST("/questions/generate", questionCtrl.GenerateQuestions) // AI生成题目
        api.POST("/questions", questionCtrl.CreateQuestion)             // 创建题目
        api.PUT("/questions/:id", questionCtrl.UpdateQuestion)          // 更新题目（使用ID）
        api.DELETE("/questions/:id", questionCtrl.DeleteQuestion)       // 删除单个题目（使用ID）
        api.DELETE("/questions/batch", questionCtrl.BatchDeleteQuestions) // 批量删除题目
        
        // 学习心得接口
        api.GET("/study-notes", questionCtrl.GetStudyNotes)



前端api.ts
// 学习心得相关API
export const getStudyNotes = () => {
  return request.get('/study-notes');
};
返回Markdown格式的“学习心得.md”

// 题目管理相关API
export const getQuestions = (params: any) => {
  return request.get('/questions', { params });
};
返回JSON(http.StatusOK, gin.H{
        "data":  questions,    //         type Question struct {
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
        "total": total,    //var total int64
        "page":  pageReq.Page,     //      type PageRequest struct {
                                                      Page     int    `form:"page" binding:"min=1"`
                                                      PageSize int    `form:"page_size"`
                                                      Type     string `form:"type"`
                                                      Keyword  string `form:"keyword"`
                                                  }
        "size":  pageReq.PageSize,
    })


export const generateQuestions = (data: any) => {
  return request.post('/questions/generate', data);
};

返回JSON(http.StatusOK, gin.H{
        "data": questions, // 直接返回生成的题目  var questions []models.Question
        "message": fmt.Sprintf("成功生成 %d 道题目", len(questions)),   
        "total_generated": len(questions),
        "note": "请选择需要保存的题目，然后点击确认添加",
    })

export const createQuestion = (data: any) => {
  return request.post('/questions', data);
};

c.JSON(http.StatusOK, gin.H{
        "data": question,
        "message": "创建成功",
    })


export const updateQuestion = (id: number, data: any) => {
  return request.put(`/questions/${id}`, data);
};

返回JSON(http.StatusOK, gin.H{"message": "删除成功"})


export const deleteQuestion = (id: number) => {
  return request.delete(`/questions/${id}`);
};

返回c.JSON(http.StatusOK, gin.H{"message": "删除成功"})


export const batchDeleteQuestions = (ids: number[]) => {
  return request.delete('/questions/batch', { data: ids } as any);
};

c.JSON(http.StatusOK, gin.H{
        "message": "批量删除成功",
        "deleted_count": result.RowsAffected, //var result *gorm.DB, RowsAffected int64
    })


