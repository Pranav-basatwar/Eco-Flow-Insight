from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routes.auth_routes import router as auth_router
from routes.dataset_routes import router as dataset_router
from routes.training_routes import router as training_router
from routes.analysis_routes import router as analysis_router
from routes.settings_routes import router as settings_router

# Create all database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="EcoFlow Insight API",
    description="Backend API for Water Quality Monitoring System",
    version="1.0.0",
)

# CORS configuration for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router)
app.include_router(dataset_router)
app.include_router(training_router)
app.include_router(analysis_router)
app.include_router(settings_router)


@app.get("/")
def root():
    return {
        "name": "EcoFlow Insight API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
