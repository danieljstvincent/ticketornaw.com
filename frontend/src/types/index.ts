export interface ParkingLocation {
  id: number;
  address: string;
  borough: string;
  latitude: number;
  longitude: number;
  regulation_text: string;
  is_active: boolean;
}

export interface APIResponse<T> {
  data: T;
  error?: string;
}

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}