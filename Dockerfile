FROM python:3.11-slim

# Install Node.js
RUN apt-get update && apt-get install -y nodejs npm && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Python & Node dependencies
COPY backend/requirements.txt backend/requirements.txt
COPY frontend/package*.json frontend/

RUN pip install --no-cache-dir -r backend/requirements.txt
RUN cd frontend && npm install

# Copy project source
COPY . .

# Build React production bundle
RUN cd frontend && npm run build

# Expose port
ENV PORT=5000
EXPOSE 5000

CMD ["gunicorn", "--bind", "0.0.0.0:5000", "backend.app:app"]
