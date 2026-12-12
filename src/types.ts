import type { F, P, PL, S } from './data/hrn';

export interface Foto {
  id: string;
  dataUrl: string; // JPEG comprimido
  legenda: string; // ex.: "Vista frontal"
  observacoes: string; // "itens identificados" (um por linha)
  criadaEm: string;
}

export interface Perigo {
  id: string;
  fotoIds: string[];
  zona: string;
  fase: string;
  tipo: string;
  perigo: string;
  dano: string;
  lo?: number;
  fe?: number;
  dph?: number;
  np?: number;
  medida: string;
  etapa: string;
  itemNR12: string;
  funcaoSeguranca: string;
  s?: S;
  f?: F;
  p?: P;
  plAlcancado?: PL | 'N/A';
  loR?: number;
  feR?: number;
  dphR?: number;
  npR?: number;
  validado: boolean;
  requisitosAtendidos: boolean | null;
  responsavel: string;
  prazo: string;
  status: string;
  origem?: 'biblioteca' | 'ia' | 'manual';
}

export interface Revisao {
  rev: string;
  data: string;
  descricao: string;
  autor: string;
}

export interface Analise {
  id: string;
  criadaEm: string;
  atualizadaEm: string;
  tipoDocumento: string; // "Apreciação de Riscos" | "Laudo"
  revisao: string;
  dataDocumento: string;
  revisoes: Revisao[];
  cliente: {
    razaoSocial: string;
    cnpj: string;
    cnae: string;
    endereco: string;
    acompanhante: string;
    logoDataUrl?: string;
  };
  maquina: {
    denominacao: string;
    fabricante: string;
    modelo: string;
    numeroSerie: string;
    ano: string;
    capacidade: string;
    tensao: string;
    utilidades: string;
    operadoresTurno: string;
    setor: string;
  };
  descricao: {
    aplicacao: string; // finalidade / aplicação
    funcionamento: string; // descrição do processo / ciclo
    usoPrevisto: string;
    mauUsoPrevisivel: string;
    limitesEspaco: string;
    limitesTempo: string;
    modosOperacao: string;
    pessoasExpostas: string;
    dispositivosExistentes: string;
  };
  fotos: Foto[];
  perigos: Perigo[];
  normas: string[];
  plrGeral: string;
  parecer: string;
  conformidade: 'nao_adequada' | 'adequada' | 'parcial' | '';
  recomendacoes: string;
  oportunidades: string;
}

export interface Config {
  empresa: {
    razaoSocial: string;
    cnpj: string;
    cnae: string;
    crea: string;
    endereco: string;
    whatsapp: string;
    email: string;
    site: string;
  };
  responsavel: {
    nome: string;
    titulo: string;
    crea: string;
  };
  limiteResidual: number;
  apiKey: string;
}
