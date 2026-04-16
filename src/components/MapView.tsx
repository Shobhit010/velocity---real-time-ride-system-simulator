import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSimulationStore, AppStatus } from '../store';
import { CITY_SIZE, GRID_SIZE, cn } from '../lib/utils';
import { MapPin, Navigation, Car } from 'lucide-react';

export const MapView: React.FC = () => {
  const { drivers, userPos, status, route, request, selectedDriver } = useSimulationStore();

  const gridLines = useMemo(() => {
    const lines = [];
    for (let i = 0; i <= CITY_SIZE; i += GRID_SIZE) {
      lines.push(
        <line key={`v-${i}`} x1={i} y1={0} x2={i} y2={CITY_SIZE} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
      );
      lines.push(
        <line key={`h-${i}`} x1={0} y1={i} x2={CITY_SIZE} y2={i} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
      );
    }
    return lines;
  }, []);

  return (
    <div className="relative w-full h-full bg-[#0a0a0a] overflow-hidden cursor-crosshair">
      <svg
        viewBox={`0 0 ${CITY_SIZE} ${CITY_SIZE}`}
        className="w-full h-full"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Grid */}
        {gridLines}

        {/* Route Line */}
        <AnimatePresence>
          {route.length > 0 && (
            <motion.polyline
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              points={route.map(p => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="8 8"
              className="drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]"
            />
          )}
        </AnimatePresence>

        {/* Destination Marker */}
        {request && (
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transform={`translate(${request.destination.x - 12}, ${request.destination.y - 32})`}
          >
            <MapPin className="text-red-500 w-6 h-6" />
            <circle cx="12" cy="32" r="4" className="fill-red-500/20 animate-ping" />
          </motion.g>
        )}

        {/* User Marker */}
        <motion.g
          animate={{ x: userPos.x - 12, y: userPos.y - 32 }}
          transition={{ type: 'spring', damping: 20 }}
        >
          <div className="relative">
            <MapPin className="text-blue-500 w-6 h-6" />
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-blue-500 rounded-full blur-[2px]" />
          </div>
        </motion.g>

        {/* Drivers */}
        {drivers.map((driver) => (
          <motion.g
            key={driver.id}
            animate={{ 
              x: driver.pos.x, 
              y: driver.pos.y,
              rotate: driver.rotation,
              scale: selectedDriver?.id === driver.id ? 1.2 : 1,
              opacity: (status === AppStatus.SEARCHING || status === AppStatus.MATCHED) && selectedDriver?.id !== driver.id ? 0.3 : 1
            }}
            transition={{ type: 'tween', ease: 'linear', duration: 0.032 }}
          >
            <g transform="translate(-12, -12)">
              <rect
                width="24"
                height="12"
                rx="4"
                className={cn(
                  "transition-colors duration-300",
                  selectedDriver?.id === driver.id ? "fill-blue-500" : "fill-white/80"
                )}
              />
              <rect x="18" y="2" width="4" height="8" rx="1" fill="rgba(0,0,0,0.3)" />
              {/* Headlights */}
              <polygon points="24,2 32,0 32,12 24,10" className={cn(
                "transition-opacity",
                selectedDriver?.id === driver.id ? "fill-blue-400/40" : "fill-white/20"
              )} />
            </g>
          </motion.g>
        ))}

        {/* Matching Ripple */}
        {status === AppStatus.SEARCHING && (
          <motion.circle
            cx={userPos.x}
            cy={userPos.y}
            initial={{ r: 0, opacity: 0.5 }}
            animate={{ r: 400, opacity: 0 }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="2"
          />
        )}
      </svg>

      {/* System Status Overlay */}
      <div className="absolute top-6 left-6 pointer-events-none">
        <div className="bg-black/60 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex flex-col gap-1 shadow-2xl">
          <div className="flex items-center gap-2">
            <div className={cn(
              "w-2 h-2 rounded-full animate-pulse",
              status === AppStatus.IDLE ? "bg-green-500" : "bg-blue-500"
            )} />
            <span className="text-xs font-mono text-white/60 uppercase tracking-widest">System Status</span>
          </div>
          <span className="text-lg font-semibold text-white">
            {status === AppStatus.IDLE && "Ready for request"}
            {status === AppStatus.SEARCHING && "Nearest Neighbor Search..."}
            {status === AppStatus.MATCHED && "Driver Assigned"}
            {status === AppStatus.PICKUP && "Driver En Route"}
            {status === AppStatus.TRIP && "Trip in Progress"}
            {status === AppStatus.ARRIVED && "Arrived at Destination"}
          </span>
        </div>
      </div>
    </div>
  );
};
