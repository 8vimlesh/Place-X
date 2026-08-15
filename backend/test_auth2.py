from pymongo import MongoClient

uri = "mongodb+srv://vimlesh0836vt:pWab8NJIhOhsjrzZ@cluster0.rkgdtok.mongodb.net/"
print("Testing URI...")
try:
    client = MongoClient(uri, serverSelectionTimeoutMS=3000)
    client.admin.command('ping')
    print("URI SUCCEEDED!")
except Exception as e:
    print(f"URI FAILED: {type(e).__name__} - {str(e)}")
