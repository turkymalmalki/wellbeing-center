"""
Database connection — Supabase/PostgreSQL
"""
import os
from databases import Database
from sqlalchemy import create_engine, MetaData

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@db:5432/wellbeing")

database = Database(DATABASE_URL)
metadata = MetaData()
engine = create_engine(DATABASE_URL)

async def get_db():
    return database
