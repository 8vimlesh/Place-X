from pymongo import MongoClient

uri = "mongodb+srv://admin_user:JLv8sXmgTQ4vKvjf@cluster0.rkgdtok.mongodb.net/?appName=Cluster0"
print("Testing URI...")
try:
    client = MongoClient(uri, serverSelectionTimeoutMS=3000)
    client.admin.command('ping')
    print("URI SUCCEEDED!")
except Exception as e:
    print(f"URI FAILED: {type(e).__name__} - {str(e)}")
