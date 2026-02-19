from flask_jwt_extended import jwt_required, get_jwt_identity
from functools import wraps

def token_required(f):
    @wraps(f)
    @jwt_required()
    def decorated(*args, **kwargs):
        return f(*args, **kwargs)
    return decorated


