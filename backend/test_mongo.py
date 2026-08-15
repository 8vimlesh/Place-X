from pymongo import MongoClient

uri = "mongodb+srv://vimlesh0836vt_db_user:pWab8NJIhOhsjrzZ@cluster0.rkgdtok.mongodb.net/placex_test"
print("Attempting to connect...")
try:
    client = MongoClient(uri, serverSelectionTimeoutMS=5000)
    client.admin.command('ping')
    print("Pinged your deployment. You successfully connected to MongoDB!")
except Exception as e:
    print(f"Error: {e}")
