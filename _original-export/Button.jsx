import React, { useState } from 'react';
import { DriverView } from './views/DriverView';
import { ReceiverDashboard } from './views/ReceiverDashboard';
import { UserRole, DriverLoad, LoadStatus } from './types';
import { Button } from './components/Button';
import { Truck, Building2 } from 'lucide-react';
import { WAREHOUSE_LOCATION } from './utils';

// Mock Initial Data
const MOCK_DRIVER_LOAD: DriverLoad = {
  id: '12094',
  driverName: 'Alex Mercer',
  truckNumber: 'WO-882',
  company: 'Warp Logistics',
  status: LoadStatus.PENDING,
  currentLocation: null,
  distanceToDest: null,
  documents: [],
  destination: {
    name: 'Central Hub A',
    location: WAREHOUSE_LOCATION
  }
};

const MOCK_DASHBOARD_LOADS: DriverLoad[] = [
  MOCK_DRIVER_LOAD,
  {
    id: '12095',
    driverName: 'Sarah Connor',
    truckNumber: 'TX-991',
    company: 'Cyberdyne Freight',
    status: LoadStatus.EN_ROUTE,
    currentLocation: { lat: 39.5, lng: -98.2 },
    distanceToDest: 45.2,
    documents: [
      { id: 'd1', type: 'BILL', name: 'bol.pdf', timestamp: 123123123 },
      { id: 'd2', type: 'SEAL', name: 'seal.jpg', previewUrl: 'https://picsum.photos/300/200', timestamp: 123123125 }
    ],
    destination: { name: 'Central Hub A', location: WAREHOUSE_LOCATION }
  },
  {
    id: '12096',
    driverName: 'John Wick',
    truckNumber: 'NY-001',
    company: 'Continental Transport',
    status: LoadStatus.ARRIVED,
    currentLocation: WAREHOUSE_LOCATION,
    distanceToDest: 0.1,
    documents: [
       { id: 'd3', type: 'BILL', name: 'manifest.pdf', timestamp: 123123123 }
    ],
    destination: { name: 'Central Hub A', location: WAREHOUSE_LOCATION }
  }
];

export default function App() {
  const [role, setRole] = useState<UserRole>(null);
  
  // State for the Driver View
  const [myLoad, setMyLoad] = useState<DriverLoad>(MOCK_DRIVER_LOAD);
  
  // State for the Dashboard View
  const [dashboardLoads, setDashboardLoads] = useState<DriverLoad[]>(MOCK_DASHBOARD_LOADS);

  // Role Selection Screen (Landing)
  if (!role) {
    return (
      <div className="min-h-screen bg-warp-bg flex items-center justify-center p-4 relative overflow-hidden">
        {/* Background Ambient Light */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-warp-primary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[100px]" />

        <div className="max-w-md w-full space-y-8 relative z-10">
          <div className="text-center space-y-2">
            <h1 className="text-5xl font-black italic tracking-tighter text-white">
              WARP<span className="text-warp-primary">-OUT</span>
            </h1>
            <p className="text-warp-muted text-lg">Velocity Check-in System</p>
          </div>

          <div className="grid gap-4 mt-12">
            <button 
              onClick={() => setRole('DRIVER')}
              className="group relative bg-warp-panel border border-warp-border hover:border-warp-primary p-6 rounded-2xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-warp-bg flex items-center justify-center text-warp-primary group-hover:scale-110 transition-transform">
                  <Truck size={24} />
                </div>
                <div className="text-left">
                  <h3 className="text-xl font-bold text-white">I'm a Driver</h3>
                  <p className="text-warp-muted text-sm">Check in, upload docs, tracking</p>
                </div>
              </div>
            </button>

            <button 
              onClick={() => setRole('RECEIVER')}
              className="group relative bg-warp-panel border border-warp-border hover:border-blue-500 p-6 rounded-2xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-warp-bg flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                  <Building2 size={24} />
                </div>
                <div className="text-left">
                  <h3 className="text-xl font-bold text-white">I'm a Receiver</h3>
                  <p className="text-warp-muted text-sm">Monitor loads, verify docs</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return role === 'DRIVER' ? (
    <DriverView 
      load={myLoad} 
      onUpdateLoad={(updates) => {
        setMyLoad(prev => ({ ...prev, ...updates }));
        // Also update dashboard mock for demo continuity
        if(updates.status === LoadStatus.CHECKED_IN) {
            const updatedLoad = { ...myLoad, ...updates };
            setDashboardLoads(prev => [updatedLoad, ...prev.filter(l => l.id !== updatedLoad.id)]);
        }
      }}
      onLogout={() => setRole(null)} 
    />
  ) : (
    <ReceiverDashboard 
      loads={dashboardLoads} 
      onLogout={() => setRole(null)} 
    />
  );
}