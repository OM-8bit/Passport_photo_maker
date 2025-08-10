import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8001';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  }
});

export interface ApiResponse {
  success: boolean;
  image_data?: string;
  width?: number;
  height?: number;
  message?: string;
}

export const apiService = {
  uploadImage: async (file: File): Promise<ApiResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/api/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  removeBackground: async (imageData: string): Promise<ApiResponse> => {
    const response = await api.post('/api/remove-background', {
      image_data: imageData
    });
    return response.data;
  },

  cropImage: async (imageData: string, cropBox: any): Promise<ApiResponse> => {
    const response = await api.post('/api/crop', {
      image_data: imageData,
      crop_box: cropBox
    });
    return response.data;
  },

  enhanceImage: async (imageData: string, settings: any): Promise<ApiResponse> => {
    const response = await api.post('/api/enhance', {
      image_data: imageData,
      ...settings
    });
    return response.data;
  },

  createPassport: async (imageData: string, dpi: number = 300): Promise<ApiResponse> => {
    const response = await api.post('/api/create-passport', {
      image_data: imageData,
      dpi
    });
    return response.data;
  },

  createSheet: async (imageData: string, layout: string, dpi: number = 300): Promise<ApiResponse> => {
    const response = await api.post('/api/create-sheet', {
      image_data: imageData,
      layout,
      dpi
    });
    return response.data;
  }
};
