// ─────────────────────────────────────────────
// CUIDARE — Textos do site (só administradora)
// ─────────────────────────────────────────────

import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { getBusinessSettings } from '../../lib/businessSettings';
import { saveSiteTexts } from '../../lib/dataService';
import { SITE_TEXT_FIELDS, resolveSiteTexts } from '../../lib/siteContent';

const SECTIONS = [...new Set(SITE_TEXT_FIELDS.map(f => f.section))];

export default function SiteTextsManager() {
  const [texts, setTexts] = useState(() => resolveSiteTexts(getBusinessSettings().siteTexts));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setMessage('');
    const result = await saveSiteTexts(texts);
    setSaving(false);
    if (result.error) { setError(result.error); return; }
    setTexts(resolveSiteTexts(getBusinessSettings().siteTexts)); // campo em branco volta ao original
    setMessage('Textos salvos. O site já mostra a versão nova.');
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-semibold text-[#29231F]">Textos do site</h3>
        <p className="text-xs text-[#7C736D]">Mude o que quiser e clique em salvar. Campo em branco volta ao texto original.</p>
      </div>

      {SECTIONS.map(section => (
        <div key={section} className="bg-white rounded-xl border border-[rgba(37,27,23,0.09)] shadow-sm p-5 space-y-4">
          <h4 className="text-sm font-semibold text-[#29231F]">{section}</h4>
          {SITE_TEXT_FIELDS.filter(f => f.section === section).map(f => (
            <div key={f.key}>
              <div className="flex items-end justify-between gap-3 mb-1">
                <label htmlFor={`texto-${f.key}`} className="text-[11px] uppercase tracking-wider font-semibold text-[#756B65]">{f.label}</label>
                {texts[f.key] !== f.original && (
                  <button type="button" onClick={() => setTexts(t => ({ ...t, [f.key]: f.original }))} className="text-[11px] font-semibold text-[#70542D] flex items-center gap-1 hover:underline shrink-0">
                    <RotateCcw size={11} /> Voltar ao original
                  </button>
                )}
              </div>
              <textarea
                id={`texto-${f.key}`}
                rows={f.maxLength > 200 ? 4 : 2}
                maxLength={f.maxLength}
                value={texts[f.key]}
                onChange={e => { const value = e.target.value; setTexts(t => ({ ...t, [f.key]: value })); setMessage(''); }}
                className="w-full p-3 border border-[rgba(37,27,23,0.12)] rounded-lg text-sm focus:outline-none focus:border-[#C7A15D] resize-y"
              />
            </div>
          ))}
        </div>
      ))}

      {message && <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-800" role="status">{message}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">{error}</div>}
      <button onClick={handleSave} disabled={saving} className="w-full sm:w-auto h-11 px-6 bg-[#251B17] text-white rounded-lg text-sm font-semibold hover:bg-[#1a120e] disabled:opacity-60">
        {saving ? 'Salvando...' : 'Salvar textos'}
      </button>
    </div>
  );
}
