
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.routes.auth import router as auth_router


app = FastAPI(
    title=f"{settings.APP_NAME} API",
    description=(
        "API oficial da plataforma LabControl — "
        "Gestão Laboratorial e ERP."
    ),
    version=settings.APP_VERSION,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Authentication routes
app.include_router(
    auth_router,
    prefix=f"{settings.API_V1_PREFIX}/auth",
)


@app.get("/", tags=["Inicial"])
async def root():
    return {
        "application": settings.APP_NAME,
        "message": "API em execução.",
        "version": settings.APP_VERSION,
        "environment": settings.APP_ENV,
    }


@app.get("/health", tags=["Monitoramento"])
async def health_check():
    return {
        "status": "healthy",
        "service": "labcontrol-api",
    }
