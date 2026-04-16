import { useSimulationEngine } from './hooks/useSimulationEngine';
import { MapView } from './components/MapView';
import { ControlPanel } from './components/ControlPanel';
import { motion } from 'motion/react';

export default function App() {
  useSimulationEngine();

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full bg-[#0a0a0a] overflow-hidden font-sans selection:bg-blue-500/30">
      {/* Mobile Header */}
      <div className="lg:hidden p-4 bg-white border-b border-gray-100 flex items-center justify-between z-20">
        <h1 className="text-xl font-bold tracking-tight text-gray-900">Velocity</h1>
        <div className="px-3 py-1 bg-blue-50 rounded-full text-[10px] font-bold text-blue-600 uppercase tracking-widest">
          Live Sim
        </div>
      </div>

      {/* Main Map Area */}
      <main className="flex-1 relative order-1 lg:order-2">
        <MapView />
        
        {/* Floating System Stats (Desktop) */}
        <div className="hidden lg:flex absolute bottom-8 right-8 gap-4 pointer-events-none">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl"
          >
            <div className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-1">Network Load</div>
            <div className="text-xl font-bold text-white">98.2%</div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl"
          >
            <div className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-1">Active Drivers</div>
            <div className="text-xl font-bold text-white">248</div>
          </motion.div>
        </div>
      </main>

      {/* Control Sidebar */}
      <aside className="order-2 lg:order-1 h-auto lg:h-full">
        <ControlPanel />
      </aside>

      {/* Global Overlays */}
      <div className="fixed inset-0 pointer-events-none z-50">
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-50" />
      </div>
    </div>
  );
}
