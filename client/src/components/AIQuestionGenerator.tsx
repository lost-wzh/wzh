// import * as React from 'react';
// import { useState } from 'react';
// import { generateQuestions } from '../services/api';

// interface AIQuestionGeneratorProps {
//   visible: boolean;
//   onSuccess: () => void;
//   onCancel: () => void;
// }

// interface Question {
//   type: string;
//   difficulty: string;
//   language: string;
//   title: string;
//   content: string;
//   options: string;
//   answer: string;
//   explanation: string;
// }

// const AIQuestionGenerator: React.FC<AIQuestionGeneratorProps> = ({
//   visible,
//   onSuccess,
//   onCancel,
// }) => {
//   const [currentStep, setCurrentStep] = useState(0);
//   const [generating, setGenerating] = useState(false);
//   const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>([]);
//   const [selectedQuestions, setSelectedQuestions] = useState<number[]>([]);
//   const [formData, setFormData] = useState({
//     type: '',
//     count: '',
//     difficulty: 'easy',
//     language: '',
//   });

//   if (!visible) return null;

//   const handleGenerate = async () => {
//     // 先验证所有字段都已填写
//   console.log('=== 开始AI生成 ===');
//   console.log('表单数据:', formData);
  
//   if (!formData.type) {
//     alert('请选择题目类型');
//     return;
//   }
  
//   if (!formData.difficulty) {
//     alert('请选择难度');
//     return;
//   }
  
//   if (!formData.language || formData.language.trim() === '') {
//     alert('请输入编程语言');
//     return;
//   }
  
//   if (!formData.count || parseInt(formData.count) < 1 || parseInt(formData.count) > 10) {
//     alert('请输入1-10之间的题目数量');
//     return;
//   }

//   // 准备请求数据
//   const requestData = {
//     type: formData.type,
//     count: parseInt(formData.count),
//     difficulty: formData.difficulty,
//     language: formData.language.trim(),
//   };
  
//   console.log('准备发送的数据:', JSON.stringify(requestData, null, 2));
  
//   setGenerating(true);
//   try {
//     console.log('调用generateQuestions API...');
//     const response = await generateQuestions(requestData);
//     console.log('API响应成功:', response);
    
//     if (response.data && Array.isArray(response.data)) {
//       setGeneratedQuestions(response.data as Question[]);
//       setCurrentStep(1);
//       setSelectedQuestions([]);
//     } else {
//       console.error('响应格式错误:', response);
//       alert('生成成功但数据格式异常');
//     }
//   } catch (error: any) {
//     console.error('API调用失败详情:', {
//       message: error.message,
//       response: error.response,
//       status: error.status,
//       data: error.data
//     });
//     alert('题目生成失败，请稍后重试');
//   } finally {
//     setGenerating(false);
//   }
//   };

// const handleConfirmSelection = async () => {
//   if (selectedQuestions.length === 0) {
//     alert('请选择要添加的题目');
//     return;
//   }

//   try {
//     // 获取选中的题目
//     const selected = generatedQuestions.filter((_, index) => 
//       selectedQuestions.includes(index)
//     );
    
//     // 批量保存题目到数据库
//     for (const question of selected) {
//       try {
//         await generateQuestions(question);
//         console.log(`✅ 保存题目成功: ${question.title}`);
//       } catch (error) {
//         console.error(`❌ 保存题目失败: ${question.title}`, error);
//         // 继续处理其他题目
//       }
//     }
    
//     alert(`成功添加 ${selected.length} 道题目`);
//     onSuccess();
//     handleReset();
//   } catch (error) {
//     console.error('题目添加失败:', error);
//     alert('题目添加失败');
//   }
// };

//   const handleReset = () => {
//     setCurrentStep(0);
//     setGeneratedQuestions([]);
//     setSelectedQuestions([]);
//     setFormData({
//       type: '',
//       count: '',
//       difficulty: '',
//       language: '',
//     });
//   };

