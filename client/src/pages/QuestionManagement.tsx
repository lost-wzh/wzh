import * as React from 'react';
import { useState, useEffect } from 'react';
import { 
  getQuestions, 
  deleteQuestion, 
  batchDeleteQuestions 
} from "../services/api";  

import AIQuestionGenerator  from '../components/AIQuestionGenerator';
import QuestionForm from '../components/QuestionForm';

const QuestionManagement: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [filters, setFilters] = useState({
    type: '',
    keyword: '',
  });
  const [formVisible, setFormVisible] = useState(false);
  const [aiGeneratorVisible, setAiGeneratorVisible] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  interface Question {
    id: number;
    type: string;
    difficulty: string;
    language: string;
    title: string;
    content: string;
    options: string;
    answer: string;
    explanation: string;
    created_at: string;
  }

  const fetchQuestions = async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const response = await getQuestions({
        page,
        page_size: pageSize,
        type: filters.type,
        keyword: filters.keyword,
      });
      
      const responseData = response as any;
      setQuestions(responseData.data as Question[]);
      setPagination({
        current: page,
        pageSize,
        total: responseData.total,
      });
    } catch (error) {
      alert('加载题目失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [filters]);

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除这道题目吗？')) return;
    
    try {
      await deleteQuestion(id);
      alert('删除成功');
      fetchQuestions(pagination.current, pagination.pageSize);
    } catch (error) {
      alert('删除失败');
    }
  };

  const handleBatchDelete = async () => {
    if (selectedIds.length === 0) {
      alert('请选择要删除的题目');
      return;
    }

    if (!confirm(`确定删除选中的 ${selectedIds.length} 道题目吗？`)) return;

    try {
      await batchDeleteQuestions(selectedIds);
      alert('批量删除成功');
      setSelectedIds([]);
      fetchQuestions(pagination.current, pagination.pageSize);
    } catch (error) {
      alert('批量删除失败');
    }
  };

  const handleEdit = (question: Question) => {
    setEditingQuestion(question);
    setFormVisible(true);
  };

  const handleFormSuccess = () => {
    setFormVisible(false);
    setEditingQuestion(null);
    fetchQuestions(pagination.current, pagination.pageSize);
  };

  const handleFormCancel = () => {
    setFormVisible(false);
    setEditingQuestion(null);
  };

  // 题型转换函数
  const getQuestionTypeText = (type: string): string => {
    const typeMap: { [key: string]: string } = {
      single_choice: '单选题',
      multiple_choice: '多选题',
      programming: '编程题',
    };
    return typeMap[type] || type;
  };

  // 分页处理
  const handlePageChange = (page: number, pageSize?: number) => {
    fetchQuestions(page, pageSize || 10);
  };

  return (
    <div className="question-management">
      <div className="management-header">
        <h2>题库管理</h2>
        <div className="header-actions">
          <button 
            className="btn btn-primary"
            onClick={() => setAiGeneratorVisible(true)}
          >
            AI出题
          </button>
          <button 
            className="btn btn-secondary"
            onClick={() => setFormVisible(true)}
          >
            手工出题
          </button>
          {selectedIds.length > 0 && (
            <button 
              className="btn btn-danger"
              onClick={handleBatchDelete}
            >
              批量删除 ({selectedIds.length})
            </button>
          )}
        </div>
      </div>

      {/* 筛选区域 */}
      <div className="filter-section">
        <div className="filter-controls">
          <select 
            className="filter-select"
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          >
            <option value="">所有题型</option>
            <option value="single_choice">单选题</option>
            <option value="multiple_choice">多选题</option>
            <option value="programming">编程题</option>
          </select>
          
          <div className="search-box">
            <input
              type="text"
              className="search-input"
              placeholder="搜索题目..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setFilters({ ...filters, keyword: (e.target as HTMLInputElement).value });
                }
              }}
            />
            <button 
              className="search-btn"
              onClick={() => {
                const input = document.querySelector('.search-input') as HTMLInputElement;
                setFilters({ ...filters, keyword: input.value });
              }}
            >
              搜索
            </button>
          </div>
        </div>
      </div>

      {/* 题目表格 - 简化版 */}
      <div className="questions-table-container">
        {loading ? (
          <div className="loading">加载中...</div>
        ) : (
          <table className="questions-table">
            <thead>
              <tr>
                <th style={{ width: '60px' }}>
                  <input 
                    type="checkbox" 
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds(questions.map(q => q.id));
                      } else {
                        setSelectedIds([]);
                      }
                    }}
                    checked={selectedIds.length === questions.length && questions.length > 0}
                  />
                </th>
                <th style={{ width: '120px' }}>题型</th>
                <th>题目</th>
                <th style={{ width: '150px' }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {questions.map(question => (
                <tr key={question.id}>
                  <td>
                    <input 
                      type="checkbox"
                      checked={selectedIds.includes(question.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedIds([...selectedIds, question.id]);
                        } else {
                          setSelectedIds(selectedIds.filter(id => id !== question.id));
                        }
                      }}
                    />
                  </td>
                  <td>{getQuestionTypeText(question.type)}</td>
                  <td className="question-title-cell">
                    <div className="question-title" title={question.title}>
                      {question.title}
                    </div>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="btn-edit"
                        onClick={() => handleEdit(question)}
                      >
                        编辑
                      </button>
                      <button 
                        className="btn-delete"
                        onClick={() => handleDelete(question.id)}
                      >
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* 分页 */}
        {pagination.total > 0 && (
          <div className="pagination">
            <button 
              className="page-btn"
              disabled={pagination.current === 1}
              onClick={() => handlePageChange(pagination.current - 1)}
            >
              上一页
            </button>
            <span className="page-info">
              第 {pagination.current} 页 / 共 {Math.ceil(pagination.total / pagination.pageSize)} 页
            </span>
            <button 
              className="page-btn"
              disabled={pagination.current >= Math.ceil(pagination.total / pagination.pageSize)}
              onClick={() => handlePageChange(pagination.current + 1)}
            >
              下一页
            </button>
            <span className="total-info">共 {pagination.total} 条记录</span>
          </div>
        )}
      </div>

      {/* 表单弹窗 */}
      {formVisible && (
        <QuestionForm
          visible={formVisible}
          question={editingQuestion}
          onSuccess={handleFormSuccess}
          onCancel={handleFormCancel}
        />
      )}

      {/* AI出题弹窗 */}
      {aiGeneratorVisible && (
        <AIQuestionGenerator
          visible={aiGeneratorVisible}
          onSuccess={() => {
            setAiGeneratorVisible(false);
            fetchQuestions(pagination.current, pagination.pageSize);
          }}
          onCancel={() => setAiGeneratorVisible(false)}
        />
      )}
    </div>
  );
};

export default QuestionManagement;