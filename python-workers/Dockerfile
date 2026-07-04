# Dockerfile for multi-stage Python worker image
FROM python:3.11-slim as base

ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

WORKDIR /app

RUN apt-get update && apt-get install -y \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Backtest Worker
FROM base as backtest-worker
COPY backtest-worker/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backtest-worker/ .
CMD ["python", "main.py"]

# MiroFish Worker
FROM base as mirofish-worker
COPY mirofish-worker/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY mirofish-worker/ .
CMD ["python", "main.py"]

# Compliance Worker
FROM base as compliance-worker
COPY compliance-worker/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY compliance-worker/ .
CMD ["python", "main.py"]
