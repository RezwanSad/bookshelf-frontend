# Bookshelf - Smart Book Tracking & Recommendation System

A full-stack web application for managing your personal book collection with intelligent recommendations powered by Google Books API.

## Overview

Bookshelf is a modern book tracking application that goes beyond simple cataloging. It features smart recommendations based on your reading patterns, comprehensive book metadata from Google Books, and an intuitive interface for managing your reading journey.

**What makes this different from Goodreads?**
- Smart recommendations using category and author-based algorithms
- Reading pattern analysis showing your favorite genres and authors
- Real-time search across 10M+ books via Google Books API
- Modern, responsive UI with beautiful book cover displays
- Cloud-deployed on AWS infrastructure

## Features

### Core Functionality
- **User Authentication** - Secure JWT-based authentication with 7-day token expiration
- **Book Management** - Add, edit, delete, and organize books with status tracking (Want to Read, Reading, Read)
- **Rating System** - 5-star rating system to track your favorites
- **Personal Notes** - Add reviews and thoughts for each book
- **Google Books Integration** - Search and add books from Google's extensive database

### Smart Recommendations
- **Personalized Suggestions** - Get book recommendations based on your highly-rated books and reading history
- **Category-Based Discovery** - Find books in your favorite genres automatically from Google Books
- **Author-Based Suggestions** - Discover more books by authors you love
- **Reading Pattern Analysis** - Visual breakdown of your reading preferences by status and author
- **Intelligent Deduplication** - Never see books you've already added to your shelf

### User Experience
- **Beautiful Book Display** - Grid view with book covers, ratings, and status badges
- **Advanced Filtering** - Filter by reading status with real-time counts
- **Interactive Book Details** - Modal view with full book information, rating, and notes
- **One-Click Actions** - Add recommended books to your shelf instantly
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile

## Tech Stack

### Frontend
- **React 19** - UI library with hooks and modern features
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **shadcn/ui** - Accessible component library
- **Tailwind CSS** - Utility-first styling
- **React Router** - Client-side routing
- **Axios** - HTTP client for API requests
- **Lucide React** - Beautiful icons

### Backend
- **Flask** - Python web framework
- **Flask-JWT-Extended** - JWT authentication
- **Flask-CORS** - Cross-origin resource sharing
- **bcrypt** - Password hashing
- **SQLite** - Production database
- **PostgreSQL** - Development database (optional)
- **Google Books API** - Book data and search

### Cloud Infrastructure
- **AWS EC2** - Backend hosting (t3.micro instance)
- **AWS S3** - Frontend static website hosting
- **AWS IAM** - Access management and security
- **systemd** - Process management on EC2

## Live Demo

- **Frontend**: http://bookshelf-frontend-rezwan.s3-website-us-east-1.amazonaws.com
- **Backend API**: http://54.89.198.231:5000/api

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Python 3.12+
- AWS CLI (for deployment)
- Git

### Local Development Setup

#### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/bookshelf.git
cd bookshelf
```

#### 2. Backend Setup
```bash
cd bookshelf-backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cat > .env << EOF
JWT_SECRET_KEY=your-secret-key-here
DATABASE_PATH=bookshelf.db
GOOGLE_BOOKS_API_KEY=your-google-books-api-key
EOF

# Run the backend
python3 run.py
```

The backend will start on `http://localhost:5000`

#### 3. Frontend Setup
```bash
cd bookshelf-frontend

# Install dependencies
npm install

# Update API URL in src/lib/api.ts to http://localhost:5000/api

# Run the frontend
npm run dev
```

The frontend will start on `http://localhost:5173`

## API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}

Response: { "token": "...", "user": {...} }
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response: { "token": "...", "user": {...} }
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>

Response: { "id": 1, "email": "...", "name": "..." }
```

### Book Endpoints

#### Get All Books
```http
GET /api/books?status=reading
Authorization: Bearer <token>

