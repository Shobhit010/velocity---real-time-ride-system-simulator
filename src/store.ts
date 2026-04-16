import { create } from 'zustand';

export type Point = { x: number; y: number };

export enum AppStatus {
  IDLE = 'IDLE',
  SEARCHING = 'SEARCHING',
  MATCHED = 'MATCHED',
  PICKUP = 'PICKUP',
  TRIP = 'TRIP',
  ARRIVED = 'ARRIVED',
}

export type Driver = {
  id: string;
  name: string;
  pos: Point;
  rotation: number;
  status: 'IDLE' | 'BUSY';
  rating: number;
  carModel: string;
};

export type RideRequest = {
  pickup: Point;
  destination: Point;
  fare: number;
  eta: number;
};

interface SimulationState {
  status: AppStatus;
  drivers: Driver[];
  userPos: Point;
  request: RideRequest | null;
  selectedDriver: Driver | null;
  route: Point[];
  
  // Actions
  setStatus: (status: AppStatus) => void;
  setDrivers: (drivers: Driver[]) => void;
  setRequest: (request: RideRequest | null) => void;
  setSelectedDriver: (driver: Driver | null) => void;
  setRoute: (route: Point[]) => void;
  updateDriverPos: (id: string, pos: Point, rotation: number) => void;
}

export const useSimulationStore = create<SimulationState>((set) => ({
  status: AppStatus.IDLE,
  drivers: [],
  userPos: { x: 50, y: 50 },
  request: null,
  selectedDriver: null,
  route: [],

  setStatus: (status) => set({ status }),
  setDrivers: (drivers) => set({ drivers }),
  setRequest: (request) => set({ request }),
  setSelectedDriver: (selectedDriver) => set({ selectedDriver }),
  setRoute: (route) => set({ route }),
  updateDriverPos: (id, pos, rotation) => set((state) => ({
    drivers: state.drivers.map((d) => d.id === id ? { ...d, pos, rotation } : d)
  })),
}));
