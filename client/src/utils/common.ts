// 通用工具函数
export const formatDate = (date: string) => {
  return new Date(date).toLocaleString();
};

export const getQuestionTypeText = (type: string) => {
  const typeMap: { [key: string]: string } = {
    single_choice: '单选题',
    multiple_choice: '多选题',
    programming: '编程题',
  };
  return typeMap[type] || type;
};

export const getDifficultyText = (difficulty: string) => {
  const difficultyMap: { [key: string]: string } = {
    easy: '简单',
    medium: '中等',
    hard: '困难',
  };
  return difficultyMap[difficulty] || difficulty;
};