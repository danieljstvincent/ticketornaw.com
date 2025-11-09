from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import psycopg2
from psycopg2.extras import RealDictCursor
import os
from datetime import datetime

app = FastAPI(title="ticketorNaw API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class ParkingLocationResponse(BaseModel):
    id: int
    address: str
    borough: str
    latitude: float
    longitude: float
    regulation_text: str
    is_active: bool

def get_db_connection():
    return psycopg2.connect(
        dbname=os.getenv('DB_NAME', 'ticketornaw'),
        user=os.getenv('DB_USER', 'postgres'),
        password=os.getenv('DB_PASSWORD', 'postgres'),
        host=os.getenv('DB_HOST', 'db'),
        port=os.getenv('DB_PORT', '5432')
    )

@app.get("/")
async def root():
    return {"message": "ticketorNaw API", "timestamp": datetime.utcnow()}

@app.get("/parking/locations/", response_model=List[ParkingLocationResponse])
async def get_parking_locations(
    north: float = Query(...),
    south: float = Query(...),
    east: float = Query(...),
    west: float = Query(...),
    borough: Optional[str] = None
):
    # Validate bounding box parameters
    if north <= south:
        raise HTTPException(status_code=400, detail="north must be greater than south")
    if east <= west:
        raise HTTPException(status_code=400, detail="east must be greater than west")
    if not (-90 <= south <= 90) or not (-90 <= north <= 90):
        raise HTTPException(status_code=400, detail="latitude values must be between -90 and 90")
    if not (-180 <= west <= 180) or not (-180 <= east <= 180):
        raise HTTPException(status_code=400, detail="longitude values must be between -180 and 180")
    
    query = """
    SELECT id, address, borough, 
           ST_Y(coordinates::geometry) as latitude,
           ST_X(coordinates::geometry) as longitude,
           regulation_text, is_active
    FROM parking_parkinglocation
    WHERE coordinates && ST_MakeEnvelope(%s, %s, %s, %s, 4326)
    AND is_active = true
    """
    params = [west, south, east, north]
    
    if borough:
        query += " AND borough = %s"
        params.append(borough)
    
    try:
        conn = get_db_connection()
        try:
            cur = conn.cursor(cursor_factory=RealDictCursor)
            cur.execute(query, params)
            results = cur.fetchall()
            cur.close()
            return results
        finally:
            conn.close()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/stats/")
async def get_stats():
    try:
        conn = get_db_connection()
        try:
            cur = conn.cursor()
            
            cur.execute("SELECT COUNT(*) FROM parking_parkinglocation")
            total_locations = cur.fetchone()[0]
            
            cur.execute("SELECT COUNT(*) FROM parking_parkinglocation WHERE is_active = true")
            active_locations = cur.fetchone()[0]
            
            cur.execute("SELECT borough, COUNT(*) FROM parking_parkinglocation GROUP BY borough")
            borough_stats = dict(cur.fetchall())
            
            cur.close()
            
            return {
                "total_locations": total_locations,
                "active_locations": active_locations,
                "borough_breakdown": borough_stats,
                "last_updated": datetime.utcnow()
            }
        finally:
            conn.close()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
