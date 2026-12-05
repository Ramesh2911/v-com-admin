import { useCallback, useEffect, useState } from 'react';
import {
  Recycle, Plus, Pencil, Trash2, RotateCcw, SearchX, Weight, Truck, Clock,
} from 'lucide-react';
import DataTable from 'react-data-table-component';
import { scrapApi } from '../../api/endpoints';
import { getError } from '../../api/client';
import {
  Card, Button, EmptyState, SearchInput,
  useToast, Modal, Input, Textarea, ConfirmDialog, Badge, Select, Tabs, StatCard,
} from '../../components/ui';

const tableStyles = {
  headCells: {
    style: {
      fontSize: '11px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase',
      color: '#64748b', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', minHeight: '44px',
    },
  },
  cells: {
    style: { fontSize: '14px', paddingTop: '12px', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9', color: '#0f172a' },
  },
  rows: { style: { minHeight: '64px', '&:hover': { backgroundColor: 'rgba(16,185,129,0.05)' } } },
  table: { style: { fontFamily: 'inherit' } },
};

const TYPE_META = {
  WEIGHT: { label: 'Weight', icon: Weight, hint: 'Weight options shown on the pickup request form', col: 'Weight' },
  PICKUP_TYPE: { label: 'Pickup type', icon: Truck, hint: 'Pickup options with title & description cards', col: 'Pickup type' },
  TIME_SLOT: { label: 'Time slot', icon: Clock, hint: 'Time slots customers pick for doorstep pickup', col: 'Time slot' },
};

const emptySlot = { value: '', title: '', description: '', sort_order: 0, is_active: 1 };

export default function ScrapSlots() {
  const toast = useToast();
  const [type, setType] = useState('WEIGHT');
  const [all, setAll] = useState([]); // all slots (unfiltered)
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [modal, setModal] = useState(null); // null | {id?}
  const [form, setForm] = useState(emptySlot);
  const [del, setDel] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    scrapApi.pickupSlots()
      .then((r) => setAll(r.data.data || []))
      .catch((e) => toast.error(getError(e)))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(load, [load]);

  const openCreate = () => { setForm(emptySlot); setModal({}); };
  const openEdit = (s) => {
    setForm({
      value: s.value || '',
      title: s.title || '',
      description: s.description || '',
      sort_order: Number(s.sort_order) || 0,
      is_active: Number(s.is_active) ? 1 : 0,
    });
    setModal({ id: s.id });
  };

  const save = async () => {
    if (!form.value.trim()) { toast.error('Value is required'); return; }
    setSaving(true);
    try {
      const body = {
        slot_type: type,
        value: form.value.trim(),
        title: form.title || '',
        description: form.description || '',
        sort_order: Number(form.sort_order) || 0,
        is_active: form.is_active,
      };
      if (modal?.id) {
        await scrapApi.updatePickupSlot(modal.id, body);
        toast.success('Slot updated');
      } else {
        await scrapApi.createPickupSlot(body);
        toast.success('Slot created');
      }
      setModal(null);
      load();
    } catch (e) {
      toast.error(getError(e));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setSaving(true);
    try {
      await scrapApi.deletePickupSlot(del.id);
      toast.success('Slot deleted');
      setDel(null);
      load();
    } catch (e) {
      toast.error(getError(e));
      setDel(null);
    } finally {
      setSaving(false);
    }
  };

  const rows = all.filter((s) => s.slot_type === type);
  const sq = q.toLowerCase();
  const filtered = rows.filter(
    (s) => !sq || (s.value || '').toLowerCase().includes(sq)
      || (s.title || '').toLowerCase().includes(sq)
      || (s.description || '').toLowerCase().includes(sq)
  );
  const activeCount = (t) => all.filter((s) => s.slot_type === t && Number(s.is_active)).length;
  const meta = TYPE_META[type];
  const Icon = meta.icon;
  const isPickup = type === 'PICKUP_TYPE';

  const columns = [
    {
      name: meta.col,
      sortable: true,
      minWidth: '200px',
      selector: (s) => s.value,
      cell: (s) => (
        <div className="min-w-0 flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-md shadow-teal-500/25 flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-800 truncate">{s.value}</p>
            {isPickup && s.title && <p className="text-xs text-slate-500 truncate">{s.title}</p>}
          </div>
        </div>
      ),
    },
    ...(isPickup
      ? [{
        name: 'Description',
        minWidth: '220px',
        selector: (s) => s.description || '',
        cell: (s) => (
          <p className="text-xs text-slate-500 line-clamp-2 max-w-[280px]">{s.description || '—'}</p>
        ),
      }]
      : []),
    {
      name: 'Status',
      width: '120px',
      sortable: true,
      selector: (s) => Number(s.is_active),
      cell: (s) => (
        <Badge tone={Number(s.is_active) ? 'emerald' : 'slate'} dot className="font-bold">
          {Number(s.is_active) ? 'active' : 'inactive'}
        </Badge>
      ),
    },
    {
      name: 'Sort',
      width: '80px',
      sortable: true,
      selector: (s) => Number(s.sort_order) || 0,
      cell: (s) => <span className="text-sm font-semibold text-slate-600">{s.sort_order}</span>,
    },
    {
      name: '',
      right: true,
      width: '110px',
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
      cell: (s) => (
        <div className="flex justify-end gap-1">
          <Button size="icon" variant="ghost" title="Edit slot" onClick={() => openEdit(s)}><Pencil className="w-4 h-4" /></Button>
          <Button size="icon" variant="ghost" title="Delete slot" onClick={() => setDel(s)}><Trash2 className="w-4 h-4" /></Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="mb-6 animate-fade-up flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-14 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 shadow-lg shadow-teal-500/30 flex items-center justify-center shrink-0">
            <Recycle className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold text-teal-600 uppercase tracking-wider">Scrap form masters</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Pickup Slots</h1>
            <p className="text-sm text-slate-500 mt-0.5">{meta.hint}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={RotateCcw} onClick={load}>Refresh</Button>
          <Button icon={Plus} onClick={openCreate}>Add slot</Button>
        </div>
      </div>

      <div className="mb-5 animate-fade-up" style={{ animationDelay: '80ms' }}>
        <Tabs
          tabs={Object.entries(TYPE_META).map(([k, m]) => ({
            value: k, label: m.label, count: all.filter((s) => s.slot_type === k).length,
          }))}
          active={type}
          onChange={(v) => { setType(v); setQ(''); }}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatCard icon={Weight} label="Weight slots" value={all.filter((s) => s.slot_type === 'WEIGHT').length} tone="brand" delay="0ms" />
        <StatCard icon={Truck} label="Pickup types" value={all.filter((s) => s.slot_type === 'PICKUP_TYPE').length} tone="emerald" delay="60ms" />
        <StatCard icon={Clock} label="Time slots" value={all.filter((s) => s.slot_type === 'TIME_SLOT').length} tone="cyan" delay="120ms" />
      </div>

      {loading ? (
        <Card className="animate-fade-up">
          <div className="p-4 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-14 rounded-xl" />
            ))}
          </div>
        </Card>
      ) : (
        <Card className="animate-fade-up overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-teal-500/25 flex items-center justify-center">
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-display font-bold text-slate-900">{meta.label} slots</h3>
                <p className="text-sm text-slate-500">{filtered.length} of {rows.length} shown · {activeCount(type)} active</p>
              </div>
            </div>
          </div>
          {rows.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title={`No ${meta.label.toLowerCase()} slots yet`}
              message={meta.hint + '.'}
              action={<Button icon={Plus} onClick={openCreate}>Add slot</Button>}
            />
          ) : (
            <DataTable
              columns={columns}
              data={filtered}
              pagination
              paginationPerPage={10}
              paginationRowsPerPageOptions={[10, 25]}
              highlightOnHover
              pointerOnHover
              subHeader
              subHeaderComponent={
                <div className="flex w-full items-center justify-between gap-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {filtered.length} of {rows.length} shown
                  </p>
                  <SearchInput value={q} onChange={setQ} placeholder="Search…" className="w-full sm:w-64" />
                </div>
              }
              noDataComponent={
                <div className="py-12 text-center">
                  <SearchX className="mx-auto h-7 w-7 text-slate-300" />
                  <p className="mt-2 text-sm font-semibold text-slate-500">No matches for your search</p>
                  <button type="button" onClick={() => setQ('')} className="mt-1 text-xs font-bold text-emerald-600 hover:underline">
                    Clear search
                  </button>
                </div>
              }
              customStyles={tableStyles}
            />
          )}
        </Card>
      )}

      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal?.id ? `Edit ${meta.label.toLowerCase()} slot` : `Add ${meta.label.toLowerCase()} slot`}
        subtitle={modal?.id ? `ID: ${modal.id}` : undefined}
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Value" required value={form.value}
            onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
            placeholder={type === 'WEIGHT' ? 'e.g. 0-5 Kg' : type === 'TIME_SLOT' ? 'e.g. 10 AM - 12 PM' : 'e.g. Doorstep'}
            maxLength={80}
          />
          {isPickup && (
            <>
              <Input
                label="Title" value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Doorstep pickup"
                maxLength={80}
              />
              <Textarea
                label="Description" value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Short line shown on the option card"
                rows={2}
                maxLength={160}
              />
            </>
          )}
          <Input
            label="Sort order" type="number" value={form.sort_order}
            onChange={(e) => setForm((f) => ({ ...f, sort_order: e.target.value }))}
            placeholder="0"
          />
          <Select
            label="Status" value={String(form.is_active)}
            onChange={(e) => setForm((f) => ({ ...f, is_active: Number(e.target.value) }))}
          >
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </Select>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
          <Button onClick={save} loading={saving}>{modal?.id ? 'Save changes' : 'Create slot'}</Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!del}
        onClose={() => setDel(null)}
        onConfirm={remove}
        title="Delete slot?"
        message={`"${del?.value}" will be permanently removed from ${TYPE_META[del?.slot_type]?.label || 'this list'}.`}
        confirmText="Delete"
        tone="danger"
        loading={saving}
      />
    </>
  );
}
