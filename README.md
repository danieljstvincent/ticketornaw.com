# ticketorNaw - NYC Alternate Side Parking Tracker

A web application for tracking NYC Alternate Side Parking (ASP) regulations using NYC 311 data.

## Architecture

The application consists of:
- **Frontend**: React/TypeScript with Leaflet maps (port 3000)
- **Backend API**: FastAPI (port 8000)
- **Django Backend**: Django with PostGIS (port 8001) - database migrations & background tasks only
- **Database**: PostgreSQL with PostGIS extension
- **Cache/Queue**: Redis
- **Background Tasks**: Celery worker and Celery beat

**Note**: Django is only used for database management and background tasks. All API requests go through FastAPI. No authentication/login is required.

## Prerequisites

- Docker and Docker Compose installed
- Make (optional, but recommended for easier commands)

### Fix Docker Permissions (One-time setup)

If you get "permission denied" errors, add your user to the docker group:

```bash
sudo usermod -aG docker $USER
```

Then **log out and log back in** (or restart) for changes to take effect.

Verify it works:
```bash
docker ps
```

## Quick Start

### Option 1: Full Docker Stack (Recommended)

#### Step 1: Build and Start All Services

```bash
# Navigate to project root
cd /home/stickmon72/projects/ticketornaw

# Build all containers
docker compose build

# Start all services
docker compose up -d

# Check status
docker compose ps
```

Or using Make:
```bash
make build
make up
make status
```

#### Step 2: Initialize the Database

```bash
# Run migrations
docker compose exec django python manage.py migrate
```

Or using Make:
```bash
make init-db
```

#### Step 3: Access the Application

- **Frontend**: http://localhost:3000
- **FastAPI API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

### Option 2: Frontend Locally (Development Only)

If you just want to work on the frontend without running the full Docker stack:

#### Step 1: Start Backend Services (Docker)

```bash
cd /home/stickmon72/projects/ticketornaw

# Start database, redis, django, and fastapi
docker compose up -d db redis django fastapi celery celery-beat

# Initialize database (first time only)
docker compose exec django python manage.py migrate
```

#### Step 2: Run Frontend Locally

```bash
# Navigate to frontend directory
cd /home/stickmon72/projects/ticketornaw/frontend

# Install dependencies (if not already done)
npm install

# Start development server
npm start
```

The frontend will open at http://localhost:3000 with hot-reload enabled.

**Note**: Make sure the FastAPI backend is running at http://localhost:8000 for the frontend to work properly.

#### Environment Variables

Create a `.env` file in the frontend directory if needed:
```
REACT_APP_API_URL=http://localhost:8000
```

## Available Commands

### Using Make (Recommended)

```bash
make help          # Show all available commands
make build         # Build all Docker containers
make up            # Start all services in detached mode
make down          # Stop all services
make restart       # Restart all services
make logs          # Show logs from all services
make shell         # Open a bash shell in the Django container
make migrate       # Run database migrations
make init-db       # Initialize database (run migrations)
make sync-data     # Trigger NYC 311 data sync task
make test          # Run Django tests
make clean         # Stop and remove all containers and volumes
make status        # Check service status
```

### Using Docker Compose Directly

```bash
# Start services
docker compose up -d

# Stop services
docker compose down

# View logs
docker compose logs -f [service_name]

# Run migrations
docker compose exec django python manage.py migrate

# Open Django shell
docker compose exec django python manage.py shell

# Open bash in container
docker compose exec django bash
docker compose exec fastapi bash
docker compose exec frontend sh
```

## Development

### Frontend Development

The frontend runs with hot reload. Changes to files in `frontend/src/` will automatically reload.

```bash
# View frontend logs
docker compose logs -f frontend
```

### Backend Development

Django and FastAPI both have auto-reload enabled. Changes to Python files will automatically restart the servers.

```bash
# View Django logs
docker compose logs -f django

# View FastAPI logs
docker compose logs -f fastapi

# View Celery logs
docker compose logs -f celery
docker compose logs -f celery-beat
```

### Database Access

```bash
# Connect to PostgreSQL
docker compose exec db psql -U postgres -d ticketornaw

# Or use a PostgreSQL client
# Host: localhost
# Port: 5432
# Database: ticketornaw
# User: postgres
# Password: postgres
```

## Environment Variables

### Development (docker-compose.yml)

Default values are set in the docker-compose.yml file:
- `DB_NAME`: ticketornaw
- `DB_USER`: postgres
- `DB_PASSWORD`: postgres
- `DB_HOST`: db
- `DEBUG`: 1

### Production (docker-compose.prod.yml)

For production, set environment variables:
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`
- `SECRET_KEY`
- `DEBUG`: 0
- `CORS_ALLOWED_ORIGINS`

## Troubleshooting

### Docker Permission Denied

If you still get permission errors:
```bash
sudo docker compose build
sudo docker compose up -d
```

### Services won't start

1. Check if ports are already in use:
   ```bash
   # Check port usage
   sudo lsof -i :3000  # Frontend
   sudo lsof -i :8000  # FastAPI
   sudo lsof -i :8001  # Django
   sudo lsof -i :5432  # PostgreSQL
   sudo lsof -i :6379  # Redis
   ```

2. Check Docker logs:
   ```bash
   make logs
   # or
   docker compose logs [service_name]
   ```

### Database connection issues

1. Ensure the database container is healthy:
   ```bash
   docker compose ps db
   ```

2. Check database logs:
   ```bash
   docker compose logs db
   ```

### Frontend not loading data

1. Verify the FastAPI service is running:
   ```bash
   curl http://localhost:8000/
   ```

2. Check browser console for errors

3. Verify CORS settings in `api/main.py`

4. Verify `REACT_APP_API_URL` environment variable is set correctly

### Reset Everything

```bash
docker compose down -v
docker compose build
docker compose up -d
make init-db  # or run migrations manually
```

### Check Service Health

```bash
docker compose ps
docker compose logs [service_name]
```

## Data Sync

To manually trigger a data sync from NYC 311 API:

```bash
make sync-data
```

Or via Django shell:
```bash
docker compose exec django python manage.py shell
>>> from apps.parking.tasks import sync_nyc_311_data
>>> sync_nyc_311_data.delay()
```

## Production Deployment

For production, use `docker-compose.prod.yml`:

```bash
docker compose -f docker-compose.prod.yml build
docker compose -f docker-compose.prod.yml up -d
```

Make sure to set all required environment variables before starting.

## Project Structure

```
ticketornaw/
├── api/                 # FastAPI service
├── backend/             # Django application
│   └── apps/
│       └── parking/     # Parking app
├── frontend/            # React frontend
├── nginx/               # Nginx configuration (for production)
├── scripts/             # Utility scripts
├── docker-compose.yml   # Development configuration
└── Makefile            # Convenience commands
```

## Development Tips

- **Frontend hot-reload**: Changes to `frontend/src/` automatically reload
- **Backend auto-reload**: Django and FastAPI auto-reload on code changes
- **Database access**: `docker compose exec db psql -U postgres -d ticketornaw`
- **Django shell**: `docker compose exec django python manage.py shell`
- **View API docs**: http://localhost:8000/docs (Swagger UI)

## License

[Your License Here]
