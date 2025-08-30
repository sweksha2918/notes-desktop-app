# backend-python/main.py
import json
import redis.asyncio as redis
from fastapi import FastAPI, WebSocket, WebSocketDisconnect

app = FastAPI()
r = redis.Redis(host="localhost", port=6379, decode_responses=True)

# Keep track of connected clients
clients = set()

@app.on_event("startup")
async def startup_event():
    # Subscribe to Redis channel for note events
    async def reader():
        pubsub = r.pubsub()
        await pubsub.subscribe("notes_channel")
        async for message in pubsub.listen():
            if message["type"] == "message":
                data = message["data"]
                # Broadcast to all connected WebSocket clients
                await broadcast(data)

    import asyncio
    asyncio.create_task(reader())

@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await ws.accept()
    clients.add(ws)
    try:
        while True:
            # You can also handle client -> server messages here if needed
            await ws.receive_text()
    except WebSocketDisconnect:
        clients.remove(ws)

async def broadcast(message: str):
    disconnected = []
    for ws in clients:
        try:
            await ws.send_text(message)
        except:
            disconnected.append(ws)
    for ws in disconnected:
        clients.remove(ws)
