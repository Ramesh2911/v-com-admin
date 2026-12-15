import { useCallback, useEffect, useState } from 'react';
import {
  Stethoscope, Plus, Pencil, Trash2, SearchX, PhoneCall, Star, Clock,
  Wifi, WifiOff, CalendarClock, Wallet,
} from 'lucide-react';
import DataTable from 'react-data-table-component';
import { doctorsApi } from '../../api/endpoints';
import { getError } from '../../api/client';
import {
  Card, Button, EmptyState, SearchInput, useToast, Modal, Input, Textarea, Select,
  Badge, ConfirmDialog, StatCard, Tabs, Avatar,
} from '../../components/ui';

const tableStyles = {
  headCells: {
    style: {
      fontSize: '11px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase',
      color: '#64748b', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', minHeight: '44px',
    },
  },
  cells: { style: { fontSize: '14px', paddingTop: '12px', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9', color: '#0f172a' } },
  rows: { style: { minHeight: '60px', '&:hover': { backgroundColor: 'rgba(16,185,129,0.05)' } } },
  table: { style: { fontFamily: 'inherit' } },
};

const DAYS = [
  { v: 0, l: 'Sun' }, { v: 1, l: 'Mon' }, { v: 2, l: 'Tue' },
  { v: 3, l: 'Wed' }, { v: 4, l: 'Thu' }, { v: 5, l: 'Fri' }, { v: 6, l: 'Sat' },
];

const emptyForm = {
  name: '', specialisation: '', qualifications: '', phone: '',
  experience_years: 0, affiliation: '', languages: '', locations: '',
  bio: '', photo_url: '', consent_to_share: 0, is_active: 1, is_online: 0,
};

const fmtDays = (d) => {
  if (!d) return 'Daily';
  const parts = String(d).split(',').map(Number);
  if (parts.length === 7) return 'Daily';
  return parts.map((n) => DAYS.find((x) => x.v === n)?.l || n).join(', ');
};

const fmtDate = (x) => {
  if (!x) return '—';
  try {
    return new Date(x).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return String(x);
  }
};

export default function Doctors() {
  const toast = useToast();
  const [tab, setTab] = useState('doctors');

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');

  const [modal, setModal] = useState(null); // {} = create, {id} = edit
  const [form, setForm] = useState(emptyForm);
  const [del, setDel] = useState(null);
  const [saving, setSaving] = useState(false);

  const [avail, setAvail] = useState(null); // {id, name, days: [], from, to}
  const [savingAvail, setSavingAvail] = useState(false);

  const [payments, setPayments] = useState([]);
  const [payLoading, setPayLoading] = useState(false);
  const [payStatus, setPayStatus] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    doctorsApi
      .list({ limit: 100 })
      .then((r) => setItems(r.data?.data?.items || []))
      .catch((e) => toast.error(getError(e)))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadPayments = useCallback(() => {
    setPayLoading(true);
    doctorsApi
      .payments({ limit: 100, ...(payStatus ? { status: payStatus } : {}) })
      .then((r) => setPayments(r.data?.data?.items || []))
      .catch((e) => toast.error(getError(e)))
      .finally(() => setPayLoading(false));
  }, [payStatus]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(load, [load]);
  useEffect(() => { if (tab === 'payments') loadPayments(); }, [tab, loadPayments]);

  // ---------- Doctors CRUD ----------
  const openCreate = () => { setForm(emptyForm); setModal({}); };
  const openEdit = (d) => {
    setForm({
      name: d.name || '',
      specialisation: d.specialisation || '',
      qualifications: d.qualifications || '',
      phone: d.phone || '',
      experience_years: d.experience_years || 0,
      affiliation: d.affiliation || '',
      languages: d.languages || '',
      locations: d.locations || '',
      bio: d.bio || '',
      photo_url: d.photo_url || '',
      consent_to_share: d.consent_to_share ? 1 : 0,
      is_active: d.is_active ? 1 : 0,
      is_online: d.is_online ? 1 : 0,
    });
    setModal({ id: d.id });
  };

  const save = async () => {
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    if (!form.specialisation.trim()) { toast.error('Specialisation is required'); return; }
    if (!form.qualifications.trim()) { toast.error('Qualifications are required'); return; }
    if (!form.phone.trim()) { toast.error('Phone is required'); return; }
    setSaving(true);
    try {
      const body = {
        name: form.name.trim(),
        specialisation: form.specialisation.trim(),
        qualifications: form.qualifications.trim(),
        phone: form.phone.trim(),
        experience_years: Number(form.experience_years) || 0,
        affiliation: form.affiliation.trim() || null,
        languages: form.languages.trim() || null,
        locations: form.locations.trim() || null,
        bio: form.bio.trim() || null,
        photo_url: form.photo_url.trim() || null,
        consent_to_share: form.consent_to_share,
        is_active: form.is_active,
        is_online: form.is_online,
      };
      if (modal?.id) { await doctorsApi.update(modal.id, body); toast.success('Doctor updated'); }
      else { await doctorsApi.create(body); toast.success('Doctor created'); }
      setModal(null);
      load();
    } catch (e) { toast.error(getError(e)); } finally { setSaving(false); }
  };

  const remove = async () => {
    setSaving(true);
    try {
      await doctorsApi.remove(del.id);
      toast.success('Doctor deactivated');
      setDel(null);
      load();
    } catch (e) { toast.error(getError(e)); setDel(null); } finally { setSaving(false); }
  };

  const toggleOnline = async (d) => {
    try {
      await doctorsApi.setStatus(d.id, !d.is_online);
      toast.success(d.is_online ? `${d.name} set offline` : `${d.name} is now online`);
      setItems((prev) => prev.map((x) => (x.id === d.id ? { ...x, is_online: d.is_online ? 0 : 1 } : x)));
    } catch (e) { toast.error(getError(e)); }
  };

  // ---------- Availability ----------
  const openAvail = (d) => {
    setAvail({
      id: d.id,
      name: d.name,
      days: d.available_days ? String(d.available_days).split(',').filter(Boolean).map(Number) : [0, 1, 2, 3, 4, 5, 6],
      from: d.available_from || '',
      to: d.available_to || '',
    });
  };

  const saveAvail = async () => {
    setSavingAvail(true);
    try {
      const days = [...avail.days].sort().join(',');
      await doctorsApi.setAvailability(avail.id, {
        available_days: days || null,
        available_from: avail.from || null,
        available_to: avail.to || null,
      });
      toast.success('Availability updated');
      setAvail(null);
      load();
    } catch (e) { toast.error(getError(e)); } finally { setSavingAvail(false); }
  };

  const toggleAvailDay = (v) =>
    setAvail((a) => ({
      ...a,
      days: a.days.includes(v) ? a.days.filter((x) => x !== v) : [...a.days, v],
    }));

  // ---------- Filtering ----------
  const sq = q.toLowerCase();
  const filtered = items.filter(
    (d) =>
      !sq ||
      (d.name || '').toLowerCase().includes(sq) ||
      (d.specialisation || '').toLowerCase().includes(sq) ||
      (d.affiliation || '').toLowerCase().includes(sq)
  );

  const onlineCount = items.filter((d) => d.is_online).length;
  const activeCount = items.filter((d) => d.is_active).length;

  // ---------- Columns ----------
  const columns = [
    {
      name: 'Doctor', minWidth: '230px', sortable: true, selector: (d) => d.name,
      cell: (d) => (
        <div className="flex items-center gap-3 py-1">
          <Avatar name={d.name} src={d.photo_url || undefined} size="md" />
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-800 truncate">{d.name}</p>
            <p className="text-xs text-brand-600 font-semibold truncate">{d.specialisation}</p>
          </div>
        </div>
      ),
    },
    {
      name: 'Contact', minWidth: '150px',
      cell: (d) => (
        <a href={`tel:${d.phone}`} className="text-sm font-semibold text-slate-600 hover:text-brand-600 hover:underline flex items-center gap-1.5">
          <PhoneCall className="w-3.5 h-3.5" /> {d.phone}
        </a>
      ),
    },
    {
      name: 'Experience', width: '110px', sortable: true, selector: (d) => d.experience_years || 0,
      cell: (d) => <span className="text-sm font-semibold text-slate-600">{d.experience_years || 0}+ yrs</span>,
    },
    {
      name: 'Rating', width: '100px', sortable: true, selector: (d) => d.rating_avg || 0,
      cell: (d) => (
        <span className="flex items-center gap-1 text-sm font-bold text-amber-600">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          {(d.rating_avg || 0).toFixed(1)}
          <span className="text-xs font-medium text-slate-400">({d.rating_count || 0})</span>
        </span>
      ),
    },
    {
      name: 'Availability', minWidth: '190px',
      cell: (d) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <CalendarClock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="font-semibold">{fmtDays(d.available_days)}</span>
          {d.available_from && d.available_to && (
            <span className="text-slate-400">· {d.available_from}–{d.available_to}</span>
          )}
        </div>
      ),
    },
    {
      name: 'Online', width: '100px',
      cell: (d) => (
        <button onClick={() => toggleOnline(d)} title="Click to toggle" className="focus:outline-none">
          <Badge tone={d.is_online ? 'emerald' : 'slate'} dot className="font-bold cursor-pointer">
            {d.is_online ? 'online' : 'offline'}
          </Badge>
        </button>
      ),
    },
    {
      name: 'Status', width: '90px',
      cell: (d) => <Badge tone={d.is_active ? 'brand' : 'rose'} className="font-bold">{d.is_active ? 'active' : 'off'}</Badge>,
    },
    {
      name: '', right: true, width: '140px', ignoreRowClick: true, allowOverflow: true, button: true,
      cell: (d) => (
        <div className="flex justify-end gap-1">
          <Button size="icon" variant="ghost" title="Availability" onClick={() => openAvail(d)}><Clock className="w-4 h-4" /></Button>
          <Button size="icon" variant="ghost" title="Edit" onClick={() => openEdit(d)}><Pencil className="w-4 h-4" /></Button>
          <Button size="icon" variant="ghost" title="Deactivate" onClick={() => setDel(d)}><Trash2 className="w-4 h-4" /></Button>
        </div>
      ),
    },
  ];

  const payColumns = [
    {
      name: 'Order ID', minWidth: '220px',
      cell: (p) => <span className="text-xs font-mono font-semibold text-slate-500">{p.order_id}</span>,
    },
    {
      name: 'Doctor', minWidth: '160px',
      cell: (p) => <span className="text-sm font-bold text-slate-800">{p.doctor_name || `#${p.doctor_id}`}</span>,
    },
    {
      name: 'Customer', minWidth: '170px',
      cell: (p) => (
        <div>
          <p className="text-sm font-semibold text-slate-700">{p.user_name || `User #${p.user_id}`}</p>
          <p className="text-xs text-slate-400">{p.user_phone || ''}</p>
        </div>
      ),
    },
    {
      name: 'Amount', width: '140px', sortable: true, selector: (p) => p.total_amount || 0,
      cell: (p) => (
        <div>
          <p className="text-sm font-extrabold text-slate-800">₹{Number(p.total_amount || 0).toFixed(0)}</p>
          <p className="text-[11px] text-slate-400">₹{Number(p.base_amount || 0).toFixed(0)} + ₹{Number(p.gst_amount || 0).toFixed(0)} GST</p>
        </div>
      ),
    },
    {
      name: 'Status', width: '120px',
      cell: (p) => {
        const s = (p.status || '').toLowerCase();
        const tone = s === 'paid' ? 'emerald' : s === 'pending' ? 'violet' : s === 'failed' ? 'rose' : s === 'refunded' ? 'brand' : 'slate';
        return <Badge tone={tone} dot className="font-bold">{p.status || '—'}</Badge>;
      },
    },
    {
      name: 'Created', minWidth: '160px', sortable: true, selector: (p) => p.created_at || '',
      cell: (p) => <span className="text-xs text-slate-500">{fmtDate(p.created_at)}</span>,
    },
  ];

  const payTotal = payments.reduce((s, p) => s + Number(p.total_amount || 0), 0);

  return (
    <>
      {/* Header */}
      <div className="mb-6 animate-fade-up flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-14 rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 shadow-lg shadow-brand-500/30 flex items-center justify-center shrink-0">
            <Stethoscope className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold text-brand-600 uppercase tracking-wider">Special service</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Consult a Doctor</h1>
            <p className="text-sm text-slate-500 mt-0.5">Doctors, availability & unlock payments for the customer app</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => (tab === 'payments' ? loadPayments() : load())}>Refresh</Button>
          <Button icon={Plus} onClick={openCreate}>Add doctor</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Stethoscope} label="Total Doctors" value={items.length} tone="brand" delay="0ms" />
        <StatCard icon={Wifi} label="Online Now" value={onlineCount} tone="emerald" delay="60ms" />
        <StatCard icon={WifiOff} label="Offline" value={items.length - onlineCount} tone="violet" delay="120ms" />
        <StatCard icon={Wallet} label="Payments" value={payments.length} tone="cyan" delay="180ms" sub={`₹${payTotal.toFixed(0)} collected`} />
      </div>

      {/* Tabs */}
      <div className="mb-4 animate-fade-up">
        <Tabs
          tabs={[
            { value: 'doctors', label: 'Doctors', count: items.length },
            { value: 'payments', label: 'Payments', count: payments.length },
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>

      {tab === 'doctors' ? (
        <Card className="animate-fade-up overflow-hidden">
          {loading ? (
            <div className="p-4 space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}</div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={Stethoscope}
              title="No doctors yet"
              message="Add doctors so customers can consult them from the app."
              action={<Button icon={Plus} onClick={openCreate}>Add doctor</Button>}
            />
          ) : (
            <DataTable
              columns={columns}
              data={filtered}
              pagination
              paginationPerPage={10}
              paginationRowsPerPageOptions={[10, 25]}
              highlightOnHover
              subHeader
              subHeaderComponent={
                <div className="flex w-full items-center justify-between gap-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{filtered.length} of {items.length} shown</p>
                  <SearchInput value={q} onChange={setQ} placeholder="Search name, spec, hospital…" className="w-full sm:w-64" />
                </div>
              }
              noDataComponent={<div className="py-12 text-center"><p className="text-sm font-semibold text-slate-500">No matches</p></div>}
              customStyles={tableStyles}
            />
          )}
        </Card>
      ) : (
        <Card className="animate-fade-up overflow-hidden">
          <div className="px-4 pt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{payments.length} payments · ₹{payTotal.toFixed(0)} total</p>
            <select
              value={payStatus}
              onChange={(e) => setPayStatus(e.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">All statuses</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
          {payLoading ? (
            <div className="p-4 space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}</div>
          ) : payments.length === 0 ? (
            <EmptyState icon={Wallet} title="No payments" message="Unlock payments made by customers will appear here." />
          ) : (
            <DataTable
              columns={payColumns}
              data={payments}
              pagination
              paginationPerPage={10}
              paginationRowsPerPageOptions={[10, 25]}
              highlightOnHover
              noDataComponent={<div className="py-12 text-center"><p className="text-sm font-semibold text-slate-500">No payments match</p></div>}
              customStyles={tableStyles}
            />
          )}
        </Card>
      )}

      {/* Create / Edit modal */}
      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal?.id ? 'Edit doctor' : 'Add doctor'}
        subtitle={modal?.id ? `Doctor #${modal.id}` : 'New doctor for the Consult service'}
        size="lg"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Full name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Dr. A. Sharma" maxLength={120} />
          <Input label="Specialisation" required value={form.specialisation} onChange={(e) => setForm((f) => ({ ...f, specialisation: e.target.value }))} placeholder="e.g. General Physician" maxLength={120} />
          <Input label="Qualifications" required value={form.qualifications} onChange={(e) => setForm((f) => ({ ...f, qualifications: e.target.value }))} placeholder="e.g. MBBS, MD" maxLength={200} />
          <Input label="Phone" required value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="10-15 digits" maxLength={20} />
          <Input label="Experience (years)" type="number" min="0" value={form.experience_years} onChange={(e) => setForm((f) => ({ ...f, experience_years: e.target.value }))} />
          <Input label="Hospital / Affiliation" value={form.affiliation} onChange={(e) => setForm((f) => ({ ...f, affiliation: e.target.value }))} placeholder="e.g. City Care Hospital" maxLength={200} />
          <Input label="Languages" value={form.languages} onChange={(e) => setForm((f) => ({ ...f, languages: e.target.value }))} placeholder="Comma separated, e.g. English, Hindi" maxLength={300} />
          <Input label="Locations" value={form.locations} onChange={(e) => setForm((f) => ({ ...f, locations: e.target.value }))} placeholder="Comma separated, e.g. Hyderabad" maxLength={300} />
          <Input label="Photo URL" value={form.photo_url} onChange={(e) => setForm((f) => ({ ...f, photo_url: e.target.value }))} placeholder="https://…" maxLength={500} className="sm:col-span-2" />
          <Textarea label="Bio" value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} rows={3} placeholder="Short introduction shown on the profile" className="sm:col-span-2" />
          <Select label="Share phone after payment" value={String(form.consent_to_share)} onChange={(e) => setForm((f) => ({ ...f, consent_to_share: Number(e.target.value) }))}>
            <option value="1">Yes — reveal number on unlock</option>
            <option value="0">No — number stays masked</option>
          </Select>
          <Select label="Status" value={String(form.is_active)} onChange={(e) => setForm((f) => ({ ...f, is_active: Number(e.target.value) }))}>
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </Select>
          <Select label="Online / Offline" value={String(form.is_online)} onChange={(e) => setForm((f) => ({ ...f, is_online: Number(e.target.value) }))}>
            <option value="1">Online (accepting calls)</option>
            <option value="0">Offline</option>
          </Select>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
          <Button onClick={save} loading={saving}>{modal?.id ? 'Save changes' : 'Create doctor'}</Button>
        </div>
      </Modal>

      {/* Availability modal */}
      <Modal
        open={!!avail}
        onClose={() => setAvail(null)}
        title="Availability"
        subtitle={avail?.name}
        size="sm"
        icon={CalendarClock}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Available days</label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d) => {
                const on = avail?.days?.includes(d.v);
                return (
                  <button
                    key={d.v}
                    type="button"
                    onClick={() => toggleAvailDay(d.v)}
                    className={
                      on
                        ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-brand-600 text-white shadow-sm'
                        : 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }
                  >
                    {d.l}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-400 mt-2">All 7 days = Daily · none = Daily (no restriction)</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="From" type="time" value={avail?.from || ''} onChange={(e) => setAvail((a) => ({ ...a, from: e.target.value }))} />
            <Input label="To" type="time" value={avail?.to || ''} onChange={(e) => setAvail((a) => ({ ...a, to: e.target.value }))} />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="secondary" onClick={() => setAvail(null)}>Cancel</Button>
          <Button onClick={saveAvail} loading={savingAvail}>Save availability</Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!del} onClose={() => setDel(null)} onConfirm={remove}
        title="Deactivate doctor?" message={`"${del?.name}" will be hidden from the app and taken offline.`}
        confirmText="Deactivate" tone="danger" loading={saving}
      />
    </>
  );
}
