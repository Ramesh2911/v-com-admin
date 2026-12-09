import { useCallback, useEffect, useState } from 'react';
import { Tags, Plus, Pencil, Trash2, SearchX, IndianRupee } from 'lucide-react';
import DataTable from 'react-data-table-component';
import { wasteApi } from '../../api/endpoints';
import { getError } from '../../api/client';
import {
  Card, Button, EmptyState, SearchInput, useToast, Modal, Input,
  Badge, Select, ConfirmDialog, StatCard,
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

const CATEGORIES = [
  { id: 1, name: 'Hospital & Bio-Medical Waste' },
  { id: 2, name: 'E-Waste' },
  { id: 3, name: 'Construction Waste' },
  { id: 4, name: 'Hazardous Waste' },
  { id: 5, name: 'Textile Waste' },
  { id: 6, name: 'Organic Waste' },
  { id: 7, name: 'Other General Waste' },
];

const empty = { category_id: 2, material: '', price: '', pickup_charge: '0', transport_charge: '0', is_active: 1 };
const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function WastePrices() {
  const toast = useToast();
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [del, setDel] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    wasteApi.prices()
      .then((r) => setAll(r.data.data || []))
      .catch((e) => toast.error(getError(e)))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(load, [load]);

  const openCreate = () => { setForm(empty); setModal({}); };
  const openEdit = (p) => {
    setForm({
      category_id: p.category_id,
      material: p.material || '',
      price: String(p.price ?? ''),
      pickup_charge: String(p.pickup_charge ?? '0'),
      transport_charge: String(p.transport_charge ?? '0'),
      is_active: p.is_active ? 1 : 0,
    });
    setModal({ id: p.id });
  };

  const save = async () => {
    if (!form.material.trim()) { toast.error('Material is required'); return; }
    if (form.price === '' || Number(form.price) < 0) { toast.error('Price is required'); return; }
    setSaving(true);
    try {
      const body = {
        category_id: Number(form.category_id),
        material: form.material.trim(),
        price: Number(form.price),
        pickup_charge: Number(form.pickup_charge) || 0,
        transport_charge: Number(form.transport_charge) || 0,
        is_active: form.is_active,
      };
      if (modal?.id) { await wasteApi.updatePrice(modal.id, body); toast.success('Price updated'); }
      else { await wasteApi.createPrice(body); toast.success('Price created'); }
      setModal(null);
      load();
    } catch (e) { toast.error(getError(e)); } finally { setSaving(false); }
  };

  const remove = async () => {
    setSaving(true);
    try {
      await wasteApi.deletePrice(del.id);
      toast.success('Price deleted');
      setDel(null);
      load();
    } catch (e) { toast.error(getError(e)); setDel(null); } finally { setSaving(false); }
  };

  const sq = q.toLowerCase();
  const filtered = all.filter((p) => {
    if (cat && String(p.category_id) !== String(cat)) return false;
    if (!sq) return true;
    return (p.material || '').toLowerCase().includes(sq) || (p.category_name || '').toLowerCase().includes(sq);
  });

  const columns = [
    {
      name: 'Category', minWidth: '200px', sortable: true, selector: (p) => p.category_name || '',
      cell: (p) => <span className="text-sm font-bold text-slate-800">{p.category_name}</span>,
    },
    {
      name: 'Material', minWidth: '180px', sortable: true, selector: (p) => p.material,
      cell: (p) => <span className="text-sm text-slate-700">{p.material}</span>,
    },
    {
      name: 'Price', width: '110px', sortable: true, selector: (p) => Number(p.price),
      cell: (p) => <span className="text-sm font-extrabold text-emerald-700">{fmt(p.price)}</span>,
    },
    {
      name: 'Pickup', width: '100px', sortable: true, selector: (p) => Number(p.pickup_charge),
      cell: (p) => <span className="text-sm text-slate-600">{fmt(p.pickup_charge)}</span>,
    },
    {
      name: 'Transport', width: '110px', sortable: true, selector: (p) => Number(p.transport_charge),
      cell: (p) => <span className="text-sm text-slate-600">{fmt(p.transport_charge)}</span>,
    },
    {
      name: 'Status', width: '100px',
      cell: (p) => <Badge tone={p.is_active ? 'emerald' : 'slate'} dot className="font-bold">{p.is_active ? 'active' : 'off'}</Badge>,
    },
    {
      name: '', right: true, width: '110px', ignoreRowClick: true, allowOverflow: true, button: true,
      cell: (p) => (
        <div className="flex justify-end gap-1">
          <Button size="icon" variant="ghost" title="Edit" onClick={() => openEdit(p)}><Pencil className="w-4 h-4" /></Button>
          <Button size="icon" variant="ghost" title="Delete" onClick={() => setDel(p)}><Trash2 className="w-4 h-4" /></Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="mb-6 animate-fade-up flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-14 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 shadow-lg shadow-amber-500/30 flex items-center justify-center shrink-0">
            <IndianRupee className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider">Waste price card</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Waste Prices</h1>
            <p className="text-sm text-slate-500 mt-0.5">Per-material price with pickup & transportation charges</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={load}>Refresh</Button>
          <Button icon={Plus} onClick={openCreate}>Add price</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Tags} label="Total rows" value={all.length} tone="brand" delay="0ms" />
        <StatCard icon={Tags} label="Active" value={all.filter((p) => p.is_active).length} tone="emerald" delay="60ms" />
        <StatCard icon={Tags} label="Categories" value={new Set(all.map((p) => p.category_id)).size} tone="cyan" delay="120ms" />
        <StatCard icon={IndianRupee} label="Avg price" value={all.length ? fmt(Math.round(all.reduce((s, p) => s + Number(p.price), 0) / all.length)) : '₹0'} tone="amber" delay="180ms" />
      </div>

      {loading ? (
        <Card className="animate-fade-up"><div className="p-4 space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}</div></Card>
      ) : all.length === 0 ? (
        <Card className="animate-fade-up">
          <EmptyState icon={SearchX} title="No waste prices yet" message="Add material prices with pickup and transportation charges." action={<Button icon={Plus} onClick={openCreate}>Add price</Button>} />
        </Card>
      ) : (
        <Card className="animate-fade-up overflow-hidden">
          <DataTable
            columns={columns}
            data={filtered}
            pagination
            paginationPerPage={10}
            paginationRowsPerPageOptions={[10, 25]}
            highlightOnHover
            subHeader
            subHeaderComponent={
              <div className="flex w-full flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{filtered.length} of {all.length} shown</p>
                <div className="flex gap-2 w-full sm:w-auto">
                  <Select value={cat} onChange={(e) => setCat(e.target.value)} className="w-44">
                    <option value="">All categories</option>
                    {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </Select>
                  <SearchInput value={q} onChange={setQ} placeholder="Search material…" className="w-full sm:w-56" />
                </div>
              </div>
            }
            noDataComponent={<div className="py-12 text-center"><p className="text-sm font-semibold text-slate-500">No matches</p></div>}
            customStyles={tableStyles}
          />
        </Card>
      )}

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.id ? 'Edit price' : 'Add waste price'} size="sm">
        <div className="space-y-4">
          <Select label="Category" required value={String(form.category_id)} onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Input label="Material" required value={form.material} onChange={(e) => setForm((f) => ({ ...f, material: e.target.value }))} placeholder="e.g. Laptop / Computer" maxLength={120} />
          <div className="grid grid-cols-3 gap-3">
            <Input label="Price (₹)" required type="number" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} placeholder="0" min="0" />
            <Input label="Pickup (₹)" type="number" value={form.pickup_charge} onChange={(e) => setForm((f) => ({ ...f, pickup_charge: e.target.value }))} placeholder="0" min="0" />
            <Input label="Transport (₹)" type="number" value={form.transport_charge} onChange={(e) => setForm((f) => ({ ...f, transport_charge: e.target.value }))} placeholder="0" min="0" />
          </div>
          <Select label="Status" value={String(form.is_active)} onChange={(e) => setForm((f) => ({ ...f, is_active: Number(e.target.value) }))}>
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </Select>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
          <Button onClick={save} loading={saving}>{modal?.id ? 'Save changes' : 'Create price'}</Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!del} onClose={() => setDel(null)} onConfirm={remove}
        title="Delete price?" message={`"${del?.material}" will be permanently removed from the price card.`}
        confirmText="Delete" tone="danger" loading={saving}
      />
    </>
  );
}
