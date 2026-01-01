import axios from 'axios';

const request = axios.create({
  baseURL: '/api',
  timeout: 600000,
});

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 使用正确的类型
request.interceptors.response.use(
  (response) => {
    console.log('✅ API响应成功:', {
      url: response.config.url,
      status: response.status,
      data: response.data
    });
    return response.data as any;
  },
  (error) => {
    console.error('❌ API响应错误:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message
    });
    
    // 返回更详细的错误信息
    return Promise.reject({
      message: error.message,
      response: error.response,
      status: error.response?.status,
      data: error.response?.data
    });
  }
);

export default request;