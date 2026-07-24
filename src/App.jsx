import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  DoorOpen,
  FileSignature,
  FileText,
  Gauge,
  LogOut,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  RadioTower,
  Receipt,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Truck,
  Upload
} from 'lucide-react';
import { Button } from './components/Button.jsx';
import { StatusBadge } from './components/StatusBadge.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { LoadStatus } from './utils.js';
import {
  assignDoor as assignDoorRemote,
  backendReady,
  createLumperPaymentLink,
  sendDriverCheckInLink,
  sendLoadMessage,
  uploadLoadDocument
} from './services/warpApi.js';

const initialLoads = [
  {
    id: 'WO-12094',
    broker: 'Clear Freight Solutions',
    shipper: 'Riverside Foods',
    receiver: 'Central Hub A',
    facilityType: 'Receiver',
    driverName: 'Alex Mercer',
    driverPhone: '(555) 210-8820',
    carrier: 'Warp Logistics',
    truck: 'WO-882',
    trailer: 'TRL-4482',
    appointment: 'Today 10:30 AM',
    eta: 'At facility',
    milesOut: 0.1,
    status: LoadStatus.CHECKED_IN,
    door: '24-B',
    paperwork: 'Receiver signature needed',
    fee: { amount: 185, status: 'Broker approval needed' },
    messages: [
      { from: 'broker', text: 'You are cleared for phone check-in.' },
      { from: 'driver', text: 'Checked in. Backing into 24-B now.' }
    ],
    timeline: [
      ['SMS check-in link sent', true],
      ['Driver verified phone number', true],
      ['BOL uploaded', true],
      ['Arrived inside geofence', true],
      ['Door 24-B assigned', true],
      ['Receiver signature pending', false]
    ]
  },
  {
    id: 'WO-12095',
    broker: 'Clear Freight Solutions',
    shipper: 'Lakeview Packaging',
    receiver: 'North Dock Cold Storage',
    facilityType: 'Receiver',
    driverName: 'Sarah Connor',
    driverPhone: '(555) 991-0195',
    carrier: 'Cyberdyne Freight',
    truck: 'TX-991',
    trailer: 'TRL-7720',
    appointment: 'Today 12:00 PM',
    eta: '54 min',
    milesOut: 45.2,
    status: LoadStatus.EN_ROUTE,
    door: 'Auto queue',
    paperwork: 'BOL uploaded',
    fee: { amount: 0, status: 'No fee' },
    messages: [{ from: 'broker', text: 'Tracking is live. Receiver will send your door when you arrive.' }],
    timeline: [
      ['SMS check-in link sent', true],
      ['Driver verified phone number', true],
      ['Tracking started', true],
      ['Arrived inside geofence', false],
      ['Door assigned', false],
      ['Paperwork signed', false]
    ]
  },
  {
    id: 'WO-12096',
    broker: 'Clear Freight Solutions',
    shipper: 'Summit Beverage',
    receiver: 'Metro Grocery DC',
    facilityType: 'Shipper',
    driverName: 'John Carter',
    driverPhone: '(555) 001-0096',
    carrier: 'Continental Transport',
    truck: 'NY-001',
    trailer: 'TRL-1001',
    appointment: 'Today 1:45 PM',
    eta: 'At gate',
    milesOut: 0.2,
    status: LoadStatus.ARRIVED,
    door: '18-A',
    paperwork: 'Ready for e-signature',
    fee: { amount: 240, status: 'Payment link sent' },
    messages: [{ from: 'facility', text: 'Door 18-A is ready. Keep seal intact until clerk approval.' }],
    timeline: [
      ['SMS check-in link sent', true],
      ['Driver verified phone number', true],
      ['Arrived inside geofence', true],
      ['Door 18-A assigned', true],
      ['Lumper payment link sent', true],
      ['Signed POD pending', false]
    ]
  }
];

const navItems = [
  { id: 'overview', label: 'Overview', icon: <Gauge size={18} /> },
  { id: 'driver', label: 'Driver App', icon: <Smartphone size={18} /> },
  { id: 'broker', label: 'Broker Desk', icon: <RadioTower size={18} /> },
  { id: 'facility', label: 'Facility OS', icon: <Building2 size={18} /> },
  { id: 'paperwork', label: 'Paperwork', icon: <FileSignature size={18} /> },
  { id: 'fees', label: 'Lumper Fees', icon: <Receipt size={18} /> }
];

