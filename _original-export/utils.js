
export type UserRole = 'DRIVER' | 'RECEIVER' | null;

export enum LoadStatus {
  PENDING = 'PENDING',
  EN_ROUTE = 'EN_ROUTE',
  ARRIVED = 'ARRIVED',
  CHECKED_IN = 'CHECKED_IN',
  UNLOADED = 'UNLOADED'
}

export interface Location {
  lat: number;
  lng: number;
}

export interface Document {
  id: string;
  type: string;
  name: string;
  previewUrl?: string;
  timestamp: number;
}

export interface DriverLoad {
  id: string;
  driverName: string;
  truckNumber: string;
  company: string;
  status: LoadStatus;
  currentLocation: Location | null;
  distanceToDest: number | null;
  documents: Document[];
  destination: {
    name: string;
    location: Location;
  };
}
