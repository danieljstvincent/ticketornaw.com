#!/bin/bash

set -e

echo "🚀 Initializing ticketorNaw Database..."

# Wait for database to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
until PGPASSWORD=postgres psql -h db -U postgres -d ticketornaw -c '\q' 2>/dev/null; do
  echo "📊 Waiting for database..."
  sleep 2
done

echo "✅ Database is ready!"

# Run migrations
echo "🔄 Running migrations..."
cd /app
python manage.py migrate

echo "✅ Database initialization complete!"
