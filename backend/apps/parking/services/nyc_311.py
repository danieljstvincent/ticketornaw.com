import requests
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Optional

logger = logging.getLogger(__name__)

class NYC311Service:
    BASE_URL = "https://data.cityofnewyork.us/resource"
    
    def __init__(self):
        self.session = requests.Session()
    
    def fetch_asp_regulations(self, limit: int = 1000) -> List[Dict]:
        """Fetch ASP regulations from NYC Open Data"""
        try:
            url = f"{self.BASE_URL}/py4r-dhjj.json"
            params = {
                '$limit': limit,
                '$where': "status='ACTIVE'",
            }
            response = self.session.get(url, timeout=30)
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Failed to fetch ASP regulations: {e}")
            return []
    
    def parse_regulation_text(self, raw_data: Dict) -> str:
        """Parse raw regulation data into readable text"""
        return raw_data.get('regulation_text', 'No regulation info available')
    
    def geocode_address(self, address: str, borough: str) -> Optional[Point]:
        """Geocode address to coordinates"""
        from geopy.geocoders import Nominatim
        from geopy.exc import GeocoderTimedOut
        from django.contrib.gis.geos import Point
        
        try:
            geolocator = Nominatim(user_agent="ticketornaw")
            query = f"{address}, {borough}, New York, NY"
            location = geolocator.geocode(query, timeout=10)
            if location:
                return Point(location.longitude, location.latitude)
        except GeocoderTimedOut:
            logger.warning(f"Geocoding timed out for: {address}")
        except Exception as e:
            logger.error(f"Geocoding failed for {address}: {e}")
        return None