Response: [{ "id": 1, "title": "...", "author": "...", ... }]
```

#### Add Book
```http
POST /api/books
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Book Title",
  "author": "Author Name",
  "isbn": "1234567890",
  "cover_image": "https://...",
  "status": "want_to_read",
  "rating": 0,
  "categories": ["Fiction", "Sci-Fi"]
}

Response: { "id": 1, ... }
```

#### Update Book
```http
PUT /api/books/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "read",
  "rating": 5,
  "notes": "Loved this book!"
}

Response: { "id": 1, ... }
```

#### Delete Book
```http
DELETE /api/books/1
Authorization: Bearer <token>

Response: { "message": "Book deleted", "id": 1 }
```

#### Search Google Books
```http
GET /api/books/search?q=harry+potter
Authorization: Bearer <token>

Response: { "books": [...], "total_items": 1000000 }
```

### Recommendation Endpoints

#### Get Personalized Recommendations
```http
GET /api/recommendations/for-me?n=12
Authorization: Bearer <token>

Response: {
  "based_on": 5,
  "recommendations": [
    {
      "google_volume_id": "abc123",
      "title": "Recommended Book",
      "author": "Author Name",
      "isbn": "1234567890",
      "cover_image": "https://...",
      "description": "Book description...",
      "published_date": "2020",
      "categories": ["Fiction", "Sci-Fi"]
    }
  ]
}
```

#### Get Similar Books
```http
GET /api/recommendations/similar/1?n=5
Authorization: Bearer <token>

Response: {
  "based_on": "Book Title",
  "recommendations": [...]
}
```

#### Get Reading Pattern Analysis
```http
GET /api/recommendations/clusters
Authorization: Bearer <token>

Response: {
  "total_books": 15,
  "by_status": {
    "read": { "count": 8, "titles": ["Book 1", "Book 2", ...] },
    "reading": { "count": 4, "titles": [...] },
    "want_to_read": { "count": 3, "titles": [...] }
  },
  "by_author": {
    "Pierce Brown": { "count": 3, "titles": [...] },
    "Brandon Sanderson": { "count": 2, "titles": [...] }
  },
  "average_rating": 4.2,
  "rated_books": 10
}
```

## Project Structure
```
bookshelf/
├── bookshelf-backend/
│   ├── app/
│   │   ├── __init__.py          # Flask app factory
│   │   ├── routes.py            # Book CRUD endpoints
│   │   ├── auth.py              # Authentication endpoints
│   │   ├── recommendations.py   # Recommendation engine
│   │   ├── database.py          # Database connection
│   │   └── ml/
│   │       └── recommender.py   # ML recommendation logic
│   ├── run.py                   # Application entry point
│   ├── requirements.txt         # Python dependencies
│   └── .env                     # Environment variables
│
└── bookshelf-frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ui/              # shadcn components
    │   │   ├── BookCard.tsx     # Book display component
    │   │   ├── Bookshelf.tsx    # Grid layout component
    │   │   ├── BookDetailsDialog.tsx
    │   │   ├── AddBookDialog.tsx
    │   │   ├── StarRating.tsx
    │   │   └── ProtectedRoute.tsx
    │   ├── pages/
    │   │   ├── LoginPage.tsx
    │   │   ├── RegisterPage.tsx
    │   │   ├── BookshelfPage.tsx
    │   │   └── RecommendationsPage.tsx
    │   ├── lib/
    │   │   ├── api.ts           # API client
    │   │   ├── auth-context.tsx # Auth state management
    │   │   └── utils.ts         # Helper functions
    │   ├── App.tsx              # Router configuration
    │   └── main.tsx             # Entry point
    ├── package.json
    └── vite.config.ts
```

## AWS Deployment

### Prerequisites
- AWS Account
- AWS CLI configured with credentials
- IAM user with EC2, S3, and IAM permissions

### Backend Deployment (EC2)

1. **Create Security Group**
```bash
aws ec2 create-security-group \
  --group-name bookshelf-sg \
  --description "Bookshelf app security group"