//   const handleCancel = () => {
//     handleReset();
//     onCancel();
//   };

//   // 题型转换
//   const getQuestionTypeText = (type: string): string => {
//     const typeMap: { [key: string]: string } = {
//       single_choice: '单选题',
//       multiple_choice: '多选题',
//       programming: '编程题',
//     };
//     return typeMap[type] || type;
//   };

//   // 难度转换
//   const getDifficultyText = (difficulty: string): string => {
//     const difficultyMap: { [key: string]: string } = {
//       easy: '简单',
//       medium: '中等',
//       hard: '困难',
//     };
//     return difficultyMap[difficulty] || difficulty;
//   };

//   return (
//     <div className="modal-overlay">
//       <div className="ai-generator-modal">
//         {/* 标题栏 */}
//         <div className="modal-header">
//           <h3>AI出题</h3>
//           <button className="close-btn" onClick={handleCancel}>×</button>
//         </div>

//         {/* 步骤指示器 */}
//         <div className="steps-container">
//           <div className={`step ${currentStep === 0 ? 'active' : ''}`}>
//             <div className="step-number">1</div>
//             <div className="step-title">参数配置</div>
//           </div>
//           <div className="step-line"></div>
//           <div className={`step ${currentStep === 1 ? 'active' : ''}`}>
//             <div className="step-number">2</div>
//             <div className="step-title">预览选择</div>
//           </div>
//         </div>

//         {/* 参数配置步骤 */}
//         {currentStep === 0 && (
//           <div className="config-step">
//     <div className="form-group">
//       <label>题目类型 *</label>
//       <select 
//         className="form-select"
//         value={formData.type} // 确保这里绑定正确
//         onChange={(e) => {
//           console.log('选择类型:', e.target.value); // 添加日志
//           setFormData({...formData, type: e.target.value})
//         }}
//         required // 添加HTML5验证
//       >
//         {/* 添加一个占位选项 */}
//         <option value="" disabled>请选择题型</option>
//         <option value="single_choice">单选题</option>
//         <option value="multiple_choice">多选题</option>
//         <option value="programming">编程题</option>
//       </select>
//     </div>

//             <div className="form-group">
//               <label>题目数量 * (1-10)</label>
//               <input
//                 type="number"
//                 className="form-input"
//                 min="1"
//                 max="20"
//                 value={formData.count}
//                 onChange={(e) => setFormData({...formData, count: e.target.value})}
//               />
//             </div>

//             <div className="form-group">
//               <label>难度 *</label>
//               <select 
//                 className="form-select"
//                 value={formData.difficulty}
//                 onChange={(e) => setFormData({...formData, difficulty: e.target.value})}
//               >
//                 <option value="easy">简单</option>
//                 <option value="medium">中等</option>
//                 <option value="hard">困难</option>
//               </select>
//             </div>

//             <div className="form-group">
//               <label>编程语言 *</label>
//               <input
//                 type="text"
//                 className="form-input"
//                 value={formData.language}
//                 onChange={(e) => setFormData({...formData, language: e.target.value})}
//                 placeholder="例如: Go, JavaScript, Python等"
//               />
//             </div>

//             <div className="form-actions">
//               <button
//                 className="btn btn-primary"
//                 onClick={handleGenerate}
//                 disabled={generating}
//               >
//                 {generating ? '生成中...' : '生成题目'}
//               </button>
//               <button 
//                 className="btn btn-secondary"
//                 onClick={handleCancel}
//               >
//                 取消
//               </button>
//             </div>
//           </div>
//         )}

//         {/* 预览选择步骤 */}
//         {currentStep === 1 && (
//           <div className="preview-step">
//             <div className="preview-header">
//               <h4>生成的题目</h4>
//               <span className="question-count">共 {generatedQuestions.length} 道题目</span>
//             </div>

