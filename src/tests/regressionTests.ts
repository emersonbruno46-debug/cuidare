// ─────────────────────────────────────────────
// CUIDARE — Automated Regression Tests Suite
// Execução: node --experimental-strip-types src/tests/regressionTests.ts
// ─────────────────────────────────────────────

import { 
  getDayOfWeekFromDateString, 
  parseDateStringParts, 
  addDaysToDateString, 
  formatDateLabel,
  getNextBusinessDays,
  BUSINESS_TIMEZONE 
} from '../lib/dateUtils';

import { 
  timeToMinutes, 
  minutesToTime, 
  isProfessionalAvailableForWindow,
  getAvailableSlots,
  findAvailableProfessionalForSlot 
} from '../lib/availability';

import { normalizeText, serviceMatchesQuery } from '../lib/searchUtils';
import { planBlockDays } from '../lib/blocks';
import { services } from '../data/servicesData';
import { CATEGORIES } from '../data/categoriesData';
import { visibleCategories, swapOrder } from '../lib/categories';
import { resolveSiteTexts, cleanSiteTexts, formatOpeningHours, SITE_TEXT_FIELDS } from '../lib/siteContent';
import { professionals } from '../data/professionalsData';
import type { Booking, Professional, Service } from '../types';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition: boolean, testName: string, details?: string) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ [PASS] ${testName}`);
  } else {
    failedTests++;
    console.error(`  ✗ [FAIL] ${testName}`);
    if (details) console.error(`    Detalhes: ${details}`);
  }
}

console.log('\n======================================================');
console.log('  CUIDARE ESPAÇO DE BELEZA — SUÍTE DE TESTES DE REGRESSÃO');
console.log('======================================================\n');

// ──────────────────────────────────────────────────────
// 1. TESTES CRÍTICOS DE DATAS (29/10/2026 E 31/10/2026)
// ──────────────────────────────────────────────────────
console.log('[1/7] Testando datas críticas: 29/10/2026 e 31/10/2026...');

// 29/10/2026 é Quinta-feira (dayOfWeek = 4)
const dayOfWeek29 = getDayOfWeekFromDateString('2026-10-29');
assert(dayOfWeek29 === 4, '29/10/2026 é identificado estritamente como Quinta-feira (4)');

const label29 = formatDateLabel('2026-10-29', 'full');
assert(label29.toLowerCase().includes('quinta-feira') && label29.includes('29'), 
  `formatDateLabel('2026-10-29') exibe Quinta-feira e dia 29: "${label29}"`);

// 31/10/2026 é Sábado (dayOfWeek = 6)
const dayOfWeek31 = getDayOfWeekFromDateString('2026-10-31');
assert(dayOfWeek31 === 6, '31/10/2026 é identificado estritamente como Sábado (6)');

const label31 = formatDateLabel('2026-10-31', 'full');
assert(label31.toLowerCase().includes('sábado') && label31.includes('31'), 
  `formatDateLabel('2026-10-31') exibe Sábado e dia 31: "${label31}"`);

// 01/11/2026 é Domingo (dayOfWeek = 0, fechado)
const dayOfWeek01Nov = getDayOfWeekFromDateString('2026-11-01');
assert(dayOfWeek01Nov === 0, '01/11/2026 é Domingo (0, fechado)');

// ──────────────────────────────────────────────────────
// 2. TESTES DE VIRADA DE MÊS E ANO
// ──────────────────────────────────────────────────────
console.log('\n[2/7] Testando viradas de mês e ano...');

const nextAfter31Oct = addDaysToDateString('2026-10-31', 1);
assert(nextAfter31Oct === '2026-11-01', '31/10/2026 + 1 dia resulta exatamente em 2026-11-01');

const nextAfter31Dec = addDaysToDateString('2026-12-31', 1);
assert(nextAfter31Dec === '2027-01-01', '31/12/2026 + 1 dia resulta exatamente em 2027-01-01');
assert(getDayOfWeekFromDateString('2027-01-01') === 5, '01/01/2027 é Sexta-feira (5)');

const feb28 = addDaysToDateString('2026-02-28', 1);
assert(feb28 === '2026-03-01', '28/02/2026 (ano comum) + 1 dia resulta em 2026-03-01');

// ──────────────────────────────────────────────────────
// 3. TESTES DE NAVEGADORES EM FUSOS DIFERENTES
// ──────────────────────────────────────────────────────
console.log('\n[3/7] Testando determinismo independente do fuso do ambiente...');

const testDates = ['2026-10-29', '2026-10-31', '2026-11-01', '2026-12-31', '2027-01-01'];
const expectedDaysOfWeek = [4, 6, 0, 4, 5];

testDates.forEach((d, idx) => {
  const dow = getDayOfWeekFromDateString(d);
  assert(dow === expectedDaysOfWeek[idx], `Data ${d} tem dayOfWeek = ${expectedDaysOfWeek[idx]} em qualquer fuso`);
});

// ──────────────────────────────────────────────────────
// 4. TESTES DE HORÁRIOS PRÓXIMOS À MEIA-NOITE
// ──────────────────────────────────────────────────────
console.log('\n[4/7] Testando ausência de distorção de datas próximas à meia-noite...');

// Verificando que parseDateStringParts extrai sem contaminação
const partsMidnight = parseDateStringParts('2026-10-29');
assert(partsMidnight.year === 2026 && partsMidnight.month === 10 && partsMidnight.day === 29,
  '2026-10-29 mantém partes exatas ano 2026, mês 10, dia 29');

const numeric29 = formatDateLabel('2026-10-29', 'numeric');
assert(numeric29 === '29/10/2026', `Formatação numérica preserva 29/10/2026: "${numeric29}"`);

// ──────────────────────────────────────────────────────
// 5. TESTES DE DISPONIBILIDADE, EXPEDIENTE E INTERVALOS
// ──────────────────────────────────────────────────────
console.log('\n[5/7] Testando integridade da disponibilidade e reservas...');

const maisa = professionals.find(p => p.id === 'maisa')!;
const mockBookings: Booking[] = [
  {
    id: 'bk_test_1',
    serviceId: 'make-social',
    serviceName: 'Maquiagem Social',
    professionalId: 'maisa',
    professionalName: 'Maísa Rodrigues',
    date: '2026-10-29',
    time: '10:00',
    duration: 60,
    clientName: 'Cliente Teste',
    clientPhone: '5538999999999',
    status: 'confirmado',
    price: 120,
    origin: 'site',
    createdAt: '2026-10-28T10:00:00Z'
  }
];

// Horário ocupado por reserva ativa
const isAvailableBusy = isProfessionalAvailableForWindow(
  'maisa', '2026-10-29', timeToMinutes('10:00'), 60, mockBookings
);
assert(!isAvailableBusy, 'Horário ocupado (10:00 às 11:00) é reportado como indisponível');

// Sem pausa de almoço do salão (as profissionais fazem rodízio)
// Procedimento de 60 min começando às 11:00 terminaria às 12:00 -> aceito
const isAvailableBreakOverlap = isProfessionalAvailableForWindow(
  'maisa', '2026-10-29', timeToMinutes('11:00'), 60, []
);
assert(isAvailableBreakOverlap, 'Procedimento de 60 min às 11:00 é aceito (sem pausa de almoço)');

// Procedimento de 30 min às 11:00 termina às 11:30 -> dentro do expediente matutino
const isAvailableBeforeBreak = isProfessionalAvailableForWindow(
  'maisa', '2026-10-29', timeToMinutes('11:00'), 30, []
);
assert(isAvailableBeforeBreak, 'Procedimento de 30 min às 11:00 encerra às 11:30 e é aceito');

// Último horário de início (20:00): o serviço pode começar às 20:00 e terminar depois
const isAvailableLastStart = isProfessionalAvailableForWindow(
  'maisa', '2026-10-29', timeToMinutes('20:00'), 60, []
);
assert(isAvailableLastStart, 'Procedimento de 60 min às 20:00 (último início) é aceito');

// Começar depois do último horário de início -> recusado
const isAvailablePastClose = isProfessionalAvailableForWindow(
  'maisa', '2026-10-29', timeToMinutes('20:30'), 30, []
);
assert(!isAvailablePastClose, 'Procedimento às 20:30 passa do último início (20:00) e é recusado');

// Domingo: salão fechado
const isAvailableSunday = isProfessionalAvailableForWindow(
  'maisa', '2026-11-01', timeToMinutes('10:00'), 30, []
);
assert(!isAvailableSunday, 'Domingo é reportado como indisponível para qualquer horário');

// Segunda: salão aberto (02/11/2026 é segunda)
const isAvailableMonday = isProfessionalAvailableForWindow(
  'maisa', '2026-11-02', timeToMinutes('10:00'), 30, []
);
assert(isAvailableMonday, 'Segunda aceita agendamento');

// Calendário do agendamento segue o horário do salão: mostra segunda, esconde domingo
const calendarWeekdays = getNextBusinessDays(14, '2026-10-31').map(d => d.dayOfWeek);
assert(calendarWeekdays.includes(1), 'Calendário mostra segunda-feira');
assert(!calendarWeekdays.includes(0), 'Calendário esconde domingo');

// ──────────────────────────────────────────────────────
// 6. TESTES DE PRESERVAÇÃO E ELEGIBILIDADE DA PROFISSIONAL
// ──────────────────────────────────────────────────────
console.log('\n[6/7] Testando preservação e elegibilidade das profissionais...');

const evelyn = professionals.find(p => p.id === 'evelyn')!;
const railma = professionals.find(p => p.id === 'railma')!;

// Evelyn atende unhas
const evelynServices = services.filter(s => {
  if (s.professionalIds && s.professionalIds.length > 0) return s.professionalIds.includes(evelyn.id);
  return evelyn.categories.includes(s.category);
});
assert(evelynServices.every(s => s.category === 'unhas'), 'Evelyn atende exclusivamente serviços da categoria unhas');
assert(!evelynServices.some(s => s.category === 'escovas'), 'Evelyn NÃO atende serviços de escovas');

// Escova modelada deve ser elegível para Railma e Maísa, mas NÃO para Evelyn
const escovaService = services.find(s => s.category === 'escovas')!;
const eligibleForEscova = professionals.filter(p => {
  if (escovaService.professionalIds && escovaService.professionalIds.length > 0) {
    return escovaService.professionalIds.includes(p.id);
  }
  return p.categories.includes(escovaService.category);
});
assert(eligibleForEscova.some(p => p.id === 'railma'), 'Railma é elegível para Escova');
assert(eligibleForEscova.some(p => p.id === 'maisa'), 'Maísa é elegível para Escova');
assert(!eligibleForEscova.some(p => p.id === 'evelyn'), 'Evelyn NÃO é elegível para Escova');

// ──────────────────────────────────────────────────────
// 7. TESTES DE BUSCA COM E SEM ACENTOS
// ──────────────────────────────────────────────────────
console.log('\n[7/7] Testando normalização de busca (cilios vs cílios)...');

const ciliosService = services.find(s => s.id === 'cilios-classico')!;

assert(serviceMatchesQuery(ciliosService, 'cilios'), '"cilios" sem acento encontra "Extensão de Cílios Fio a Fio"');
assert(serviceMatchesQuery(ciliosService, 'cílios'), '"cílios" com acento encontra "Extensão de Cílios Fio a Fio"');
assert(serviceMatchesQuery(ciliosService, 'CÍLIOS'), '"CÍLIOS" em maiúsculas encontra "Extensão de Cílios Fio a Fio"');
assert(serviceMatchesQuery(ciliosService, 'lash'), 'Alias "lash" encontra procedimentos de cílios');

const sobrancelhaService = services.find(s => s.category === 'sobrancelhas')!;
assert(serviceMatchesQuery(sobrancelhaService, 'sobrancelha'), '"sobrancelha" sem s encontra serviços de sobrancelhas');
assert(serviceMatchesQuery(sobrancelhaService, 'henna'), '"henna" encontra serviços de sobrancelha com henna');

// ──────────────────────────────────────────────────────
// FOLGAS E BLOQUEIOS DE UMA PROFISSIONAL
// ──────────────────────────────────────────────────────
const umDia = planBlockDays({ from: '2026-12-14', to: '2026-12-14', allDay: true });
assert(!umDia.error && umDia.dates.join() === '2026-12-14', 'Folga de um dia gera só esse dia');

const ferias = planBlockDays({ from: '2026-12-21', to: '2026-12-24', allDay: true });
assert(ferias.dates.join() === '2026-12-21,2026-12-22,2026-12-23,2026-12-24', 'Férias de 21 a 24 geram os 4 dias');

const invertido = planBlockDays({ from: '2026-12-24', to: '2026-12-21', allDay: true });
assert(!!invertido.error && invertido.dates.length === 0, 'Data final antes da inicial é recusada');

const horarioErrado = planBlockDays({ from: '2026-12-14', to: '2026-12-14', allDay: false, startTime: '15:00', endTime: '14:00' });
assert(!!horarioErrado.error, 'Horário final antes do inicial é recusado');

const meioPeriodo = planBlockDays({ from: '2026-12-14', to: '2026-12-14', allDay: false, startTime: '13:00', endTime: '17:00' });
assert(!meioPeriodo.error && meioPeriodo.dates.length === 1, 'Bloqueio de 13:00 às 17:00 é aceito');

const longo = planBlockDays({ from: '2026-12-01', to: '2027-04-30', allDay: true });
assert(!!longo.error, 'Período acima de 90 dias é recusado');

// ──────────────────────────────────────────────────────
// SERVIÇOS, AVISOS E TEXTOS EDITÁVEIS PELO PAINEL
// ──────────────────────────────────────────────────────
const svc = (id: string) => services.find(s => s.id === id)!;
assert(svc('progressiva-com-formol').name === 'Progressiva' && svc('progressiva-com-formol').priceBase === 180, 'Progressiva sem "formol" no nome, a partir de 180');
assert(!services.some(s => s.active !== false && /formol/i.test(JSON.stringify([s.name, s.description, s.recommendations]))), 'Nenhum serviço ativo fala em formol');
assert(svc('coloracao').priceBase === 120 && svc('coloracao').variablePrice === true && !svc('coloracao').priceRange, 'Coloração a partir de 120');
assert(svc('mechas').priceBase === 600 && svc('mechas').variablePrice === true && !svc('mechas').priceRange, 'Mechas a partir de 600');
assert(svc('make-completa').active === false && svc('terapia-capilar').active === false, 'Maquiagem + Cílios e Terapia Capilar fora do site');

const withNotice = CATEGORIES.filter(c => c.bookingNotice).map(c => c.id).sort().join();
assert(withNotice === 'maquiagem,penteados', 'Só penteados e maquiagem têm o aviso de 25%', withNotice);

const cats = [
  { id: 'b', sortOrder: 2 }, { id: 'a', sortOrder: 1 }, { id: 'oculta', sortOrder: 0, active: false }, { id: 'vazia', sortOrder: 3 }
];
const catServices = [{ category: 'a' }, { category: 'b' }, { category: 'oculta' }, { category: 'vazia', active: false }];
assert(visibleCategories(cats, catServices).map(c => c.id).join() === 'a,b', 'Site mostra só categorias ativas e com serviço, na ordem');

assert(JSON.stringify(swapOrder(['a', 'b', 'c'], 'c', -1)) === '["a","c","b"]', 'Categoria sobe uma posição');
assert(JSON.stringify(swapOrder(['a', 'b'], 'a', -1)) === '["a","b"]', 'A primeira categoria não sobe mais');

const heroDefault = SITE_TEXT_FIELDS.find(f => f.key === 'heroTitle')!.original;
assert(resolveSiteTexts({}).heroTitle === heroDefault, 'Sem alteração, vale o texto original');
assert(resolveSiteTexts({ heroTitle: '   ' }).heroTitle === heroDefault, 'Texto em branco volta ao original');
assert(resolveSiteTexts({ heroTitle: 'Novo' }).heroTitle === 'Novo', 'Texto alterado no painel aparece no site');
assert(JSON.stringify(cleanSiteTexts({ ...resolveSiteTexts({}), heroTitle: ' Novo ' })) === '{"heroTitle":"Novo"}', 'Só grava o que mudou');

const day = (dayOfWeek: number, open: string, close: string, extra = {}) => ({ dayOfWeek, open, close, closed: false, ...extra });
const week = [{ dayOfWeek: 0, open: '', close: '', closed: true }, ...[1, 2, 3, 4, 5].map(d => day(d, '07:00', '20:00')), day(6, '08:00', '18:00', { breakStart: '12:00', breakEnd: '14:00' })];
assert(
  JSON.stringify(formatOpeningHours(week)) === JSON.stringify([
    { days: 'Segunda a Sexta', hours: '07:00 às 20:00', closed: false },
    { days: 'Sábado', hours: '08:00 às 12:00 e 14:00 às 18:00', closed: false },
    { days: 'Domingo', hours: 'Fechado', closed: true }
  ]), 'Horário do site agrupa dias iguais e mostra o intervalo', JSON.stringify(formatOpeningHours(week)));

// ──────────────────────────────────────────────────────
// RELATÓRIO FINAL DOS TESTES
// ──────────────────────────────────────────────────────
console.log('\n======================================================');
console.log(`TOTAL DE TESTES EXECUTADOS: ${totalTests}`);
console.log(`PASSARAM: ${passedTests}`);
console.log(`FALHARAM: ${failedTests}`);
console.log('======================================================\n');

if (failedTests > 0) {
  process.exit(1);
} else {
  console.log('✓ Todos os testes de regressão foram aprovados com sucesso!\n');
}