# Allow SSH, HTTP, and Flask
aws ec2 authorize-security-group-ingress --group-name bookshelf-sg --protocol tcp --port 22 --cidr 0.0.0.0/0
aws ec2 authorize-security-group-ingress --group-name bookshelf-sg --protocol tcp --port 80 --cidr 0.0.0.0/0
aws ec2 authorize-security-group-ingress --group-name bookshelf-sg --protocol tcp --port 5000 --cidr 0.0.0.0/0
```

2. **Launch EC2 Instance**
```bash
aws ec2 run-instances \
  --image-id ami-0e86e20dae9224db8 \
  --instance-type t3.micro \
  --key-name your-key-pair \
  --security-group-ids sg-xxxxx
```

3. **Deploy Application**
```bash
# SSH into instance
ssh -i your-key.pem ubuntu@<EC2-IP>

# Install dependencies
sudo apt update
sudo apt install -y python3 python3-pip python3-venv

# Upload code and setup
```

4. **Configure systemd Service**
```bash
sudo nano /etc/systemd/system/bookshelf.service

# Add service configuration
# Enable and start service
sudo systemctl enable bookshelf
sudo systemctl start bookshelf
```

### Frontend Deployment (S3)

1. **Build Frontend**
```bash
cd bookshelf-frontend
npm run build
```

2. **Create S3 Bucket**
```bash
aws s3 mb s3://your-bucket-name
```

3. **Upload Files**
```bash
aws s3 sync dist/ s3://your-bucket-name/
```

4. **Configure Public Access**
```bash
aws s3api put-public-access-block \
  --bucket your-bucket-name \
  --public-access-block-configuration "BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false"

# Apply bucket policy for public read
aws s3api put-bucket-policy --bucket your-bucket-name --policy file://bucket-policy.json
```

5. **Enable Website Hosting**
```bash
aws s3 website s3://your-bucket-name/ \
  --index-document index.html \
  --error-document index.html
```

Access your app at: `http://your-bucket-name.s3-website-us-east-1.amazonaws.com`

## Security Features

- **Password Hashing** - bcrypt with salt rounds
- **JWT Authentication** - Secure token-based auth with 7-day expiration
- **Protected Routes** - Frontend route guards for authenticated users
- **User Data Isolation** - Database queries filtered by user ID
- **CORS Configuration** - Controlled cross-origin access
- **Input Validation** - Server-side validation for all inputs
- **SQL Injection Prevention** - Parameterized queries

## Key Features Implementation

### Smart Recommendations Algorithm
The recommendation system uses a multi-faceted approach:

1. **Category-based matching** - Analyzes user's favorite book categories
2. **Author-based discovery** - Finds books by authors the user enjoys
3. **Deduplication** - Removes books already in user's library
4. **Similarity scoring** - Ranks recommendations by relevance

### Real-time Search
Uses debounced input handling and Google Books API for fast, relevant results.

## Future Enhancements

- Add OAuth (Google/GitHub login)
- Implement book clubs and sharing features
- Add reading goals and progress tracking
- Integrate more book APIs (OpenLibrary, LibraryThing)
- Add book cover upload for custom entries
- Implement data export (CSV, JSON)
- Add dark mode
- Set up CloudFront CDN for frontend
- Migrate to RDS PostgreSQL for production
- Add unit and integration tests

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Author

**Rezwan Ahmed Sadman**

- GitHub: [@yourusername](https://github.com/RezwanSad)
- LinkedIn: [Your LinkedIn](https://linkedin.com/in/rezahmed/)

## Acknowledgments

- Google Books API for comprehensive book data
- shadcn/ui for beautiful components
- AWS Free Tier for hosting

## Contact

For questions or feedback, please reach out at your.email@example.com