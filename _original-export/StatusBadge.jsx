
import React, { useState } from 'react';
import { Search, Filter, FileText, MapPin, Download } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { Button } from '../components/Button';
import { DriverLoad } from '../types';

interface ReceiverDashboardProps {
  loads: DriverLoad[];
  onLogout: () => void;
}

export const ReceiverDashboard: React.FC<ReceiverDashboardProps> = ({ loads, onLogout }) => {
  const [selectedLoad, setSelectedLoad] = useState<DriverLoad | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLoads = loads.filter(l => 
    l.driverName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.truckNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-warp-bg overflow-hidden text-warp-text">
      {/* Sidebar */}
      <div className="w-64 bg-warp-panel border-r border-warp-border flex flex-col hidden md:flex">
        <div className="p-6 border-b border-warp-border">
          <h1 className="text-2xl font-black italic tracking-tighter text-white">WARP-OUT</h1>
          <p className="text-xs text-warp-muted mt-1">Receiver Dashboard</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <div className="text-xs font-bold text-warp-muted uppercase tracking-wider mb-2 px-2">Overview</div>
          <Button variant="secondary" fullWidth className="justify-start text-sm bg-warp-border border-warp-muted/20">Live Board</Button>
          <Button variant="ghost" fullWidth className="justify-start text-sm">History</Button>
          <Button variant="ghost" fullWidth className="justify-start text-sm">Settings</Button>
        </nav>

        <div className="p-4 border-t border-warp-border">
          <Button variant="ghost" onClick={onLogout} fullWidth>Log Out</Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <div className="h-16 border-b border-warp-border bg-warp-bg flex items-center justify-between px-6">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-warp-muted" size={18} />
            <input 
              type="text" 
              placeholder="Search driver, truck # or load ID..." 
              className="w-full bg-warp-panel border border-warp-border rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:border-warp-primary focus:outline-none transition-colors placeholder:text-warp-muted/50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" className="text-sm px-3 py-2">
              <Filter size={16} /> Filter
            </Button>
            <Button variant="ghost" onClick={onLogout} className="md:hidden text-sm">Log Out</Button>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="flex-1 overflow-hidden flex">
          {/* List View */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                Incoming Loads
                <span className="bg-warp-panel text-xs px-2 py-1 rounded text-warp-muted border border-warp-border">
                  {filteredLoads.length} Active
                </span>
              </h2>
            </div>

            <div className="space-y-3">
              {filteredLoads.map(load => (
                <div 
                  key={load.id}
                  onClick={() => setSelectedLoad(load)}
                  className={`bg-warp-panel border rounded-xl p-4 cursor-pointer transition-all hover:border-warp-primary/50 hover:shadow-lg hover:translate-x-1 ${selectedLoad?.id === load.id ? 'border-warp-primary ring-1 ring-warp-primary bg-warp-primary/5' : 'border-warp-border'}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-warp-bg border border-warp-border flex items-center justify-center text-warp-muted font-bold">
                        {load.driverName[0]}
                      </div>
                      <div>
                        <h3 className="font-bold text-white leading-tight">{load.driverName}</h3>
                        <p className="text-xs text-warp-muted">{load.company} • {load.truckNumber}</p>
                      </div>
                    </div>
                    <StatusBadge status={load.status} />
                  </div>

                  <div className="flex items-center justify-between text-sm pl-13">
                    <div className="flex items-center gap-6 text-warp-muted">
                      <div className="flex items-center gap-1.5">
                        <MapPin size={14} className={load.distanceToDest && load.distanceToDest < 50 ? 'text-warp-primary' : ''} />
                        <span className={load.distanceToDest && load.distanceToDest < 50 ? 'text-white font-medium' : ''}>
                          {load.distanceToDest ? `${load.distanceToDest} mi away` : 'Location unknown'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <FileText size={14} className={load.documents.length > 0 ? 'text-warp-success' : ''} />
                        <span>{load.documents.length} Docs</span>
                      </div>
                    </div>
                    <div className="text-xs text-warp-muted font-mono bg-warp-bg px-2 py-0.5 rounded border border-warp-border">
                      #{load.id}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Detail View (Side Panel) */}
          {selectedLoad && (
            <div className="w-96 bg-warp-panel border-l border-warp-border overflow-y-auto p-6 shadow-2xl relative animate-in slide-in-from-right duration-300">
              <button 
                onClick={() => setSelectedLoad(null)}
                className="absolute top-4 right-4 text-warp-muted hover:text-white p-2"
              >
                ✕
              </button>

              <div className="mb-8 mt-2">
                <h2 className="text-2xl font-bold text-white mb-1">{selectedLoad.driverName}</h2>
                <p className="text-warp-muted">{selectedLoad.company} • {selectedLoad.truckNumber}</p>
                <div className="mt-4">
                  <StatusBadge status={selectedLoad.status} />
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-warp-bg p-4 rounded-xl border border-warp-border">
                  <div className="text-xs text-warp-muted mb-1">Distance</div>
                  <div className="text-xl font-bold">{selectedLoad.distanceToDest ? `${selectedLoad.distanceToDest} mi` : '--'}</div>
                </div>
                <div className="bg-warp-bg p-4 rounded-xl border border-warp-border">
                  <div className="text-xs text-warp-muted mb-1">Est. Arrival</div>
                  <div className="text-xl font-bold">{selectedLoad.distanceToDest ? `${Math.ceil(selectedLoad.distanceToDest / 50)} hrs` : '--'}</div>
                </div>
              </div>

              {/* Documents Section */}
              <div className="mb-8">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
                  <FileText size={16} className="text-warp-primary" />
                  Documents
                </h3>
                {selectedLoad.documents.length === 0 ? (
                  <div className="p-6 border border-dashed border-warp-border rounded-lg text-center text-sm text-warp-muted bg-warp-bg/50">
                    No documents uploaded yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedLoad.documents.map(doc => (
                      <div key={doc.id} className="group relative bg-warp-bg rounded-lg overflow-hidden border border-warp-border hover:border-warp-primary transition-colors">
                        <div className="p-3 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                             <div className="w-10 h-10 rounded bg-warp-panel flex items-center justify-center">
                                <FileText size={20} className="text-warp-muted" />
                             </div>
                             <div>
                               <div className="text-sm font-bold text-white">{doc.type}</div>
                               <div className="text-xs text-warp-muted">{doc.name}</div>
                             </div>
                          </div>
                          <button className="p-2 hover:bg-warp-panel rounded-lg text-warp-primary transition-colors">
                            <Download size={18} />
                          </button>
                        </div>
                        {/* Preview Area */}
                        {doc.previewUrl && (
                          <div className="h-32 bg-black relative">
                             <img src={doc.previewUrl} alt="preview" className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="space-y-3 pt-4 border-t border-warp-border">
                 <Button fullWidth variant="primary">Assign Dock Door</Button>
                 <Button fullWidth variant="secondary">Request Re-upload</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
