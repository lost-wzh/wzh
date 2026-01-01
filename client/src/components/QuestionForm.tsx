import * as React from 'react';
import { useState, useEffect } from 'react';
import { createQuestion, updateQuestion } from '../services/api';

interface QuestionFormProps {
  visible: boolean;
  question?: any;
  onSuccess: () => void;
  onCancel: () => void;
}

interface OptionItem {
  key: string;
  value: string;
}

const QuestionForm: React.FC<QuestionFormProps> = ({
  visible,
  question,
  onSuccess,
  onCancel,
}) => {
  // 表单状态
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [questionType, setQuestionType] = useState('single_choice');
  const [language, setLanguage] = useState('');
  const [options, setOptions] = useState<OptionItem[]>([
    { key: 'A', value: '' },
    { key: 'B', value: '' },
    { key: 'C', value: '' },
    { key: 'D', value: '' },
  ]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [charCount, setCharCount] = useState(0);

  // 常用的编程语言列表（用于自动建议）
  const commonLanguages = [
    'Go',
    'JavaScript',
    'Python',
    'Java',
    'C++',
    'C',
    'C#',
    'TypeScript',
    'Rust',
    'PHP',
    'Ruby',
    'Swift',
    'Kotlin',
    'Scala',
    'R',
    'HTML/CSS',
    'SQL',
    'Shell',
    '其他'
  ];

  useEffect(() => {
    if (visible) {
      if (question) {
        // 编辑模式：填充数据
        setTitle(question.title || '');
        setContent(question.content || '');
        setQuestionType(question.type || 'single_choice');
        setLanguage(question.language || '');
        if (question.options) {
          try {
            const parsedOptions = JSON.parse(question.options);
            setOptions(parsedOptions);
          } catch (error) {
            console.error('解析选项失败:', error);
          }
        }
        // 设置答案
        if (question.type === 'multiple_choice' && question.answer) {
          setAnswers(question.answer.split(','));
        } else if (question.answer) {
          setAnswers([question.answer]);
        }
        setCharCount(question.content?.length || 0);
      } else {
        // 新增模式：重置表单
        resetForm();
      }
    }
  }, [visible, question]);

  const resetForm = () => {
    setTitle('');
    setContent('');
    setQuestionType('single_choice');
    setLanguage('');
    setOptions([
      { key: 'A', value: '' },
      { key: 'B', value: '' },
      { key: 'C', value: '' },
      { key: 'D', value: '' },
    ]);
    setAnswers([]);
    setCharCount(0);
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index].value = value;
    setOptions(newOptions);
  };

  const handleContentChange = (value: string) => {
    setContent(value);
    setCharCount(value.length);
  };

  const handleSingleChoiceAnswer = (key: string) => {
    setAnswers([key]);
  };

  const handleMultipleChoiceAnswer = (key: string, checked: boolean) => {
    if (checked) {
      setAnswers([...answers, key]);
    } else {
      setAnswers(answers.filter(k => k !== key));
    }
  };

  // const handleSubmit = (e: React.FormEvent) => {
  //   e.preventDefault();
    
  //   // 验证表单
  //   if (!title.trim()) {
  //     alert('请输入标题');
  //     return;
  //   }
  //   if (!content.trim()) {
  //     alert('请输入内容');
  //     return;
  //   }
  //   if (!language.trim()) {
  //     alert('请输入编程语言');
  //     return;
  //   }

  //   // 选择题的验证
  //   if (questionType === 'single_choice' || questionType === 'multiple_choice') {
  //     if (options.some(opt => !opt.value.trim())) {
  //       alert('请填写所有选项内容');
  //       return;
  //     }
  //     if (answers.length === 0) {
  //       alert('请选择答案');
  //       return;
  //     }
  //   }

  //   // 构建提交数据
  //   const questionData = {
  //     title,
  //     content,
  //     type: questionType,
  //     language,
  //     options: questionType === 'single_choice' || questionType === 'multiple_choice' 
  //       ? JSON.stringify(options) 
  //       : null,
  //     answer: questionType === 'multiple_choice' 
  //       ? answers.join(',') 
  //       : answers[0] || '',
  //   };
    
  //   console.log('提交题目数据:', questionData);
    
  //   // 模拟提交
  //   setTimeout(() => {
  //     alert(question ? '更新成功' : '创建成功');
  //     onSuccess();
  //     resetForm();
  //   }, 500);
  // };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  // 验证表单
  if (!title.trim()) {
    alert('请输入标题');
    return;
  }
  if (!content.trim()) {
    alert('请输入内容');
    return;
  }
  if (!language.trim()) {
    alert('请输入编程语言');
    return;
  }

  // 选择题的验证
  if (questionType === 'single_choice' || questionType === 'multiple_choice') {
    if (options.some(opt => !opt.value.trim())) {
      alert('请填写所有选项内容');
      return;
    }
    if (answers.length === 0) {
      alert('请选择答案');
      return;
    }
  }

  try {
    // 构建提交数据 - 匹配后端的Question模型
    const questionData = {
      title,
      content,
      type: questionType,
      language,
      difficulty: "medium", // 可以根据需要添加难度选择
      options: questionType === 'single_choice' || questionType === 'multiple_choice' 
        ? JSON.stringify(options) 
        : "[]",
      answer: questionType === 'multiple_choice' 
        ? answers.join(',') 
        : answers[0] || '',
      explanation: "由系统生成", // 可以根据需要添加解释字段
    };
    
    console.log('提交题目数据:', questionData);
    
    // 调用实际API
    if (question && question.id) {
      // 更新题目
      await updateQuestion(question.id, questionData);
      alert('更新成功');
    } else {
      // 创建题目
      await createQuestion(questionData);
      alert('创建成功');
    }
    
    onSuccess();
    resetForm();
  } catch (error) {
    console.error('提交失败:', error);
    alert('提交失败，请检查控制台日志');
  }
};

  const handleCancel = () => {
    resetForm();
    onCancel();
  };

  if (!visible) return null;
  
  return (
    <div className="modal-overlay">
      <div className="question-form-modal">
        <div className="modal-header">
          <h3>创建题目</h3>
        </div>

        <form onSubmit={handleSubmit} className="question-form">
          {/* 题型和语言选择行 */}
          <div className="form-type-language-row">
            <div className="form-type">
              <span className="type-label">题型：</span>
              <select
                className="type-select"
                value={questionType}
                onChange={(e) => {
                  setQuestionType(e.target.value);
                  setAnswers([]); // 切换题型时清空答案
                }}
              >
                <option value="single_choice">单选题</option>
                <option value="multiple_choice">多选题</option>
                <option value="programming">编程题</option>
              </select>
            </div>
            
            <div className="form-language">
              <span className="language-label">语言：</span>
              <div className="language-container">
                <input
                  type="text"
                  className="language-input"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  placeholder="请输入编程语言"
                  list="language-suggestions"
                />
                {language && (
                  <button 
                    type="button"
                    className="language-clear"
                    onClick={() => setLanguage('')}
                  >
                    ×
                  </button>
                )}
                <datalist id="language-suggestions">
                  {commonLanguages.map(lang => (
                    <option key={lang} value={lang} />
                  ))}
                </datalist>
              </div>
            </div>
          </div>

          {/* 标题输入 */}
          <div className="form-title-group">
            <input
              type="text"
              className="form-title-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="请输入标题"
            />
          </div>

          {/* 内容输入 */}
          <div className="form-content-group">
            <textarea
              className="form-content-textarea"
              rows={4}
              value={content}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="请输入题目内容"
            />
            <div className="char-count-display">字符数：{charCount}</div>
          </div>

          {/* 选择题的选项区域 */}
          {(questionType === 'single_choice' || questionType === 'multiple_choice') && (
            <>
              {/* 选项输入区域 */}
              <div className="form-options-section">
                <div className="options-title">选项内容：</div>
                <div className="options-grid">
                  {options.map((option, index) => (
                    <div key={option.key} className="option-input-row">
                      <span className="option-letter">{option.key}:</span>
                      <input
                        type="text"
                        className="option-text-input"
                        value={option.value}
                        onChange={(e) => handleOptionChange(index, e.target.value)}
                        placeholder="请输入选项内容"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* 答案选择区域 */}
              <div className="form-answer-section">
                <div className="answer-title">
                  答案：
                </div>
                <div className="answer-options">
                  {questionType === 'single_choice' ? (
                    // 单选题：单选按钮
                    <>
                      {options.map((option) => (
                        <label key={option.key} className="answer-option-item">
                          <input
                            type="radio"
                            name="single-answer"
                            value={option.key}
                            checked={answers.includes(option.key)}
                            onChange={() => handleSingleChoiceAnswer(option.key)}
                            className="answer-input"
                          />
                          <span className="answer-text">
                            ○ {option.key}
                          </span>
                        </label>
                      ))}
                    </>
                  ) : (
                    // 多选题：复选框
                    <>
                      {options.map((option) => (
                        <label key={option.key} className="answer-option-item">
                          <input
                            type="checkbox"
                            value={option.key}
                            checked={answers.includes(option.key)}
                            onChange={(e) => handleMultipleChoiceAnswer(option.key, e.target.checked)}
                            className="answer-input"
                          />
                          <span className="answer-text">
                            □ {option.key}
                          </span>
                        </label>
                      ))}
                    </>
                  )}
                </div>
              </div>
            </>
          )}

          {/* 编程题的答案区域 */}
          {questionType === 'programming' && (
            <div className="programming-section">
              <div className="programming-title">编程题答案区域</div>
              <div className="programming-note">
                编程题无需设置选项，请确保题目描述中包含对编程要求的详细说明。
              </div>
            </div>
          )}

          {/* 底部按钮 */}
          <div className="form-action-buttons">
            <button 
              type="button" 
              className="action-button cancel-button"
              onClick={handleCancel}
            >
              取消
            </button>
            <button 
              type="submit" 
              className="action-button confirm-button"
            >
              确认
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuestionForm;
