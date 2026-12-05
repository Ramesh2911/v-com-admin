import { useCallback, useEffect, useState } from 'react';
import {
  BadgePercent, Plus, Pencil, Trash2, RotateCcw, SearchX, Tags, Layers, ImagePlus,
} from 'lucide-react';
import DataTable from 'react-data-table-component';
import { offersApi } from '../../api/endpoints';
import { getError } from '../../api/client';
import {
  Card, Button, EmptyState, SearchInput,
  useToast, Modal, Input, ConfirmDialog, Badge, Select, Tabs, StatCard,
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
  rows: { style: { minHeight: '64px', '&:hover': { backgroundColor: 'rgba(129,140,248,0.05)' } } },
  table: { style: { fontFamily: 'inherit' } },
};

function ImagePicker({ preview, onChange, onRemove }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
        Category image <span className="text-slate-400 font-normal">optional</span>
      </label>
      <div className="flex items-start gap-3">
        <label className="group h-24 w-24 shrink-0 rounded-xl border-2 border-dashed border-slate-300 hover:border-amber-400 hover:bg-amber-50/50 cursor-pointer overflow-hidden flex items-center justify-center bg-slate-50 transition-colors">
          {preview ? (
            <img src={preview} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <span className="flex flex-col items-center gap-1 text-slate-400 group-hover:text-amber-500 transition-colors">
              <ImagePlus className="w-5 h-5" />
              <span className="text-[10px] font-bold">Upload</span>
            </span>
          )}
          <input type="file" accept="image/*" className="hidden" onChange={onChange} />
        </label>
        <div className="pt-1 min-w-0">
          <p className="text-xs text-slate-500">JPG / PNG / WEBP — max 10MB</p>
          {preview && (
            <button
              type="button"
              onClick={onRemove}
              className="mt-2 text-xs font-bold text-rose-600 hover:text-rose-700"
            >
              Remove image
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const emptyCat = { name: '', subtitle: '', color: '', bg_color: '', sort_order: 0 };
const emptyDept = { name: '', sort_order: 0, is_active: 1 };

export default function OfferMasters() {
  const toast = useToast();
  const [tab, setTab] = useState('categories');
  const [cats, setCats] = useState([]);
  const [depts, setDepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');

  const [catModal, setCatModal] = useState(null); // null | {id?}
  const [catForm, setCatForm] = useState(emptyCat);
  const [catImage, setCatImage] = useState(null); // File
  const [catPreview, setCatPreview] = useState('');

  const [deptModal, setDeptModal] = useState(null);
  const [deptForm, setDeptForm] = useState(emptyDept);

  const [del, setDel] = useState(null); // {kind: 'cat'|'dept', ...}
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([offersApi.categories(), offersApi.departments()])
      .then(([c, d]) => {
        setCats(c.data.data || []);
        setDepts(d.data.data || []);
      })
      .catch((e) => toast.error(getError(e)))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(load, [load]);

  /* ---------- categories ---------- */
  const openCatCreate = () => {
    setCatForm(emptyCat);
    setCatImage(null);
    setCatPreview('');
    setCatModal({});
  };
  const openCatEdit = (c) => {
    setCatForm({
      name: c.name || '', subtitle: c.subtitle || '', color: c.color || '',
      bg_color: c.bg_color || '', sort_order: Number(c.sort_order) || 0,
    });
    setCatImage(null);
    setCatPreview(c.image || '');
    setCatModal({ id: c.id });
  };
  const onCatFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) { toast.error('Image must be 10MB or smaller'); return; }
    setCatImage(f);
    setCatPreview(URL.createObjectURL(f));
    e.target.value = '';
  };
  const saveCat = async () => {
    if (!catForm.name.trim()) { toast.error('Category name is required'); return; }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', catForm.name.trim());
      fd.append('subtitle', catForm.subtitle || '');
      fd.append('color', catForm.color || '');
      fd.append('bg_color', catForm.bg_color || '');
      fd.append('sort_order', String(Number(catForm.sort_order) || 0));
      if (catImage) fd.append('image', catImage);
      if (catModal?.id) {
        await offersApi.updateCategory(catModal.id, fd);
        toast.success('Category updated');
      } else {
        await offersApi.createCategory(fd);
        toast.success('Category created');
      }
      setCatModal(null);
      load();
    } catch (e) {
      toast.error(getError(e));
    } finally {
      setSaving(false);
    }
  };

  /* ---------- departments ---------- */
  const openDeptCreate = () => { setDeptForm(emptyDept); setDeptModal({}); };
  const openDeptEdit = (d) => {
    setDeptForm({ name: d.name || '', sort_order: Number(d.sort_order) || 0, is_active: Number(d.is_active) ? 1 : 0 });
    setDeptModal({ id: d.id });
  };
  const saveDept = async () => {
    if (!deptForm.name.trim()) { toast.error('Department name is required'); return; }
    setSaving(true);
    try {
      const body = {
        name: deptForm.name.trim(),
        sort_order: Number(deptForm.sort_order) || 0,
        is_active: deptForm.is_active,
      };
      if (deptModal?.id) {
        await offersApi.updateDepartment(deptModal.id, body);
        toast.success('Department updated');
      } else {
        await offersApi.createDepartment(body);
        toast.success('Department created');
      }
      setDeptModal(null);
      load();
    } catch (e) {
      toast.error(getError(e));
    } finally {
      setSaving(false);
    }
  };

  /* ---------- delete ---------- */
  const remove = async () => {
    setSaving(true);
    try {
      if (del.kind === 'cat') await offersApi.deleteCategory(del.id);
      else await offersApi.deleteDepartment(del.id);
      toast.success(del.kind === 'cat' ? 'Category deleted' : 'Department deleted');
      setDel(null);
      load();
    } catch (e) {
      toast.error(getError(e));
      setDel(null);
    } finally {
      setSaving(false);
    }
  };

  /* ---------- tables ---------- */
  const sq = q.toLowerCase();
  const filteredCats = cats.filter(
    (c) => !sq || (c.name || '').toLowerCase().includes(sq) || (c.subtitle || '').toLowerCase().includes(sq)
  );
  const filteredDepts = depts.filter((d) => !sq || (d.name || '').toLowerCase().includes(sq));

  const catColumns = [
    {
      name: 'Category',
      sortable: true,
      minWidth: '220px',
      selector: (c) => c.name,
      cell: (c) => (
        <div className="min-w-0 flex items-center gap-2.5">
          <div className="h-10 w-10 rounded-xl overflow-hidden bg-slate-100 shrink-0 flex items-center justify-center">
            {c.image ? (
              <img src={c.image} alt="" className="h-full w-full object-cover" />
            ) : (
              <Tags className="w-4 h-4 text-slate-400" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-800 truncate">{c.name}</p>
            <p className="text-xs text-slate-500 truncate">{c.subtitle || c.id}</p>
          </div>
        </div>
      ),
    },
    {
      name: 'Color',
      width: '130px',
      selector: (c) => c.color || '',
      cell: (c) => (
        <div className="flex items-center gap-2">
          <span
            className="h-5 w-5 rounded-md border border-slate-200 shrink-0"
            style={{ background: c.bg_color || c.color || '#e2e8f0' }}
          />
          <span className="text-xs font-mono text-slate-500">{c.color || '—'}</span>
        </div>
      ),
    },
    {
      name: 'Active offers',
      width: '130px',
      sortable: true,
      selector: (c) => Number(c.active_offers_count) || 0,
      cell: (c) => (
        <Badge tone={Number(c.active_offers_count) > 0 ? 'emerald' : 'slate'} dot className="font-bold">
          {c.active_offers_count ?? 0}
        </Badge>
      ),
    },
    {
      name: 'Sort',
      width: '80px',
      sortable: true,
      selector: (c) => Number(c.sort_order) || 0,
      cell: (c) => <span className="text-sm font-semibold text-slate-600">{c.sort_order}</span>,
    },
    {
      name: '',
      right: true,
      width: '110px',
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
      cell: (c) => (
        <div className="flex justify-end gap-1">
          <Button size="icon" variant="ghost" title="Edit category" onClick={() => openCatEdit(c)}><Pencil className="w-4 h-4" /></Button>
          <Button size="icon" variant="ghost" title="Delete category" onClick={() => setDel({ kind: 'cat', id: c.id, name: c.name })}><Trash2 className="w-4 h-4" /></Button>
        </div>
      ),
    },
  ];

  const deptColumns = [
    {
      name: 'Department',
      sortable: true,
      minWidth: '220px',
      selector: (d) => d.name,
      cell: (d) => (
        <div className="min-w-0 flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-md shadow-violet-500/25 flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4 text-white" />
          </div>
          <p className="text-sm font-bold text-slate-800 truncate">{d.name}</p>
        </div>
      ),
    },
    {
      name: 'Status',
      width: '120px',
      sortable: true,
      selector: (d) => Number(d.is_active),
      cell: (d) => (
        <Badge tone={Number(d.is_active) ? 'emerald' : 'slate'} dot className="font-bold">
          {Number(d.is_active) ? 'active' : 'inactive'}
        </Badge>
      ),
    },
    {
      name: 'Sort',
      width: '90px',
      sortable: true,
      selector: (d) => Number(d.sort_order) || 0,
      cell: (d) => <span className="text-sm font-semibold text-slate-600">{d.sort_order}</span>,
    },
    {
      name: '',
      right: true,
      width: '110px',
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
      cell: (d) => (
        <div className="flex justify-end gap-1">
          <Button size="icon" variant="ghost" title="Edit department" onClick={() => openDeptEdit(d)}><Pencil className="w-4 h-4" /></Button>
          <Button size="icon" variant="ghost" title="Delete department" onClick={() => setDel({ kind: 'dept', id: d.id, name: d.name })}><Trash2 className="w-4 h-4" /></Button>
        </div>
      ),
    },
  ];

  const isCat = tab === 'categories';
  const rows = isCat ? filteredCats : filteredDepts;
  const total = isCat ? cats.length : depts.length;
  const activeOffers = cats.reduce((n, c) => n + (Number(c.active_offers_count) || 0), 0);
  const activeDepts = depts.filter((d) => Number(d.is_active)).length;

  return (
    <>
      <div className="mb-6 animate-fade-up flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-14 rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 shadow-lg shadow-orange-500/30 flex items-center justify-center shrink-0">
            <BadgePercent className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold text-orange-600 uppercase tracking-wider">Customer filter masters</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Offer Masters</h1>
            <p className="text-sm text-slate-500 mt-0.5">Offer categories & item departments shown to customers</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={RotateCcw} onClick={load}>Refresh</Button>
          <Button icon={Plus} onClick={() => (isCat ? openCatCreate() : openDeptCreate())}>
            {isCat ? 'Add category' : 'Add department'}
          </Button>
        </div>
      </div>

      <div className="mb-5 animate-fade-up" style={{ animationDelay: '80ms' }}>
        <Tabs
          tabs={[
            { value: 'categories', label: 'Categories', count: cats.length },
            { value: 'departments', label: 'Departments', count: depts.length },
          ]}
          active={tab}
          onChange={(v) => { setTab(v); setQ(''); }}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatCard icon={Tags} label={isCat ? 'Categories' : 'Departments'} value={total} tone="brand" delay="0ms" />
        <StatCard icon={BadgePercent} label="Active offers linked" value={activeOffers} tone="emerald" delay="60ms" />
        <StatCard icon={Layers} label="Active departments" value={activeDepts} tone="cyan" delay="120ms" />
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
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg shadow-orange-500/25 flex items-center justify-center">
                {isCat ? <Tags className="w-5 h-5 text-white" /> : <Layers className="w-5 h-5 text-white" />}
              </div>
              <div>
                <h3 className="font-display font-bold text-slate-900">{isCat ? 'Offer categories' : 'Offer departments'}</h3>
                <p className="text-sm text-slate-500">{rows.length} of {total} shown</p>
              </div>
            </div>
          </div>
          {total === 0 ? (
            <EmptyState
              icon={SearchX}
              title={isCat ? 'No categories yet' : 'No departments yet'}
              message={isCat
                ? 'Create the category pills customers see on the Offers page.'
                : 'Create item departments customers use to filter offers.'}
              action={
                <Button icon={Plus} onClick={() => (isCat ? openCatCreate() : openDeptCreate())}>
                  {isCat ? 'Add category' : 'Add department'}
                </Button>
              }
            />
          ) : (
            <DataTable
              columns={isCat ? catColumns : deptColumns}
              data={rows}
              pagination
              paginationPerPage={10}
              paginationRowsPerPageOptions={[10, 25]}
              highlightOnHover
              pointerOnHover
              subHeader
              subHeaderComponent={
                <div className="flex w-full items-center justify-between gap-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {rows.length} of {total} shown
                  </p>
                  <SearchInput value={q} onChange={setQ} placeholder="Search name…" className="w-full sm:w-64" />
                </div>
              }
              noDataComponent={
                <div className="py-12 text-center">
                  <SearchX className="mx-auto h-7 w-7 text-slate-300" />
                  <p className="mt-2 text-sm font-semibold text-slate-500">No matches for your search</p>
                  <button type="button" onClick={() => setQ('')} className="mt-1 text-xs font-bold text-amber-600 hover:underline">
                    Clear search
                  </button>
                </div>
              }
              customStyles={tableStyles}
            />
          )}
        </Card>
      )}

      {/* ---------- category modal ---------- */}
      <Modal
        open={!!catModal}
        onClose={() => setCatModal(null)}
        title={catModal?.id ? 'Edit category' : 'Add category'}
        subtitle={catModal?.id ? `ID: ${catModal.id}` : 'ID is auto-generated from the name'}
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="Name" required value={catForm.name}
            onChange={(e) => setCatForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Electronics"
          />
          <Input
            label="Subtitle" value={catForm.subtitle}
            onChange={(e) => setCatForm((f) => ({ ...f, subtitle: e.target.value }))}
            placeholder="Short line shown under the pill"
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Text color" value={catForm.color}
              onChange={(e) => setCatForm((f) => ({ ...f, color: e.target.value }))}
              placeholder="#4f46e5" maxLength={10}
            />
            <Input
              label="Background color" value={catForm.bg_color}
              onChange={(e) => setCatForm((f) => ({ ...f, bg_color: e.target.value }))}
              placeholder="#eef2ff" maxLength={10}
            />
          </div>
          <Input
            label="Sort order" type="number" value={catForm.sort_order}
            onChange={(e) => setCatForm((f) => ({ ...f, sort_order: e.target.value }))}
            placeholder="0"
          />
          <ImagePicker preview={catPreview} onChange={onCatFile} onRemove={() => { setCatImage(null); setCatPreview(''); }} />
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="secondary" onClick={() => setCatModal(null)}>Cancel</Button>
          <Button onClick={saveCat} loading={saving}>{catModal?.id ? 'Save changes' : 'Create category'}</Button>
        </div>
      </Modal>

      {/* ---------- department modal ---------- */}
      <Modal
        open={!!deptModal}
        onClose={() => setDeptModal(null)}
        title={deptModal?.id ? 'Edit department' : 'Add department'}
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Name" required value={deptForm.name}
            onChange={(e) => setDeptForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Mobiles" maxLength={60}
          />
          <Input
            label="Sort order" type="number" value={deptForm.sort_order}
            onChange={(e) => setDeptForm((f) => ({ ...f, sort_order: e.target.value }))}
            placeholder="0"
          />
          <Select
            label="Status" value={String(deptForm.is_active)}
            onChange={(e) => setDeptForm((f) => ({ ...f, is_active: Number(e.target.value) }))}
          >
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </Select>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="secondary" onClick={() => setDeptModal(null)}>Cancel</Button>
          <Button onClick={saveDept} loading={saving}>{deptModal?.id ? 'Save changes' : 'Create department'}</Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!del}
        onClose={() => setDel(null)}
        onConfirm={remove}
        title={del?.kind === 'cat' ? 'Delete category?' : 'Delete department?'}
        message={
          del?.kind === 'cat'
            ? `"${del?.name}" will be removed. Categories used by existing offers cannot be deleted (server returns 409).`
            : `"${del?.name}" will be permanently removed.`
        }
        confirmText="Delete"
        tone="danger"
        loading={saving}
      />
    </>
  );
}
