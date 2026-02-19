from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.database import get_db_connection, row_to_dict, rows_to_list
from app.services.google_books import search_books, get_book_by_volume_id
import requests as http_requests
import json

books_bp = Blueprint('books', __name__)

VALID_STATUSES = {'want_to_read', 'reading', 'read'}


# ─── Shelf CRUD ───────────────────────────────────────────────────────────────

@books_bp.route('/books', methods=['GET'])
@jwt_required()
def get_books():
    user_id = get_jwt_identity()
    status = request.args.get('status')

    conn = get_db_connection()
    cur = conn.cursor()
    if status:
        cur.execute(
            'SELECT * FROM books WHERE user_id = ? AND status = ? ORDER BY created_at DESC',
            (user_id, status)
        )
    else:
        cur.execute(
            'SELECT * FROM books WHERE user_id = ? ORDER BY created_at DESC',
            (user_id,)
        )
    books = rows_to_list(cur.fetchall())
    cur.close()
    conn.close()
    return jsonify(books)


@books_bp.route('/books/<int:book_id>', methods=['GET'])
@jwt_required()
def get_book(book_id):
    user_id = get_jwt_identity()

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('SELECT * FROM books WHERE id = ? AND user_id = ?', (book_id, user_id))
    book = row_to_dict(cur.fetchone())
    cur.close()
    conn.close()

    if not book:
        return jsonify({'error': 'Book not found'}), 404
    return jsonify(book)


@books_bp.route('/books', methods=['POST'])
@jwt_required()
def add_book():
    user_id = get_jwt_identity()
    data = request.json

    if not data or not data.get('title'):
        return jsonify({'error': 'Title is required'}), 400

    status = data.get('status', 'want_to_read')
    if status not in VALID_STATUSES:
        return jsonify({'error': f'Invalid status. Must be one of: {", ".join(VALID_STATUSES)}'}), 400

    # SQLite stores arrays as JSON strings
    categories = data.get('categories')
    categories_str = json.dumps(categories) if categories else None

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        '''INSERT INTO books (title, author, isbn, cover_image, description, status, google_volume_id, user_id, categories)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)''',
        (
            data['title'],
            data.get('author'),
            data.get('isbn'),
            data.get('cover_image'),
            data.get('description'),
            status,
            data.get('google_volume_id'),
            user_id,
            categories_str,
        )
    )
    new_id = cur.lastrowid
    conn.commit()
    cur.execute('SELECT * FROM books WHERE id = ?', (new_id,))
    new_book = row_to_dict(cur.fetchone())
    cur.close()
    conn.close()
    return jsonify(new_book), 201


@books_bp.route('/books/<int:book_id>', methods=['PUT'])
@jwt_required()
def update_book(book_id):
    user_id = get_jwt_identity()
    data = request.json

    if not data:
        return jsonify({'error': 'No data provided'}), 400

    status = data.get('status')
    if status and status not in VALID_STATUSES:
        return jsonify({'error': f'Invalid status. Must be one of: {", ".join(VALID_STATUSES)}'}), 400

    conn = get_db_connection()
    cur = conn.cursor()

    fields = []
    values = []
    for field in ('title', 'author', 'isbn', 'cover_image', 'description', 'status', 'rating', 'notes'):
        if field in data:
            fields.append(f'{field} = ?')
            values.append(data[field])

    if not fields:
        return jsonify({'error': 'No updatable fields provided'}), 400

    values.extend([book_id, user_id])
    cur.execute(
        f'UPDATE books SET {", ".join(fields)} WHERE id = ? AND user_id = ?',
        values
    )
    conn.commit()
    cur.execute('SELECT * FROM books WHERE id = ? AND user_id = ?', (book_id, user_id))
    updated_book = row_to_dict(cur.fetchone())
    cur.close()
    conn.close()

    if not updated_book:
        return jsonify({'error': 'Book not found'}), 404
    return jsonify(updated_book)


@books_bp.route('/books/<int:book_id>', methods=['DELETE'])
@jwt_required()
def delete_book(book_id):
    user_id = get_jwt_identity()

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('SELECT id FROM books WHERE id = ? AND user_id = ?', (book_id, user_id))
    exists = cur.fetchone()
    if not exists:
        cur.close()
        conn.close()
        return jsonify({'error': 'Book not found'}), 404

    cur.execute('DELETE FROM books WHERE id = ? AND user_id = ?', (book_id, user_id))
    conn.commit()
    cur.close()
    conn.close()
    return jsonify({'message': 'Book deleted', 'id': book_id})


# ─── Google Books Search ───────────────────────────────────────────────────────

@books_bp.route('/books/search', methods=['GET'])
@jwt_required()
def search_google_books():
    query = request.args.get('q', '').strip()
    if not query:
        return jsonify({'error': 'Query parameter "q" is required'}), 400

    max_results = min(int(request.args.get('max_results', 20)), 40)
    order_by = request.args.get('order_by', 'relevance')

    try:
        results = search_books(query, max_results=max_results, order_by=order_by)
        return jsonify(results)
    except http_requests.HTTPError as e:
        return jsonify({'error': f'Google Books API error: {str(e)}'}), 502
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@books_bp.route('/books/google/<volume_id>', methods=['GET'])
@jwt_required()
def get_google_book(volume_id):
    try:
        book = get_book_by_volume_id(volume_id)
        return jsonify(book)
    except http_requests.HTTPError as e:
        return jsonify({'error': f'Google Books API error: {str(e)}'}), 502
    except Exception as e:
        return jsonify({'error': str(e)}), 500
