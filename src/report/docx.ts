// Exportação em Word (.docx) no padrão MR Engenharia, para edição final do relatório.
import {
  AlignmentType, BorderStyle, Document, Footer, Header, HeadingLevel, ImageRun, Packer, PageNumber, Paragraph,
  ShadingType, Table, TableCell, TableRow, TextRun, VerticalAlign, WidthType,
} from 'docx';
import type { Analise, Config } from '../types';
import { CATEGORIA_USUAL, CLASSES, DPH, FE, LO, NP, SFP_DESC, classificar, fmt, rotuloOpcao } from '../data/hrn';
import { NORMAS } from '../data/normas';
import * as T from './textos';
import { calcular, dataBR } from './html';

const AZUL = '053C66';
const CINZA = '4B5868';
const AMARELO = 'F7BD22';
const FONTE = 'Arial';

function dataUrlParaBytes(u: string): Uint8Array {
  const b = atob(u.split(',')[1]);
  const arr = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) arr[i] = b.charCodeAt(i);
  return arr;
}
async function dimensoes(u: string): Promise<{ w: number; h: number }> {
  return new Promise((ok) => {
    const i = new Image();
    i.onload = () => ok({ w: i.naturalWidth, h: i.naturalHeight });
    i.onerror = () => ok({ w: 4, h: 3 });
    i.src = u;
  });
}
async function imagem(u: string, maxW: number, maxH: number) {
  const { w, h } = await dimensoes(u);
  const e = Math.min(maxW / w, maxH / h);
  return new ImageRun({
    type: u.startsWith('data:image/png') ? 'png' : 'jpg',
    data: dataUrlParaBytes(u),
    transformation: { width: Math.round(w * e), height: Math.round(h * e) },
  });
}

const t = (text: string, o: Partial<{ bold: boolean; color: string; size: number; italics: boolean }> = {}) =>
  new TextRun({ text, font: FONTE, size: o.size ?? 20, bold: o.bold, color: o.color, italics: o.italics });
const par = (text: string, o: { bold?: boolean; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; size?: number; color?: string; italics?: boolean } = {}) =>
  new Paragraph({ alignment: o.align ?? AlignmentType.JUSTIFIED, spacing: { after: 120, line: 300 }, children: [t(text, o)] });
const h1 = (text: string) =>
  new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 160 }, keepNext: true, children: [t(text.toUpperCase(), { bold: true, color: AZUL, size: 26 })] });
const h2 = (text: string) =>
  new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 100 }, keepNext: true, children: [t(text.toUpperCase(), { color: AZUL, size: 22 })] });
const bullets = (s: string) =>
  s.split('\n').map((x) => x.trim().replace(/^[-•]\s*/, '')).filter(Boolean).map((x) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 60 }, children: [t(x)] }));

const celula = (conteudo: string | Paragraph[] | (TextRun | ImageRun)[], o: { cabec?: boolean; chave?: boolean; largura?: number; span?: number; fundo?: string } = {}) =>
  new TableCell({
    columnSpan: o.span,
    width: o.largura ? { size: o.largura, type: WidthType.PERCENTAGE } : undefined,
    verticalAlign: VerticalAlign.TOP,
    shading: o.cabec ? { type: ShadingType.CLEAR, fill: 'D9DEE5', color: 'auto' } : o.chave ? { type: ShadingType.CLEAR, fill: 'EEF1F5', color: 'auto' } : o.fundo ? { type: ShadingType.CLEAR, fill: o.fundo, color: 'auto' } : undefined,
    margins: { top: 40, bottom: 40, left: 80, right: 80 },
    children:
      typeof conteudo === 'string'
        ? conteudo.split('\n').map((l) => new Paragraph({ children: [t(l, { bold: o.cabec || o.chave, size: 18 })] }))
        : conteudo.length && conteudo[0] instanceof Paragraph
          ? (conteudo as Paragraph[])
          : [new Paragraph({ children: conteudo as (TextRun | ImageRun)[] })],
  });
