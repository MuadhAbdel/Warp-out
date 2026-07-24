
import React, { useState } from 'react';
import { DriverView } from './views/DriverView.jsx';
import { ReceiverDashboard } from './views/ReceiverDashboard.jsx';
import { Button } from './components/Button.jsx';
import { Truck, Building2 } from 'lucide-react';
import { WAREHOUSE_LOCATION, LoadStatus } from './utils.js';

// Mock Initial Data
const MOCK_DRIVER_LOAD = {
  id: '12094',
  driverName: 'Alex Mercer',
  truckNumber: 'WO-882',
  company: 'Warp Logistics',
  status: LoadStatus.CHECKED_IN, // Set to Checked In so we can see the dock door immediately for demo
  currentLocation: null,
  distanceToDest: 0.1,
  documents: [
      { id: 'd1', type: 'BILL', name: 'bol.pdf', timestamp: 123123123 }
  ],
  // New Dock Assignment Data
  dockAssignment: {
    doorNumber: '24-B',
    instructions: [
      { id: 'i1', text: 'Slide tandems to rear', required: true, type: 'TANDEMS_BACK' },
      { id: 'i2', text: 'Chock wheels', required: true, type: 'CHOCK' },
      { id: 'i3', text: 'Disconnect air lines', required: true, type: 'AIR' },
      { id: 'i4', text: 'Watch for steep incline', required: false, type: 'INCLINE' }
    ]
  },
  // NEW: Facility / Directions Data
  facilityInfo: {
    address: '1200 Industrial Pkwy, Sector 7',
    amenities: {
      hasOvernightParking: true,
      hasDriverLounge: true,
      hasRestrooms: true,
      hasShowers: false
    },
    siteMapUrl: 'https://placehold.co/600x400/18181b/ef4444?text=Site+Map+%26+Parking+Plan', // Placeholder image
    directions: "Enter through Gate 2 (North Entrance). Follow the blue line painted on the asphalt past the guard shack. Take a hard right after the yellow water tower. Empty trailers are staged against the back fence."
  },
  destination: {
    name: 'Central Hub A',
    location: WAREHOUSE_LOCATION
  }
};

const MOCK_DASHBOARD_LOADS = [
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
  const [role, setRole] = useState(null);
  
  // State for the Driver View
  const [myLoad, setMyLoad] = useState(MOCK_DRIVER_LOAD);
  
  // State for the Dashboard View
  const [dashboardLoads, setDashboardLoads] = useState(MOCK_DASHBOARD_LOADS);

  // Role Selection Screen (Landing)
  if (!role) {
    return (
      <div className="min-h-screen bg-warp-bg flex items-center justify-center p-4 relative overflow-hidden font-sans">
        {/* Background Ambient Light */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-warp-primary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[100px]" />

        <div className="max-w-md w-full space-y-8 relative z-10">
          <div className="text-center space-y-2">
            <h1 className="text-6xl font-black italic tracking-tighter text-white drop-shadow-lg">
              WARP<span className="text-warp-primary">-OUT</span>
            </h1>
            <p className="text-warp-muted text-lg tracking-wide">Velocity Check-in System</p>
          </div>

          <div className="grid gap-4 mt-12">
            <button 
              onClick={() => setRole('DRIVER')}
              className="group relative bg-warp-panel border border-warp-border hover:border-warp-primary p-6 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(239,68,68,0.15)]"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-warp-bg border border-warp-border flex items-center justify-center text-warp-primary group-hover:scale-110 transition-transform">
                  <Truck size={28} />
                </div>
                <div className="text-left">
                  <h3 className="text-xl font-bold text-white">I'm a Driver</h3>
                  <p className="text-warp-muted text-sm">Check in, upload docs, tracking</p>
                </div>
              </div>
            </button>

            <button 
              onClick={() => setRole('RECEIVER')}
              className="group relative bg-warp-panel border border-warp-border hover:border-blue-500 p-6 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-warp-bg border border-warp-border flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                  <Building2 size={28} />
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