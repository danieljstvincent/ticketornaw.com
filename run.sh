#!/bin/bash
# Quick run script for ticketornaw

set -e

echo "🚀 Starting ticketornaw..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Build containers
echo "📦 Building containers..."
docker compose build

# Start services
echo "▶️  Starting services..."
docker compose up -d

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 5

# Run migrations
echo "🗄️  Running migrations..."
docker compose exec -T django python manage.py migrate

# Create admin user if it doesn't exist
echo "👤 Creating admin user..."
docker compose exec -T django python manage.py shell << EOF
from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@ticketornaw.com', 'admin123')
    print('✅ Admin user created: admin / admin123')
else:
    print('ℹ️  Admin user already exists')
EOF

echo ""
echo "✅ Application is running!"
echo ""
echo "📱 Access the app:"
echo "   Frontend:    http://localhost:3000"
echo "   API:         http://localhost:8000"
echo "   API Docs:    http://localhost:8000/docs"
echo "   Django Admin: http://localhost:8001/admin"
echo "   (Username: admin, Password: admin123)"
echo ""
echo "📊 View logs: docker compose logs -f"
echo "🛑 Stop app:  docker compose down"

