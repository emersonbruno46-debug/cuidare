// ─────────────────────────────────────────────
// CUIDARE — Categorias e avisos (só administradora)
// ─────────────────────────────────────────────

import { useState } from 'react';
import { ArrowDown, ArrowUp, Edit2, Eye, EyeOff, Info, Plus, Trash2, X } from 'lucide-react';
import type { CategoryItem } from '../../data/categoriesData';
import {
  deleteCategory, getAllServices, getCategories, moveCategory, saveCategory, useDataVersion, type CategoryInput
} from '../../lib/dataService';
import ConfirmDelete from './ConfirmDelete';

const inputClass = 'w-full h-10 px-3 border border-[rgba(37,27,23,0.12)] rounded-lg text-sm focus:outline-none focus:border-[#C7A15D]';
const areaClass = 'w-full p-2 border border-[rgba(37,27,23,0.12)] rounded-lg text-sm focus:outline-none focus:border-[#C7A15D] resize-none';
const labelClass = 'block text-[11px] uppercase tracking-wider font-semibold text-[#756B65] mb-1';
const smallButton = 'flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors';

const toInput = (c: CategoryItem): CategoryInput => ({
  name: c.name,
  shortName: c.shortName,
  description: c.description,
  bookingNotice: c.bookingNotice ?? '',
  active: c.active !== false
});

