import { useCallback, useEffect, useState } from 'react';
import { PhoneCall, Plus, Pencil, Trash2, SearchX } from 'lucide-react';
import DataTable from 'react-data-table-component';
import { sosApi } from '../../api/endpoints';
import { getError } from '../../api/client';
import {
  Card, Button, EmptyState, SearchInput, useToast, Modal, Input,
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

const empty = { name: '', phone: '', sort_order: 0, is_active: 1 };

export default function SosContacts() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [del, setDel] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    sosApi.deptContacts()
      .then((r) => setItems(r.data.data || []))
      .catch((e) => toast.error(getError(e)))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(load, [load]);

  const openCreate = () => { setForm(empty); setModal({}); };
  const openEdit = (c) => {
    setForm({ name: c.name, phone: c.phone, sort_order: c.sort_order || 0, is_active: c.is_active ? 1 : 0 });
    setModal({ id: c.id });
  };

  const save = async () => {
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    if (!form.phone.trim()) { toast.error('Phone is required'); return; }
    setSaving(true);
    try {
      const body = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        sort_order: Number(form.sort_order) || 0,
        is_active: form.is_active,
      };
      if (modal?.id) { await sosApi.updateDeptContact(modal.id, body); toast.success('Contact updated'); }
      else { await sosApi.createDeptContact(body); toast.success('Contact created'); }
      setModal(null);
      load();
    } catch (e) { toast.error(getError(e)); } finally { setSaving(false); }
  };

  const remove = async () => {
    setSaving(true);
    try {
      await sosApi.deleteDeptContact(del.id);
      toast.success('Contact deleted');
      setDel(null);
      load();
    } catch (e) { toast.error(getError(e)); setDel(null); } finally { setSaving(false); }
  };

  const sq = q.toLowerCase();
  const filtered = items.filter((c) => !sq || (c.name || '').toLowerCase().includes(sq) || (c.phone || '').toLowerCase().includes(sq));

  const columns = [
    {
      name: '#', width: '60px', sortable: true, selector: (c) => c.sort_order,
      cell: (c) => <span className="text-xs font-bold text-slate-400">{c.sort_order}</span>,
    },
    {
      name: 'Department', minWidth: '240px', sortable: true, selector: (c) => c.name,
      cell: (c) => <span className="text-sm font-bold text-slate-800">{c.name}</span>,
    },
    {
      name: 'Phone', minWidth: '160px', sortable: true, selector: (c) => c.phone,
      cell: (c) => (
        <a href={`tel:${c.phone}`} className="text-sm font-semibold text-brand-600 hover:underline flex items-center gap-1.5">
          <PhoneCall className="w-3.5 h-3.5" /> {c.phone}
        </a>
      ),
    },
    {
      name: 'Status', width: '100px',
      cell: (c) => <Badge tone={c.is_active ? 'emerald' : 'slate'} dot className="font-bold">{c.is_active ? 'active' : 'off'}</Badge>,
    },
    {
      name: '', right: true, width: '110px', ignoreRowClick: true, allowOverflow: true, button: true,
      cell: (c) => (
        <div className="flex justify-end gap-1">
          <Button size="icon" variant="ghost" title="Edit" onClick={() => openEdit(c)}><Pencil className="w-4 h-4" /></Button>
          <Button size="icon" variant="ghost" title="Delete" onClick={() => setDel(c)}><Trash2 className="w-4 h-4" /></Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="mb-6 animate-fade-up flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-14 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 shadow-lg shadow-rose-500/30 flex items-center justify-center shrink-0">
            <PhoneCall className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold text-rose-600 uppercase tracking-wider">SOS masters</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Department Contacts</h1>
            <p className="text-sm text-slate-500 mt-0.5">Toll-free numbers shown on the SOS screen & public API</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={load}>Refresh</Button>
          <Button icon={Plus} onClick={openCreate}>Add contact</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={PhoneCall} label="Total" value={items.length} tone="rose" delay="0ms" />
        <StatCard icon={PhoneCall} label="Active" value={items.filter((c) => c.is_active).length} tone="emerald" delay="60ms" />
        <StatCard icon={PhoneCall} label="Inactive" value={items.filter((c) => !c.is_active).length} tone="violet" delay="120ms" />
        <StatCard icon={PhoneCall} label="Shown on SOS" value={items.filter((c) => c.is_active).length} tone="cyan" delay="180ms" />
      </div>

      <Card className="animate-fade-up overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}</div>
        ) : items.length === 0 ? (
          <EmptyState icon={SearchX} title="No department contacts" message="Add toll-free numbers shown on the SOS screen." action={<Button icon={Plus} onClick={openCreate}>Add contact</Button>} />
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
                <SearchInput value={q} onChange={setQ} placeholder="Search name or phone…" className="w-full sm:w-64" />
              </div>
            }
            noDataComponent={<div className="py-12 text-center"><p className="text-sm font-semibold text-slate-500">No matches</p></div>}
            customStyles={tableStyles}
          />
        )}
      </Card>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.id ? 'Edit contact' : 'Add department contact'} size="sm">
        <div className="space-y-4">
          <Input label="Department name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Police Control Room" maxLength={120} />
          <Input label="Phone / Toll-free" required value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="e.g. 112" maxLength={30} />
          <Input label="Sort order" type="number" value={form.sort_order} onChange={(e) => setForm((f) => ({ ...f, sort_order: e.target.value }))} min="0" />
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Status</label>
            <select value={String(form.is_active)} onChange={(e) => setForm((f) => ({ ...f, is_active: Number(e.target.value) }))}
              className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500">
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
          <Button onClick={save} loading={saving}>{modal?.id ? 'Save changes' : 'Create contact'}</Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!del} onClose={() => setDel(null)} onConfirm={remove}
        title="Delete contact?" message={`"${del?.name}" will be removed from the SOS screen.`}
        confirmText="Delete" tone="danger" loading={saving}
      />
    </>
  );
}
