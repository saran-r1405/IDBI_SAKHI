import os
from dotenv import load_dotenv
from supabase import create_client, Client
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import OllamaEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

# Load env from parent directory where .env is stored
load_dotenv(dotenv_path="../.env")

# Init Supabase
url = os.environ.get("SUPABASE_URL")
key = os.environ.get("SUPABASE_PUBLISHABLE_KEY")

if url and key:
    supabase: Client = create_client(url, key)
else:
    supabase = None

# Init Embeddings using Ollama (make sure to `ollama pull nomic-embed-text`)
embeddings = OllamaEmbeddings(model="nomic-embed-text")

# Init Chroma
persist_directory = "./chroma_db"
try:
    vectorstore = Chroma(persist_directory=persist_directory, embedding_function=embeddings)
except Exception as e:
    print("Could not initialize Chroma:", e)
    vectorstore = Noney`

def fetch_and_index(table_name="knowledge_base", column_name="content"):
    """
    Fetches data from Supabase and indexes it into ChromaDB.
    You will need to ensure the table and column exist in your DB.
    """
    if not supabase:
        print("Supabase credentials missing.")
        return
    
    print(f"Fetching data from Supabase table: {table_name}...")
    try:
        response = supabase.table(table_name).select(f"id, {column_name}").execute()
        data = response.data
    except Exception as e:
        print(f"Error fetching from Supabase: {e}")
        print("Using fallback dummy data for demonstration...")
        data = [
            {"id": "1", column_name: "Fixed deposit rates for IDBI are 7% for senior citizens and 6.5% for others."},
            {"id": "2", column_name: "A good emergency fund should cover at least 6 months of living expenses."}
        ]
    
    if not data:
        print("No data found.")
        return
        
    print(f"Fetched {len(data)} records.")
    
    texts = [item.get(column_name, "") for item in data if item.get(column_name)]
    metadatas = [{"source": f"supabase_{table_name}_{item.get('id', 'unknown')}"} for item in data if item.get(column_name)]
    
    text_splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
    docs = text_splitter.create_documents(texts, metadatas=metadatas)
    
    print("Indexing documents into ChromaDB (this may take a moment)...")
    if vectorstore and docs:
        vectorstore.add_documents(docs)
        print("Indexing complete.")

def retrieve_context(query: str, k=2):
    """
    Retrieves the most relevant context from ChromaDB based on the user's query.
    """
    if not vectorstore:
        return ""
    try:
        docs = vectorstore.similarity_search(query, k=k)
        if not docs:
            return ""
        context = "\n\n".join([f"- {doc.page_content}" for doc in docs])
        return f"\n\n### Additional Retrieved Knowledge:\n{context}"
    except Exception as e:
        print(f"Error during retrieval: {e}")
        return ""