const tabela = (linhas: TableRow[]) => new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: linhas });
const kv = (pares: [string, string][]) => {
  const l = pares.filter(([, v]) => v);
  return l.length ? tabela(l.map(([k, v]) => new TableRow({ children: [celula(k, { chave: true, largura: 32 }), celula(v)] }))) : par('—');
};
const cab = (cols: string[]) => new TableRow({ tableHeader: true, children: cols.map((c) => celula(c, { cabec: true })) });

export async function gerarDOCX(a: Analise, cfg: Config, logoMR: string): Promise<Blob> {
  const limite = cfg.limiteResidual;
  const m = a.maquina;
  const c = a.cliente;
  const d = a.descricao;
  const titulo = a.tipoDocumento || 'Apreciação de Riscos de Máquinas – NR-12';
  const calcs = a.perigos.map((p) => calcular(p, limite));
  const plrMax = (calcs.map((x) => x.plr).filter(Boolean) as string[]).sort().at(-1);
  const logoCli = c.logoDataUrl ? await imagem(c.logoDataUrl, 70, 50) : undefined;
  const semBorda = { top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' } };

  // ---------- capa ----------
  const capa: (Paragraph | Table)[] = [
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE }, borders: semBorda,
      rows: [new TableRow({ children: [
        new TableCell({ borders: semBorda, children: [new Paragraph({ children: logoCli ? [await imagem(c.logoDataUrl!, 110, 90)] : [] })] }),
        new TableCell({ borders: semBorda, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [await imagem(logoMR, 100, 100)] })] }),
      ] })],
    }),
    ...Array.from({ length: 8 }, () => new Paragraph({ children: [] })),
    ...titulo.split(' – ').map((l) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [t(l.toUpperCase(), { bold: true, color: AZUL, size: 44 })] })),
    ...Array.from({ length: 4 }, () => new Paragraph({ children: [] })),
    tabela([
      new TableRow({ children: [celula([new Paragraph({ children: [t('CLIENTE', { bold: true, color: CINZA, size: 14 })] }), new Paragraph({ children: [t(c.razaoSocial)] }), new Paragraph({ children: [t(c.endereco, { size: 15, color: CINZA })] })], { span: 2 })] }),
      new TableRow({ children: [celula([new Paragraph({ children: [t('MÁQUINA', { bold: true, color: CINZA, size: 14 })] }), new Paragraph({ children: [t(m.denominacao)] })], { span: 2 })] }),
      new TableRow({ children: [
        celula([new Paragraph({ children: [t('REVISÃO', { bold: true, color: CINZA, size: 14 })] }), new Paragraph({ children: [t(`Revisão ${a.revisao}`)] })]),
        celula([new Paragraph({ children: [t('DATA', { bold: true, color: CINZA, size: 14 })] }), new Paragraph({ children: [t(dataBR(a.dataDocumento))] })]),
      ] }),
    ]),
    ...Array.from({ length: 6 }, () => new Paragraph({ children: [] })),
    tabela([new TableRow({ children: [celula([new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 120 }, children: [
      t('WHATSAPP ', { color: AMARELO, size: 14, bold: true }), t(cfg.empresa.whatsapp + '     ', { color: 'FFFFFF', bold: true, size: 18 }),
      t('E-MAIL ', { color: AMARELO, size: 14, bold: true }), t(cfg.empresa.email + '     ', { color: 'FFFFFF', bold: true, size: 18 }),
      t('SITE ', { color: AMARELO, size: 14, bold: true }), t(cfg.empresa.site, { color: 'FFFFFF', bold: true, size: 18 }),
    ] })], { fundo: AZUL })] })]),
  ];

  // ---------- conteúdo ----------
  const corpo: (Paragraph | Table)[] = [];
  let n = 0;
  const sec = (s: string) => corpo.push(h1(`${++n} ${s}`));

  corpo.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: [t('CONTROLE DE REVISÕES', { bold: true, color: AZUL, size: 24 })] }));
  corpo.push(tabela([cab(['Rev.', 'Data', 'Descrição', 'Elaborado por']), ...a.revisoes.map((r) => new TableRow({ children: [celula(r.rev), celula(dataBR(r.data)), celula(r.descricao), celula(r.autor)] }))]));

  sec('Identificação');
  corpo.push(h2(`${n}.1 Empresa solicitante`), kv([['Razão social', c.razaoSocial], ['CNPJ', c.cnpj], ['CNAE', c.cnae], ['Endereço', c.endereco], ['Acompanhamento', c.acompanhante]]));
  corpo.push(h2(`${n}.2 Empresa executante e responsável técnico`), kv([['Razão social', cfg.empresa.razaoSocial], ['CNPJ', cfg.empresa.cnpj], ['CNAE', cfg.empresa.cnae], ['Registro', cfg.empresa.crea], ['Endereço', cfg.empresa.endereco], ['Responsável técnico', `${cfg.responsavel.nome} — ${cfg.responsavel.titulo} — ${cfg.responsavel.crea}`]]));
  corpo.push(h2(`${n}.3 Identificação da máquina`), kv([['Denominação', m.denominacao], ['Fabricante', m.fabricante || 'Não informado'], ['Modelo', m.modelo], ['Nº de série', m.numeroSerie], ['Ano de fabricação', m.ano || 'Não informado'], ['Capacidade de produção', m.capacidade || 'Não informada'], ['Tensão de alimentação', m.tensao], ['Utilidades', m.utilidades], ['Setor / local', m.setor], ['Operadores por turno', m.operadoresTurno], ['Nível de performance requerido', a.plrGeral || (plrMax ? `PLr ${plrMax} (ABNT NBR ISO 13849-1) — categoria usual ${CATEGORIA_USUAL[plrMax as keyof typeof CATEGORIA_USUAL]}` : '')]]));
  corpo.push(h2(`${n}.4 Aplicação e descrição do processo`));
  [d.aplicacao, ...d.funcionamento.split('\n')].filter(Boolean).forEach((x) => corpo.push(par(x)));

  sec('Introdução'); corpo.push(par(T.introducao(a)));
  sec('Motivação'); corpo.push(par(T.motivacao(a)));
  sec('Normas referenciadas');
  corpo.push(par('As seguintes normas foram utilizadas para especificação relacionada à segurança da máquina, sistemas, dispositivos e funções.'));
  corpo.push(kv(NORMAS.filter((x) => a.normas.includes(x.codigo)).map((x) => [x.codigo, x.titulo])));

  sec('Limites da máquina (ABNT NBR ISO 12100, 5.3)');
  corpo.push(kv([['Uso previsto', d.usoPrevisto], ['Mau uso razoavelmente previsível', d.mauUsoPrevisivel], ['Modos de operação', d.modosOperacao], ['Limites de espaço', d.limitesEspaco], ['Limites de tempo', d.limitesTempo], ['Pessoas expostas', d.pessoasExpostas], ['Dispositivos de segurança existentes', d.dispositivosExistentes]]));

  sec('Metodologia de estimativa de risco');
  corpo.push(par(T.metodologiaHRN));
  const tabOp = (nome: string, l: typeof LO) => {
    corpo.push(par(nome, { bold: true, align: AlignmentType.CENTER, size: 18 }));
    corpo.push(tabela([cab(['Valor', 'Descrição']), ...l.map((o) => new TableRow({ children: [celula(fmt(o.valor), { largura: 18 }), celula(o.rotulo + (o.descricao ? ` — ${o.descricao}` : ''))] }))]));
  };
  tabOp('Tabela 1 — Probabilidade de ocorrência (LO)', LO);
  tabOp('Tabela 2 — Frequência de exposição (FE)', FE);
  tabOp('Tabela 3 — Grau da possível lesão (DPH)', DPH);
  tabOp('Tabela 4 — Número de pessoas expostas (NP)', NP);
  corpo.push(par('Tabela 5 — Classificação do risco pelo valor de HRN', { bold: true, align: AlignmentType.CENTER, size: 18 }));
  corpo.push(tabela([cab(['Faixa de HRN', 'Classe', 'Escala', 'Ação recomendada']), ...CLASSES.map((k, i) => new TableRow({ children: [celula(`${i === 0 ? '0' : '> ' + fmt(CLASSES[i - 1].ate)}${k.ate === Infinity ? '' : ' a ' + fmt(k.ate)}`), celula(k.classe, { fundo: k.cor.slice(1) }), celula(k.escala), celula(k.acao)] }))]));
  corpo.push(par(T.criterioAceitacao(limite)));
  corpo.push(h2(`${n}.1 Nível de performance requerido e categoria`), par(T.textoPLr));
  corpo.push(tabela([cab(['Parâmetro', 'Opção', 'Descrição']), ...(['S1', 'S2', 'F1', 'F2', 'P1', 'P2'] as const).map((k) => new TableRow({ children: [celula(k[0]), celula(k), celula(SFP_DESC[k])] }))]));

  sec('Relatório fotográfico e itens identificados');
  for (const [i, f] of a.fotos.entries()) {
    corpo.push(tabela([
      cab([`Foto ${i + 1} — ${f.legenda || 'Situação inicial'}`, 'Itens identificados']),
      new TableRow({ cantSplit: true, children: [celula([await imagem(f.dataUrl, 300, 260)], { largura: 50 }), celula(bullets(f.observacoes).length ? bullets(f.observacoes) : [new Paragraph({ children: [t('—')] })])] }),
    ]));
    corpo.push(new Paragraph({ children: [] }));
  }

  sec('Apreciação de riscos por perigo');
  for (const [i, p] of a.perigos.entries()) {
    const k = calcs[i];
    corpo.push(new Paragraph({ keepNext: true, spacing: { before: 200, after: 80 }, children: [t(`Perigo ${i + 1} — ${p.zona}`, { bold: true, color: AZUL })] }));
    const fotos = p.fotoIds.map((id) => a.fotos.find((f) => f.id === id)).filter(Boolean);
    if (fotos.length) corpo.push(new Paragraph({ keepNext: true, children: await Promise.all(fotos.map((f) => imagem(f!.dataUrl, 150, 110))) }));
    const cls = (h?: number) => (h == null ? '—' : `${fmt(h)} · ${classificar(h)?.classe}`);
    corpo.push(tabela([
      new TableRow({ children: [celula('Fase / tipo', { chave: true, largura: 30 }), celula(`${p.fase} · ${p.tipo}`, { span: 2 })] }),
      new TableRow({ children: [celula('Perigo / situação perigosa', { chave: true }), celula(p.perigo, { span: 2 })] }),
      new TableRow({ children: [celula('Evento perigoso / dano', { chave: true }), celula(p.dano, { span: 2 })] }),
      cab(['', 'Situação inicial', 'Após medidas (residual)']),
      new TableRow({ children: [celula('LO – Probabilidade', { chave: true }), celula(rotuloOpcao(LO, p.lo)), celula(rotuloOpcao(LO, p.loR))] }),
      new TableRow({ children: [celula('FE – Frequência', { chave: true }), celula(rotuloOpcao(FE, p.fe)), celula(rotuloOpcao(FE, p.feR))] }),
      new TableRow({ children: [celula('DPH – Lesão', { chave: true }), celula(rotuloOpcao(DPH, p.dph)), celula(rotuloOpcao(DPH, p.dphR))] }),
      new TableRow({ children: [celula('NP – Pessoas', { chave: true }), celula(rotuloOpcao(NP, p.np)), celula(rotuloOpcao(NP, p.npR))] }),
      new TableRow({ children: [celula('HRN / classe', { chave: true }), celula(cls(k.hrn), { fundo: classificar(k.hrn)?.cor.slice(1) }), celula(cls(k.hrnR), { fundo: classificar(k.hrnR)?.cor.slice(1) })] }),
      new TableRow({ children: [celula('Medida de proteção', { chave: true }), celula(p.medida, { span: 2 })] }),
      new TableRow({ children: [celula('Etapa / item NR-12', { chave: true }), celula(`${p.etapa}${p.itemNR12 ? ` · NR-12: ${p.itemNR12}` : ''}`, { span: 2 })] }),
      ...(p.funcaoSeguranca || k.plr ? [new TableRow({ children: [celula('Função de segurança', { chave: true }), celula(`${p.funcaoSeguranca}${k.plr ? ` — ${p.s}/${p.f}/${p.p} ⇒ PLr ${k.plr}` : ''}${p.plAlcancado ? ` · PL alcançado: ${p.plAlcancado}` : ''}`, { span: 2 })] })] : []),
      new TableRow({ children: [celula('Aceitação do risco residual', { chave: true }), celula(k.aceit?.texto ?? '—', { span: 2 })] }),
    ]));
  }

  sec('Plano de ação e recomendações');
  corpo.push(tabela([cab(['Nº', 'Ação', 'Item NR-12', 'Prazo', 'Responsável', 'Status']), ...a.perigos.map((p, i) => new TableRow({ children: [celula(String(i + 1), { largura: 5 }), celula(p.medida, { largura: 45 }), celula(p.itemNR12), celula(p.prazo || classificar(calcs[i].hrn)?.acao || ''), celula(p.responsavel), celula(p.status)] }))]));
  corpo.push(...bullets(a.recomendacoes));

  sec('Parecer técnico');
  corpo.push(par(a.parecer || T.parecerPadrao(a)), par(`Obs.: ${T.obsRevisao}`, { italics: true }));
  corpo.push(new Paragraph({ spacing: { before: 800 }, alignment: AlignmentType.CENTER, children: [t('_______________________________________')] }));
  [cfg.responsavel.nome, cfg.responsavel.titulo, cfg.responsavel.crea].forEach((x, i) => corpo.push(par(x, { align: AlignmentType.CENTER, bold: i === 0 })));

  if (a.oportunidades) {
    sec('Oportunidades de melhoria');
    corpo.push(par('Ações de melhoria para atendimento a outros requisitos da norma:'), ...bullets(a.oportunidades));
  }

  const sub = [m.denominacao, c.razaoSocial.split(' ')[0], `Revisão ${a.revisao}`].filter(Boolean).join(' · ');
  const header = new Header({
    children: [new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: { ...semBorda, bottom: { style: BorderStyle.SINGLE, size: 12, color: AZUL } },
      rows: [new TableRow({ children: [
        new TableCell({ borders: semBorda, width: { size: 18, type: WidthType.PERCENTAGE }, children: [new Paragraph({ children: logoCli ? [logoCli] : [] })] }),
        new TableCell({ borders: semBorda, verticalAlign: VerticalAlign.CENTER, children: [
          new Paragraph({ alignment: AlignmentType.CENTER, children: [t(titulo.toUpperCase(), { bold: true, color: AZUL, size: 18 })] }),
          new Paragraph({ alignment: AlignmentType.CENTER, children: [t(sub, { color: CINZA, size: 14 })] }),
        ] }),
        new TableCell({ borders: semBorda, verticalAlign: VerticalAlign.CENTER, width: { size: 18, type: WidthType.PERCENTAGE }, children: [
          new Paragraph({ alignment: AlignmentType.RIGHT, children: [t('PÁGINA', { color: CINZA, size: 13 })] }),
          new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ font: FONTE, size: 16, bold: true, color: AZUL, children: [PageNumber.CURRENT, ' de ', PageNumber.TOTAL_PAGES] })] }),
        ] }),
      ] })],
    })],
  });
  const footer = new Footer({
    children: [new Paragraph({
      border: { top: { style: BorderStyle.SINGLE, size: 18, color: AMARELO, space: 4 } },
      children: [
        await imagem(logoMR, 36, 36),
        t('   WHATSAPP ', { color: CINZA, size: 12 }), t(cfg.empresa.whatsapp, { color: AZUL, bold: true, size: 14 }),
        t('   |   E-MAIL ', { color: CINZA, size: 12 }), t(cfg.empresa.email, { color: AZUL, bold: true, size: 14 }),
        t('   |   SITE ', { color: CINZA, size: 12 }), t(cfg.empresa.site, { color: AZUL, bold: true, size: 14 }),
      ],
    })],
  });

  const doc = new Document({
    creator: cfg.empresa.razaoSocial,
    title: `${titulo} – ${m.denominacao}`,
    styles: { default: { document: { run: { font: FONTE, size: 20 } } } },
    sections: [
      { properties: { page: { margin: { top: 700, bottom: 700, left: 1000, right: 1000 } } }, children: capa },
      { properties: { page: { margin: { top: 1600, bottom: 1300, left: 1000, right: 1000, header: 500, footer: 400 } } }, headers: { default: header }, footers: { default: footer }, children: corpo },
    ],
  });
  return Packer.toBlob(doc);
}
