from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.modules.ppsps import routes as ppsps_routes
from app.modules.stock import routes as stock_routes
from app.auth import routes as auth_routes
from app.db import init_db

app = FastAPI(title="Conforméo API", version="0.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    init_db()
    
app.include_router(ppsps_routes.router)
app.include_router(stock_routes.router)
app.include_router(auth_routes.router)



@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/api/hello")
def hello():
    return {"message": "Hello from FastAPI 👋"}
