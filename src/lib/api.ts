import axios from 'axios'

// Create axios instance with base URL
const api = axios.create({
  baseURL: 'http://127.0.0.1:5000/api',  // Your Flask backend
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

// On 401, clear storage and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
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

// Books API calls (we'll use these later)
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

export default api
