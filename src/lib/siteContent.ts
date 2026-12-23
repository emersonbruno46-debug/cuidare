// ─────────────────────────────────────────────
// CUIDARE — Textos do site que a administradora pode mudar pelo painel
// O texto original fica aqui. No banco (business_settings.site_texts) fica só o que foi alterado.
// ─────────────────────────────────────────────

export type SiteTextKey =
  | 'heroEyebrow' | 'heroTitle' | 'heroText'
  | 'aboutTitle' | 'aboutText'
  | 'servicesText' | 'pricesNote'
  | 'teamText'
  | 'hoursNote'
  | 'ctaText';

export type SiteTexts = Record<SiteTextKey, string>;

export interface SiteTextField {
  key: SiteTextKey;
  section: string;   // parte do site onde aparece
  label: string;
  original: string;
  maxLength: number;
}

export const SITE_TEXT_FIELDS: SiteTextField[] = [
  { key: 'heroEyebrow', section: 'Abertura do site', label: 'Linha pequena acima do título', maxLength: 80,
    original: 'Espaço de Beleza e Bem-Estar em Taiobeiras' },
  { key: 'heroTitle', section: 'Abertura do site', label: 'Título principal', maxLength: 90,
    original: 'O cuidado que você merece, em cada detalhe.' },
  { key: 'heroText', section: 'Abertura do site', label: 'Texto abaixo do título', maxLength: 300,
    original: 'Agende online de forma rápida e segura com nossas especialistas. Escolha seu procedimento e desfrute de uma experiência acolhedora, sofisticada e feita sob medida para você.' },
  { key: 'aboutTitle', section: 'O Espaço', label: 'Título', maxLength: 90,
    original: 'Um conceito completo de cuidado para você.' },
  { key: 'aboutText', section: 'O Espaço', label: 'Texto', maxLength: 500,
    original: 'O Cuidare Studio foi planejado para reunir excelência estética e bem-estar em um único endereço. Uma infraestrutura moderna e acolhedora unida a uma equipe altamente capacitada para proporcionar conforto absoluto.' },
  { key: 'servicesText', section: 'Serviços', label: 'Texto de apresentação', maxLength: 200,
    original: 'Selecione uma categoria abaixo para conhecer nossos procedimentos e valores.' },
  { key: 'pricesNote', section: 'Serviços', label: 'Observação no fim da lista de preços', maxLength: 200,
    original: '* Valores e durações estimadas de referência, sujeitos à avaliação capilar.' },
  { key: 'teamText', section: 'Equipe', label: 'Texto de apresentação', maxLength: 200,
    original: 'Especialistas dedicadas com atendimento humanizado e técnicas avançadas.' },
  { key: 'hoursNote', section: 'Horários', label: 'Observação abaixo dos horários', maxLength: 200,
    original: '* Atendimento de Noivas, Debutantes e produções de eventos sob agendamento prévio.' },
  { key: 'ctaText', section: 'Final do site', label: 'Texto do convite para agendar', maxLength: 200,
    original: 'Escolha o serviço, selecione a data no calendário e agende seu horário com total comodidade.' }
];

type Custom = Partial<Record<string, unknown>> | null | undefined;

const customText = (custom: Custom, key: string): string => {
  const value = custom?.[key];
  return typeof value === 'string' ? value.trim() : '';
};

/** Texto que o site mostra: o alterado no painel ou, se estiver em branco, o original. */
export function resolveSiteTexts(custom: Custom): SiteTexts {
  return Object.fromEntries(SITE_TEXT_FIELDS.map(f => [f.key, customText(custom, f.key) || f.original])) as SiteTexts;
}

/** O que vai para o banco: só os textos diferentes do original. */
export function cleanSiteTexts(values: Custom): Partial<SiteTexts> {
  return Object.fromEntries(
    SITE_TEXT_FIELDS
      .map(f => [f.key, customText(values, f.key)] as const)
      .filter(([key, text]) => text && text !== SITE_TEXT_FIELDS.find(f => f.key === key)!.original)
  );
}

const DAY_NAMES = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

interface DayHours {
  dayOfWeek: number;
  open: string;
  close: string;
  closed: boolean;
  breakStart?: string;
  breakEnd?: string;
}

/** Horário de funcionamento para o site, de segunda a domingo, juntando dias seguidos iguais. */
export function formatOpeningHours(openingHours: DayHours[]): { days: string; hours: string; closed: boolean }[] {
  const groups: { first: number; last: number; hours: string; closed: boolean }[] = [];
  for (const d of [1, 2, 3, 4, 5, 6, 0]) {
    const h = openingHours.find(x => x.dayOfWeek === d);
    if (!h) continue;
    const hours = h.closed
      ? 'Fechado'
      : h.breakStart && h.breakEnd
        ? `${h.open} às ${h.breakStart} e ${h.breakEnd} às ${h.close}`
        : `${h.open} às ${h.close}`;
    const prev = groups[groups.length - 1];
    if (prev && prev.hours === hours) prev.last = d;
    else groups.push({ first: d, last: d, hours, closed: h.closed });
  }
  return groups.map(g => ({
    days: g.first === g.last ? DAY_NAMES[g.first] : `${DAY_NAMES[g.first]} a ${DAY_NAMES[g.last]}`,
    hours: g.hours,
    closed: g.closed
  }));
}
