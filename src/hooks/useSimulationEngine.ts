import { useEffect, useRef } from 'react';
import { useSimulationStore, AppStatus, Driver } from '../store';
import { CITY_SIZE, getDistance, getAngle } from '../lib/utils';

const DRIVER_COUNT = 8;
const NAMES = ['Alex', 'Jordan', 'Sam', 'Casey', 'Taylor', 'Morgan', 'Riley', 'Quinn'];
const CARS = ['Tesla Model 3', 'Toyota Prius', 'Honda Civic', 'BMW i3', 'Hyundai Ioniq'];

export function useSimulationEngine() {
  const { 
    status, 
    drivers, 
    setDrivers, 
    updateDriverPos, 
    userPos, 
    selectedDriver, 
    setSelectedDriver,
    setStatus,
    route,
    setRoute,
    request
  } = useSimulationStore();
  
  const lastUpdate = useRef(Date.now());

  // Initialize Drivers
  useEffect(() => {
    const initialDrivers: Driver[] = Array.from({ length: DRIVER_COUNT }).map((_, i) => ({
      id: `driver-${i}`,
      name: NAMES[i % NAMES.length],
      pos: { 
        x: Math.random() * CITY_SIZE, 
        y: Math.random() * CITY_SIZE 
      },
      rotation: Math.random() * 360,
      status: 'IDLE',
      rating: 4.5 + Math.random() * 0.5,
      carModel: CARS[i % CARS.length]
    }));
    setDrivers(initialDrivers);
  }, []);

  // Simulation Loop
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const dt = (now - lastUpdate.current) / 1000;
      lastUpdate.current = now;

      setDrivers(drivers.map(driver => {
        // If driver is the selected one and we are in PICKUP or TRIP status
        if (selectedDriver?.id === driver.id) {
          if (status === AppStatus.PICKUP || status === AppStatus.TRIP) {
            if (route.length > 0) {
              const target = route[0];
              const dist = getDistance(driver.pos, target);
              const speed = 150; // pixels per second
              
              if (dist < 5) {
                // Reached waypoint
                const newRoute = route.slice(1);
                setRoute(newRoute);
                
                if (newRoute.length === 0) {
                  if (status === AppStatus.PICKUP) {
                    setStatus(AppStatus.TRIP);
                    // Generate trip route from current pos to destination
                    if (request) {
                      setRoute([driver.pos, request.destination]);
                    }
                  } else if (status === AppStatus.TRIP) {
                    setStatus(AppStatus.ARRIVED);
                  }
                }
                return driver;
              }

              const angle = getAngle(driver.pos, target);
              const moveX = Math.cos(angle * Math.PI / 180) * speed * dt;
              const moveY = Math.sin(angle * Math.PI / 180) * speed * dt;
              
              return {
                ...driver,
                pos: { x: driver.pos.x + moveX, y: driver.pos.y + moveY },
                rotation: angle
              };
            }
          }
        }

        // Idle movement for other drivers
        if (driver.status === 'IDLE') {
          const speed = 20;
          const angle = driver.rotation + (Math.random() - 0.5) * 10;
          const moveX = Math.cos(angle * Math.PI / 180) * speed * dt;
          const moveY = Math.sin(angle * Math.PI / 180) * speed * dt;
          
          let newX = driver.pos.x + moveX;
          let newY = driver.pos.y + moveY;

          // Bounce off walls
          let newRotation = angle;
          if (newX < 0 || newX > CITY_SIZE) newRotation = 180 - angle;
          if (newY < 0 || newY > CITY_SIZE) newRotation = -angle;

          return {
            ...driver,
            pos: { 
              x: Math.max(0, Math.min(CITY_SIZE, newX)), 
              y: Math.max(0, Math.min(CITY_SIZE, newY)) 
            },
            rotation: newRotation
          };
        }

        return driver;
      }));
    }, 32);

    return () => clearInterval(interval);
  }, [drivers, status, route, selectedDriver]);

  return null;
}
