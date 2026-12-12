// Tabelas do método HRN conforme a "Calculadora HRN – NR-12" Rev. 01 da MR Engenharia
// (adaptadas de Steel, 1990; enquadramento ABNT ISO/TR 14121-2).
// HRN = LO × FE × DPH × NP

export interface Opcao {
  valor: number;
  rotulo: string;
  descricao?: string;
}

export const LO: Opcao[] = [
  { valor: 0.033, rotulo: 'Quase impossível', descricao: 'Pode ocorrer somente em circunstâncias extremas' },
  { valor: 0.1, rotulo: 'Altamente improvável', descricao: 'Embora concebível' },
  { valor: 1, rotulo: 'Improvável', descricao: 'Mas pode ocorrer' },
  { valor: 1.5, rotulo: 'Possível', descricao: 'Mas não usual' },
  { valor: 2, rotulo: 'Alguma chance', descricao: 'Pode acontecer' },
  { valor: 5, rotulo: 'Provável', descricao: 'Sem surpresas' },
  { valor: 10, rotulo: 'Muito provável', descricao: 'Esperado' },
  { valor: 15, rotulo: 'Certeza', descricao: 'Sem dúvida' },
];

export const FE: Opcao[] = [
  { valor: 0.1, rotulo: 'Raramente' },
  { valor: 0.5, rotulo: 'Anualmente' },
  { valor: 1, rotulo: 'Mensalmente' },
  { valor: 1.5, rotulo: 'Semanalmente' },
  { valor: 2.5, rotulo: 'Diariamente' },
  { valor: 4, rotulo: 'De hora em hora' },
  { valor: 5, rotulo: 'Constantemente' },
];

export const DPH: Opcao[] = [
  { valor: 0.1, rotulo: 'Arranhão ou escoriação' },
  { valor: 0.5, rotulo: 'Dilaceração, corte ou enfermidade leve' },
  { valor: 1, rotulo: 'Fratura leve de ossos (dedos das mãos ou dos pés)' },
  { valor: 2, rotulo: 'Fratura de ossos menores ou doença temporária menor' },
  { valor: 4, rotulo: 'Fratura de ossos maiores ou doença temporária maior' },
  { valor: 8, rotulo: 'Amputação de mão ou perna; perda parcial da audição ou da visão' },
  { valor: 10, rotulo: 'Perda de dois membros ou dos dois olhos (permanente)' },
  { valor: 12, rotulo: 'Enfermidade permanente ou crítica' },
  { valor: 15, rotulo: 'Fatalidade' },
];

export const NP: Opcao[] = [
  { valor: 1, rotulo: '1 a 2 pessoas' },
  { valor: 2, rotulo: '3 a 7 pessoas' },
  { valor: 4, rotulo: '8 a 15 pessoas' },
  { valor: 8, rotulo: '16 a 50 pessoas' },
  { valor: 12, rotulo: 'Mais de 50 pessoas' },
];

export const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
export const rotuloOpcao = (lista: Opcao[], v?: number) => {
  const o = lista.find((x) => x.valor === v);
  return o ? `${fmt(o.valor)} – ${o.rotulo}` : '';
};

export type Escala = 'Aceitável' | 'Baixo' | 'Médio' | 'Alto';

export interface Classe {
  ate: number; // limite superior inclusivo
  classe: string;
  escala: Escala;
  acao: string;
  cor: string;
}

// Tabela 5 – limites superiores inclusivos
export const CLASSES: Classe[] = [
  { ate: 1, classe: 'Aceitável', escala: 'Aceitável', acao: 'Manter as medidas existentes e monitorar', cor: '#2e7d32' },
  { ate: 5, classe: 'Muito baixo', escala: 'Baixo', acao: 'Ação em até 1 ano', cor: '#7cb342' },
  { ate: 10, classe: 'Baixo', escala: 'Baixo', acao: 'Ação em até 3 meses', cor: '#c0ca33' },
  { ate: 50, classe: 'Significativo', escala: 'Médio', acao: 'Ação em até 1 mês', cor: '#f7bd22' },
  { ate: 100, classe: 'Alto', escala: 'Alto', acao: 'Ação em até 1 semana', cor: '#fb8c00' },
  { ate: 500, classe: 'Muito alto', escala: 'Alto', acao: 'Ação em até 1 dia', cor: '#f4511e' },
  { ate: 1000, classe: 'Extremo', escala: 'Alto', acao: 'Ação imediata', cor: '#d32f2f' },
  { ate: Infinity, classe: 'Inaceitável', escala: 'Alto', acao: 'Paralisar a atividade até a adoção de medidas', cor: '#8e0000' },
];

export const LIMITE_RESIDUAL_PADRAO = 10;

