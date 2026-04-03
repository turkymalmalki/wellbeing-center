"""
Database Connection — اتصال قاعدة البيانات
PostgreSQL via psycopg2
"""
import os
import psycopg2
from psycopg2.extras import RealDictCursor

DATABASE_URL = os.environ.get(
    "DATABASE_URL",
    "postgresql://postgres:yArNkgnGuSPSskogQkssMHPDJaIFttkH@postgres.railway.internal:5432/railway"
)

def get_db():
    """Get database connection with RealDictCursor (returns dicts not tuples)"""
    conn = psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)
    try:
        yield conn
    finally:
        conn.close()

def get_connection():
    """Direct connection (non-generator) for simple queries"""
    return psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)