const DEMO_STORAGE_KEY = 'warp-out-demo-loads';

const getInitialLoads = () => {
  try {
    const storedLoads = window.localStorage.getItem(DEMO_STORAGE_KEY);
    return storedLoads ? JSON.parse(storedLoads) : initialLoads;
  } catch (_error) {
    return initialLoads;
  }
};

export default function App() {
  const [activeView, setActiveView] = useState('overview');
  const [loads, setLoads] = useState(getInitialLoads);
  const [selectedId, setSelectedId] = useState(initialLoads[0].id);
  const [notice, setNotice] = useState('');
  const selectedLoad = loads.find((load) => load.id === selectedId) || loads[0];

  useEffect(() => {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(loads));
  }, [loads]);

  const updateLoad = (id, updates) => {
    setLoads((current) => current.map((load) => (load.id === id ? { ...load, ...updates } : load)));
  };

  const resetDemo = () => {
    setLoads(initialLoads);
    setSelectedId(initialLoads[0].id);
    setNotice('Demo data reset.');
  };

  const createDemoLoad = () => {
    const nextNumber = 12094 + loads.length + 1;
    const newLoad = {
      ...initialLoads[1],
      id: `WO-${nextNumber}`,
      driverName: 'New Demo Driver',
      driverPhone: '(555) 404-2026',
      carrier: 'Demo Carrier',
      truck: `DM-${loads.length + 41}`,
      trailer: `TRL-${loads.length + 900}`,
      appointment: 'Today 3:30 PM',
      eta: 'Not checked in',
      milesOut: 86.4,
      status: LoadStatus.PENDING,
      door: 'Auto queue',
      paperwork: 'Waiting for driver check-in',
      fee: { amount: 0, status: 'No fee' },
      messages: [{ from: 'broker', text: 'Check-in link will be sent to this driver phone number.' }],
      timeline: [
        ['Load created', true],
        ['SMS check-in link pending', false],
        ['Driver verified phone number', false],
        ['Door assigned', false],
        ['Paperwork signed', false]
      ]
    };
    setLoads((current) => [newLoad, ...current]);
    setSelectedId(newLoad.id);
    setNotice(`Created demo load ${newLoad.id}.`);
  };

  const runAction = async (action, successMessage) => {
    const { data, error } = await action();
    if (error) {
      setNotice(error.message || 'Something went wrong.');
      return null;
    }
    setNotice(data?.message || successMessage);
    return data;
  };

  return (
    <div className="min-h-screen bg-warp-bg text-warp-text">
      <div className="grid min-h-screen lg:grid-cols-[260px_1fr]">
        <aside className="hidden border-r border-warp-border bg-warp-panel lg:flex lg:flex-col">
          <BrandBlock />
          <nav className="flex-1 space-y-1 p-3">
            {navItems.map((item) => (
              <NavButton key={item.id} item={item} active={activeView === item.id} onClick={() => setActiveView(item.id)} />
            ))}
          </nav>
          <div className="border-t border-warp-border p-4">
            <BackendStatus />
            <AccountBlock />
            <Button variant="ghost" fullWidth className="mt-3 text-sm" onClick={resetDemo}>Reset Demo</Button>
          </div>
        </aside>

        <main className="min-w-0">
          <MobileHeader activeView={activeView} setActiveView={setActiveView} />
          <div className="border-b border-warp-border bg-warp-panel/70 px-4 py-4 md:px-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl font-black tracking-tight text-white">{viewTitle(activeView)}</h1>
                <p className="text-sm text-warp-muted">{viewSubtitle(activeView)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  icon={<Phone size={16} />}
                  className="text-sm"
                  onClick={() => runAction(
                    () => sendDriverCheckInLink(selectedLoad.backendId || selectedLoad.id, selectedLoad.driverPhone),
                    `Check-in link sent to ${selectedLoad.driverPhone}.`
                  )}
                >
                  Send Driver Link
                </Button>
                <Button icon={<Plus size={16} />} className="text-sm" onClick={createDemoLoad}>Create Load</Button>
              </div>
            </div>
            {notice && (
              <div className="mt-3 rounded-lg border border-warp-border bg-warp-bg px-3 py-2 text-sm text-warp-muted">
                {notice} {!backendReady && 'Connect Supabase secrets to switch from demo mode to live mode.'}
              </div>
            )}
          </div>

          <div className="p-4 md:p-6">
            {activeView === 'overview' && <Overview loads={loads} selectedLoad={selectedLoad} setSelectedId={setSelectedId} setActiveView={setActiveView} />}
            {activeView === 'driver' && <DriverApp load={selectedLoad} updateLoad={updateLoad} runAction={runAction} />}
            {activeView === 'broker' && <BrokerDesk loads={loads} selectedLoad={selectedLoad} setSelectedId={setSelectedId} updateLoad={updateLoad} runAction={runAction} />}
            {activeView === 'facility' && <FacilityOS loads={loads} selectedLoad={selectedLoad} setSelectedId={setSelectedId} updateLoad={updateLoad} runAction={runAction} />}
            {activeView === 'paperwork' && <PaperworkCenter loads={loads} selectedLoad={selectedLoad} setSelectedId={setSelectedId} runAction={runAction} />}
            {activeView === 'fees' && <FeeCenter loads={loads} selectedLoad={selectedLoad} setSelectedId={setSelectedId} updateLoad={updateLoad} runAction={runAction} />}
          </div>
        </main>
      </div>
    </div>
  );
}