export default function CategoriesManager() {
  useDataVersion();
  const categories = getCategories();
  const services = getAllServices();

  const [editing, setEditing] = useState<CategoryItem | 'new' | null>(null);
  const [deleting, setDeleting] = useState<CategoryItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const run = async (action: () => Promise<{ error?: string }>, done: string) => {
    setBusy(true);
    setError('');
    setMessage('');
    const result = await action();
    setBusy(false);
    if (result.error) setError(result.error);
    else setMessage(done);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-[#29231F]">Categorias e avisos</h3>
          <p className="text-xs text-[#7C736D]">O aviso aparece para a cliente no site e no agendamento.</p>
        </div>
        <button
          onClick={() => { setEditing('new'); setMessage(''); setError(''); }}
          className="flex items-center gap-2 px-4 py-2 bg-[#251B17] text-white rounded-lg text-sm font-semibold hover:bg-[#1a120e] transition-colors"
        >
          <Plus size={15} /> Nova categoria
        </button>
      </div>

      {message && <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-800" role="status">{message}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">{error}</div>}

      <div className="bg-white rounded-xl border border-[rgba(37,27,23,0.09)] shadow-sm divide-y divide-[rgba(37,27,23,0.06)]">
        {categories.map((c, i) => {
          const off = c.active === false;
          const count = services.filter(s => s.category === c.id && s.active !== false).length;
          return (
            <div key={c.id} className={`p-4 flex flex-col sm:flex-row sm:items-center gap-3 ${off ? 'bg-[#FAF8F5]' : ''}`}>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`font-semibold text-sm ${off ? 'text-[#7C736D] line-through' : 'text-[#29231F]'}`}>{c.name}</span>
                  {off && <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 font-semibold">Fora do site</span>}
                </div>
                <p className="text-xs text-[#7C736D]">
                  {count === 0 ? 'Sem serviços no site: a categoria só aparece quando tiver um.' : `${count} ${count === 1 ? 'serviço' : 'serviços'} no site`}
                </p>
                {c.bookingNotice && (
                  <p className="text-xs text-[#70542D] flex items-start gap-1.5"><Info size={13} className="shrink-0 mt-px" /> {c.bookingNotice}</p>
                )}
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button onClick={() => run(() => moveCategory(c.id, -1), 'Ordem atualizada.')} disabled={busy || i === 0} aria-label={`Subir ${c.name}`} className={`${smallButton} text-[#5C534D] bg-gray-50 hover:bg-gray-100 disabled:opacity-40`}>
                  <ArrowUp size={13} />
                </button>
                <button onClick={() => run(() => moveCategory(c.id, 1), 'Ordem atualizada.')} disabled={busy || i === categories.length - 1} aria-label={`Descer ${c.name}`} className={`${smallButton} text-[#5C534D] bg-gray-50 hover:bg-gray-100 disabled:opacity-40`}>
                  <ArrowDown size={13} />
                </button>
                <button onClick={() => { setEditing(c); setMessage(''); setError(''); }} className={`${smallButton} text-[#70542D] bg-[#F8F1E4] hover:bg-[#F1E6D0]`}>
                  <Edit2 size={12} /> Editar
                </button>
                <button
                  onClick={() => run(
                    () => saveCategory({ ...toInput(c), active: off }, c.id),
                    off ? `"${c.name}" voltou para o site.` : `"${c.name}" e os serviços dela saíram do site.`
                  )}
                  disabled={busy}
                  className={`${smallButton} ${off ? 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100' : 'text-[#7C736D] bg-gray-50 hover:bg-gray-100'}`}
                >
                  {off ? <><Eye size={12} /> Voltar ao site</> : <><EyeOff size={12} /> Ocultar do site</>}
                </button>
                <button onClick={() => { setDeleting(c); setMessage(''); setError(''); }} aria-label={`Apagar ${c.name}`} className={`${smallButton} text-red-700 bg-red-50 hover:bg-red-100`}>
                  <Trash2 size={12} /> Apagar
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {deleting && (
        <ConfirmDelete
          title={`Apagar "${deleting.name}"?`}
          text="Isso não tem volta. Só dá para apagar uma categoria sem nenhum serviço dentro."
          onCancel={() => setDeleting(null)}
          onConfirm={async () => {
            await run(() => deleteCategory(deleting.id), `"${deleting.name}" foi apagada.`);
            setDeleting(null);
          }}
        />
      )}

      {editing && (
        <CategoryEditor
          category={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={name => { setEditing(null); setMessage(`"${name}" foi salva.`); }}
        />
      )}
    </div>
  );
}

function CategoryEditor({ category, onClose, onSaved }: {
  category: CategoryItem | null;
  onClose: () => void;
  onSaved: (name: string) => void;
}) {
  const [data, setData] = useState<CategoryInput>(
    category ? toInput(category) : { name: '', shortName: '', description: '', bookingNotice: '', active: true }
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (patch: Partial<CategoryInput>) => setData(d => ({ ...d, ...patch }));

  const handleSave = async () => {
    setError('');
    setSaving(true);
    const result = await saveCategory(data, category?.id);
    setSaving(false);
    if (result.error) setError(result.error);
    else onSaved(data.name.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="category-editor-title">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white w-full sm:max-w-lg max-h-[92vh] rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col">
        <div className="p-5 border-b border-[rgba(37,27,23,0.09)] flex items-center justify-between">
          <h3 id="category-editor-title" className="font-semibold text-[#29231F]">{category ? `Editar: ${category.name}` : 'Nova categoria'}</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-md" aria-label="Fechar"><X size={16} /></button>
        </div>
        <div className="p-5 space-y-4 overflow-y-auto">
          <label className="block">
            <span className={labelClass}>Nome</span>
            <input type="text" maxLength={60} value={data.name} onChange={e => set({ name: e.target.value })} placeholder="Ex.: Depilação" className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>Nome curto (botões do agendamento)</span>
            <input type="text" maxLength={25} value={data.shortName} onChange={e => set({ shortName: e.target.value })} className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>Aviso para a cliente (opcional)</span>
            <textarea rows={3} maxLength={300} value={data.bookingNotice} onChange={e => set({ bookingNotice: e.target.value })} placeholder="Ex.: O horário só é confirmado após o pagamento de 25% do valor." className={areaClass} />
            <span className="text-[11px] text-[#7C736D]">Deixe em branco para não mostrar aviso.</span>
          </label>
          {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        </div>
        <div className="p-4 border-t border-[rgba(37,27,23,0.09)] flex gap-2">
          <button onClick={onClose} className="flex-1 h-11 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">Cancelar</button>
          <button onClick={handleSave} disabled={saving} className="flex-1 h-11 bg-[#251B17] text-white rounded-lg text-sm font-semibold hover:bg-[#1a120e] disabled:opacity-60">
            {saving ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  );
}
