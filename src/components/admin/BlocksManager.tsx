// ─────────────────────────────────────────────
// CUIDARE — Folgas & Bloqueios
// Fecha a agenda de uma profissional (dia inteiro ou só um horário).
// Administradora escolhe a profissional; colaboradora só fecha a própria.
// ─────────────────────────────────────────────

import { useState } from 'react';
import { CalendarOff, Trash2 } from 'lucide-react';
import type { ScheduleBlock } from '../../types';
import {
  getProfessionals, getScheduleBlocks, getBookings, createScheduleBlock, deleteScheduleBlock, useDataVersion
} from '../../lib/dataService';
import { getNowInSaoPaulo, formatDateLabel } from '../../lib/dateUtils';
import { planBlockDays } from '../../lib/blocks';

const inputClass = 'w-full h-10 px-3 border border-[rgba(37,27,23,0.12)] rounded-lg text-sm focus:outline-none focus:border-[#C7A15D] bg-white';
const labelClass = 'block text-[11px] uppercase tracking-wider font-semibold text-[#756B65] mb-1';

const TYPES: { id: ScheduleBlock['type']; label: string }[] = [
  { id: 'folga', label: 'Folga' },
  { id: 'ferias', label: 'Férias' },
  { id: 'bloqueio', label: 'Compromisso / outro' }
];

const typeLabel = (t: ScheduleBlock['type']) => TYPES.find(x => x.id === t)?.label ?? 'Bloqueio';

interface Props {
  /** Preenchido quando quem está logada é colaboradora: só pode fechar a própria agenda. */
  ownProfessionalId?: string;
}

