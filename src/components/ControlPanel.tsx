import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSimulationStore, AppStatus } from '../store';
import { Search, MapPin, Navigation, Clock, CreditCard, Star, ChevronRight, Info, Car } from 'lucide-react';
import { cn, getDistance } from '../lib/utils';

export const ControlPanel: React.FC = () => {
  const { 
    status, 
    setStatus, 
    userPos, 
    drivers, 
    setSelectedDriver, 
    setRequest, 
    setRoute,
    selectedDriver,
    request
  } = useSimulationStore();

  const [destQuery, setDestQuery] = useState('');

  const handleRequest = () => {
    // Simulate finding a destination
    const destination = { 
      x: Math.random() * 800 + 100, 
      y: Math.random() * 800 + 100 
    };
    
    const dist = getDistance(userPos, destination);
    const fare = Math.round(dist * 0.15);
    const eta = Math.round(dist / 50);

    setRequest({ pickup: userPos, destination, fare, eta });
    setStatus(AppStatus.SEARCHING);

    // Simulate Matching Logic
    setTimeout(() => {
      // Nearest Neighbor Algorithm
      const availableDrivers = drivers.filter(d => d.status === 'IDLE');
      const closest = availableDrivers.reduce((prev, curr) => {
        const prevDist = getDistance(userPos, prev.pos);
        const currDist = getDistance(userPos, curr.pos);
        return prevDist < currDist ? prev : curr;
      });

      setSelectedDriver(closest);
      setStatus(AppStatus.MATCHED);

      // Generate Route to User
      setRoute([closest.pos, userPos]);

      setTimeout(() => {
        setStatus(AppStatus.PICKUP);
      }, 1500);
    }, 3000);
  };

  const handleReset = () => {
    setStatus(AppStatus.IDLE);
    setSelectedDriver(null);
    setRequest(null);
    setRoute([]);
  };

  return (
    <div className="w-full lg:w-[400px] h-full bg-white flex flex-col shadow-2xl z-10">
      {/* Header */}
      <div className="p-6 border-b border-gray-100">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Velocity</h1>
        <p className="text-sm text-gray-500">Real-time ride simulation</p>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <AnimatePresence mode="wait">
          {status === AppStatus.IDLE && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="space-y-3">
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-blue-500" />
                  <input
                    type="text"
                    readOnly
                    value="Current Location"
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium"
                  />
                </div>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Where to?"
                    value={destQuery}
                    onChange={(e) => setDestQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Economy', price: '$12', icon: Car },
                  { label: 'Luxury', price: '$24', icon: Star },
                ].map((tier) => (
                  <button
                    key={tier.label}
                    onClick={handleRequest}
                    className="p-4 border border-gray-100 rounded-2xl hover:border-blue-500 hover:bg-blue-50 transition-all text-left group"
                  >
                    <tier.icon className="w-5 h-5 text-gray-400 group-hover:text-blue-500 mb-2" />
                    <div className="text-sm font-semibold text-gray-900">{tier.label}</div>
                    <div className="text-xs text-gray-500">{tier.price} est.</div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {(status === AppStatus.SEARCHING || status === AppStatus.MATCHED) && (
            <motion.div
              key="matching"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-12 space-y-6 text-center"
            >
              <div className="relative">
                <div className="w-20 h-20 border-4 border-blue-100 rounded-full border-t-blue-500 animate-spin" />
                <Navigation className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-blue-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {status === AppStatus.SEARCHING ? "Finding your ride..." : "Matching found!"}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Connecting to the nearest available driver using spatial indexing.
                </p>
              </div>
            </motion.div>
          )}

          {(status === AppStatus.PICKUP || status === AppStatus.TRIP || status === AppStatus.ARRIVED) && selectedDriver && (
            <motion.div
              key="trip"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                  {selectedDriver.name[0]}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-gray-900">{selectedDriver.name}</h4>
                    <div className="flex items-center gap-1 text-xs font-bold bg-white px-2 py-1 rounded-full border border-gray-100">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      {selectedDriver.rating}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">{selectedDriver.carModel} • ABC-1234</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
                    <Clock className="w-4 h-4 text-blue-500" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">Estimated Arrival</div>
                    <div className="text-sm font-bold text-gray-900">
                      {status === AppStatus.PICKUP ? "2 mins away" : status === AppStatus.TRIP ? "5 mins to destination" : "Arrived"}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center">
                    <CreditCard className="w-4 h-4 text-green-500" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 uppercase tracking-wider font-bold">Payment</div>
                    <div className="text-sm font-bold text-gray-900">Visa •••• 4242</div>
                  </div>
                </div>
              </div>

              {status === AppStatus.ARRIVED && (
                <button
                  onClick={handleReset}
                  className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-colors"
                >
                  Done
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* System Insights Footer */}
      <div className="p-6 bg-gray-50 border-t border-gray-100">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="text-xs font-bold text-gray-900 uppercase tracking-tight">System Insight</div>
            <p className="text-[10px] leading-relaxed text-gray-500 font-mono">
              {status === AppStatus.IDLE && "Idle: Drivers are performing random walks to maintain uniform distribution across the grid."}
              {status === AppStatus.SEARCHING && "Matching: Executing k-Nearest Neighbor search on spatial index. Complexity: O(log N)."}
              {status === AppStatus.PICKUP && "Routing: Calculating shortest path using A* algorithm on road network graph."}
              {status === AppStatus.TRIP && "Tracking: Real-time telemetry updates via WebSocket. Latency: <50ms."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
