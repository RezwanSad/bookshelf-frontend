import pandas as pd
import numpy as np
from sklearn.cluster import KMeans
from sklearn.neighbors import NearestNeighbors
from sklearn.preprocessing import MinMaxScaler
from sklearn.feature_extraction.text import TfidfVectorizer
import pickle
import os

class BookRecommender:
    def __init__(self, dataset_path=None):
        self.kmeans_model = None
        self.knn_model = None
        self.scaler = MinMaxScaler()
        self.tfidf = TfidfVectorizer(max_features=100)
        self.books_df = None
        self.feature_matrix = None
        
        if dataset_path and os.path.exists(dataset_path):
            self.load_and_train(dataset_path)
    
    def load_and_train(self, dataset_path):
        """Load dataset and train models"""
        print(f"Loading dataset from {dataset_path}...")
        self.books_df = pd.read_csv(dataset_path, on_bad_lines='skip')
        
        # Preprocess
        self._preprocess_data()
        
        # Train models
        self._train_clustering()
        self._train_knn()
        
        print("Models trained successfully!")
    
    def _preprocess_data(self):
        """Clean and prepare data"""
        # Strip whitespace from column names
        self.books_df.columns = self.books_df.columns.str.strip()

        # Remove outliers and reset index so it aligns with the feature matrix
        self.books_df = self.books_df[
            (self.books_df['average_rating'] >= 3.0) &
            (self.books_df['ratings_count'] >= 100)
        ].copy().reset_index(drop=True)

        # Handle missing values
        self.books_df['authors'] = self.books_df['authors'].fillna('Unknown')
        self.books_df['num_pages'] = self.books_df['num_pages'].fillna(
            self.books_df['num_pages'].median()
        )

        # Create text features
        self.books_df['text_features'] = (
            self.books_df['title'].fillna('') + ' ' +
            self.books_df['authors'].fillna('')
        )

        # Normalize numerical features
        numerical_features = ['average_rating', 'ratings_count', 'num_pages']
        scaled_numerical = self.scaler.fit_transform(
            self.books_df[numerical_features].fillna(0)
        )
        
        # TF-IDF on text
        tfidf_features = self.tfidf.fit_transform(
            self.books_df['text_features']
        ).toarray()
        
        # Combine features
        self.feature_matrix = np.hstack([scaled_numerical, tfidf_features])
    
    def _train_clustering(self, n_clusters=10):
        """Train KMeans clustering"""
        self.kmeans_model = KMeans(n_clusters=n_clusters, random_state=42)
        self.books_df['cluster'] = self.kmeans_model.fit_predict(self.feature_matrix)
    
    def _train_knn(self, n_neighbors=10):
        """Train k-Nearest Neighbors"""
        self.knn_model = NearestNeighbors(n_neighbors=n_neighbors, metric='cosine')
        self.knn_model.fit(self.feature_matrix)
    
    def get_recommendations_by_title(self, title, n_recommendations=5):
        """Get recommendations based on book title"""
        if self.books_df is None:
            return []
        
        # Find book
        matches = self.books_df[
            self.books_df['title'].str.contains(title, case=False, na=False)
        ]
        
        if matches.empty:
            return []
        
        book_idx = matches.index[0]
        book_features = self.feature_matrix[book_idx].reshape(1, -1)
        
        # Find similar books
        distances, indices = self.knn_model.kneighbors(book_features)
        
        recommendations = []
        for i, idx in enumerate(indices[0][1:n_recommendations+1]):
            book = self.books_df.iloc[idx]
            recommendations.append({
                'title': book['title'],
                'author': book['authors'],
                'average_rating': float(book['average_rating']),
                'isbn': book.get('isbn13', book.get('isbn', '')),
                'similarity_score': float(1 - distances[0][i]),  # Convert distance to similarity
                'cluster': int(book['cluster'])
            })
        
        return recommendations
    
    def get_recommendations_from_books(self, book_titles, n_recommendations=10):
        """Get recommendations based on multiple books"""
        if not book_titles or self.books_df is None:
            return []
        
        # Find all matching books
        all_indices = []
        for title in book_titles:
            matches = self.books_df[
                self.books_df['title'].str.contains(title, case=False, na=False)
            ]
            if not matches.empty:
                all_indices.append(matches.index[0])
        
        if not all_indices:
            return []
        
        # Average the feature vectors
        avg_features = self.feature_matrix[all_indices].mean(axis=0).reshape(1, -1)
        
        # Find similar books
        distances, indices = self.knn_model.kneighbors(
            avg_features, 
            n_neighbors=n_recommendations + len(all_indices)
        )
        
        recommendations = []
        for i, idx in enumerate(indices[0]):
            if idx not in all_indices:  # Skip books already in user's library
                book = self.books_df.iloc[idx]
                recommendations.append({
                    'title': book['title'],
                    'author': book['authors'],
                    'average_rating': float(book['average_rating']),
                    'isbn': str(book.get('isbn13', book.get('isbn', ''))),
                    'similarity_score': float(1 - distances[0][i]),
                    'cluster': int(book['cluster'])
                })
                
                if len(recommendations) >= n_recommendations:
                    break
        
        return recommendations
    
    def analyze_reading_clusters(self, book_titles):
        """Analyze which clusters user's books belong to"""
        if not book_titles or self.books_df is None:
            return {}
        
        clusters = []
        for title in book_titles:
            matches = self.books_df[
                self.books_df['title'].str.contains(title, case=False, na=False)
            ]
            if not matches.empty:
                clusters.append(int(matches.iloc[0]['cluster']))
        
        if not clusters:
            return {}
        
        # Count cluster distribution
        cluster_counts = {}
        for cluster in clusters:
            cluster_counts[cluster] = cluster_counts.get(cluster, 0) + 1
        
        # Calculate percentages
        total = len(clusters)
        cluster_analysis = {
            cluster: {
                'count': count,
                'percentage': round((count / total) * 100, 1)
            }
            for cluster, count in cluster_counts.items()
        }
        
        return cluster_analysis

# Global instance
recommender = None

def get_recommender():
    """Get or create recommender instance"""
    global recommender
    if recommender is None:
        # Path to your Goodreads dataset
        dataset_path = os.path.join(
            os.path.dirname(__file__), 
            'data', 
            'books.csv'
        )
        recommender = BookRecommender(dataset_path)
    return recommender
