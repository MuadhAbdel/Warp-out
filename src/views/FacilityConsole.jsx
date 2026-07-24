import React, { useState } from 'react';
import { DoorOpen, FileSignature, DollarSign, Phone, Plus, CheckCircle } from 'lucide-react';
import { Button } from '../components/Button.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';

export const FacilityConsole = ({ loads, onLogout }) => {
  const [selectedLoad, setSelectedLoad] = useState(loads[0]);
  const [phoneRule, setPhoneRule] = useState('');

  return (
    <div className="min-h-screen bg-warp-bg text-warp-text">
      <div className="border-b border-warp-border bg-warp-panel px-4 py-3 md:px-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black italic text-white">WARP-OUT</h1>
          <p className="text-xs text-warp-muted">Shipper and receiver console</p>
        </div>
        <Button variant="ghost" onClick={onLogout} className="text-sm">Exit</Button>
      </div>

      <div className="p-4 md:p-6 grid xl:grid-cols-[1fr_420px] gap-4">
        <section className="space-y-4">
          <div className="rounded-lg border border-warp-border bg-warp-panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-2xl font-bold text-white">Facility Live Board</h2>
                <p className="text-sm text-warp-muted">Check-ins, dock doors, signatures, and fees in one queue.</p>
              </div>
              <Button icon={<Plus size={17} />}>Create Check-In</Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase tracking-wide text-warp-muted">
                  <tr className="border-b border-warp-border">
                    <th className="py-3 pr-4">Load</th>
                    <th className="py-3 pr-4">Driver</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Door</th>
                    <th className="py-3 pr-4">Paperwork</th>
                    <th className="py-3 pr-4">Lumper</th>
                  </tr>
                </thead>
                <tbody>
                  {loads.map((load) => (
                    <tr
                      key={load.id}
                      onClick={() => setSelectedLoad(load)}
                      className={`cursor-pointer border-b border-warp-border/70 ${selectedLoad.id === load.id ? 'bg-warp-primary/10' : 'hover:bg-warp-panel/80'}`}
                    >
                      <td className="py-4 pr-4 font-mono text-white">#{load.id}</td>
                      <td className="py-4 pr-4">
                        <div className="font-semibold text-white">{load.driverName}</div>
                        <div className="text-xs text-warp-muted">{load.driverPhone}</div>
                      </td>
                      <td className="py-4 pr-4"><StatusBadge status={load.status} /></td>
                      <td className="py-4 pr-4 font-bold text-white">{load.dockAssignment?.doorNumber || 'Auto queue'}</td>
                      <td className="py-4 pr-4 text-warp-muted">{load.paperworkStatus}</td>
                      <td className="py-4 pr-4 text-warp-muted">{load.lumperFee.amount ? `$${load.lumperFee.amount}` : 'None'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <WorkflowCard
              icon={<Phone size={20} />}
              title="Phone Number Check-In"
              body="Drivers get a text link from the broker or facility. Their phone number pulls the load, appointment, rules, and required paperwork."
            />
            <WorkflowCard
              icon={<DoorOpen size={20} />}
              title="Door Assignment"
              body="The receiver can assign a door manually or let rules suggest one based on load type, appointment time, and dock availability."
            />
            <WorkflowCard
              icon={<FileSignature size={20} />}
              title="Signed Paperwork"
              body="BOL, POD, seal photos, OS&D notes, and receiver signatures stay attached to the load for brokers and shippers."
            />
            <WorkflowCard
              icon={<DollarSign size={20} />}
              title="Lumper Fees"
              body="Facilities send lumper requests, drivers or brokers approve payment, and receipts return to the load record."
            />
          </div>
        </section>

        <aside className="rounded-lg border border-warp-border bg-warp-panel p-5 h-fit">
          <h3 className="text-lg font-bold text-white mb-1">Check-In Builder</h3>
          <p className="text-sm text-warp-muted mb-5">Set the process once, then send drivers a phone-based link.</p>

          <div className="space-y-3 mb-6">
            {['Verify phone number', 'Upload BOL or pickup number', 'Confirm trailer and seal', 'Show facility rules', 'Assign dock door', 'Capture signature'].map((step) => (
              <div key={step} className="flex items-center gap-3 rounded-lg border border-warp-border bg-warp-bg p-3">
                <CheckCircle size={18} className="text-warp-success" />
                <span className="text-sm text-white">{step}</span>
              </div>
            ))}
          </div>

          <label className="block text-xs font-bold uppercase tracking-wide text-warp-muted mb-2">Add custom rule</label>
          <div className="flex gap-2">
            <input
              value={phoneRule}
              onChange={(event) => setPhoneRule(event.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-warp-border bg-warp-bg px-3 py-2 text-sm text-white outline-none focus:border-warp-primary"
              placeholder="Example: no overnight parking"
            />
            <Button variant="secondary" className="px-4" onClick={() => setPhoneRule('')}>Add</Button>
          </div>
        </aside>
      </div>
    </div>
  );
};

const WorkflowCard = ({ icon, title, body }) => (
  <div className="rounded-lg border border-warp-border bg-warp-panel p-5">
    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-warp-border bg-warp-bg text-warp-primary">
      {icon}
    </div>
    <h3 className="font-bold text-white">{title}</h3>
    <p className="mt-2 text-sm leading-6 text-warp-muted">{body}</p>
  </div>
);
