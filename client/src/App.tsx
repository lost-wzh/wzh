import * as React from 'react';
import { useState } from 'react';
import StudyNotes from './pages/StudyNotes';
import QuestionManagement from './pages/QuestionManagement';
import './App.css';

const App: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [selectedKey, setSelectedKey] = useState('1');

  const renderContent = () => {
    switch (selectedKey) {
      case '1':
        return <StudyNotes />;
      case '2':
        return <QuestionManagement />;
      default:
        return <StudyNotes />;
    }
  };

  return (
    <div className="app-layout">
      {/* 侧边栏 */}
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
        <nav className="menu">
          <button 
            className={`menu-item ${selectedKey === '1' ? 'active' : ''}`}
            onClick={() => setSelectedKey('1')}
            title="学习心得"
          >
            {!collapsed && <span className="menu-text">学习心得</span>}
          </button>
          <button 
            className={`menu-item ${selectedKey === '2' ? 'active' : ''}`}
            onClick={() => setSelectedKey('2')}
            title="题库管理"
          >
            {!collapsed && <span className="menu-text">题库管理</span>}
          </button>
        </nav>
      </aside>

      {/* 主内容区 */}
      <div className="main-content">
        {/* 顶部导航栏 */}
        <header className="header">
          <button 
            className="collapse-btn"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? '展开侧边栏' : '折叠侧边栏'}
          >
            {collapsed ? '→' : '←'}
          </button>
          <div className="header-title">华中农业大学 王之航</div>
        </header>

        {/* 内容区域 */}
        <main className="content-area">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;