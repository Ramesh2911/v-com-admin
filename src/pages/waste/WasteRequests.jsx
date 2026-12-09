import { useCallback, useEffect, useState } from 'react';
import {
  Trash2, Eye, SearchX, Truck, Send, XCircle, CheckCircle2, CalendarClock,
} from 'lucide-react';
import DataTable from 'react-data-table-component';
import { wasteApi, vendorsApi } from '../../api/endpoints';
import { getError } from '../../api/client';
import {
  Card, Button, EmptyState, SearchInput, useToast, Modal, Input, Textarea,
  Badge, Select, Tabs, StatCard, ConfirmDialog,
} from '../../components/ui';

const tableStyles = {
  headCells: {
    style: {
      fontSize: '11px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase',
      color: '#64748b', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', minHeight: '44px',
    },
  },
  cells: { style: { fontSize: '14px', paddingTop: '12px', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9', color: '#0f172a' } },
  rows: { style: { minHeight: '64px', '&:hover': { backgroundColor: 'rgba(16,185,129,0.05)' } } },
  table: { style: { fontFamily: 'inherit' } },
};

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'REQUESTED', label: 'Requested' },
  { value: 'ASSIGNED', label: 'Assigned' },
  { value: 'ESTIMATED', label: 'Estimated' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'ADVANCE_SUBMITTED', label: 'Advance Submitted' },
  { value: 'ADVANCE_CONFIRMED', label: 'Advance Confirmed' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const STATUS_TONE = {
  REQUESTED: 'amber',
  ASSIGNED: 'cyan',
  ESTIMATED: 'violet',
  SCHEDULED: 'blue',
  ADVANCE_SUBMITTED: 'orange',
  ADVANCE_CONFIRMED: 'emerald',
  COMPLETED: 'emerald',
  CANCELLED: 'slate',
};

const fmtMoney = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function WasteRequests() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [assignVendor, setAssignVendor] = useState('');
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmAdv, setConfirmAdv] = useState(null);
  const [cancelReq, setCancelReq] = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await wasteApi.requests({ page, limit: 15, status: status || undefined, search });
      setItems(res.data.data.items);
      setTotal(res.data.data.pagination.total);
      setTotalPages(res.data.data.pagination.totalPages);
    } catch (e) { toast.error(getError(e)); } finally { setLoading(false); }
  }, [page, status, search]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    vendorsApi.list({ limit: 100 })
      .then((r) => setVendors(r.data.data.items || []))
      .catch(() => {});
  }, []);

  const openDetail = async (id) => {
    try {
      const res = await wasteApi.request(id);
      setDetail(res.data.data);
      setAssignVendor(res.data.data.vendor?.id || '');
      setComment('');
    } catch (e) { toast.error(getError(e)); }
  };

  const refreshDetail = async (id) => {
    try {
      const res = await wasteApi.request(id);
      setDetail(res.data.data);
    } catch (e) { toast.error(getError(e)); }
  };

  const doAssign = async () => {
    if (!assignVendor) { toast.error('Select a vendor'); return; }
    setSaving(true);
    try {
      await wasteApi.assign(detail.id, Number(assignVendor));
      toast.success('Vendor assigned');
      await refreshDetail(detail.id);
      load();
    } catch (e) { toast.error(getError(e)); } finally { setSaving(false); }
  };

  const doAdvance = async () => {
    setSaving(true);
    try {
      await wasteApi.confirmAdvance(confirmAdv.id, confirmAdv.decision);
      toast.success(`Advance payment ${confirmAdv.decision}`);
      setConfirmAdv(null);
      await refreshDetail(detail.id);
      load();
    } catch (e) { toast.error(getError(e)); } finally { setSaving(false); }
  };

  const doCancel = async () => {
    setSaving(true);
    try {
      await wasteApi.setStatus(detail.id, { status: 'CANCELLED', reason: cancelReason || undefined });
      toast.success('Request cancelled');
      setCancelReq(null);
      setCancelReason('');
      await refreshDetail(detail.id);
      load();
    } catch (e) { toast.error(getError(e)); } finally { setSaving(false); }
  };

  const doComplete = async () => {
    setSaving(true);
    try {
      await wasteApi.setStatus(detail.id, { status: 'COMPLETED' });
      toast.success('Marked completed');
      await refreshDetail(detail.id);
      load();
    } catch (e) { toast.error(getError(e)); } finally { setSaving(false); }
  };

  const doComment = async () => {
    if (!comment.trim()) return;
    setSaving(true);
    try {
      await wasteApi.comment(detail.id, comment.trim());
      setComment('');
      await refreshDetail(detail.id);
    } catch (e) { toast.error(getError(e)); } finally { setSaving(false); }
  };

  const columns = [
    {
      name: 'Ticket', minWidth: '140px', sortable: true, selector: (r) => r.request_code,
      cell: (r) => <span className="font-bold text-slate-800">{r.request_code}</span>,
    },
    {
      name: 'Category', minWidth: '170px', selector: (r) => r.category_name || '',
      cell: (r) => <span className="text-sm font-semibold text-slate-700">{r.category_name}</span>,
    },
    {
      name: 'Customer', minWidth: '150px', selector: (r) => r.customer?.name || '',
      cell: (r) => (
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-800 truncate">{r.customer?.name || '—'}</p>
          <p className="text-xs text-slate-500 truncate">{r.customer?.phone || r.contact_phone}</p>
        </div>
      ),
    },
    {
      name: 'Status', width: '170px', sortable: true, selector: (r) => r.status,
      cell: (r) => <Badge tone={STATUS_TONE[r.status] || 'slate'} dot className="font-bold">{r.status_label}</Badge>,
    },
    {
      name: 'Vendor', minWidth: '150px', selector: (r) => r.vendor?.business_name || '',
      cell: (r) => <span className="text-sm text-slate-600">{r.vendor?.business_name || '—'}</span>,
    },
    {
      name: 'Estimate', width: '110px', sortable: true, selector: (r) => Number(r.estimate_total || 0),
      cell: (r) => <span className="text-sm font-bold text-slate-700">{r.estimate_total ? fmtMoney(r.estimate_total) : '—'}</span>,
    },
    {
      name: '', right: true, width: '70px', ignoreRowClick: true, allowOverflow: true, button: true,
      cell: (r) => (
        <Button size="icon" variant="ghost" title="View detail" onClick={() => openDetail(r.id)}><Eye className="w-4 h-4" /></Button>
      ),
    },
  ];

  const counts = (v) => (v ? items.filter((i) => i.status === v).length : items.length);
  const d = detail;

  return (
    <>
      <div className="mb-6 animate-fade-up flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-14 rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-500 shadow-lg shadow-amber-500/30 flex items-center justify-center shrink-0">
            <Trash2 className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider">Waste disposal</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Waste Requests</h1>
            <p className="text-sm text-slate-500 mt-0.5">{total} tickets · assign vendors, estimates & advance payments</p>
          </div>
        </div>
        <Button variant="secondary" onClick={load}>Refresh</Button>
      </div>

      <div className="mb-5 animate-fade-up" style={{ animationDelay: '80ms' }}>
        <Tabs
          tabs={STATUS_TABS.map((t) => ({ value: t.value, label: t.label, count: counts(t.value) }))}
          active={status}
          onChange={(v) => { setStatus(v); setPage(1); }}
        />
      </div>

      <Card className="animate-fade-up overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}
          </div>
        ) : items.length === 0 ? (
          <EmptyState icon={SearchX} title="No waste requests" message="New waste collection tickets appear here." />
        ) : (
          <DataTable
            columns={columns}
            data={items}
            pagination
            paginationServer
            paginationTotalRows={total}
            paginationPerPage={15}
            paginationComponentOptions={{ noRowsPerPage: true }}
            onChangePage={(p) => setPage(p)}
            highlightOnHover
            pointerOnHover
            subHeader
            subHeaderComponent={
              <div className="flex w-full items-center justify-between gap-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{total} total</p>
                <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search ticket, name, phone…" className="w-full sm:w-72" />
              </div>
            }
            noDataComponent={<div className="py-12 text-center"><p className="text-sm font-semibold text-slate-500">No matches</p></div>}
            customStyles={tableStyles}
          />
        )}
      </Card>

      {/* ============ Detail modal ============ */}
      <Modal open={!!d} onClose={() => setDetail(null)} title={d?.request_code} subtitle={d ? `${d.category_name} · ${d.status_label}` : undefined} size="lg">
        {d && (
          <div className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 ring-1 ring-slate-200 p-3.5">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Customer</p>
                <p className="text-sm font-bold text-slate-800">{d.customer?.name || '—'}</p>
                <p className="text-xs text-slate-500">{d.customer?.phone || d.contact_phone}</p>
              </div>
              <div className="rounded-xl bg-slate-50 ring-1 ring-slate-200 p-3.5">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Pickup</p>
                <p className="text-sm text-slate-700">{d.pickup_address}</p>
                {d.scheduled_date && <p className="text-xs text-emerald-600 font-semibold mt-1">Scheduled: {d.scheduled_date}</p>}
              </div>
            </div>

            <div className="rounded-xl bg-orange-50 ring-1 ring-orange-200 p-3.5">
              <p className="text-[11px] font-bold text-orange-700 uppercase tracking-wider mb-1">Description</p>
              <p className="text-sm text-orange-900 whitespace-pre-wrap">{d.description}</p>
              {d.quantity_note && <p className="text-xs text-orange-700 mt-1">Qty: {d.quantity_note}</p>}
              {d.special_instructions && <p className="text-xs text-orange-700 mt-1">Note: {d.special_instructions}</p>}
            </div>

            {/* assign */}
            {d.status === 'REQUESTED' && (
              <div className="rounded-xl bg-cyan-50 ring-1 ring-cyan-200 p-3.5 space-y-3">
                <p className="text-[11px] font-bold text-cyan-700 uppercase tracking-wider flex items-center gap-1.5"><Truck className="w-3.5 h-3.5" /> Assign vendor</p>
                <div className="flex gap-2">
                  <Select value={String(assignVendor)} onChange={(e) => setAssignVendor(e.target.value)} className="flex-1">
                    <option value="">Select vendor…</option>
                    {vendors.map((v) => <option key={v.id} value={v.id}>{v.business_name}</option>)}
                  </Select>
                  <Button onClick={doAssign} loading={saving}>Assign</Button>
                </div>
              </div>
            )}
            {d.vendor && (
              <p className="text-sm text-slate-600 flex items-center gap-2"><Truck className="w-4 h-4 text-slate-400" /> Assigned: <b>{d.vendor.business_name}</b></p>
            )}

            {/* estimate */}
            {d.estimate && (
              <div className="rounded-xl bg-violet-50 ring-1 ring-violet-200 p-3.5">
                <p className="text-[11px] font-bold text-violet-700 uppercase tracking-wider mb-2">Vendor estimate</p>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div><p className="text-xs text-violet-600">Material</p><b>{fmtMoney(d.estimate.material_price)}</b></div>
                  <div><p className="text-xs text-violet-600">Pickup</p><b>{fmtMoney(d.estimate.pickup_charge)}</b></div>
                  <div><p className="text-xs text-violet-600">Transport</p><b>{fmtMoney(d.estimate.transport_charge)}</b></div>
                </div>
                <p className="text-sm font-extrabold text-violet-900 mt-2">Total: {fmtMoney(d.estimate.total)}</p>
                {d.estimate.note && <p className="text-xs text-violet-700 mt-1">{d.estimate.note}</p>}
              </div>
            )}

            {/* advance */}
            {d.advance && (
              <div className="rounded-xl bg-emerald-50 ring-1 ring-emerald-200 p-3.5">
                <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Advance payment</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-emerald-900">
                  <span>Amount: <b>{fmtMoney(d.advance.amount)}</b></span>
                  <span>UTR: <b>{d.advance.utr}</b></span>
                  <Badge tone={d.advance.status === 'confirmed' ? 'emerald' : d.advance.status === 'rejected' ? 'rose' : 'amber'} dot className="font-bold">{d.advance.status}</Badge>
                </div>
                {d.advance.proof_url && (
                  <a href={d.advance.proof_url} target="_blank" rel="noreferrer" className="inline-block mt-2 text-xs font-bold text-emerald-700 underline">View payment proof</a>
                )}
                {d.advance.status === 'submitted' && (
                  <div className="flex gap-2 mt-3">
                    <Button size="sm" onClick={() => setConfirmAdv({ id: d.advance.id, decision: 'confirmed' })}>Confirm payment</Button>
                    <Button size="sm" variant="danger" onClick={() => setConfirmAdv({ id: d.advance.id, decision: 'rejected' })}>Reject</Button>
                  </div>
                )}
              </div>
            )}

            {/* actions */}
            {['REQUESTED', 'ASSIGNED', 'ESTIMATED', 'SCHEDULED'].includes(d.status) && (
              <div className="flex gap-2">
                <Button variant="danger" size="sm" icon={XCircle} onClick={() => setCancelReq(d)}>Cancel request</Button>
              </div>
            )}
            {d.status === 'ADVANCE_CONFIRMED' && (
              <Button size="sm" icon={CheckCircle2} onClick={doComplete} loading={saving}>Mark collected (completed)</Button>
            )}

            {/* comments */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Discussion ({d.comments?.length || 0})</p>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {(d.comments || []).map((c) => (
                  <div key={c.id} className={`rounded-xl px-3 py-2 ring-1 ${c.author_type === 'customer' ? 'bg-slate-50 ring-slate-200' : c.author_type === 'vendor' ? 'bg-cyan-50 ring-cyan-200' : 'bg-emerald-50 ring-emerald-200'}`}>
                    <p className="text-[11px] font-bold text-slate-500 uppercase">{c.author_type} · {c.author_name || ''}</p>
                    <p className="text-sm text-slate-700 mt-0.5 whitespace-pre-wrap">{c.body}</p>
                  </div>
                ))}
                {!(d.comments || []).length && <p className="text-sm text-slate-400">No comments yet.</p>}
              </div>
              <div className="flex gap-2 mt-3">
                <Input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write a comment…" className="flex-1" />
                <Button icon={Send} onClick={doComment} loading={saving}>Send</Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* advance confirm dialog */}
      <ConfirmDialog
        open={!!confirmAdv}
        onClose={() => setConfirmAdv(null)}
        onConfirm={doAdvance}
        title={confirmAdv?.decision === 'confirmed' ? 'Confirm advance payment?' : 'Reject advance payment?'}
        message={confirmAdv?.decision === 'confirmed'
          ? 'Status moves to ADVANCE_CONFIRMED and the vendor can arrange pickup.'
          : 'Status moves back to SCHEDULED so the customer can resubmit the proof.'}
        confirmText={confirmAdv?.decision === 'confirmed' ? 'Confirm' : 'Reject'}
        tone={confirmAdv?.decision === 'confirmed' ? 'success' : 'danger'}
        loading={saving}
      />

      {/* cancel dialog */}
      <Modal open={!!cancelReq} onClose={() => setCancelReq(null)} title="Cancel waste request" size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCancelReq(null)}>Keep request</Button>
            <Button variant="danger" onClick={doCancel} loading={saving}>Cancel request</Button>
          </>
        }
      >
        <Textarea label="Reason (optional)" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} rows={3} maxLength={500} placeholder="Why is this being cancelled?" />
      </Modal>
    </>
  );
}
