# Build from the repository root, because the content folder is shared with the app:
#   docker build -f backend/Dockerfile -t punyakatha .
FROM python:3.12-slim
COPY --from=ghcr.io/astral-sh/uv:0.9 /uv /bin/uv
WORKDIR /srv/backend
COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --frozen --no-dev
COPY backend/app app
COPY content /srv/content
RUN useradd -r service && mkdir .cache && chown service .cache
USER service
ENV PORT=8000
CMD ["sh", "-c", ".venv/bin/uvicorn app.main:app --host 0.0.0.0 --port $PORT"]