//             {generatedQuestions.length > 0 ? (
//               <div className="questions-list">
//                 {generatedQuestions.map((question, index) => (
//                   <div key={index} className="question-item">
//                     <div className="question-header">
//                       <input
//                         type="checkbox"
//                         checked={selectedQuestions.includes(index)}
//                         onChange={(e) => {
//                           if (e.target.checked) {
//                             setSelectedQuestions([...selectedQuestions, index]);
//                           } else {
//                             setSelectedQuestions(selectedQuestions.filter(i => i !== index));
//                           }
//                         }}
//                       />
//                       <span className="question-meta">
//                         <span className="question-type">{getQuestionTypeText(question.type)}</span>
//                         <span className="question-difficulty">{getDifficultyText(question.difficulty)}</span>
//                       </span>
//                     </div>
//                     <div className="question-title">{question.title}</div>
//                   </div>
//                 ))}
//               </div>
//             ) : (
//               <div className="no-questions">未生成题目</div>
//             )}

//             <div className="preview-actions">
//               <button 
//                 className="btn btn-secondary"
//                 onClick={() => setCurrentStep(0)}
//               >
//                 重新生成
//               </button>
//               <button
//                 className="btn btn-primary"
//                 onClick={handleConfirmSelection}
//                 disabled={selectedQuestions.length === 0}
//               >
//                 确认添加 ({selectedQuestions.length})
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default AIQuestionGenerator;

import * as React from 'react';
import { useState } from 'react';
import { generateQuestions, createQuestion } from '../services/api';

interface AIQuestionGeneratorProps {
  visible: boolean;
  onSuccess: () => void;
  onCancel: () => void;
}

interface Question {
  id?: number;
  type: string;
  difficulty: string;
  language: string;
  title: string;
  content: string;
  options: string;
  answer: string;
  explanation: string;
  created_at?: string;
}

// 题目详情查看组件
interface QuestionDetailProps {
  question: Question | null;
  onClose: () => void;
}

