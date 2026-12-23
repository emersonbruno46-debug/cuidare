// ─────────────────────────────────────────────
// CUIDARE — Editar o Site (só administradora)
// Um lugar só para mudar serviços, preços, categorias, avisos e textos.
// ─────────────────────────────────────────────

import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import ServicesManager from './ServicesManager';
import CategoriesManager from './CategoriesManager';
import SiteTextsManager from './SiteTextsManager';

const SECTIONS = [
  { id: 'servicos', label: 'Serviços e preços' },
  { id: 'categorias', label: 'Categorias e avisos' },
  { id: 'textos', label: 'Textos do site' }
] as const;

export default function SiteEditor({ onGoTo }: { onGoTo: (tab: 'staff' | 'configuracoes') => void }) {
  const [section, setSection] = useState<(typeof SECTIONS)[number]['id']>('servicos');
  const link = 'font-semibold text-[#70542D] underline hover:text-[#29231F]';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="grid grid-cols-3 sm:flex gap-1 p-1 bg-[#EFE9E0] rounded-xl" role="tablist" aria-label="O que você quer editar">
          {SECTIONS.map(s => (
            <button
              key={s.id}
              role="tab"
              aria-selected={section === s.id}
              onClick={() => setSection(s.id)}
              className={`min-h-[44px] px-2 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                section === s.id ? 'bg-white text-[#29231F] shadow-sm' : 'text-[#5C534D] hover:text-[#29231F]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <a href="/" target="_blank" rel="noreferrer" className="text-sm font-semibold text-[#70542D] hover:text-[#29231F] flex items-center gap-1.5">
          Ver o site <ExternalLink size={14} />
        </a>
      </div>

      {section === 'servicos' && <ServicesManager />}
      {section === 'categorias' && <CategoriesManager />}
      {section === 'textos' && <SiteTextsManager />}

      <p className="text-xs text-[#7C736D]">
        Nome, função e texto de cada profissional ficam em{' '}
        <button type="button" onClick={() => onGoTo('staff')} className={link}>Equipe</button>.
        WhatsApp, Instagram, endereço e horário ficam em{' '}
        <button type="button" onClick={() => onGoTo('configuracoes')} className={link}>Configurações</button>.
      </p>
    </div>
  );
}
