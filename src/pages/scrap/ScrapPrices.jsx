import { useCallback, useEffect, useState } from 'react';
import { IndianRupee, Plus, Pencil, Trash2, SearchX, CalendarDays } from 'lucide-react';
import DataTable from 'react-data-table-component';
import { scrapApi, settingsApi } from '../../api/endpoints';
import { getError } from '../../api/client';
import {
  Card, Button, EmptyState, useToast, Modal, Input, Textarea,
  Badge, ConfirmDialog, StatCard,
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
  { id: 1, name: 'Paper & Cardboard' },
  { id: 2, name: 'Plastic' },
  { id: 3, name: 'Metal' },
  { id: 4, name: 'Glass' },
  { id: 5, name: 'Electronics' },
  { id: 6, name: 'Textiles' },
  { id: 7, name: 'Wood' },
  { id: 8, name: 'Other' },
];

const today = () => new Date().toISOString().slice(0, 10);
const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function ScrapPrices() {
  const toast = useToast();
  const [date, setDate] = useState(today());
  const [items, setItems] = useState([]);
  const [terms, setTerms] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ category_id: 1, price_per_kg: '', is_active: 1 });
  const [del, setDel] = useState(null);
  const [saving, setSaving] = useState(false);
  const [termsSaving, setTermsSaving] = useState(false);

  const load = useCallback(async (d) => {
    setLoading(true);
    try {
      const res = await scrapApi.prices({ date: d || date });
      setItems(res.data.data.items || []);
      setTerms(res.data.data.terms || '');
    } catch (e) { toast.error(getError(e)); } finally { setLoading(false); }
  }, [date]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(date); }, [date]); // eslint-disable-line react-hooks/exhaustive-deps

  const openCreate = () => { setForm({ category_id: 1, price_per_kg: '', is_active: 1 }); setModal({}); };
  const openEdit = (p) => {
    setForm({ category_id: p.category_id, price_per_kg: String(p.price_per_kg ?? p.price ?? ''), is_active: p.is_active ? 1 : 0 });
    setModal({ id: p.id });
  };

  const save = async () => {
    if (form.price_per_kg === '' || Number(form.price_per_kg) < 0) { toast.error('Price per kg is required'); return; }
    setSaving(true);
    try {
      const body = {
        category_id: Number(form.category_id),
        price_per_kg: Number(form.price_per_kg),
        valid_date: date,
        is_active: form.is_active,
      };
      if (modal?.id) { await scrapApi.updatePrice(modal.id, body); toast.success('Price updated'); }
      else { await scrapApi.createPrice(body); toast.success('Price created for ' + date); }
      setModal(null);
      load(date);
    } catch (e) { toast.error(getError(e)); } finally { setSaving(false); }
  };

  const remove = async () => {
    setSaving(true);
    try {
      await scrapApi.deletePrice(del.id);
      toast.success('Price deleted');
      setDel(null);
      load(date);
    } catch (e) { toast.error(getError(e)); setDel(null); } finally { setSaving(false); }
  };

  const saveTerms = async () => {
    setTermsSaving(true);
    try {
      await settingsApi.update({ scrap_price_terms: terms });
      toast.success('Terms updated');
    } catch (e) { toast.error(getError(e)); } finally { setTermsSaving(false); }
  };

  const columns = [
    {
      name: 'Category', minWidth: '200px', sortable: true, selector: (p) => p.category_name || '',
      cell: (p) => <span className="text-sm font-bold text-slate-800">{p.category_name}</span>,
    },
    {
      name: 'Price / kg', width: '140px', sortable: true, selector: (p) => Number(p.price_per_kg ?? p.price ?? 0),
      cell: (p) => <span className="text-sm font-extrabold text-emerald-700">{fmt(p.price_per_kg ?? p.price)}</span>,
    },
    {
      name: 'Valid date', width: '130px', sortable: true, selector: (p) => p.valid_date || '',
      cell: (p) => <span className="text-sm text-slate-600">{p.valid_date || date}</span>,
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

  const total = items.reduce((s, p) => s + Number(p.price_per_kg ?? p.price ?? 0), 0);

  return (
    <>
      <div className="mb-6 animate-fade-up flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/30 flex items-center justify-center shrink-0">
            <IndianRupee className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Scrap price card</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Scrap Prices</h1>
            <p className="text-sm text-slate-500 mt-0.5">Daily per-kg rates — public for customers & vendors</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <label className="flex items-center gap-2 rounded-xl bg-white ring-1 ring-slate-200 px-3 h-10">
            <CalendarDays className="w-4 h-4 text-slate-400" />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value || today())}
              className="text-sm font-semibold text-slate-700 outline-none bg-transparent" />
          </label>
          <Button variant="secondary" onClick={() => load(date)}>Refresh</Button>
          <Button icon={Plus} onClick={openCreate}>Add price</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={CalendarDays} label="Date" value={date} tone="brand" delay="0ms" />
        <StatCard icon={IndianRupee} label="Rows" value={items.length} tone="emerald" delay="60ms" />
        <StatCard icon={IndianRupee} label="Sum of rates" value={fmt(total)} tone="cyan" delay="120ms" />
        <StatCard icon={IndianRupee} label="Avg / kg" value={items.length ? fmt(Math.round(total / items.length)) : '₹0'} tone="amber" delay="180ms" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 animate-fade-up overflow-hidden">
          {loading ? (
            <div className="p-4 space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}</div>
          ) : items.length === 0 ? (
            <EmptyState icon={SearchX} title={`No prices for ${date}`} message="Add per-kg rates for this date." action={<Button icon={Plus} onClick={openCreate}>Add price</Button>} />
          ) : (
            <DataTable
              columns={columns}
              data={items}
              pagination
              paginationPerPage={10}
              paginationRowsPerPageOptions={[10, 25]}
              highlightOnHover
              noDataComponent={<div className="py-12 text-center"><p className="text-sm font-semibold text-slate-500">No matches</p></div>}
              customStyles={tableStyles}
            />
          )}
        </Card>

        <Card className="animate-fade-up" style={{ animationDelay: '80ms' }}>
          <h3 className="font-display text-lg font-bold text-slate-900 mb-1">Price card terms</h3>
          <p className="text-xs text-slate-500 mb-3">Shown with the public price card (validity, quality checks, etc.)</p>
          <Textarea value={terms} onChange={(e) => setTerms(e.target.value)} rows={10} maxLength={2000}
            placeholder={'e.g. Prices valid for the selected day only.\nRates may vary with moisture/quality.'} />
          <Button className="w-full mt-3" onClick={saveTerms} loading={termsSaving}>Save terms</Button>
        </Card>
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.id ? 'Edit price' : `Add price for ${date}`} size="sm">
        <div className="space-y-4">
          <div className="rounded-xl bg-slate-50 ring-1 ring-slate-200 px-3 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
            Date: {date}
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category <span className="text-rose-500">*</span></label>
            <select value={String(form.category_id)} onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
              className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500">
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <Input label="Price per kg (₹)" required type="number" value={form.price_per_kg}
            onChange={(e) => setForm((f) => ({ ...f, price_per_kg: e.target.value }))} placeholder="0" min="0" />
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Status</label>
            <select value={String(form.is_active)} onChange={(e) => setForm((f) => ({ ...f, is_active: Number(e.target.value) }))}
              className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500">
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
          <Button onClick={save} loading={saving}>{modal?.id ? 'Save changes' : 'Create price'}</Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!del} onClose={() => setDel(null)} onConfirm={remove}
        title="Delete price?" message={`This price row for ${date} will be removed.`}
        confirmText="Delete" tone="danger" loading={saving}
      />
    </>
  );
}