const BrandBlock = () => (
  <div className="border-b border-warp-border p-5">
    <div className="text-2xl font-black italic tracking-tight text-white">WARP<span className="text-warp-primary">-OUT</span></div>
    <p className="mt-1 text-xs text-warp-muted">Connected freight command system</p>
  </div>
);

const MobileHeader = ({ activeView, setActiveView }) => (
  <div className="border-b border-warp-border bg-warp-panel p-4 lg:hidden">
    <BrandBlock />
    <div className="mt-3 flex gap-2 overflow-x-auto">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setActiveView(item.id)}
          className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-bold ${activeView === item.id ? 'border-warp-primary bg-warp-primary text-white' : 'border-warp-border bg-warp-bg text-warp-muted'}`}
        >
          {item.icon}
          {item.label}
        </button>
      ))}
    </div>
  </div>
);

const NavButton = ({ item, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-bold transition ${active ? 'bg-warp-primary text-white' : 'text-warp-muted hover:bg-warp-bg hover:text-white'}`}
  >
    {item.icon}
    {item.label}
  </button>
);

const BackendStatus = () => (
  <div className="rounded-lg border border-warp-border bg-warp-bg p-3">
    <div className={`flex items-center gap-2 ${backendReady ? 'text-warp-success' : 'text-yellow-400'}`}>
      <ShieldCheck size={16} />
      <span className="text-xs font-bold uppercase tracking-wide">{backendReady ? 'Live backend ready' : 'Demo backend mode'}</span>
    </div>
    <p className="mt-2 text-xs leading-5 text-warp-muted">
      {backendReady
        ? 'Supabase is configured. Actions will call live backend services.'
        : 'No live keys yet. Actions simulate Supabase, Twilio, Stripe, and storage so the product can be demoed.'}
    </p>
  </div>
);

const AccountBlock = () => {
  const { backendReady, profile, signOut } = useAuth();
  if (!backendReady || !profile) return null;

  return (
    <div className="mt-3 rounded-lg border border-warp-border bg-warp-bg p-3">
      <div className="text-sm font-bold text-white">{profile.full_name}</div>
      <div className="text-xs text-warp-muted">{profile.role.replace('_', ' ')} &middot; {profile.organization?.name}</div>
      <div className="mt-2 truncate text-[11px] text-warp-muted" title="Share this with teammates to have them join your organization">
        Org ID: {profile.organization_id}
      </div>
      <button onClick={signOut} className="mt-2 flex items-center gap-1 text-xs font-bold text-warp-muted hover:text-white">
        <LogOut size={13} /> Sign out
      </button>
    </div>
  );
};

