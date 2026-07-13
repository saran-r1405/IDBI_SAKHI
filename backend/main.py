from fastapi import FastAPI, Request
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
import ollama
import json
import time
import rag_pipeline

app = FastAPI()

# Allow CORS for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/v1/chat/completions")
async def chat_completions(request: Request):
    data = await request.json()
    messages = data.get("messages", [])
    
    # We can default to llama3.1 but allow override
    model = data.get("model", "llama3.1")
    stream = data.get("stream", False)
    
    # Retrieve context using RAG
    user_query = ""
    for msg in reversed(messages):
        if msg.get("role") == "user":
            user_query = msg.get("content", "")
            break
            
    if user_query:
        retrieved_context = rag_pipeline.retrieve_context(user_query)
        # Inject context into system prompt (assuming first message is system prompt)
        if retrieved_context and messages and messages[0].get("role") == "system":
            messages[0]["content"] += retrieved_context

    if stream:
        def stream_generator():
            try:
                # Call Ollama API
                response = ollama.chat(model=model, messages=messages, stream=True)
                for chunk in response:
                    content = chunk.get('message', {}).get('content', '')
                    if content:
                        # Format as OpenAI SSE chunk
                        chunk_data = {
                            "id": "chatcmpl-local",
                            "object": "chat.completion.chunk",
                            "created": int(time.time()),
                            "model": model,
                            "choices": [
                                {
                                    "index": 0,
                                    "delta": {"content": content},
                                    "finish_reason": None
                                }
                            ]
                        }
                        yield f"data: {json.dumps(chunk_data)}\n\n"
                        
                # End of stream chunk
                final_chunk = {
                    "id": "chatcmpl-local",
                    "object": "chat.completion.chunk",
                    "created": int(time.time()),
                    "model": model,
                    "choices": [
                        {
                            "index": 0,
                            "delta": {},
                            "finish_reason": "stop"
                        }
                    ]
                }
                yield f"data: {json.dumps(final_chunk)}\n\n"
                yield "data: [DONE]\n\n"
                
            except Exception as e:
                print(f"Error communicating with Ollama: {e}")
                # We could yield an error chunk if needed
                yield "data: [DONE]\n\n"
                
        return StreamingResponse(stream_generator(), media_type="text/event-stream")
    else:
        # Non-streaming fallback
        try:
            response = ollama.chat(model=model, messages=messages)
            content = response.get('message', {}).get('content', '')
            return {
                "id": "chatcmpl-local",
                "object": "chat.completion",
                "created": int(time.time()),
                "model": model,
                "choices": [
                    {
                        "index": 0,
                        "message": {
                            "role": "assistant",
                            "content": content
                        },
                        "finish_reason": "stop"
                    }
                ]
            }
        except Exception as e:
            return {"error": str(e)}

if __name__ == "__main__":
    import uvicorn
    # Initialize RAG data in background on startup (uncomment to fetch from DB on start)
    # rag_pipeline.fetch_and_index()
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
