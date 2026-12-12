import { createStore, del, get, keys, set } from 'idb-keyval';
import type { Analise, Config, Perigo } from './types';
import { NORMAS } from './data/normas';
import type { ModeloPerigo } from './data/perigos';

const db = createStore('nr12-mr', 'dados');

export const uid = () =>
  (crypto as Crypto & { randomUUID?: () => string }).randomUUID?.() ??
  Math.random().toString(36).slice(2) + Date.now().toString(36);

export const hoje = () => new Date().toISOString().slice(0, 10);

export const CONFIG_PADRAO: Config = {
  empresa: {
    razaoSocial: 'Mauricio Ribeiro Engenharia Ltda. (MR Engenharia)',
    cnpj: '26.876.074/0001-80',
    cnae: '71.12-0-00 — Serviços de engenharia',
    crea: 'CREA-PR 80383',
    endereco: 'Rua Lourenço Jankowski, 2839 — Passaúna — Araucária/PR',
    whatsapp: '(41) 99216-4852',
    email: 'contato@mrenge.com.br',
    site: 'www.mrenge.com.br',
  },
  responsavel: {
    nome: 'Mauricio Ribeiro',
    titulo: 'Engenheiro de Produção e de Segurança do Trabalho',
    crea: 'CREA-PR 125.160/D',
  },
  limiteResidual: 10,
  apiKey: '',
};

export async function carregarConfig(): Promise<Config> {
  const c = await get<Config>('config', db);
  return c ? { ...CONFIG_PADRAO, ...c, empresa: { ...CONFIG_PADRAO.empresa, ...c.empresa }, responsavel: { ...CONFIG_PADRAO.responsavel, ...c.responsavel } } : CONFIG_PADRAO;
}
export const salvarConfig = (c: Config) => set('config', c, db);

export function novaAnalise(): Analise {
  const agora = new Date().toISOString();
  return {
    id: uid(),
    criadaEm: agora,
    atualizadaEm: agora,
    tipoDocumento: 'Apreciação de Riscos de Máquinas – NR-12',
    revisao: '00',
    dataDocumento: hoje(),
    revisoes: [{ rev: '00', data: hoje(), descricao: 'Emissão inicial (inspeção em campo).', autor: CONFIG_PADRAO.responsavel.nome }],
    cliente: { razaoSocial: '', cnpj: '', cnae: '', endereco: '', acompanhante: '' },
    maquina: { denominacao: '', fabricante: '', modelo: '', numeroSerie: '', ano: '', capacidade: '', tensao: '', utilidades: '', operadoresTurno: '', setor: '' },
    descricao: { aplicacao: '', funcionamento: '', usoPrevisto: '', mauUsoPrevisivel: '', limitesEspaco: '', limitesTempo: '', modosOperacao: '', pessoasExpostas: '', dispositivosExistentes: '' },
    fotos: [],
    perigos: [],
    normas: NORMAS.filter((n) => n.padrao).map((n) => n.codigo),
    plrGeral: '',
    parecer: '',
    conformidade: '',
    recomendacoes: '',
    oportunidades:
      'Capacitar operadores e manutentores conforme o conteúdo programático do Anexo II da NR-12 (item 12.16).\n' +
      'Elaborar ou ajustar procedimentos de manutenção, inspeção, preparação, ajuste, reparo e limpeza (item 12.11), incluindo bloqueio e etiquetagem de energias (LOTO).\n' +
      'Elaborar ou ajustar procedimentos de trabalho e segurança específicos da máquina (item 12.14) e capacitar os operadores.',
  };
}

export function perigoVazio(): Perigo {
  return {
    id: uid(), fotoIds: [], zona: '', fase: 'Operação normal', tipo: 'Mecânico', perigo: '', dano: '',
    medida: '', etapa: '2 – Proteção de segurança e medidas complementares', itemNR12: '', funcaoSeguranca: '',
    validado: false, requisitosAtendidos: null, responsavel: '', prazo: '', status: 'Pendente', origem: 'manual',
  };
}

export function perigoDeModelo(m: ModeloPerigo, zona = '', fotoIds: string[] = []): Perigo {
  return {
    ...perigoVazio(),
    fotoIds, zona: zona || m.titulo, fase: m.fase, tipo: m.tipo, perigo: m.perigo, dano: m.dano,
    lo: m.lo, fe: m.fe, dph: m.dph, np: m.np,
    medida: m.medida, etapa: m.etapa, itemNR12: m.itemNR12, funcaoSeguranca: m.funcaoSeguranca ?? '',
    s: m.s, f: m.f, p: m.p,
    // padrão da empresa: LO residual 0,1 para medidas de engenharia ainda não validadas
    loR: 0.1, feR: m.fe, dphR: m.dph, npR: m.np,
    origem: 'biblioteca',
  };
}

const chave = (id: string) => `analise:${id}`;

export async function listarAnalises(): Promise<Analise[]> {
  const ks = (await keys(db)).filter((k) => String(k).startsWith('analise:'));
  const lista = await Promise.all(ks.map((k) => get<Analise>(k, db)));
  return (lista.filter(Boolean) as Analise[]).sort((a, b) => b.atualizadaEm.localeCompare(a.atualizadaEm));
}
export const carregarAnalise = (id: string) => get<Analise>(chave(id), db);
export const salvarAnalise = (a: Analise) => set(chave(a.id), { ...a, atualizadaEm: new Date().toISOString() }, db);
export const excluirAnalise = (id: string) => del(chave(id), db);

/** Reduz a foto (máx. 1600 px) e converte para JPEG, para caber no armazenamento do celular. */
export async function comprimirImagem(arquivo: File | Blob, max = 1600, qualidade = 0.8): Promise<string> {
  const bmp = await createImageBitmap(arquivo);
  const escala = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * escala);
  canvas.height = Math.round(bmp.height * escala);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; // JPEG não tem transparência: fundo branco para logos PNG
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', qualidade);
}

export function baixarArquivo(nome: string, conteudo: Blob) {
  const url = URL.createObjectURL(conteudo);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