const Overview = ({ loads, selectedLoad, setSelectedId, setActiveView }) => {
  const activeCount = loads.length;
  const checkedIn = loads.filter((load) => load.status === LoadStatus.CHECKED_IN).length;
  const fees = loads.reduce((total, load) => total + load.fee.amount, 0);

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_390px]">
      <section className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric icon={<Truck size={19} />} label="Active loads" value={activeCount} />
          <Metric icon={<ClipboardCheck size={19} />} label="Checked in" value={checkedIn} />
          <Metric icon={<DoorOpen size={19} />} label="Doors open" value="7" />
          <Metric icon={<CreditCard size={19} />} label="Fees in motion" value={`$${fees}`} />
        </div>
        <DemoWalkthrough setActiveView={setActiveView} />
        <LoadBoard loads={loads} selectedId={selectedLoad.id} setSelectedId={setSelectedId} />
      </section>
      <LoadRecord load={selectedLoad} />
    </div>
  );
};

const DemoWalkthrough = ({ setActiveView }) => (
  <section className="rounded-lg border border-warp-border bg-warp-panel p-5">
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h2 className="text-xl font-black text-white">Demo flow</h2>
        <p className="mt-1 text-sm text-warp-muted">Use these screens to show the whole product without live accounts yet.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" icon={<Smartphone size={16} />} onClick={() => setActiveView('driver')}>Driver Check-In</Button>
        <Button variant="secondary" icon={<RadioTower size={16} />} onClick={() => setActiveView('broker')}>Broker Track</Button>
        <Button variant="secondary" icon={<DoorOpen size={16} />} onClick={() => setActiveView('facility')}>Assign Door</Button>
        <Button variant="secondary" icon={<Receipt size={16} />} onClick={() => setActiveView('fees')}>Lumper Fee</Button>
      </div>
    </div>
    <div className="mt-4 grid gap-3 md:grid-cols-4">
      {[
        ['1', 'Send phone check-in link'],
        ['2', 'Driver uploads/signs from phone'],
        ['3', 'Facility assigns door from board'],
        ['4', 'Broker tracks, messages, and pays fees']
      ].map(([number, label]) => (
        <div key={number} className="rounded-lg border border-warp-border bg-warp-bg p-3">
          <div className="text-lg font-black text-warp-primary">{number}</div>
          <div className="mt-1 text-sm font-bold text-white">{label}</div>
        </div>
      ))}
    </div>
  </section>
);

