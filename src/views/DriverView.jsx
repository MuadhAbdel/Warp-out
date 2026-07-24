import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, Camera, MapPin, CheckCircle, FileText, Navigation, 
  Triangle, ArrowLeftToLine, ArrowRightToLine, AlertTriangle, Unplug, Truck,
  Coffee, BedDouble, Bath, X, Map, Info
} from 'lucide-react';
import { Button } from '../components/Button.jsx';
import { calculateDistance, WAREHOUSE_LOCATION, LoadStatus } from '../utils.js';

// Instruction Icon Component
const InstructionIcon = ({ type }) => {
  switch (type) {
    case 'TANDEMS_BACK':
      return <ArrowLeftToLine size={20} className="text-blue-400" />;
    case 'TANDEMS_FORWARD':
      return <ArrowRightToLine size={20} className="text-blue-400" />;
    case 'CHOCK':
      return <Triangle size={20} className="text-yellow-400 fill-yellow-400/20" />;
    case 'AIR':
      return <Unplug size={20} className="text-red-400" />;
    case 'INCLINE':
      return <AlertTriangle size={20} className="text-orange-400" />;
    default:
      return <CheckCircle size={20} className="text-warp-success" />;
  }
};

// Helper component for amenities
const AmenityCard = ({ icon, label, available }) => (
  <div className={`flex flex-col items-center justify-center p-3 rounded-xl border ${available ? 'bg-warp-success/5 border-warp-success/20' : 'bg-warp-panel border-warp-border opacity-50'}`}>
    <div className={`mb-1 ${available ? 'text-warp-success' : 'text-warp-muted'}`}>
      {icon}
    </div>
    <span className="text-[10px] font-bold uppercase tracking-wide text-warp-muted">{label}</span>
    <div className={`text-xs font-bold mt-1 flex items-center gap-1 ${available ? 'text-warp-success' : 'text-red-400'}`}>
      {available ? <CheckCircle size={12} /> : <X size={12} />}
      {available ? 'Available' : 'No'}
    </div>
  </div>
);

