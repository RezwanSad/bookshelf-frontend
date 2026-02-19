from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from app.database import get_db_connection
import bcrypt

auth_bp = Blueprint('auth', __name__)

# ── Register ───────────────────────────────────────────────
@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    email = data.get('email')
    password = data.get('password')
    name = data.get('name')

    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400

    # Hash the password
    password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

    conn = get_db_connection()
    cur = conn.cursor()

    try:
        cur.execute(
            'INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)',
            (email, password_hash, name)
        )
        new_id = cur.lastrowid
        conn.commit()
        cur.execute('SELECT id, email, name FROM users WHERE id = ?', (new_id,))
        user = dict(cur.fetchone())

        access_token = create_access_token(identity=str(user['id']))
        return jsonify({'token': access_token, 'user': user}), 201

    except Exception as e:
        conn.rollback()
        return jsonify({'error': 'Email already exists'}), 409

    finally:
        cur.close()
        conn.close()


# ── Login ──────────────────────────────────────────────────
@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('SELECT * FROM users WHERE email = ?', (email,))
    user = cur.fetchone()
    cur.close()
    conn.close()

    if not user or not user['password_hash']:
        return jsonify({'error': 'Invalid credentials'}), 401

    # Check password
    if not bcrypt.checkpw(password.encode('utf-8'), user['password_hash'].encode('utf-8')):
        return jsonify({'error': 'Invalid credentials'}), 401

    access_token = create_access_token(identity=str(user['id']))
    return jsonify({
        'token': access_token,
        'user': {'id': user['id'], 'email': user['email'], 'name': user['name']}
    })


# ── Get current user ───────────────────────────────────────
@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_me():
    user_id = get_jwt_identity()

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('SELECT id, email, name, created_at FROM users WHERE id = ?', (user_id,))
    user = cur.fetchone()
    cur.close()
    conn.close()

    if not user:
        return jsonify({'error': 'User not found'}), 404

    return jsonify(dict(user))