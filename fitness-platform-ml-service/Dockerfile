# Use TensorFlow image which already has TensorFlow installed
FROM tensorflow/tensorflow:2.16.1

# Set working directory
WORKDIR /app

# Copy requirements first for caching
COPY requirements.txt .

# Upgrade pip first to avoid hash verification issues
RUN pip install --upgrade pip

# Install only the additional Python dependencies (TensorFlow already installed)
# Using --ignore-installed to bypass package conflicts in TensorFlow base image
RUN pip install --no-cache-dir --ignore-installed \
    flask==3.0.0 \
    flask-cors==4.0.0 \
    pandas==2.1.3 \
    scikit-learn==1.3.2 \
    gunicorn==21.2.0 \
    google-generativeai>=0.3.0

# Copy application code
COPY app.py .
COPY models/ ./models/

# Expose port
EXPOSE 5000

# Set environment variables
ENV FLASK_APP=app.py
ENV FLASK_ENV=production

# Run the application with gunicorn
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "2", "--timeout", "120", "app:app"]