const DriverApp = ({ load, updateLoad, runAction }) => {
  const [phone, setPhone] = useState(load.driverPhone);
  const steps = [
    { label: 'Verify phone', done: phone.length > 8 },
    { label: 'Upload BOL', done: true },
    { label: 'Share location', done: true },
    { label: 'Receive door', done: load.door !== 'Auto queue' },
    { label: 'Sign documents', done: load.paperwork.toLowerCase().includes('signature') },
    { label: 'Clear fee', done: load.fee.amount === 0 || load.fee.status.toLowerCase().includes('paid') }
  ];

  return (
    <div className="grid gap-4 xl:grid-cols-[390px_1fr]">
      <section className="mx-auto w-full max-w-[390px] overflow-hidden rounded-[28px] border border-warp-border bg-black shadow-2xl">
        <div className="border-b border-warp-border bg-warp-panel px-5 py-4">
          <div className="text-lg font-black italic text-white">WARP<span className="text-warp-primary">-OUT</span></div>
          <p className="text-xs text-warp-muted">Driver phone check-in</p>
        </div>
        <div className="space-y-4 p-5">
          <div className="rounded-lg border border-warp-border bg-warp-panel p-4">
            <label className="text-xs font-bold uppercase tracking-wide text-warp-muted">Driver phone</label>
            <input value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-2 w-full rounded-lg border border-warp-border bg-warp-bg px-3 py-3 text-white outline-none focus:border-warp-primary" />
            <Button fullWidth className="mt-3" icon={<ArrowRight size={17} />}>Continue Check-In</Button>
          </div>

          <div className="rounded-lg border border-warp-border bg-warp-panel p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-warp-muted">Assigned Door</div>
                <div className="text-4xl font-black text-white">{load.door}</div>
              </div>
              <DoorOpen size={42} className="text-warp-primary" />
            </div>
            <p className="mt-3 text-sm text-warp-muted">Stay in your cab. Follow the app prompts and wait for dock confirmation.</p>
          </div>

          <div className="space-y-2">
            {steps.map((step) => (
              <div key={step.label} className="flex items-center gap-3 rounded-lg border border-warp-border bg-warp-panel p-3">
                {step.done ? <CheckCircle2 size={18} className="text-warp-success" /> : <AlertCircle size={18} className="text-yellow-400" />}
                <span className="text-sm font-semibold text-white">{step.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <ActionPanel
          title="Driver actions"
          body="This is the driver app experience: no waiting room, no walking to the guard shack, no calling around for a door."
          actions={[
            ['Upload document', <Upload size={16} />, () => runAction(
              () => uploadLoadDocument({
                loadId: load.backendId || load.id,
                documentType: 'bol',
                file: new File(['Demo BOL'], 'bol-demo.txt', { type: 'text/plain' })
              }),
              'BOL uploaded.'
            )],
            ['Open site map', <MapPin size={16} />, null],
            ['Sign POD', <FileSignature size={16} />, () => runAction(
              () => uploadLoadDocument({
                loadId: load.backendId || load.id,
                documentType: 'signature_packet',
                file: new File(['Demo signature packet'], 'signature-demo.txt', { type: 'text/plain' })
              }),
              'Signature packet saved.'
            )],
            ['Pay lumper', <CreditCard size={16} />, () => runAction(
              () => createLumperPaymentLink({ loadId: load.backendId || load.id, amountCents: load.fee.amount * 100 }),
              'Lumper payment link created.'
            )]
          ]}
        />
        <LoadRecord load={load} />
      </section>
    </div>
  );
};

const BrokerDesk = ({ loads, selectedLoad, setSelectedId, updateLoad, runAction }) => {
  const [message, setMessage] = useState('');

  const handleSend = async () => {
    if (!message.trim()) return;
    await runAction(
      () => sendLoadMessage({
        loadId: selectedLoad.backendId || selectedLoad.id,
        senderLabel: 'broker',
        body: message.trim()
      }),
      'Message sent.'
    );
    updateLoad(selectedLoad.id, {
      messages: [...selectedLoad.messages, { from: 'broker', text: message.trim() }]
    });
    setMessage('');
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_390px]">
      <LoadBoard loads={loads} selectedId={selectedLoad.id} setSelectedId={setSelectedId} />
      <section className="rounded-lg border border-warp-border bg-warp-panel p-5">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white"><MessageSquare size={18} className="text-warp-primary" /> Broker to Driver</h2>
        <div className="mt-4 min-h-[330px] space-y-3">
          {selectedLoad.messages.map((msg, index) => (
            <div key={`${msg.from}-${index}`} className={`rounded-lg p-3 text-sm ${msg.from === 'driver' ? 'mr-8 border border-warp-border bg-warp-bg' : 'ml-8 bg-warp-primary text-white'}`}>
              {msg.text}
            </div>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <input value={message} onChange={(event) => setMessage(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-warp-border bg-warp-bg px-3 py-2 text-white outline-none focus:border-warp-primary" placeholder="Message driver" />
          <Button icon={<Send size={16} />} onClick={handleSend}>Send</Button>
        </div>
      </section>
    </div>
  );
};

const FacilityOS = ({ loads, selectedLoad, setSelectedId, updateLoad, runAction }) => (
  <div className="grid gap-4 xl:grid-cols-[1fr_390px]">
    <LoadBoard loads={loads} selectedId={selectedLoad.id} setSelectedId={setSelectedId} />
    <section className="rounded-lg border border-warp-border bg-warp-panel p-5">
      <h2 className="flex items-center gap-2 text-lg font-bold text-white"><DoorOpen size={18} className="text-warp-primary" /> Dock Control</h2>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {['18-A', '22-C', '24-B', '31-D'].map((door) => (
          <button
            key={door}
            onClick={async () => {
              await runAction(
                () => assignDoorRemote({ loadId: selectedLoad.backendId || selectedLoad.id, doorId: selectedLoad.backendDoorId || door }),
                `Door ${door} assigned.`
              );
              updateLoad(selectedLoad.id, { door, status: LoadStatus.CHECKED_IN });
            }}
            className={`rounded-lg border p-4 text-left ${selectedLoad.door === door ? 'border-warp-primary bg-warp-primary/10' : 'border-warp-border bg-warp-bg hover:border-warp-muted'}`}
          >
            <div className="text-2xl font-black text-white">{door}</div>
            <div className="text-xs text-warp-muted">Available door</div>
          </button>
        ))}
      </div>
      <ActionPanel
        title="Facility workflow"
        body="Create reusable check-in steps by facility, customer, or load type."
        actions={[
          ['Request signature', <FileSignature size={16} />, () => runAction(
            () => uploadLoadDocument({
              loadId: selectedLoad.backendId || selectedLoad.id,
              documentType: 'signature_packet',
              file: new File(['Receiver signature requested'], 'signature-request.txt', { type: 'text/plain' })
            }),
            'Signature request saved.'
          )],
          ['Request lumper', <Receipt size={16} />, () => runAction(
            () => createLumperPaymentLink({ loadId: selectedLoad.backendId || selectedLoad.id, amountCents: Math.max(selectedLoad.fee.amount, 150) * 100 }),
            'Lumper request sent.'
          )],
          ['Release driver', <CheckCircle2 size={16} />, () => {
            updateLoad(selectedLoad.id, { status: LoadStatus.UNLOADED, paperwork: 'Released with signed POD' });
            return Promise.resolve({ data: { message: 'Driver released in demo board.' }, error: null });
          }]
        ]}
      />
    </section>
  </div>
);

const PaperworkCenter = ({ loads, selectedLoad, setSelectedId, runAction }) => (
  <div className="grid gap-4 xl:grid-cols-[1fr_390px]">
    <LoadBoard loads={loads} selectedId={selectedLoad.id} setSelectedId={setSelectedId} />
    <section className="rounded-lg border border-warp-border bg-warp-panel p-5">
      <h2 className="flex items-center gap-2 text-lg font-bold text-white"><FileSignature size={18} className="text-warp-primary" /> Document Packet</h2>
      {['BOL uploaded', 'Seal photo uploaded', selectedLoad.paperwork, 'POD will auto-generate after signature'].map((item) => (
        <div key={item} className="mt-3 flex items-center gap-3 rounded-lg border border-warp-border bg-warp-bg p-3">
          <FileText size={18} className="text-warp-success" />
          <span className="text-sm text-white">{item}</span>
        </div>
      ))}
      <Button
        fullWidth
        className="mt-4"
        icon={<FileSignature size={16} />}
        onClick={() => runAction(
          () => uploadLoadDocument({
            loadId: selectedLoad.backendId || selectedLoad.id,
            documentType: 'signature_packet',
            file: new File(['Signed POD demo'], 'signed-pod-demo.txt', { type: 'text/plain' })
          }),
          'E-sign packet attached.'
        )}
      >
        Open E-Sign Packet
      </Button>
    </section>
  </div>
);

const FeeCenter = ({ loads, selectedLoad, setSelectedId, updateLoad, runAction }) => (
  <div className="grid gap-4 xl:grid-cols-[1fr_390px]">
    <LoadBoard loads={loads} selectedId={selectedLoad.id} setSelectedId={setSelectedId} />
    <section className="rounded-lg border border-warp-border bg-warp-panel p-5">
      <h2 className="flex items-center gap-2 text-lg font-bold text-white"><Receipt size={18} className="text-warp-primary" /> Lumper Fee</h2>
      <div className="mt-4 rounded-lg border border-warp-border bg-warp-bg p-5">
        <div className="text-xs font-bold uppercase tracking-wide text-warp-muted">Amount</div>
        <div className="mt-1 text-5xl font-black text-white">${selectedLoad.fee.amount}</div>
        <p className="mt-2 text-sm text-warp-muted">{selectedLoad.fee.status}</p>
      </div>
      <div className="mt-4 grid gap-2">
        <Button icon={<CreditCard size={16} />} onClick={() => {
          updateLoad(selectedLoad.id, { fee: { ...selectedLoad.fee, status: 'Paid and receipt attached' } });
        }}>Mark Paid</Button>
        <Button
          variant="secondary"
          icon={<Send size={16} />}
          onClick={() => runAction(
            () => createLumperPaymentLink({ loadId: selectedLoad.backendId || selectedLoad.id, amountCents: selectedLoad.fee.amount * 100 }),
            'Payment link sent.'
          )}
        >
          Send Payment Link
        </Button>
      </div>
    </section>
  </div>
);

const LoadBoard = ({ loads, selectedId, setSelectedId }) => (
  <section className="rounded-lg border border-warp-border bg-warp-panel p-4">
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h2 className="text-lg font-bold text-white">Unified Load Board</h2>
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-warp-muted" />
        <input className="w-full rounded-lg border border-warp-border bg-warp-bg py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-warp-primary sm:w-64" placeholder="Search load or phone" />
      </div>
    </div>
    <div className="space-y-3">
      {loads.map((load) => (
        <button key={load.id} onClick={() => setSelectedId(load.id)} className={`w-full rounded-lg border p-4 text-left transition ${selectedId === load.id ? 'border-warp-primary bg-warp-primary/10' : 'border-warp-border bg-warp-bg hover:border-warp-muted'}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="font-bold text-white">{load.id} - {load.driverName}</div>
              <div className="text-xs text-warp-muted">{load.shipper} to {load.receiver}</div>
            </div>
            <StatusBadge status={load.status} />
          </div>
          <div className="mt-3 grid gap-2 text-xs text-warp-muted sm:grid-cols-4">
            <span>{load.driverPhone}</span>
            <span>{load.eta}</span>
            <span>Door: {load.door}</span>
            <span>{load.paperwork}</span>
          </div>
        </button>
      ))}
    </div>
  </section>
);

const LoadRecord = ({ load }) => (
  <aside className="rounded-lg border border-warp-border bg-warp-panel p-5">
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 className="text-xl font-bold text-white">{load.id}</h2>
        <p className="text-sm text-warp-muted">{load.shipper} to {load.receiver}</p>
      </div>
      <StatusBadge status={load.status} />
    </div>
    <div className="mt-5 grid grid-cols-2 gap-3">
      <RecordItem label="Driver" value={load.driverName} />
      <RecordItem label="Phone" value={load.driverPhone} />
      <RecordItem label="Truck" value={load.truck} />
      <RecordItem label="Trailer" value={load.trailer} />
      <RecordItem label="ETA" value={load.eta} />
      <RecordItem label="Door" value={load.door} />
      <RecordItem label="Paperwork" value={load.paperwork} />
      <RecordItem label="Lumper" value={load.fee.status} />
    </div>
    <div className="mt-5">
      <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-warp-muted">Load timeline</h3>
      <div className="space-y-3">
        {load.timeline.map(([label, done]) => (
          <div key={label} className="flex gap-3">
            <div className={`mt-1 h-3 w-3 rounded-full ${done ? 'bg-warp-success' : 'bg-warp-border'}`} />
            <span className={done ? 'text-white' : 'text-warp-muted'}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  </aside>
);

const Metric = ({ icon, label, value }) => (
  <div className="rounded-lg border border-warp-border bg-warp-panel p-4">
    <div className="mb-3 text-warp-primary">{icon}</div>
    <div className="text-3xl font-black text-white">{value}</div>
    <div className="text-xs font-bold uppercase tracking-wide text-warp-muted">{label}</div>
  </div>
);

const RecordItem = ({ label, value }) => (
  <div className="rounded-lg border border-warp-border bg-warp-bg p-3">
    <div className="text-[11px] font-bold uppercase tracking-wide text-warp-muted">{label}</div>
    <div className="mt-1 text-sm font-bold text-white">{value}</div>
  </div>
);

const ActionPanel = ({ title, body, actions }) => (
  <div className="mt-4 rounded-lg border border-warp-border bg-warp-panel p-5">
    <h3 className="font-bold text-white">{title}</h3>
    <p className="mt-2 text-sm leading-6 text-warp-muted">{body}</p>
    <div className="mt-4 flex flex-wrap gap-2">
      {actions.map(([label, icon, onClick]) => (
        <Button key={label} variant="secondary" icon={icon} className="text-sm" onClick={onClick || undefined}>{label}</Button>
      ))}
    </div>
  </div>
);

const viewTitle = (view) => ({
  overview: 'Warp-Out Command Center',
  driver: 'Driver Phone App',
  broker: 'Broker Desk',
  facility: 'Facility Operating System',
  paperwork: 'Paperwork and Signatures',
  fees: 'Lumper Fee Center'
}[view]);

const viewSubtitle = (view) => ({
  overview: 'One shared load record for drivers, brokers, shippers, and receivers.',
  driver: 'Fast phone-number check-in without the driver leaving the cab.',
  broker: 'Track drivers, send messages, approve fees, and keep customers updated.',
  facility: 'Manage inbound/outbound check-ins, dock doors, rules, and releases.',
  paperwork: 'Upload, sign, and attach every document to the load.',
  fees: 'Request, approve, pay, and store lumper receipts.'
}[view]);