export const DriverView = ({ load, onUpdateLoad, onLogout }) => {
  const [isTracking, setIsTracking] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showFacilityInfo, setShowFacilityInfo] = useState(false);
  const watchId = useRef(null);
  const fileInputRef = useRef(null);
  const [activeUploadType, setActiveUploadType] = useState('BILL');

  // Handle Geolocation Tracking
  useEffect(() => {
    if (isTracking) {
      if ('geolocation' in navigator) {
        watchId.current = navigator.geolocation.watchPosition(
          (position) => {
            const currentLoc = {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            };
            const distance = calculateDistance(currentLoc, WAREHOUSE_LOCATION);
            
            onUpdateLoad({
              currentLocation: currentLoc,
              distanceToDest: distance,
              // Auto-update status if really close
              status: distance < 0.5 ? LoadStatus.ARRIVED : LoadStatus.EN_ROUTE
            });
          },
          (error) => console.error("Geo error", error),
          { enableHighAccuracy: true }
        );
      }
    } else {
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
        watchId.current = null;
      }
    }
    return () => {
      if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    };
  }, [isTracking, onUpdateLoad]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    // Simulate upload delay
    setTimeout(() => {
      const newDoc = {
        id: Math.random().toString(36).substr(2, 9),
        type: activeUploadType,
        name: file.name,
        previewUrl: URL.createObjectURL(file),
        timestamp: Date.now()
      };
      
      onUpdateLoad({
        documents: [...load.documents, newDoc]
      });
      setUploading(false);
    }, 1000);
  };

  const triggerUpload = (type) => {
    setActiveUploadType(type);
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleWarpCheckIn = () => {
    if (load.documents.length === 0) {
      // In a real app, maybe warn them. For demo, we enforce at least one doc.
      alert("Please upload at least one document (BOL or Seal) before checking in.");
      return;
    }
    // Instant check-in logic
    onUpdateLoad({ status: LoadStatus.CHECKED_IN });
  };

  return (
    <div className="flex flex-col min-h-screen bg-warp-bg pb-8 relative">
      {/* Header */}
      <div className="bg-warp-panel border-b border-warp-border p-4 sticky top-0 z-10 flex justify-between items-center shadow-lg">
        <div>
          <h1 className="text-xl font-bold text-white italic">WARP-OUT</h1>
          <p className="text-xs text-warp-muted">Load #{load.id}</p>
        </div>
        <Button variant="ghost" onClick={onLogout} className="text-sm">Exit</Button>
      </div>

      {/* Conditional Main View */}
      <div className="p-4 space-y-6">
        
        {/* Status Card: Show Tracking if En Route, Show Dock if Checked In */}
        {load.status !== LoadStatus.CHECKED_IN ? (
          <div className="bg-gradient-to-br from-warp-panel to-warp-bg border border-warp-border rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-all duration-500 ${isTracking ? 'bg-warp-primary/20 text-warp-primary shadow-[0_0_30px_rgba(239,68,68,0.3)]' : 'bg-warp-border text-warp-muted'}`}>
                <Navigation size={32} className={`transition-transform duration-700 ${isTracking ? 'rotate-45' : ''}`} />
              </div>
              
              <h2 className="text-3xl font-black text-white mb-1 tracking-tight">
                {load.distanceToDest ? `${load.distanceToDest} mi` : '--'}
              </h2>
              <p className="text-warp-muted text-sm mb-6">Distance to {load.destination.name}</p>

              <Button 
                variant={isTracking ? 'secondary' : 'primary'} 
                onClick={() => setIsTracking(!isTracking)}
                fullWidth
                className="mb-2"
              >
                {isTracking ? 'Stop Tracking' : 'Start Warp Tracking'}
              </Button>
            </div>
            
            {/* Decorative BG */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-warp-primary to-transparent opacity-50" />
          </div>
        ) : (
          /* ALLEY DOCK / DOCK ASSIGNMENT CARD */
          load.dockAssignment && (
            <div className="bg-gradient-to-b from-warp-panel to-warp-bg border border-warp-border rounded-2xl overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-500">
              {/* Dock Header */}
              <div className="bg-warp-primary/10 p-4 text-center border-b border-warp-primary/20">
                <h2 className="text-warp-primary font-bold uppercase tracking-widest text-sm">Dock Assigned</h2>
              </div>
              
              <div className="p-6">
                <div className="flex flex-col items-center justify-center">
                  
                  {/* Cute Alley Dock Logo Visual */}
                  <div className="relative w-32 h-24 mb-4">
                    {/* Dock Door visual */}
                    <div className="absolute right-0 top-0 bottom-0 w-4 bg-warp-border rounded-r-lg border-l border-dashed border-warp-muted/30 flex flex-col justify-between py-1">
                       <div className="w-full h-1 bg-yellow-500/50"></div>
                       <div className="w-full h-1 bg-yellow-500/50"></div>
                       <div className="w-full h-1 bg-yellow-500/50"></div>
                       <div className="w-full h-1 bg-yellow-500/50"></div>
                    </div>
                    {/* Truck Reversing */}
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 animate-pulse">
                      <Truck size={48} className="text-white transform -scale-x-100" />
                    </div>
                    {/* Guide Lines */}
                    <div className="absolute left-0 top-2 right-8 h-[1px] bg-gradient-to-r from-transparent to-yellow-500/50"></div>
                    <div className="absolute left-0 bottom-2 right-8 h-[1px] bg-gradient-to-r from-transparent to-yellow-500/50"></div>
                  </div>

                  <div className="text-6xl font-black text-white mb-1 tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
                    {load.dockAssignment.doorNumber}
                  </div>
                  <p className="text-warp-muted text-sm mb-8">Proceed to Alley Dock</p>

                  {/* Instructions Checklist */}
                  <div className="w-full bg-black/20 rounded-xl p-4 border border-warp-border">
                    <h3 className="text-xs font-bold text-warp-muted uppercase mb-3 ml-1">Driver Instructions</h3>
                    <div className="space-y-3">
                      {load.dockAssignment.instructions.map((inst) => (
                        <div key={inst.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center bg-warp-panel border border-warp-border shadow-sm shrink-0`}>
                            <InstructionIcon type={inst.type} />
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-medium text-white">{inst.text}</div>
                            {inst.required && <div className="text-[10px] text-warp-primary font-bold uppercase">Required</div>}
                          </div>
                          {/* Checkbox visual (interactive or read-only) */}
                          <div className={`w-5 h-5 rounded border flex items-center justify-center ${inst.required ? 'border-warp-primary/50' : 'border-warp-border'}`}>
                             <div className="w-3 h-3 rounded-sm bg-warp-primary/20"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )
        )}

        {/* Quick Actions Grid */}
        <div>
          <h3 className="text-sm font-bold text-warp-muted uppercase tracking-wider mb-3">Quick Actions</h3>
          <div className="grid grid-cols-3 gap-3">
            <button 
              onClick={() => triggerUpload('BILL')}
              className="flex flex-col items-center justify-center p-4 bg-warp-panel border border-warp-border border-dashed rounded-xl hover:border-warp-primary hover:bg-warp-primary/5 transition-all group active:scale-95"
            >
              <FileText className="mb-2 text-warp-muted group-hover:text-warp-primary transition-colors" size={20} />
              <span className="text-[11px] font-medium text-warp-text text-center">Upload<br/>BOL</span>
            </button>
            
            <button 
              onClick={() => triggerUpload('SEAL')}
              className="flex flex-col items-center justify-center p-4 bg-warp-panel border border-warp-border border-dashed rounded-xl hover:border-warp-primary hover:bg-warp-primary/5 transition-all group active:scale-95"
            >
              <Camera className="mb-2 text-warp-muted group-hover:text-warp-primary transition-colors" size={20} />
              <span className="text-[11px] font-medium text-warp-text text-center">Seal<br/>Photo</span>
            </button>

            <button 
              onClick={() => setShowFacilityInfo(true)}
              className="flex flex-col items-center justify-center p-4 bg-warp-panel border border-warp-border rounded-xl hover:border-blue-500 hover:bg-blue-500/5 transition-all group active:scale-95"
            >
              <Map className="mb-2 text-blue-400 group-hover:text-blue-300 transition-colors" size={20} />
              <span className="text-[11px] font-medium text-warp-text text-center">Facility<br/>Guide</span>
            </button>
          </div>
          
          {/* Hidden File Input */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept="image/*,application/pdf"
            capture="environment" // Opens camera directly on mobile for images
          />
        </div>

        {/* Document List */}
        {load.documents.length > 0 && (
          <div className="bg-warp-panel/50 rounded-xl p-4 border border-warp-border mb-20">
            <h4 className="text-xs font-bold text-warp-muted mb-3 flex items-center justify-between">
              <span>Ready to Transmit</span>
              <span className="bg-warp-border px-2 py-0.5 rounded-full text-warp-text">{load.documents.length}</span>
            </h4>
            <div className="space-y-2">
              {load.documents.map(doc => (
                <div key={doc.id} className="flex items-center justify-between p-3 bg-warp-bg rounded-lg border border-warp-border">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-warp-border flex items-center justify-center text-xs font-bold text-warp-muted">
                      {doc.type[0]}
                    </div>
                    <span className="text-sm font-medium text-warp-text truncate max-w-[150px]">{doc.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-warp-muted">Attached</span>
                    <CheckCircle size={16} className="text-warp-success" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="sticky bottom-0 p-4 bg-gradient-to-t from-warp-bg via-warp-bg to-transparent mt-auto">
        {load.status === LoadStatus.CHECKED_IN ? (
          <div className="bg-warp-success/10 border border-warp-success/30 text-warp-success p-4 rounded-xl flex items-center justify-center gap-3 font-bold animate-pulse">
            <CheckCircle size={24} />
            Checked In & Dock Assigned
          </div>
        ) : (
          <Button 
            variant="primary" 
            fullWidth 
            className="h-16 text-lg shadow-lg shadow-warp-primary/20 uppercase tracking-widest"
            onClick={handleWarpCheckIn}
            disabled={load.documents.length === 0 || uploading}
          >
            {uploading ? 'Uploading...' : 'WARP OUT (CHECK IN)'}
          </Button>
        )}
      </div>

      {/* FACILITY GUIDE SLIDE-UP MODAL */}
      {showFacilityInfo && load.facilityInfo && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowFacilityInfo(false)}></div>
          <div className="relative w-full max-w-md bg-warp-panel border-t border-warp-border sm:border sm:rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom duration-300">
            
            {/* Modal Header */}
            <div className="sticky top-0 bg-warp-panel border-b border-warp-border p-4 flex items-center justify-between z-10">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Map size={18} className="text-blue-400" />
                  Facility Guide
                </h2>
                <p className="text-xs text-warp-muted">{load.destination.name}</p>
              </div>
              <button onClick={() => setShowFacilityInfo(false)} className="p-2 bg-warp-border rounded-full hover:bg-white/10">
                <X size={20} className="text-white" />
              </button>
            </div>

            <div className="p-5 space-y-6">
              
              {/* Address */}
              <div className="flex items-start gap-3 bg-warp-bg p-3 rounded-lg border border-warp-border">
                <MapPin className="text-warp-primary mt-1" size={20} />
                <div>
                  <div className="text-xs text-warp-muted uppercase font-bold">Address</div>
                  <div className="text-white text-sm">{load.facilityInfo.address}</div>
                </div>
              </div>

              {/* Amenities Icons */}
              <div>
                <h3 className="text-xs font-bold text-warp-muted uppercase mb-3">Amenities</h3>
                <div className="grid grid-cols-3 gap-3">
                  <AmenityCard 
                    icon={<BedDouble size={24} />} 
                    label="Overnight" 
                    available={load.facilityInfo.amenities.hasOvernightParking} 
                  />
                  <AmenityCard 
                    icon={<Coffee size={24} />} 
                    label="Lounge" 
                    available={load.facilityInfo.amenities.hasDriverLounge} 
                  />
                  <AmenityCard 
                    icon={<Bath size={24} />} 
                    label="Restrooms" 
                    available={load.facilityInfo.amenities.hasRestrooms} 
                  />
                </div>
              </div>

              {/* Visual Site Map */}
              <div>
                <h3 className="text-xs font-bold text-warp-muted uppercase mb-3">Site Map</h3>
                <div className="rounded-xl overflow-hidden border border-warp-border bg-black relative group">
                  {load.facilityInfo.siteMapUrl ? (
                    <>
                      <img src={load.facilityInfo.siteMapUrl} alt="Facility Map" className="w-full h-48 object-cover opacity-80" />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="bg-black/80 text-white text-xs px-3 py-1 rounded-full">Tap to enlarge</span>
                      </div>
                    </>
                  ) : (
                    <div className="h-32 flex items-center justify-center text-warp-muted text-sm">Map not available</div>
                  )}
                </div>
              </div>

              {/* Written Directions */}
              <div>
                <h3 className="text-xs font-bold text-warp-muted uppercase mb-3 flex items-center gap-2">
                  <Info size={14} />
                  Directions & Instructions
                </h3>
                <div className="bg-warp-bg border border-warp-border p-4 rounded-xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                  <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
                    {load.facilityInfo.directions}
                  </p>
                </div>
              </div>

            </div>
            
            <div className="p-4 border-t border-warp-border bg-warp-bg/50">
              <Button fullWidth variant="secondary" onClick={() => setShowFacilityInfo(false)}>
                Close Guide
              </Button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};