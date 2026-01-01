import * as React from 'react';
import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { getStudyNotes } from "../services/api";

const StudyNotes: React.FC = () => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStudyNotes = async () => {
      try {
        const response = await getStudyNotes();
        setContent(response.data as string);
      } catch (err) {
        setError('加载学习心得失败');
      } finally {
        setLoading(false);
      }
    };

    fetchStudyNotes();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>正在加载学习心得...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-icon">❌</div>
        <h3>加载失败</h3>
        <p>{error}</p>
        <button 
          className="retry-btn"
          onClick={() => window.location.reload()}
        >
          重新加载
        </button>
      </div>
    );
  }

  return (
    <div className="study-notes-container">
      <div className="study-notes-header">
        <h2>学习心得</h2>
        <button 
          className="refresh-btn"
          onClick={() => window.location.reload()}
          title="刷新内容"
        >
          刷新
        </button>
      </div>
      
      <div className="study-notes-content">
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>
    </div>
  );
};

export default StudyNotes;