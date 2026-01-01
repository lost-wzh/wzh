import request from "../utils/request";

// 学习心得相关API
export const getStudyNotes = () => {
  return request.get('/study-notes');
};

// 题目管理相关API
export const getQuestions = (params: any) => {
  return request.get('/questions', { params });
};

export const createQuestion = (data: any) => {
  return request.post('/questions', data);
};

export const updateQuestion = (id: number, data: any) => {
  return request.put(`/questions/${id}`, data);
};

export const deleteQuestion = (id: number) => {
  return request.delete(`/questions/${id}`);
};

export const batchDeleteQuestions = (ids: number[]) => {
  return request.delete('/questions/batch', { data: ids } as any);
};

export const generateQuestions = (data: any) => {
  return request.post('/questions/generate', data);
};