export interface ParamHRN {
  lo?: number;
  fe?: number;
  dph?: number;
  np?: number;
}

export function calcHRN(p: ParamHRN): number | undefined {
  if (p.lo == null || p.fe == null || p.dph == null || p.np == null) return undefined;
  return Math.round(p.lo * p.fe * p.dph * p.np * 100) / 100;
}

export function classificar(hrn?: number): Classe | undefined {
  if (hrn == null) return undefined;
  return CLASSES.find((c) => hrn <= c.ate);
}

// ABNT NBR ISO 13849-1, Anexo A
export type S = 'S1' | 'S2';
export type F = 'F1' | 'F2';
export type P = 'P1' | 'P2';
export type PL = 'a' | 'b' | 'c' | 'd' | 'e';

const GRAFICO: Record<string, PL> = {
  S1F1P1: 'a', S1F1P2: 'b', S1F2P1: 'b', S1F2P2: 'c',
  S2F1P1: 'c', S2F1P2: 'd', S2F2P1: 'd', S2F2P2: 'e',
};

export function calcPLr(s?: S, f?: F, p?: P): PL | undefined {
  if (!s || !f || !p) return undefined;
  return GRAFICO[s + f + p];
}

export const CATEGORIA_USUAL: Record<PL, string> = {
  a: 'B',
  b: 'B, 1 ou 2',
  c: '1, 2 ou 3',
  d: '2 ou 3 (usualmente Cat. 3)',
  e: '4 (ou 3 com MTTFd e DCavg altos)',
};

export const SFP_DESC = {
  S1: 'Lesão leve (normalmente reversível)',
  S2: 'Lesão grave (normalmente irreversível, incluindo morte)',
  F1: 'Exposição rara a pouco frequente e/ou de curta duração',
  F2: 'Exposição frequente a contínua e/ou de longa duração',
  P1: 'Possível evitar ou limitar o dano sob condições específicas',
  P2: 'Pouco possível evitar ou limitar o dano',
};

export const ETAPAS = [
  '1 – Projeto intrinsecamente seguro',
  '2 – Proteção de segurança e medidas complementares',
  '3 – Informação para uso',
  'Medida organizacional / EPI / capacitação',
] as const;

export const FASES = [
  'Transporte',
  'Montagem e instalação',
  'Comissionamento',
  'Operação normal',
  'Ajuste / setup / troca de ferramenta',
  'Limpeza',
  'Manutenção',
  'Inspeção',
  'Busca de defeitos',
  'Desativação e desmonte',
  'Todas as fases',
];

export const TIPOS_PERIGO = [
  'Mecânico',
  'Elétrico',
  'Térmico',
  'Ruído',
  'Vibração',
  'Radiação',
  'Materiais e substâncias',
  'Ergonômico',
  'Associado ao ambiente de uso',
  'Combinação de perigos',
];

export interface AvaliacaoAceitacao {
  texto: string;
  ok: boolean;
}

export interface EntradaAceitacao {
  hrnResidual?: number;
  dphResidual?: number;
  etapa?: string;
  plr?: PL;
  plAlcancado?: PL | 'N/A';
  validado?: boolean;
  requisitosAtendidos?: boolean | null;
  limite?: number;
}

// Mesma lógica da coluna "Aceitação do risco residual" da Calculadora HRN Rev. 01
export function avaliarAceitacao(e: EntradaAceitacao): AvaliacaoAceitacao | undefined {
  const limite = e.limite ?? LIMITE_RESIDUAL_PADRAO;
  if (e.hrnResidual == null) return undefined;
  if (e.requisitosAtendidos === false) return { ok: false, texto: 'Não aceitável – requisito da NR-12 não atendido' };
  if (e.requisitosAtendidos !== true) return { ok: false, texto: 'Pendente – verificar requisitos da NR-12' };
  const soInformacao = !!e.etapa && (e.etapa.startsWith('3') || e.etapa.startsWith('M'));
  if (soInformacao && (e.dphResidual ?? 0) >= 8)
    return { ok: false, texto: 'Não aceitável – lesão grave exige proteção de engenharia' };
  if (e.hrnResidual > limite) return { ok: false, texto: 'Não aceitável – reduzir o risco' };
  if (!e.plr) return e.validado ? { ok: true, texto: 'Aceitável' } : { ok: false, texto: 'Pendente – validar medidas' };
  if (!e.plAlcancado || e.plAlcancado === 'N/A') return { ok: false, texto: 'Pendente – calcular PL' };
  if (e.plAlcancado < e.plr) return { ok: false, texto: 'Não aceitável – PL < PLr' };
  return e.validado ? { ok: true, texto: 'Aceitável' } : { ok: false, texto: 'Pendente – validar medidas' };
}
