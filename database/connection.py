from pymongo import MongoClient
from dotenv import load_dotenv
import os

load_dotenv()


class Database:
    client = None
    db = None

    @classmethod
    def connect(cls):
        if cls.client is None:
            mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017")
            db_name = os.getenv("DB_NAME", "cavista_emr_db")
            cls.client = MongoClient(mongo_uri, serverSelectionTimeoutMS=5000)
            cls.db = cls.client[db_name]
            print(f"✅ Connected to MongoDB: {db_name}")
        return cls.db

    @classmethod
    def get_collection(cls, name: str):
        db = cls.connect()
        return db[name]

    @classmethod
    def disconnect(cls):
        if cls.client:
            cls.client.close()
            cls.client = None
            cls.db = None
            print("🔌 Disconnected from MongoDB")

    @classmethod
    def ping(cls) -> bool:
        """Check if MongoDB is reachable."""
        try:
            db = cls.connect()
            db.command("ping")
            return True
        except Exception:
            return False