export default function BlocksManager({ ownProfessionalId }: Props) {
  useDataVersion();
  const today = getNowInSaoPaulo().todayStr;
  const professionals = getProfessionals().filter(p => p.active !== false && p.categories.length > 0);

  const [professionalId, setProfessionalId] = useState(ownProfessionalId ?? professionals[0]?.id ?? '');
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [allDay, setAllDay] = useState(true);
  const [startTime, setStartTime] = useState('13:00');
  const [endTime, setEndTime] = useState('17:00');
  const [type, setType] = useState<ScheduleBlock['type']>('folga');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const proName = (id: string) => getProfessionals().find(p => p.id === id)?.name.split(' ')[0] ?? id;

  // Próximos bloqueios (de hoje em diante)
  const upcoming = getScheduleBlocks(ownProfessionalId)
    .filter(b => !b.date || b.date >= today)
    .sort((a, b) => (a.date ?? '').localeCompare(b.date ?? '') || (a.startTime ?? '').localeCompare(b.startTime ?? ''));

  // Clientes já marcadas no período (o bloqueio não desmarca ninguém)
  const plan = planBlockDays({ from, to, allDay, startTime, endTime });
  const clashes = getBookings().filter(b =>
    b.professionalId === professionalId &&
    b.status !== 'cancelado' &&
    plan.dates.includes(b.date) &&
    (allDay || (b.time < endTime && (b.endTime ?? b.time) > startTime))
  ).length;

  const save = async () => {
    setMessage('');
    setError('');
    if (!professionalId) { setError('Escolha a profissional.'); return; }
    if (plan.error) { setError(plan.error); return; }

    setSaving(true);
    for (const date of plan.dates) {
      const result = await createScheduleBlock({
        professionalId,
        date,
        allDay,
        startTime: allDay ? undefined : startTime,
        endTime: allDay ? undefined : endTime,
        type,
        reason: reason.trim() || undefined
      });
      if (result.error) {
        setSaving(false);
        setError(result.error);
        return;
      }
    }
    setSaving(false);
    const dias = plan.dates.length === 1 ? formatDateLabel(plan.dates[0]) : `${plan.dates.length} dias`;
    setMessage(`Agenda de ${proName(professionalId)} fechada: ${dias}${allDay ? '' : `, das ${startTime} às ${endTime}`}. O site já não oferece esses horários.`);
    setReason('');
  };

  const remove = async (b: ScheduleBlock) => {
    setMessage('');
    setError('');
    const result = await deleteScheduleBlock(b.id);
    if (result.error) { setError(result.error); return; }
    setMessage(`Bloqueio removido. A agenda de ${proName(b.professionalId)} voltou a abrir nesse horário.`);
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-semibold text-[#29231F]">Folgas &amp; Bloqueios</h3>
        <p className="text-xs text-[#7C736D]">Fecha a agenda de uma profissional: o site para de oferecer esses horários na hora.</p>
      </div>

      {message && <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-800" role="status">{message}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">{error}</div>}

      <div className="bg-white border border-[rgba(37,27,23,0.08)] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="blk-pro">Profissional</label>
            {ownProfessionalId ? (
              <div className={`${inputClass} flex items-center bg-[#FAF8F5]`}>{proName(ownProfessionalId)}</div>
            ) : (
              <select id="blk-pro" value={professionalId} onChange={e => setProfessionalId(e.target.value)} className={inputClass}>
                {professionals.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            )}
          </div>
          <div>
            <label className={labelClass} htmlFor="blk-type">Motivo</label>
            <select id="blk-type" value={type} onChange={e => setType(e.target.value as ScheduleBlock['type'])} className={inputClass}>
              {TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="blk-from">De</label>
            <input id="blk-from" type="date" min={today} value={from}
              onChange={e => { setFrom(e.target.value); if (to < e.target.value) setTo(e.target.value); }}
              className={inputClass} />
          </div>
          <div>
            <label className={labelClass} htmlFor="blk-to">Até</label>
            <input id="blk-to" type="date" min={from} value={to} onChange={e => setTo(e.target.value)} className={inputClass} />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-[#29231F] cursor-pointer w-fit">
          <input type="checkbox" checked={allDay} onChange={e => setAllDay(e.target.checked)} className="accent-[#251B17] w-4 h-4" />
          Dia inteiro
        </label>

        {!allDay && (
          <div className="grid gap-4 grid-cols-2 sm:max-w-sm">
            <div>
              <label className={labelClass} htmlFor="blk-start">Das</label>
              <input id="blk-start" type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass} htmlFor="blk-end">Até</label>
              <input id="blk-end" type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className={inputClass} />
            </div>
          </div>
        )}

        <div>
          <label className={labelClass} htmlFor="blk-reason">Observação (opcional)</label>
          <input id="blk-reason" type="text" value={reason} onChange={e => setReason(e.target.value)}
            placeholder="Ex.: consulta médica" maxLength={120} className={inputClass} />
        </div>

        {clashes > 0 && !plan.error && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
            Atenção: {proName(professionalId)} já tem {clashes} {clashes === 1 ? 'cliente marcada' : 'clientes marcadas'} nesse período.
            O bloqueio não desmarca ninguém: remarque ou cancele essas clientes na Agenda Geral.
          </div>
        )}

        <button onClick={save} disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-[#251B17] text-white rounded-lg text-sm font-semibold hover:bg-[#1a120e] transition-colors disabled:opacity-60">
          <CalendarOff size={15} /> {saving ? 'Fechando…' : 'Fechar agenda'}
        </button>
      </div>

      <div className="bg-white border border-[rgba(37,27,23,0.08)] rounded-xl">
        <div className="px-4 py-3 border-b border-[rgba(37,27,23,0.08)] text-sm font-semibold text-[#29231F]">Próximos bloqueios</div>
        {upcoming.length === 0 ? (
          <p className="px-4 py-6 text-sm text-[#7C736D]">Nenhuma agenda fechada daqui para frente.</p>
        ) : (
          <ul className="divide-y divide-[rgba(37,27,23,0.06)]">
            {upcoming.map(b => (
              <li key={b.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#29231F]">
                    {!ownProfessionalId && <span>{proName(b.professionalId)} · </span>}
                    {b.date ? formatDateLabel(b.date) : 'Toda semana'}
                    {' · '}
                    {b.allDay ? 'dia inteiro' : `${b.startTime} às ${b.endTime}`}
                  </p>
                  <p className="text-xs text-[#7C736D] truncate">{typeLabel(b.type)}{b.reason ? ` — ${b.reason}` : ''}</p>
                </div>
                <button onClick={() => remove(b)} aria-label="Remover bloqueio"
                  className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 border border-[rgba(37,27,23,0.12)] rounded-lg text-xs font-semibold text-[#29231F] hover:bg-[#FAF8F5]">
                  <Trash2 size={13} /> Reabrir
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
