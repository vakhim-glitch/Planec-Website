import axios from 'axios';

// Default to '/api' so Vite dev server proxies seamlessly to Laravel http://127.0.0.1:8000/api (zero CORS issues).
// Override with VITE_API_BASE_URL in Frontend/.env when deploying separately.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 12000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('planec_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      const reqUrl = String(err?.config?.url || '');
      const currentToken = localStorage.getItem('planec_token') || '';
      const isHealthRequest = reqUrl === '/health' || reqUrl.startsWith('/health?');
      const isLocalToken = currentToken.startsWith('local_token_');
      if (currentToken && !isHealthRequest && !isLocalToken) {
        localStorage.removeItem('planec_token');
        localStorage.removeItem('planec_user');
      }
    }
    return Promise.reject(err);
  }
);

export function isBackendOfflineError(err) {
  if (!err) return false;
  if (!err.response) return true;
  if (err.code === 'ERR_NETWORK' || err.code === 'ECONNABORTED') return true;
  const status = Number(err.response.status || 0);
  if (err.response.data?.offline === true) return true;
  if (status === 502 || status === 503 || status === 504) return true;
  if (status === 500 && typeof err.response.data !== 'object') return true;
  return false;
}

export const healthApi = {
  check: () => apiClient.get('/health', { timeout: 3500 }).then((r) => r.data),
};

export const authApi = {
  register: (payload) => apiClient.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data),
  logout: () => apiClient.post('/auth/logout').then((r) => r.data),
};

