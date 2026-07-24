
import React, { useState, useEffect, useRef } from 'react';
import { Camera, CheckCircle, FileText, Navigation } from 'lucide-react';
import { Button } from '../components/Button';
import { calculateDistance, WAREHOUSE_LOCATION } from '../utils';
import { DriverLoad, LoadStatus, Document } from '../types';

interface DriverViewProps {
  load: DriverLoad;
  onUpdateLoad: (updates: Partial<DriverLoad>) => void;
  onLogout: () => void;
}

export const DriverView: React.FC<DriverViewProps> = ({ load, onUpdateLoad, onLogout }) => {
  const [isTracking, setIsTracking] = useState(false);
  const [uploading, setUploading] = useState(false);
  const watchId = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeUploadType, setActiveUploadType] = useState<string>('BILL');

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
              status: (distance !== null && distance < 0.5) ? LoadStatus.ARRIVED : LoadStatus.EN_ROUTE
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

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    // Simulate upload delay
    setTimeout(() => {
      const newDoc: Document = {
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

  const triggerUpload = (type: string) => {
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
    <div className="flex flex-col min-h-screen bg-warp-bg pb-8">
      {/* Header */}
      <div className="bg-warp-panel border-b border-warp-border p-4 sticky top-0 z-10 flex justify-between items-center shadow-lg">
        <div>
          <h1 className="text-xl font-bold text-white italic">WARP-OUT</h1>
          <p className="text-xs text-warp-muted">Load #{load.id}</p>
        </div>
        <Button variant="ghost" onClick={onLogout} className="text-sm">Exit</Button>
      </div>

      {/* Main Status Card */}
      <div className="p-4">
        <div className="bg-gradient-to-br from-warp-panel to-warp-bg border border-warp-border rounded-2xl p-6 shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-all duration-500 ${isTracking ? 'bg-warp-primary/20 text-warp-primary shadow-[0_0_30px_rgba(239,68,68,0.3)]' : 'bg-warp-border text-warp-muted'}`}>
              <Navigation size={32} className={`transition-transform duration-700 ${isTracking ? 'rotate-45' : ''}`} />
            </div>
            
            <h2 className="text-3xl font-black text-white mb-1 tracking-tight">
              {load.distanceToDest ? `${load.distanceToDest} mi` : '--'}
            </h2>
            <p className="text-warp-muted text-sm mb-6">Distance to {load.destination.name}</p>

            {load.status !== LoadStatus.CHECKED_IN && (
              <Button 
                variant={isTracking ? 'secondary' : 'primary'} 
                onClick={() => setIsTracking(!isTracking)}
                fullWidth
                className="mb-2"
              >
                {isTracking ? 'Stop Tracking' : 'Start Warp Tracking'}
              </Button>
            )}
          </div>
          
          {/* Decorative BG */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-warp-primary to-transparent opacity-50" />
        </div>
      </div>

      {/* Action Grid */}
      <div className="flex-1 px-4 py-2 space-y-6">
        <div>
          <h3 className="text-sm font-bold text-warp-muted uppercase tracking-wider mb-3">Quick Upload</h3>
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => triggerUpload('BILL')}
              className="flex flex-col items-center justify-center p-6 bg-warp-panel border border-warp-border border-dashed rounded-xl hover:border-warp-primary hover:bg-warp-primary/5 transition-all group active:scale-95"
            >
              <FileText className="mb-2 text-warp-muted group-hover:text-warp-primary transition-colors" />
              <span className="text-sm font-medium text-warp-text">Upload BOL</span>
            </button>
            
            <button 
              onClick={() => triggerUpload('SEAL')}
              className="flex flex-col items-center justify-center p-6 bg-warp-panel border border-warp-border border-dashed rounded-xl hover:border-warp-primary hover:bg-warp-primary/5 transition-all group active:scale-95"
            >
              <Camera className="mb-2 text-warp-muted group-hover:text-warp-primary transition-colors" />
              <span className="text-sm font-medium text-warp-text">Seal Photo</span>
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
          <div className="bg-warp-panel/50 rounded-xl p-4 border border-warp-border">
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
            Checked In Successfully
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
    </div>
  );
};
