FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 ARCADE_BIND=0.0.0.0
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --disable-pip-version-check -r requirements.txt \
    && mkdir -p /app/data && chown 10001:10001 /app/data
COPY backend/server.py backend/progress.js ./backend/
COPY dist/ ./dist/
USER 10001:10001
EXPOSE 8000
CMD ["python", "backend/server.py"]
