from ollama import chat

try:
    response = chat(
        model='llama3.1:8b',
        messages=[{'role': 'user', 'content': 'Hello!'}],
    )
    print("SUCCESS: ", response.message.content)
except Exception as e:
    print("ERROR: ", str(e))
