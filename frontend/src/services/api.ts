import { ParkingLocation, MapBounds, APIResponse } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const fetchParkingLocations = async (
  bounds: MapBounds,
  borough?: string
): Promise<APIResponse<ParkingLocation[]>> => {
  try {
    const params = new URLSearchParams({
      north: bounds.north.toString(),
      south: bounds.south.toString(),
      east: bounds.east.toString(),
      west: bounds.west.toString(),
      ...(borough && { borough }),
    });

    const response = await fetch(`${API_BASE_URL}/parking/locations/?${params}`);
    if (!response.ok) {
      throw new Error('Failed to fetch parking locations');
    }

    const data = await response.json();
    return { data };
  } catch (error) {
    return {
      data: [],
      error: error instanceof Error ? error.message : 'An unknown error occurred',
    };
  }
};