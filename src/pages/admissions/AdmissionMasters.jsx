import { useCallback, useEffect, useState } from 'react';
import {
  GraduationCap, Plus, Pencil, Trash2, RotateCcw, SearchX, Building2, Tag,
} from 'lucide-react';
import DataTable from 'react-data-table-component';
import { admissionsApi } from '../../api/endpoints';
import { getError } from '../../api/client';
import {
  Card, Button, EmptyState, SearchInput,
  useToast, Modal, Input, ConfirmDialog, Badge, Select, StatCard,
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

const META = {
  categories: {
    title: 'Admission Categories',
    subtitle: 'Stream/category pills shown to customers & vendors',
    icon: Tag,
    add: 'Add category',
    empty: 'No admission categories yet',
    emptyMsg: 'Create the stream categories (Engineering, Medical…) used across admissions.',
    tone: 'from-emerald-500 via-teal-500 to-cyan-500',
    toneText: 'text-emerald-600',
  },
  types: {
    title: 'Institute Types',
    subtitle: 'Institution type dropdown for admission forms',
    icon: Building2,
    add: 'Add institute type',
    empty: 'No institute types yet',
    emptyMsg: 'Create the types vendors pick when listing an institute (College, University…).',
    tone: 'from-teal-500 via-cyan-500 to-sky-500',
    toneText: 'text-teal-600',
  },
};

export default function AdmissionMasters({ mode = 'categories' }) {
  const isCat = mode === 'categories';
  const meta = META[mode] || META.categories;
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [modal, setModal] = useState(null); // null | {id?}
  const [form, setForm] = useState({ name: '', sort_order: 0, is_active: 1 });
  const [del, setDel] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    const call = isCat ? admissionsApi.categories : admissionsApi.instituteTypes;
    call()
      .then((r) => setItems(r.data.data || []))
      .catch((e) => toast.error(getError(e)))
      .finally(() => setLoading(false));
  }, [isCat]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(load, [load]);

  const openCreate = () => { setForm({ name: '', sort_order: 0, is_active: 1 }); setModal({}); };
  const openEdit = (r) => {
    setForm({
      name: r.name || '',
      sort_order: Number(r.sort_order) || 0,
      is_active: Number(r.is_active) ? 1 : 0,
    });
    setModal({ id: r.id });
  };

  const save = async () => {
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    setSaving(true);
    try {
      const body = { name: form.name.trim(), sort_order: Number(form.sort_order) || 0, is_active: form.is_active };
      if (modal?.id) {
        if (isCat) await admissionsApi.updateCategory(modal.id, body);
        else await admissionsApi.updateInstituteType(modal.id, body);
        toast.success(isCat ? 'Category updated' : 'Institute type updated');
      } else {
        if (isCat) await admissionsApi.createCategory(body);
        else await admissionsApi.createInstituteType(body);
        toast.success(isCat ? 'Category created' : 'Institute type created');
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
      if (isCat) await admissionsApi.deleteCategory(del.id);
      else await admissionsApi.deleteInstituteType(del.id);
      toast.success(isCat ? 'Category deleted' : 'Institute type deleted');
      setDel(null);
      load();
    } catch (e) {
      toast.error(getError(e));
      setDel(null);
    } finally {
      setSaving(false);
    }
  };

  const sq = q.toLowerCase();
  const filtered = items.filter((r) => !sq || (r.name || '').toLowerCase().includes(sq) || (r.slug || '').toLowerCase().includes(sq));
  const activeCount = items.filter((r) => Number(r.is_active)).length;
  const linkedTotal = isCat ? items.reduce((n, r) => n + (Number(r.institutes_count) || 0), 0) : 0;

  const columns = [
    {
      name: isCat ? 'Category' : 'Institute type',
      sortable: true,
      minWidth: '220px',
      selector: (r) => r.name,
      cell: (r) => (
        <div className="min-w-0 flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-md shadow-teal-500/25 flex items-center justify-center shrink-0">
            {isCat ? <Tag className="w-4 h-4 text-white" /> : <Building2 className="w-4 h-4 text-white" />}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-800 truncate">{r.name}</p>
            {isCat && <p className="text-xs text-slate-500 truncate">{r.slug}</p>}
          </div>
        </div>
      ),
    },
    ...(isCat
      ? [{
        name: 'Institutes',
        width: '120px',
        sortable: true,
        selector: (r) => Number(r.institutes_count) || 0,
        cell: (r) => (
          <Badge tone={Number(r.institutes_count) > 0 ? 'emerald' : 'slate'} dot className="font-bold">
            {r.institutes_count ?? 0}
          </Badge>
        ),
      }]
      : []),
    {
      name: 'Status',
      width: '120px',
      sortable: true,
      selector: (r) => Number(r.is_active),
      cell: (r) => (
        <Badge tone={Number(r.is_active) ? 'emerald' : 'slate'} dot className="font-bold">
          {Number(r.is_active) ? 'active' : 'inactive'}
        </Badge>
      ),
    },
    {
      name: 'Sort',
      width: '80px',
      sortable: true,
      selector: (r) => Number(r.sort_order) || 0,
      cell: (r) => <span className="text-sm font-semibold text-slate-600">{r.sort_order}</span>,
    },
    {
      name: '',
      right: true,
      width: '110px',
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
      cell: (r) => (
        <div className="flex justify-end gap-1">
          <Button size="icon" variant="ghost" title="Edit" onClick={() => openEdit(r)}><Pencil className="w-4 h-4" /></Button>
          <Button size="icon" variant="ghost" title="Delete" onClick={() => setDel(r)}><Trash2 className="w-4 h-4" /></Button>
        </div>
      ),
    },
  ];

  const Icon = meta.icon;

  return (
    <>
      <div className="mb-6 animate-fade-up flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className={`relative h-14 w-14 rounded-2xl bg-gradient-to-br ${meta.tone} shadow-lg shadow-teal-500/30 flex items-center justify-center shrink-0`}>
            <GraduationCap className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className={`text-xs font-semibold ${meta.toneText} uppercase tracking-wider`}>Admissions module</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{meta.title}</h1>
            <p className="text-sm text-slate-500 mt-0.5">{meta.subtitle}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={RotateCcw} onClick={load}>Refresh</Button>
          <Button icon={Plus} onClick={openCreate}>{meta.add}</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatCard icon={Icon} label={meta.title} value={items.length} tone="brand" delay="0ms" />
        <StatCard icon={GraduationCap} label="Active" value={activeCount} tone="emerald" delay="60ms" />
        {isCat ? (
          <StatCard icon={Building2} label="Linked institutes" value={linkedTotal} tone="cyan" delay="120ms" />
        ) : (
          <StatCard icon={Tag} label="Used in forms" value={items.length - activeCount === 0 ? items.length : activeCount} tone="cyan" delay="120ms" />
        )}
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
              <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${meta.tone} shadow-lg shadow-teal-500/25 flex items-center justify-center`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-display font-bold text-slate-900">{meta.title}</h3>
                <p className="text-sm text-slate-500">{filtered.length} of {items.length} shown</p>
              </div>
            </div>
          </div>
          {items.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title={meta.empty}
              message={meta.emptyMsg}
              action={<Button icon={Plus} onClick={openCreate}>{meta.add}</Button>}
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
                    {filtered.length} of {items.length} shown
                  </p>
                  <SearchInput value={q} onChange={setQ} placeholder="Search name…" className="w-full sm:w-64" />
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
        title={modal?.id ? (isCat ? 'Edit category' : 'Edit institute type') : meta.add}
        subtitle={modal?.id ? `ID: ${modal.id}` : isCat ? 'Slug is generated from the name' : undefined}
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Name" required value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder={isCat ? 'e.g. Engineering' : 'e.g. College'}
            maxLength={100}
          />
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
          <Button onClick={save} loading={saving}>{modal?.id ? 'Save changes' : 'Create'}</Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!del}
        onClose={() => setDel(null)}
        onConfirm={remove}
        title={isCat ? 'Delete category?' : 'Delete institute type?'}
        message={`"${del?.name}" will be permanently removed.`}
        confirmText="Delete"
        tone="danger"
        loading={saving}
      />
    </>
  );
}
