FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    DUBPULSE_HOST=0.0.0.0 \
    DUBPULSE_PORT=4173 \
    DUBPULSE_THREADS=4 \
    DUBPULSE_MODEL_DIR=/app/models/supertonic-3

RUN apt-get update && apt-get install -y --no-install-recommends \
    libsndfile1 \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN useradd -m -u 1000 appuser
WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY --chown=appuser:appuser server.py subtitle_utils.py lang_utils.py ./
COPY --chown=appuser:appuser web ./web

RUN mkdir -p /app/models /app/.cache && chown -R appuser:appuser /app

USER appuser
EXPOSE 4173

CMD ["python", "server.py", "--host", "0.0.0.0", "--port", "4173"]
