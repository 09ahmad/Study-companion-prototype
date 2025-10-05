import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Document APIs
export const documentApi = {
  upload: async (files: File[]) => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('pdfs', file);
    });
    
    const response = await api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getAll: async () => {
    const response = await api.get('/documents');
    return response.data;
  },
};

// Chat APIs
export const chatApi = {
  sendMessage: async (question: string, documentIds: string[]) => {
    const response = await api.post('/chat', {
      question,
      documentIds,
    });
    return response.data;
  },

  getHistory: async () => {
    const response = await api.get('/chat/history');
    return response.data;
  },
};

// Summary APIs
export const summaryApi = {
  generate: async (documentIds: string[]) => {
    const response = await api.post('/summary', {
      documentIds,
    });
    return response.data;
  },
};

// Quiz APIs
export const quizApi = {
  generate: async (documentIds: string[], questionCount = 10) => {
    const response = await api.post('/quiz', {
      documentIds,
      questionCount,
    });
    return response.data;
  },

  submit: async (quizId: string, answers: string[]) => {
    const response = await api.post('/quiz/submit', {
      quizId,
      answers,
    });
    return response.data;
  },
};

// Adaptive Learning APIs
export const adaptiveLearningApi = {
  getContent: async (weakTopics: string[]) => {
    const response = await api.post('/adaptive-learning', {
      weakTopics,
    });
    return response.data;
  },
};

// Knowledge Graph APIs
export const knowledgeGraphApi = {
  generate: async (documentIds: string[]) => {
    const response = await api.post('/knowledge-graph', {
      documentIds,
    });
    return response.data;
  },
};

// Performance APIs
export const performanceApi = {
  getData: async () => {
    const response = await api.get('/performance');
    return response.data;
  },
};

export default api;
