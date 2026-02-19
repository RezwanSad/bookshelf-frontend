import sqlite3
import os
import json

def get_db_connection():
    db_path = os.getenv('DATABASE_PATH', 'bookshelf.db')
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn

def row_to_dict(row):
    """Convert a sqlite3.Row to a plain dict."""
    if row is None:
        return None
    return dict(row)

def rows_to_list(rows):
    """Convert a list of sqlite3.Row to a list of dicts."""
    return [dict(row) for row in rows]

def init_db():
    """Initialize the database with tables"""
    conn = get_db_connection()
    cur = conn.cursor()

    # Create users table
    cur.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT,
            name TEXT,
            google_id TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # Create books table
    cur.execute('''
        CREATE TABLE IF NOT EXISTS books (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            author TEXT,
            isbn TEXT,
            cover_image TEXT,
            description TEXT,
            status TEXT DEFAULT 'want_to_read',
            google_volume_id TEXT,
            user_id INTEGER,
            rating INTEGER CHECK (rating >= 0 AND rating <= 5),
            notes TEXT,
            categories TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')

    conn.commit()
    conn.close()
    print("Database initialized successfully!")
