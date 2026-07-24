import React, { useState } from 'react';
import { MessageSquare, Phone, MapPin, FileText, DollarSign, Search, Send, Navigation } from 'lucide-react';
import { Button } from '../components/Button.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';

export const BrokerDashboard = ({ loads, onLogout }) => {
  const [selectedLoad, setSelectedLoad] = useState(loads[0]);
  const [message, setMessage] = useState('');

  return (
    <div className="min-h-screen bg-warp-bg text-warp-text">
      <div className="border-b border-warp-border bg-warp-panel px-4 py-3 md:px-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black italic text-white">WARP-OUT</h1>
          <p className="text-xs text-warp-muted">Broker control center</p>
        </div>
        <Button variant="ghost" onClick={onLogout} className="text-sm">Exit</Button>
      </div>

      <div className="grid lg:grid-cols-[360px_1fr] min-h-[calc(100vh-65px)]">
        <aside className="border-r border-warp-border bg-warp-panel/50 p-4">
          <div className="relative mb-4">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-warp-muted" />
            <input
              className="w-full rounded-lg border border-warp-border bg-warp-panel py-2 pl-10 pr-3 text-sm text-white outline-none focus:border-warp-primary"
              placeholder="Search load, driver, phone"
            />
          </div>

          <div className="space-y-3">
            {loads.map((load) => (
              <button
                key={load.id}
                onClick={() => setSelectedLoad(load)}
                className={`w-full rounded-lg border p-4 text-left transition ${selectedLoad.id === load.id ? 'border-warp-primary bg-warp-primary/10' : 'border-warp-border bg-warp-panel hover:border-warp-muted'}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold text-white">{load.driverName}</div>
                    <div className="text-xs text-warp-muted">{load.company} - Load #{load.id}</div>
                  </div>
                  <StatusBadge status={load.status} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-warp-muted">
                  <span className="flex items-center gap-1"><Phone size={13} /> {load.driverPhone}</span>
                  <span className="flex items-center gap-1"><MapPin size={13} /> {load.distanceToDest} mi</span>
                </div>
              </button>
            ))}
          </div>
        </aside>

        <main className="p-4 md:p-6 overflow-y-auto">
          <div className="grid xl:grid-cols-[1fr_380px] gap-4">
            <section className="space-y-4">
              <div className="rounded-lg border border-warp-border bg-warp-panel p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold text-white">{selectedLoad.origin} to {selectedLoad.destination.name}</h2>
                    <p className="text-sm text-warp-muted">{selectedLoad.driverName} - {selectedLoad.truckNumber} - {selectedLoad.driverPhone}</p>
                  </div>
                  <StatusBadge status={selectedLoad.status} />
                </div>

                <div className="mt-5 grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
                  <Metric icon={<Navigation size={18} />} label="Tracking" value={`${selectedLoad.distanceToDest} mi away`} />
                  <Metric icon={<FileText size={18} />} label="Paperwork" value={selectedLoad.paperworkStatus} />
                  <Metric icon={<DollarSign size={18} />} label="Lumper" value={selectedLoad.lumperFee.status} />
                  <Metric icon={<MapPin size={18} />} label="Door" value={selectedLoad.dockAssignment?.doorNumber || 'Pending'} />
                </div>
              </div>

              <div className="rounded-lg border border-warp-border bg-warp-panel p-5">
                <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-warp-muted">Live Load Timeline</h3>
                <div className="space-y-3">
                  {selectedLoad.timeline.map((item) => (
                    <div key={item.label} className="flex gap-3">
                      <div className={`mt-1 h-3 w-3 rounded-full ${item.done ? 'bg-warp-success' : 'bg-warp-border'}`} />
                      <div>
                        <div className="font-semibold text-white">{item.label}</div>
                        <div className="text-sm text-warp-muted">{item.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="rounded-lg border border-warp-border bg-warp-panel p-5 flex flex-col min-h-[520px]">
              <h3 className="mb-4 flex items-center gap-2 font-bold text-white">
                <MessageSquare size={18} className="text-warp-primary" />
                Driver Messages
              </h3>
              <div className="flex-1 space-y-3">
                {selectedLoad.messages.map((msg) => (
                  <div key={msg.id} className={`rounded-lg p-3 text-sm ${msg.from === 'broker' ? 'ml-8 bg-warp-primary text-white' : 'mr-8 bg-warp-bg border border-warp-border text-warp-text'}`}>
                    {msg.text}
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                <input
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-warp-border bg-warp-bg px-3 py-2 text-sm text-white outline-none focus:border-warp-primary"
                  placeholder="Send update or request"
                />
                <Button icon={<Send size={16} />} className="px-4" onClick={() => setMessage('')}>Send</Button>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

const Metric = ({ icon, label, value }) => (
  <div className="rounded-lg border border-warp-border bg-warp-bg p-4">
    <div className="mb-2 flex items-center gap-2 text-warp-muted text-xs font-bold uppercase tracking-wide">
      {icon}
      {label}
    </div>
    <div className="text-lg font-bold text-white">{value}</div>
  </div>
);
