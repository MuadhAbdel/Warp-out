import React, { useState } from 'react';
import { Building2, LogOut, Users } from 'lucide-react';
import { Button } from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { createOrganizationAndProfile, joinOrganization } from '../services/warpApi.js';

const ROLES = [
  { value: 'driver', label: 'Driver' },
  { value: 'broker', label: 'Broker' },
  { value: 'shipper', label: 'Shipper' },
  { value: 'receiver', label: 'Receiver' },
  { value: 'facility_admin', label: 'Facility Admin' }
];

const ORG_KINDS = [
  { value: 'brokerage', label: 'Brokerage' },
  { value: 'carrier', label: 'Carrier' },
  { value: 'shipper', label: 'Shipper' },
  { value: 'receiver', label: 'Receiver' },
  { value: 'facility', label: 'Facility' }
];

export const OnboardingScreen = () => {
  const { refreshProfile, signOut } = useAuth();
  const [mode, setMode] = useState('create');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState(ROLES[1].value);
  const [orgName, setOrgName] = useState('');
  const [orgKind, setOrgKind] = useState(ORG_KINDS[0].value);
  const [organizationId, setOrganizationId] = useState('');
  const [notice, setNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setNotice('');
    setIsLoading(true);

    const { error } = mode === 'create'
      ? await createOrganizationAndProfile({ orgName, orgKind, role, fullName, phone })
      : await joinOrganization({ organizationId, role, fullName, phone });

    setIsLoading(false);

    if (error) {
      setNotice(error.message);
      return;
    }

    await refreshProfile();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-warp-bg px-4">
      <div className="w-full max-w-md rounded-lg border border-warp-border bg-warp-panel p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-black text-white">Set up your organization</h1>
            <p className="mt-1 text-sm text-warp-muted">One more step before you reach the load board.</p>
          </div>
          <button type="button" onClick={signOut} className="flex items-center gap-1 text-xs font-bold text-warp-muted hover:text-white">
            <LogOut size={14} /> Sign out
          </button>
        </div>

        <div className="mt-5 flex rounded-lg border border-warp-border bg-warp-bg p-1">
          {[
            { value: 'create', label: 'Create Organization', icon: <Building2 size={14} /> },
            { value: 'join', label: 'Join Existing', icon: <Users size={14} /> }
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => { setMode(option.value); setNotice(''); }}
              className={`flex flex-1 items-center justify-center gap-2 rounded-md py-2 text-sm font-bold transition ${mode === option.value ? 'bg-warp-primary text-white' : 'text-warp-muted'}`}
            >
              {option.icon}
              {option.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name">
              <input required value={fullName} onChange={(event) => setFullName(event.target.value)} className="w-full bg-transparent text-white outline-none" placeholder="Jordan Lee" />
            </Field>
            <Field label="Phone (optional)">
              <input value={phone} onChange={(event) => setPhone(event.target.value)} className="w-full bg-transparent text-white outline-none" placeholder="(555) 010-0100" />
            </Field>
          </div>

          <Field label="Your role">
            <select value={role} onChange={(event) => setRole(event.target.value)} className="w-full bg-transparent text-white outline-none">
              {ROLES.map((option) => (
                <option key={option.value} value={option.value} className="bg-warp-panel">{option.label}</option>
              ))}
            </select>
          </Field>

          {mode === 'create' ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Organization name">
                <input required value={orgName} onChange={(event) => setOrgName(event.target.value)} className="w-full bg-transparent text-white outline-none" placeholder="Clear Freight Solutions" />
              </Field>
              <Field label="Organization type">
                <select value={orgKind} onChange={(event) => setOrgKind(event.target.value)} className="w-full bg-transparent text-white outline-none">
                  {ORG_KINDS.map((option) => (
                    <option key={option.value} value={option.value} className="bg-warp-panel">{option.label}</option>
                  ))}
                </select>
              </Field>
            </div>
          ) : (
            <Field label="Organization ID">
              <input required value={organizationId} onChange={(event) => setOrganizationId(event.target.value)} className="w-full bg-transparent text-white outline-none" placeholder="Ask a teammate for their organization ID" />
            </Field>
          )}

          {notice && (
            <div className="rounded-lg border border-warp-border bg-warp-bg px-3 py-2 text-sm text-warp-muted">{notice}</div>
          )}

          <Button type="submit" fullWidth isLoading={isLoading}>
            {mode === 'create' ? 'Create Organization' : 'Join Organization'}
          </Button>
        </form>
      </div>
    </div>
  );
};

const Field = ({ label, children }) => (
  <label className="block">
    <span className="text-xs font-bold uppercase tracking-wide text-warp-muted">{label}</span>
    <div className="mt-2 rounded-lg border border-warp-border bg-warp-bg px-3 py-3">{children}</div>
  </label>
);
