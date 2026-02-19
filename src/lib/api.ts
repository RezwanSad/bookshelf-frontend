import axios from 'axios'

// Create axios instance with base URL
const api = axios.create({
  baseURL: 'http://54.89.198.231:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add auth token to requests if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// On 401, clear storage and redirect to login — but only if not on an auth route
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRoute = error.config?.url?.startsWith('/auth/')
    if (error.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API calls
export const authAPI = {
  login: (email: string, password: string) => 
    api.post('/auth/login', { email, password }),
  
  register: (email: string, password: string, name: string) => 
    api.post('/auth/register', { email, password, name }),
  
  getMe: () => 
    api.get('/auth/me'),
}

// Books API calls 
export const booksAPI = {
  getBooks: () => 
    api.get('/books'),
  
  addBook: (bookData: any) => 
    api.post('/books', bookData),
  
  updateBook: (id: number, bookData: any) => 
    api.put(`/books/${id}`, bookData),
  
  deleteBook: (id: number) => 
    api.delete(`/books/${id}`),
  
  searchGoogleBooks: (query: string) => 
    api.get(`/books/search?q=${query}`),
}

// Recommendations API calls
export const recommendationsAPI = {
  getPersonalizedRecommendations: (n = 10) => 
    api.get(`/recommendations/for-me?n=${n}`),
  
  getSimilarBooks: (bookId: number, n = 5) => 
    api.get(`/recommendations/similar/${bookId}?n=${n}`),
  
  getClusterAnalysis: () => 
    api.get('/recommendations/clusters'),
}

export default api