const QuestionDetail: React.FC<QuestionDetailProps> = ({ question, onClose }) => {
  if (!question) return null;

  // 解析选项
  const parseOptions = () => {
    try {
      return JSON.parse(question.options);
    } catch (error) {
      return [];
    }
  };

  const options = parseOptions();
  
  // 题型转换
  const getQuestionTypeText = (type: string): string => {
    const typeMap: { [key: string]: string } = {
      single_choice: '单选题',
      multiple_choice: '多选题',
      programming: '编程题',
    };
    return typeMap[type] || type;
  };

  // 难度转换
  const getDifficultyText = (difficulty: string): string => {
    const difficultyMap: { [key: string]: string } = {
      easy: '简单',
      medium: '中等',
      hard: '困难',
    };
    return difficultyMap[difficulty] || difficulty;
  };

  return (
    <div className="question-detail-modal">
      <div className="detail-header">
        <h3>题目详情</h3>
        <button className="close-btn" onClick={onClose}>×</button>
      </div>
      
      <div className="detail-content">
        <div className="detail-meta">
          <span className="meta-item">
            <strong>题型:</strong> {getQuestionTypeText(question.type)}
          </span>
          <span className="meta-item">
            <strong>难度:</strong> {getDifficultyText(question.difficulty)}
          </span>
          <span className="meta-item">
            <strong>语言:</strong> {question.language}
          </span>
        </div>
        
        <div className="detail-section">
          <h4>标题</h4>
          <p>{question.title}</p>
        </div>
        
        <div className="detail-section">
          <h4>题目描述</h4>
          <pre className="detail-pre">{question.content}</pre>
        </div>
        
        {(question.type === 'single_choice' || question.type === 'multiple_choice') && options.length > 0 && (
          <div className="detail-section">
            <h4>选项</h4>
            <div className="detail-options">
              {options.map((opt: any, index: number) => (
                <div key={index} className="option-item">
                  <span className="option-key">{opt.key}.</span>
                  <span className="option-value">{opt.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {question.answer && (
          <div className="detail-section">
            <h4>正确答案</h4>
            <p className="detail-answer">{question.answer}</p>
          </div>
        )}
        
        {question.explanation && (
          <div className="detail-section">
            <h4>答案解析</h4>
            <pre className="detail-pre">{question.explanation}</pre>
          </div>
        )}
      </div>
    </div>
  );
};

const AIQuestionGenerator: React.FC<AIQuestionGeneratorProps> = ({
  visible,
  onSuccess,
  onCancel,
}) => {
  const [generating, setGenerating] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>([]);
  const [selectedQuestions, setSelectedQuestions] = useState<number[]>([]);
  const [viewingQuestion, setViewingQuestion] = useState<Question | null>(null);
  
  // 表单数据 - 设置合理的默认值
  const [formData, setFormData] = useState({
    type: 'single_choice',
    count: '',
    difficulty: 'easy',
    language: '',
  });

  if (!visible) return null;

  // 题型转换函数
  const getQuestionTypeText = (type: string): string => {
    const typeMap: { [key: string]: string } = {
      single_choice: '单选题',
      multiple_choice: '多选题',
      programming: '编程题',
    };
    return typeMap[type] || type;
  };

  // 难度转换函数
  const getDifficultyText = (difficulty: string): string => {
    const difficultyMap: { [key: string]: string } = {
      easy: '简单',
      medium: '中等',
      hard: '困难',
    };
    return difficultyMap[difficulty] || difficulty;
  };

  // AI生成题目
  const handleGenerate = async () => {
    console.log('=== 开始AI生成 ===');
    console.log('生成参数:', formData);
    
    // 验证必填字段
    const errors = [];
    
    if (!formData.type || formData.type.trim() === '') {
      errors.push('请选择题目类型');
    }
    
    if (!formData.difficulty || formData.difficulty.trim() === '') {
      errors.push('请选择难度');
    }
    
    if (!formData.language || formData.language.trim() === '') {
      errors.push('请输入编程语言');
    }
    
    const countNum = parseInt(formData.count);
    if (isNaN(countNum) || countNum < 1 || countNum > 10) {
      errors.push('请输入1-10之间的题目数量');
    }
    
    if (errors.length > 0) {
      alert(errors.join('\n'));
      return;
    }
    
    // 准备请求数据
    const requestData = {
      type: formData.type,
      count: countNum,
      difficulty: formData.difficulty,
      language: formData.language.trim(),
    };
    
    console.log('发送给API的数据:', JSON.stringify(requestData, null, 2));
    
    setGenerating(true);
    setGeneratedQuestions([]); // 清空之前的题目
    setSelectedQuestions([]); // 清空选择
    
    try {
      console.log('调用generateQuestions API...');
      const response = await generateQuestions(requestData) as any;
      console.log('API响应:', response);
      
      // 响应处理逻辑
      let alertMessage = '';
      
      if (response) {
        // 显示后端返回的消息
        if (response.message) {
          alertMessage = response.message;
        }
        
        // 处理题目数据
        if (response.data && Array.isArray(response.data) && response.data.length > 0) {
          const questions = response.data as Question[];
          setGeneratedQuestions(questions);
          
          // 自动选中所有题目
          setSelectedQuestions(questions.map((_, index) => index));
          
          alertMessage += `\n成功获取 ${questions.length} 道题目，已自动全选`;
          
          // 如果有跳过信息，添加到消息中
          if (response.total_skipped > 0) {
            alertMessage += `\n跳过 ${response.total_skipped} 道重复题目`;
          }
        } else {
          // 没有题目数据的情况
          setGeneratedQuestions([]);
          setSelectedQuestions([]);
          
          if (response.total_generated > 0 && response.total_saved === 0) {
            alertMessage += '\n⚠️ 所有题目都已存在，请尝试更换参数';
          } else {
            alertMessage += '\n未获取到题目数据';
          }
        }
        
        // 显示最终消息
        alert(alertMessage);
        
      } else {
        alert('生成失败：无响应数据');
      }
      
    } catch (error: any) {
      console.error('API调用失败:', error);
      
      // 详细错误处理
      let errorMessage = '题目生成失败';
      
      if (error.response) {
        const status = error.response.status;
        const data = error.response.data;
        
        console.error('错误响应:', { status, data });
        
        if (status === 400) {
          errorMessage = `请求参数错误：${data?.error || '请检查填写的信息'}`;
        } else if (status === 500) {
          errorMessage = `服务器错误：${data?.error || '请稍后重试'}`;
        } else {
          errorMessage = `请求失败：HTTP ${status}`;
        }
      } else if (error.request) {
        errorMessage = '网络连接失败，请检查网络';
      } else {
        errorMessage = error.message || '未知错误';
      }
      
      alert(errorMessage);
      setGeneratedQuestions([]);
      setSelectedQuestions([]);
      
    } finally {
      setGenerating(false);
    }
  };

  // 确认选择并保存题目
  const handleConfirmSelection = async () => {
    if (selectedQuestions.length === 0) {
      alert('请选择要添加的题目');
      return;
    }

    try {
      const selected = generatedQuestions.filter((_, index) => 
        selectedQuestions.includes(index)
      );
      
      console.log('准备保存的题目:', selected.length, '道');
      
      let successCount = 0;
      let failCount = 0;
      const failMessages: string[] = [];
      
      // 批量保存题目
      for (const question of selected) {
        try {
          await createQuestion(question);
          successCount++;
          console.log(`✅ 保存题目成功: ${question.title}`);
        } catch (error: any) {
          failCount++;
          const errorMsg = error.response?.data?.error || error.message || '未知错误';
          failMessages.push(`${question.title}: ${errorMsg}`);
          console.error(`❌ 保存题目失败: ${question.title}`, error);
        }
      }
      
      // 显示保存结果
      let resultMessage = `保存完成！\n成功: ${successCount} 道，失败: ${failCount} 道`;
      
      if (failCount > 0) {
        resultMessage += `\n\n失败原因:\n${failMessages.slice(0, 3).join('\n')}`;
        if (failMessages.length > 3) {
          resultMessage += `\n...还有 ${failMessages.length - 3} 个错误`;
        }
      }
      
      alert(resultMessage);
      
      // 如果全部成功，关闭弹窗并刷新列表
      if (failCount === 0) {
        onSuccess();
        handleReset();
      }
      
    } catch (error) {
      console.error('批量保存失败:', error);
      alert('题目保存失败，请检查网络连接');
    }
  };

  // 重置表单
  const handleReset = () => {
    setGeneratedQuestions([]);
    setSelectedQuestions([]);
    setViewingQuestion(null);
    setFormData({
      type: 'single_choice',
      count: '',
      difficulty: 'easy',
      language: '',
    });
  };

  // 取消操作
  const handleCancel = () => {
    handleReset();
    onCancel();
  };

  // 查看题目详情
  const handleViewQuestion = (question: Question) => {
    setViewingQuestion(question);
  };

  // 全选/全不选
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedQuestions(generatedQuestions.map((_, index) => index));
    } else {
      setSelectedQuestions([]);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="ai-generator-modal combined-layout">
        {/* 标题栏 */}
        <div className="modal-header">
          <h3>AI智能出题</h3>
          <button className="close-btn" onClick={handleCancel}>×</button>
        </div>

        <div className="combined-container">
          {/* 左侧：参数配置 */}
          <div className="config-panel">
            <div className="panel-header">
              <h4>生成参数</h4>
            </div>
            
            <div className="config-form">
              <div className="form-group">
                <label>题目类型 *</label>
                <select 
                  className="form-select"
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                >
                  <option value="single_choice">单选题</option>
                  <option value="multiple_choice">多选题</option>
                  <option value="programming">编程题</option>
                </select>
              </div>

              <div className="form-group">
                <label>题目数量 * (1-10)</label>
                <input
                  type="number"
                  className="form-input"
                  min="1"
                  max="10"
                  value={formData.count}
                  onChange={(e) => setFormData({...formData, count: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>难度 *</label>
                <select 
                  className="form-select"
                  value={formData.difficulty}
                  onChange={(e) => setFormData({...formData, difficulty: e.target.value})}
                >
                  <option value="easy">简单</option>
                  <option value="medium">中等</option>
                  <option value="hard">困难</option>
                </select>
              </div>

              <div className="form-group">
                <label>编程语言 *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.language}
                  onChange={(e) => setFormData({...formData, language: e.target.value})}
                  placeholder="例如: Go, JavaScript, Python等"
                />
              </div>

              <div className="form-actions">
                <button
                  className="btn btn-primary generate-btn"
                  onClick={handleGenerate}
                  disabled={generating}
                >
                  {generating ? '生成中...' : '开始生成'}
                </button>
                <button 
                  className="btn btn-secondary"
                  onClick={handleReset}
                >
                  重置
                </button>
              </div>
              
              {generatedQuestions.length > 0 && (
                <div className="selection-info">
                  <div className="select-all">
                    <input
                      type="checkbox"
                      id="select-all"
                      checked={selectedQuestions.length === generatedQuestions.length && generatedQuestions.length > 0}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                    />
                    <label htmlFor="select-all">全选</label>
                  </div>
                  <span className="selected-count">
                    已选择 {selectedQuestions.length} / {generatedQuestions.length} 道题目
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* 右侧：题目预览 */}
          <div className="preview-panel">
            <div className="panel-header">
              <h4>题目预览</h4>
              <span className="question-count">共 {generatedQuestions.length} 道题目</span>
            </div>
            
            {generatedQuestions.length > 0 ? (
              <div className="questions-preview">
                <div className="questions-grid">
                  {generatedQuestions.map((question, index) => (
                    <div 
                      key={index} 
                      className={`question-card ${selectedQuestions.includes(index) ? 'selected' : ''}`}
                      // onClick={() => handleViewQuestion(question)}
                      onClick={(e) => {
                        // 检查点击的是否是勾选框
                        const isCheckbox = (e.target as HTMLElement).tagName === 'INPUT' 
                          || (e.target as HTMLElement).closest('input[type="checkbox"]');
                        
                        if (!isCheckbox) {
                          handleViewQuestion(question);
                        }
                      }}
                    >
                      <div className="card-header">
                        <input
                          type="checkbox"
                          checked={selectedQuestions.includes(index)}
                          onChange={(e) => {
                            e.stopPropagation(); // 阻止事件冒泡
                            if (e.target.checked) {
                              setSelectedQuestions([...selectedQuestions, index]);
                            } else {
                              setSelectedQuestions(selectedQuestions.filter(i => i !== index));
                            }
                          }}
                        />
                        <span className="card-meta">
                          <span className="card-type">{getQuestionTypeText(question.type)}</span>
                          <span className="card-difficulty">{getDifficultyText(question.difficulty)}</span>
                        </span>
                      </div>
                      <div className="card-title" title={question.title}>
                        {question.title}
                      </div>
                      <div className="card-language">
                        <span className="language-tag">{question.language}</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="preview-actions">
                  <button
                    className="btn btn-primary"
                    onClick={handleConfirmSelection}
                    disabled={selectedQuestions.length === 0}
                  >
                    确认添加 ({selectedQuestions.length})
                  </button>
                </div>
              </div>
            ) : (
              <div className="empty-preview">
                <div className="empty-icon">📝</div>
                <h4>暂无题目</h4>
                <p>请设置参数并点击"开始生成"按钮</p>
                <p className="empty-tip">生成的题目将显示在这里</p>
              </div>
            )}
          </div>
        </div>

        {/* 题目详情弹窗 */}
        {viewingQuestion && (
          <div className="detail-overlay">
            <QuestionDetail 
              question={viewingQuestion} 
              onClose={() => setViewingQuestion(null)} 
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AIQuestionGenerator;