export const profileApi = {
  get: () => apiClient.get('/profile').then((r) => r.data),
  update: (payload) => {
    if (payload instanceof FormData) {
      return apiClient
        .post('/profile', payload, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((r) => r.data);
    }
    return apiClient.put('/profile', payload).then((r) => r.data);
  },
  changePassword: (payload) => apiClient.post('/profile/change-password', payload).then((r) => r.data),
};

export const catalogApi = {
  getProducts: (params = {}) => apiClient.get('/products', { params }).then((r) => r.data),
  getProduct: (id) => apiClient.get(`/products/${encodeURIComponent(id)}`).then((r) => r.data),
  createProduct: (payload) => {
    const headers = payload instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined;
    return apiClient.post('/products', payload, { headers }).then((r) => r.data);
  },
  updateProduct: (id, payload) =>
    apiClient.put(`/products/${encodeURIComponent(id)}`, payload).then((r) => r.data),
  uploadProductImage: (id, formData) =>
    apiClient
      .post(`/products/${encodeURIComponent(id)}/image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  uploadProduct3DModel: (id, formData) =>
    apiClient
      .post(`/products/${encodeURIComponent(id)}/model-3d`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 45000,
      })
      .then((r) => r.data),
  deleteProduct3DModel: (id) =>
    apiClient.delete(`/products/${encodeURIComponent(id)}/model-3d`).then((r) => r.data),
  updateProductStock: (id, payload) =>
    apiClient.patch(`/products/${encodeURIComponent(id)}/stock`, payload).then((r) => r.data),
  deleteProduct: (id) =>
    apiClient.delete(`/products/${encodeURIComponent(id)}`).then((r) => r.data),
  getCategories: () => apiClient.get('/categories').then((r) => r.data),
  getBrands: () => apiClient.get('/brands').then((r) => r.data),
};

export const partnerApi = {
  list: () => apiClient.get('/partners').then((r) => r.data),
  create: (payload) => {
    const headers = payload instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined;
    return apiClient.post('/partners', payload, { headers }).then((r) => r.data);
  },
  update: (id, payload) =>
    apiClient.put(`/partners/${encodeURIComponent(id)}`, payload).then((r) => r.data),
  uploadLogo: (id, formData) =>
    apiClient
      .post(`/partners/${encodeURIComponent(id)}/logo`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  delete: (id) => apiClient.delete(`/partners/${encodeURIComponent(id)}`).then((r) => r.data),
};

export const documentApi = {
  list: (params = {}) => apiClient.get('/documents', { params }).then((r) => r.data),
  create: (payload) => {
    const headers = payload instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined;
    return apiClient.post('/documents', payload, { headers }).then((r) => r.data);
  },
  bulkCreate: (payload) => {
    const headers = payload instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined;
    return apiClient.post('/documents/bulk', payload, { headers }).then((r) => r.data);
  },
  update: (id, payload) => {
    if (payload instanceof FormData) {
      return apiClient
        .post(`/documents/${encodeURIComponent(id)}`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        .then((r) => r.data);
    }
    return apiClient.put(`/documents/${encodeURIComponent(id)}`, payload).then((r) => r.data);
  },
  delete: (id) => apiClient.delete(`/documents/${encodeURIComponent(id)}`).then((r) => r.data),
  fileUrl: (id) => `${API_BASE_URL}/documents/${encodeURIComponent(id)}/file`,
  downloadUrl: (id) => `${API_BASE_URL}/documents/${encodeURIComponent(id)}/file?download=1`,
};

export const quotationApi = {
  list: () => apiClient.get('/quotations').then((r) => r.data),
  get: (id) => apiClient.get(`/quotations/${encodeURIComponent(id)}`).then((r) => r.data),
  submit: (payload) => apiClient.post('/quotations', payload).then((r) => r.data),
  updateStatus: (id, payload) =>
    apiClient.put(`/quotations/${encodeURIComponent(id)}`, payload).then((r) => r.data),
  retryTelegram: (id, payload = {}) =>
    apiClient.post(`/quotations/${encodeURIComponent(id)}/retry-telegram`, payload).then((r) => r.data),
  requestVat: (id, payload = {}) =>
    apiClient.post(`/quotations/${encodeURIComponent(id)}/request-vat`, payload).then((r) => r.data),
  delete: (id) => apiClient.delete(`/quotations/${encodeURIComponent(id)}`).then((r) => r.data),
  resetAll: () => apiClient.delete('/quotations').then((r) => r.data),
};

export const adminUserApi = {
  list: () => apiClient.get('/admin/users').then((r) => r.data),
  create: (payload) => apiClient.post('/admin/users', payload).then((r) => r.data),
  update: (id, payload) =>
    apiClient.put(`/admin/users/${encodeURIComponent(id)}`, payload).then((r) => r.data),
  delete: (id) => apiClient.delete(`/admin/users/${encodeURIComponent(id)}`).then((r) => r.data),
};

export const inquiryApi = {
  contact: (payload) => apiClient.post('/contact', payload).then((r) => r.data),
  partnerApply: (payload) => apiClient.post('/partners/apply', payload).then((r) => r.data),
};

export const telegramApi = {
  status: () => apiClient.get('/telegram/status').then((r) => r.data),
  test: (payload = {}) => apiClient.post('/telegram/test', payload).then((r) => r.data),
};

export const adminTelegramApi = {
  status: (verify = false) =>
    apiClient.get('/admin/telegram/status', { params: verify ? { verify: 1 } : {} }).then((r) => r.data),
  groupsStatus: () => apiClient.get('/admin/telegram/groups/status').then((r) => r.data),
  test: (destination = 'all') =>
    apiClient.post('/admin/telegram/test', { destination }).then((r) => r.data),
  logs: (params = {}) => apiClient.get('/admin/telegram/logs', { params }).then((r) => r.data),
  getLog: (id) => apiClient.get(`/admin/telegram/logs/${encodeURIComponent(id)}`).then((r) => r.data),
  retryLog: (id) => apiClient.post(`/admin/telegram/logs/${encodeURIComponent(id)}/retry`).then((r) => r.data),
};

export const solutionApi = {
  list: (params = {}) => apiClient.get('/solutions', { params }).then((r) => r.data),
  get: (slug) => apiClient.get(`/solutions/${encodeURIComponent(slug)}`).then((r) => r.data),
  getProducts: (slug, params = {}) =>
    apiClient.get(`/solutions/${encodeURIComponent(slug)}/products`, { params }).then((r) => r.data),
  getDocuments: (slug, params = {}) =>
    apiClient.get(`/solutions/${encodeURIComponent(slug)}/documents`, { params }).then((r) => r.data),
  create: (payload) => apiClient.post('/admin/solutions', payload).then((r) => r.data),
  update: (id, payload) =>
    apiClient.put(`/admin/solutions/${encodeURIComponent(id)}`, payload).then((r) => r.data),
  delete: (id) =>
    apiClient.delete(`/admin/solutions/${encodeURIComponent(id)}`).then((r) => r.data),
  uploadImage: (id, formData) =>
    apiClient
      .post(`/admin/solutions/${encodeURIComponent(id)}/image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  saveCategory: (id, payload) => {
    const headers = payload instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined;
    return apiClient
      .post(`/admin/solutions/${encodeURIComponent(id)}/categories`, payload, { headers })
      .then((r) => r.data);
  },
  deleteCategory: (id, categoryId) =>
    apiClient
      .delete(`/admin/solutions/${encodeURIComponent(id)}/categories/${encodeURIComponent(categoryId)}`)
      .then((r) => r.data),
  syncProducts: (id, products) =>
    apiClient.post(`/admin/solutions/${encodeURIComponent(id)}/products`, { products }).then((r) => r.data),
  syncBrands: (id, brandIds) =>
    apiClient
      .post(`/admin/solutions/${encodeURIComponent(id)}/brands`, { brand_ids: brandIds })
      .then((r) => r.data),
  saveDocument: (id, payload) => {
    const headers = payload instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined;
    return apiClient
      .post(`/admin/solutions/${encodeURIComponent(id)}/documents`, payload, { headers })
      .then((r) => r.data);
  },
  deleteDocument: (id, docId) =>
    apiClient
      .delete(`/admin/solutions/${encodeURIComponent(id)}/documents/${encodeURIComponent(docId)}`)
      .then((r) => r.data),
  updateProcessSteps: (steps) =>
    apiClient.put('/admin/solutions/settings/process', { steps }).then((r) => r.data),
};

export const aboutApi = {
  get: () => apiClient.get('/about').then((r) => r.data),
  getBrands: () => apiClient.get('/about/brands').then((r) => r.data),
  getIndustries: () => apiClient.get('/about/industries').then((r) => r.data),
  updateProfile: (payload) => apiClient.put('/admin/about', payload).then((r) => r.data),
  createMilestone: (payload) => apiClient.post('/admin/about/milestones', payload).then((r) => r.data),
  updateMilestone: (id, payload) =>
    apiClient.put(`/admin/about/milestones/${encodeURIComponent(id)}`, payload).then((r) => r.data),
  deleteMilestone: (id) =>
    apiClient.delete(`/admin/about/milestones/${encodeURIComponent(id)}`).then((r) => r.data),
  createValue: (payload) => apiClient.post('/admin/about/values', payload).then((r) => r.data),
  updateValue: (id, payload) =>
    apiClient.put(`/admin/about/values/${encodeURIComponent(id)}`, payload).then((r) => r.data),
  deleteValue: (id) =>
    apiClient.delete(`/admin/about/values/${encodeURIComponent(id)}`).then((r) => r.data),
  createStrength: (payload) => apiClient.post('/admin/about/strengths', payload).then((r) => r.data),
  updateStrength: (id, payload) =>
    apiClient.put(`/admin/about/strengths/${encodeURIComponent(id)}`, payload).then((r) => r.data),
  deleteStrength: (id) =>
    apiClient.delete(`/admin/about/strengths/${encodeURIComponent(id)}`).then((r) => r.data),
  createIndustry: (payload) => apiClient.post('/admin/about/industries', payload).then((r) => r.data),
  updateIndustry: (id, payload) =>
    apiClient.put(`/admin/about/industries/${encodeURIComponent(id)}`, payload).then((r) => r.data),
  deleteIndustry: (id) =>
    apiClient.delete(`/admin/about/industries/${encodeURIComponent(id)}`).then((r) => r.data),
};

export const faqApi = {
  list: (params = {}) => apiClient.get('/faqs', { params }).then((r) => r.data),
  categories: () => apiClient.get('/faqs/categories').then((r) => r.data),
  adminList: () => apiClient.get('/admin/faqs').then((r) => r.data),
  create: (payload) => apiClient.post('/admin/faqs', payload).then((r) => r.data),
  update: (id, payload) => apiClient.put(`/admin/faqs/${encodeURIComponent(id)}`, payload).then((r) => r.data),
  delete: (id) => apiClient.delete(`/admin/faqs/${encodeURIComponent(id)}`).then((r) => r.data),
};

export const contactInquiryApi = {
  submit: (payload) => apiClient.post('/contact-inquiries', payload).then((r) => r.data),
  adminList: (params = {}) => apiClient.get('/admin/contact-inquiries', { params }).then((r) => r.data),
  adminGet: (id) => apiClient.get(`/admin/contact-inquiries/${encodeURIComponent(id)}`).then((r) => r.data),
  adminUpdate: (id, payload) =>
    apiClient.put(`/admin/contact-inquiries/${encodeURIComponent(id)}`, payload).then((r) => r.data),
};

export const solutionShowcaseApi = {
  listCategories: (params = {}) => apiClient.get('/solution-categories', { params }).then((r) => r.data),
  listProjects: (params = {}) => apiClient.get('/solution-projects', { params }).then((r) => r.data),
  getProject: (slug, params = {}) =>
    apiClient.get(`/solution-projects/${encodeURIComponent(slug)}`, { params }).then((r) => r.data),
  getProjectVideos: (slug) =>
    apiClient.get(`/solution-projects/${encodeURIComponent(slug)}/videos`).then((r) => r.data),
  getProjectDocuments: (slug) =>
    apiClient.get(`/solution-projects/${encodeURIComponent(slug)}/documents`).then((r) => r.data),
  getProjectProducts: (slug) =>
    apiClient.get(`/solution-projects/${encodeURIComponent(slug)}/products`).then((r) => r.data),
  createCategory: (payload) => apiClient.post('/admin/solution-categories', payload).then((r) => r.data),
  updateCategory: (id, payload) =>
    apiClient.put(`/admin/solution-categories/${encodeURIComponent(id)}`, payload).then((r) => r.data),
  deleteCategory: (id) =>
    apiClient.delete(`/admin/solution-categories/${encodeURIComponent(id)}`).then((r) => r.data),
  createProject: (payload) => apiClient.post('/admin/solution-projects', payload).then((r) => r.data),
  updateProject: (id, payload) =>
    apiClient.put(`/admin/solution-projects/${encodeURIComponent(id)}`, payload).then((r) => r.data),
  deleteProject: (id) =>
    apiClient.delete(`/admin/solution-projects/${encodeURIComponent(id)}`).then((r) => r.data),
  addProjectImage: (id, payload) =>
    apiClient.post(`/admin/solution-projects/${encodeURIComponent(id)}/images`, payload).then((r) => r.data),
  deleteProjectImage: (id, imageId) =>
    apiClient
      .delete(`/admin/solution-projects/${encodeURIComponent(id)}/images/${encodeURIComponent(imageId)}`)
      .then((r) => r.data),
  addProjectVideo: (id, payload) =>
    apiClient.post(`/admin/solution-projects/${encodeURIComponent(id)}/videos`, payload).then((r) => r.data),
  deleteProjectVideo: (id, videoId) =>
    apiClient
      .delete(`/admin/solution-projects/${encodeURIComponent(id)}/videos/${encodeURIComponent(videoId)}`)
      .then((r) => r.data),
  addProjectDocument: (id, payload) =>
    apiClient.post(`/admin/solution-projects/${encodeURIComponent(id)}/documents`, payload).then((r) => r.data),
  deleteProjectDocument: (id, docId) =>
    apiClient
      .delete(`/admin/solution-projects/${encodeURIComponent(id)}/documents/${encodeURIComponent(docId)}`)
      .then((r) => r.data),
  addProjectLink: (id, payload) =>
    apiClient.post(`/admin/solution-projects/${encodeURIComponent(id)}/links`, payload).then((r) => r.data),
  deleteProjectLink: (id, linkId) =>
    apiClient
      .delete(`/admin/solution-projects/${encodeURIComponent(id)}/links/${encodeURIComponent(linkId)}`)
      .then((r) => r.data),
  addProjectDiagram: (id, payload) =>
    apiClient.post(`/admin/solution-projects/${encodeURIComponent(id)}/diagrams`, payload).then((r) => r.data),
  deleteProjectDiagram: (id, diagramId) =>
    apiClient
      .delete(`/admin/solution-projects/${encodeURIComponent(id)}/diagrams/${encodeURIComponent(diagramId)}`)
      .then((r) => r.data),
};



