// ─────────────────────────────────────────────
// CUIDARE — Folgas e bloqueios de agenda
// Transforma "de tal dia até tal dia" na lista de dias a bloquear.
// ─────────────────────────────────────────────

import { addDaysToDateString } from './dateUtils';

const MAX_DAYS = 90;

export interface BlockPlanInput {
  from: string;       // YYYY-MM-DD
  to: string;         // YYYY-MM-DD
  allDay: boolean;
  startTime?: string; // HH:MM (quando não é o dia inteiro)
  endTime?: string;   // HH:MM
}

export interface BlockPlan {
  dates: string[];
  error?: string;
}

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const isTime = (s?: string) => !!s && /^\d{2}:\d{2}$/.test(s);

/** Valida o pedido e devolve um dia por linha a gravar em schedule_blocks. */
export function planBlockDays(input: BlockPlanInput): BlockPlan {
  const { from, to, allDay, startTime, endTime } = input;

  if (!isDate(from) || !isDate(to)) return { dates: [], error: 'Escolha a data de início e a data final.' };
  if (to < from) return { dates: [], error: 'A data final não pode ser antes da data de início.' };

  if (!allDay) {
    if (!isTime(startTime) || !isTime(endTime)) return { dates: [], error: 'Preencha o horário de início e de fim.' };
    if (endTime! <= startTime!) return { dates: [], error: 'O horário final precisa ser depois do horário de início.' };
  }

  const dates: string[] = [];
  let current = from;
  while (current <= to) {
    dates.push(current);
    if (dates.length > MAX_DAYS) {
      return { dates: [], error: `Bloqueie no máximo ${MAX_DAYS} dias de uma vez.` };
    }
    current = addDaysToDateString(current, 1);
  }
  return { dates };
}
