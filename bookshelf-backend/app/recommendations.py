from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.database import get_db_connection, rows_to_list, row_to_dict
from app.services.google_books import search_books
import requests as http_requests
import json

recommendations_bp = Blueprint('recommendations', __name__)


def _parse_author_last_name(author_str):
    if not author_str:
        return None
    primary = author_str.split('/')[0].split(',')[0].strip()
    parts = primary.split()
    return parts[-1] if parts else None


def _parse_categories(raw):
    """categories is stored as a JSON string in SQLite."""
    if not raw:
        return []
    if isinstance(raw, list):
        return raw
    try:
        return json.loads(raw)
    except Exception:
        return []


def _dedupe(recommendations, existing_titles):
    seen = set(t.lower() for t in existing_titles)
    deduped = []
    for rec in recommendations:
        key = rec['title'].lower()
        if key not in seen:
            seen.add(key)
            deduped.append(rec)
    return deduped


@recommendations_bp.route('/recommendations/for-me', methods=['GET'])
@jwt_required()
def get_personalized_recommendations():
    user_id = get_jwt_identity()
    n_recommendations = int(request.args.get('n', 12))

    conn = get_db_connection()
    cur = conn.cursor()

    cur.execute('''
        SELECT title, author, categories FROM books
        WHERE user_id = ? AND (rating >= 4 OR status = 'read')
        ORDER BY rating DESC
    ''', (user_id,))
    seed_books = rows_to_list(cur.fetchall())

    cur.execute('SELECT title FROM books WHERE user_id = ?', (user_id,))
    all_titles = [r['title'] for r in cur.fetchall()]
    cur.close()
    conn.close()

    if not seed_books:
        return jsonify({'based_on': 0, 'recommendations': []})

    # Collect unique categories (stored as JSON string in SQLite)
    all_categories = []
    for book in seed_books:
        all_categories.extend(_parse_categories(book['categories']))
    unique_categories = list(dict.fromkeys(all_categories))

    recommendations = []

    try:
        # 1. Search by categories
        for category in unique_categories[:3]:
            results = search_books(f'subject:{category}', max_results=8)
            recommendations.extend(results['books'])

        # 2. Fall back to author search if no categories stored yet
        if not unique_categories:
            for book in seed_books[:3]:
                author_last = _parse_author_last_name(book['author'])
                if author_last:
                    results = search_books(f'inauthor:{author_last}', max_results=6)
                    recommendations.extend(results['books'])

        recommendations = _dedupe(recommendations, all_titles)[:n_recommendations]
        return jsonify({'based_on': len(seed_books), 'recommendations': recommendations})

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@recommendations_bp.route('/recommendations/similar/<int:book_id>', methods=['GET'])
@jwt_required()
def get_similar_books(book_id):
    user_id = get_jwt_identity()
    n_recommendations = int(request.args.get('n', 6))

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        'SELECT title, author, google_volume_id, categories FROM books WHERE id = ? AND user_id = ?',
        (book_id, user_id)
    )
    book = row_to_dict(cur.fetchone())
    cur.execute('SELECT title FROM books WHERE user_id = ?', (user_id,))
    all_titles = [r['title'] for r in cur.fetchall()]
    cur.close()
    conn.close()

    if not book:
        return jsonify({'error': 'Book not found'}), 404

    try:
        recommendations = []
        categories = _parse_categories(book['categories'])

        if categories:
            for category in categories[:2]:
                results = search_books(f'subject:{category}', max_results=6)
                recommendations.extend(results['books'])

        if not recommendations:
            author_last = _parse_author_last_name(book['author'])
            if author_last:
                results = search_books(f'inauthor:{author_last}', max_results=8)
                recommendations.extend(results['books'])

        recommendations = _dedupe(recommendations, all_titles)[:n_recommendations]
        return jsonify({'based_on': book['title'], 'recommendations': recommendations})

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@recommendations_bp.route('/recommendations/clusters', methods=['GET'])
@jwt_required()
def get_cluster_analysis():
    user_id = get_jwt_identity()

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        'SELECT title, author, status, rating FROM books WHERE user_id = ?',
        (user_id,)
    )
    books = rows_to_list(cur.fetchall())
    cur.close()
    conn.close()

    if not books:
        return jsonify({'clusters': {}, 'total_books': 0})

    status_groups = {}
    for book in books:
        s = book['status'] or 'unknown'
        status_groups.setdefault(s, []).append(book['title'])

    author_groups = {}
    for book in books:
        author = (book['author'] or 'Unknown').split('/')[0].split(',')[0].strip()
        author_groups.setdefault(author, []).append(book['title'])

    rated = [b['rating'] for b in books if b['rating']]
    avg_rating = round(sum(rated) / len(rated), 1) if rated else None

    return jsonify({
        'total_books': len(books),
        'by_status': {k: {'count': len(v), 'titles': v} for k, v in status_groups.items()},
        'by_author': {k: {'count': len(v), 'titles': v} for k, v in author_groups.items()},
        'average_rating': avg_rating,
        'rated_books': len(rated),
    })
