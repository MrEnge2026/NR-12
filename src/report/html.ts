// Relatório HTML no padrão visual MR Engenharia, pronto para imprimir ou salvar em PDF.
import type { Analise, Config, Perigo } from '../types';
import {
  CATEGORIA_USUAL, CLASSES, DPH, FE, LO, NP, SFP_DESC, avaliarAceitacao, calcHRN, calcPLr, classificar, fmt, rotuloOpcao,
} from '../data/hrn';
import { NORMAS } from '../data/normas';
import * as T from './textos';

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const nl = (s: string) => esc(s).replace(/\n/g, '<br>');
const lista = (s: string) => {
  const itens = s.split('\n').map((x) => x.trim().replace(/^[-•]\s*/, '')).filter(Boolean);
  return itens.length ? `<ul>${itens.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : '';
};
export const dataBR = (iso: string) => (iso ? iso.split('-').reverse().join('/') : '');
const mesAno = (iso: string) => {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00');
  const m = d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return m.charAt(0).toUpperCase() + m.slice(1);
};

export interface Calculo {
  hrn?: number;
  hrnR?: number;
  plr?: string;
  aceit?: { texto: string; ok: boolean };
}
export function calcular(p: Perigo, limite: number): Calculo {
  const hrn = calcHRN({ lo: p.lo, fe: p.fe, dph: p.dph, np: p.np });
  const hrnR = calcHRN({ lo: p.loR, fe: p.feR, dph: p.dphR, np: p.npR });
  const plr = calcPLr(p.s, p.f, p.p);
  const aceit = avaliarAceitacao({
    hrnResidual: hrnR, dphResidual: p.dphR, etapa: p.etapa, plr, plAlcancado: p.plAlcancado,
    validado: p.validado, requisitosAtendidos: p.requisitosAtendidos, limite,
  });
  return { hrn, hrnR, plr, aceit };
}

const selo = (hrn?: number) => {
  const c = classificar(hrn);
  if (!c) return '—';
  const claro = ['#f7bd22', '#c0ca33'].includes(c.cor);
  return `<span class="selo" style="background:${c.cor};color:${claro ? '#101B2A' : '#fff'}">${fmt(hrn!)} · ${c.classe}</span>`;
};

export const CSS = `
@page { size: A4; margin: 10mm 14mm 8mm 14mm; }
@page :first { margin: 0; }
* { box-sizing: border-box; }
body { font-family: Arial, Helvetica, sans-serif; color: #101B2A; font-size: 10.5pt; line-height: 1.45; margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
h1 { color: #053C66; font-size: 13pt; text-transform: uppercase; margin: 18pt 0 8pt; break-after: avoid; }
h2 { color: #053C66; font-size: 11pt; text-transform: uppercase; font-weight: normal; margin: 14pt 0 6pt; break-after: avoid; }
h3 { color: #053C66; font-size: 10.5pt; margin: 10pt 0 4pt; break-after: avoid; }
p { text-align: justify; margin: 0 0 6pt; }
table { border-collapse: collapse; width: 100%; margin: 4pt 0 10pt; font-size: 9pt; }
th, td { border: 1px solid #101B2A; padding: 3pt 5pt; vertical-align: top; text-align: left; }
th { background: #D9DEE5; font-weight: bold; }
td.k { background: #EEF1F5; font-weight: bold; width: 32%; }
.legenda { font-size: 9pt; text-align: center; margin: 2pt 0 8pt; }
.legenda b { font-weight: bold; }
.selo { display: inline-block; padding: 1pt 6pt; border-radius: 8pt; font-weight: bold; white-space: nowrap; }
.fonte { font-size: 8.5pt; color: #4B5868; }
ul { margin: 0 0 6pt 14pt; padding: 0; }
table.pagina { width: 100%; border-collapse: collapse; margin: 0; font-size: inherit; }
table.pagina > thead > tr > td, table.pagina > tfoot > tr > td, table.pagina > tbody > tr > td { border: 0; padding: 0; }
.cab { height: 17mm; display: flex; align-items: center; border-bottom: 1.5pt solid #053C66; margin-bottom: 6mm; }
.cab .lc { width: 22mm; height: 14mm; object-fit: contain; }
.cab .tit { flex: 1; text-align: center; }
.cab .tit b { color: #053C66; font-size: 10pt; display: block; letter-spacing: .5pt; }
.cab .tit span { font-size: 7.5pt; color: #4B5868; }
.cab .pg { width: 22mm; text-align: right; font-size: 7pt; color: #4B5868; letter-spacing: 1pt; }
.rod { height: 14mm; margin-top: 5mm; display: flex; align-items: center; gap: 8pt; font-size: 7.5pt; color: #053C66; border-top: 3pt solid #F7BD22; }
.rod img { height: 11mm; }
.rod b { color: #4B5868; font-weight: normal; letter-spacing: 1pt; font-size: 6.5pt; }
.rod .sep { color: #9DAABB; }
.capa { position: relative; z-index: 10; background: #fff; width: 210mm; height: 297mm; overflow: hidden; break-after: page; }
.capa .logos { display: flex; justify-content: space-between; align-items: flex-start; padding: 14mm 16mm 0; }
.capa .logos img { height: 26mm; max-width: 50mm; object-fit: contain; }
.capa h1.titulo { text-align: center; font-size: 22pt; line-height: 1.25; margin: 62mm 20mm 18mm; color: #053C66; }
.capa .quadro { margin: 0 22mm; border: 1pt solid #053C66; }
.capa .quadro div { padding: 5pt 8pt; border-bottom: 1pt solid #053C66; }
.capa .quadro div:last-child { border-bottom: 0; display: flex; padding: 0; }
.capa .quadro div:last-child > span { flex: 1; padding: 5pt 8pt; }
.capa .quadro div:last-child > span + span { border-left: 1pt solid #053C66; }
.capa small { display: block; color: #4B5868; font-size: 7pt; letter-spacing: 1.5pt; font-weight: bold; }
.capa .end { font-size: 7.5pt; color: #4B5868; }
.capa .base { position: absolute; left: 0; right: 0; bottom: 0; height: 62mm; }
.capa .contatos { position: absolute; left: 0; right: 0; bottom: 9mm; display: flex; justify-content: center; color: #fff; text-align: center; font-size: 9.5pt; font-weight: bold; }
.capa .contatos > div { padding: 0 9mm; }
.capa .contatos > div + div { border-left: 1pt solid rgba(255,255,255,.35); }
.capa .contatos small { color: #F7BD22; font-size: 7pt; letter-spacing: 1.5pt; margin-bottom: 2pt; }
.foto { break-inside: avoid; display: grid; grid-template-columns: 48% 1fr; gap: 8pt; margin-bottom: 10pt; border: 1px solid #101B2A; }
.foto .img { padding: 4pt; border-right: 1px solid #101B2A; }
.foto img { width: 100%; max-height: 80mm; object-fit: contain; }
.foto .txt { padding: 4pt 6pt 4pt 0; }
.foto .hd { grid-column: 1 / -1; display: grid; grid-template-columns: 48% 1fr; gap: 8pt; background: #D9DEE5; font-weight: bold; font-size: 9pt; border-bottom: 1px solid #101B2A; }
.foto .hd span { padding: 3pt 5pt; }
.perigo { break-inside: avoid; }
.perigo img { height: 30mm; margin: 0 4pt 4pt 0; border: 1px solid #ccc; }
.ass { margin-top: 26pt; text-align: center; break-inside: avoid; }
.ass .linha { width: 70mm; border-top: 1px solid #101B2A; margin: 30pt auto 4pt; }
.quebra { break-before: page; }
.barra { position: sticky; top: 0; z-index: 100; background: #053C66; color: #fff; padding: 10px 16px; display: flex; gap: 10px; align-items: center; font-family: Arial; }
.barra button { background: #F7BD22; color: #101B2A; border: 0; padding: 8px 14px; font-weight: bold; border-radius: 6px; cursor: pointer; }
@media screen {
  body { background: #e6e9ee; }
  .folha { background: #fff; width: 210mm; margin: 12px auto; padding: 18mm 16mm; box-shadow: 0 2px 10px rgba(0,0,0,.15); }
  .capa { margin: 12px auto; box-shadow: 0 2px 10px rgba(0,0,0,.15); }
  .cab, .rod { display: none; }
  table.pagina { display: block; } table.pagina > thead, table.pagina > tfoot { display: none; }
}
@media print { .barra { display: none; } .folha { padding: 0; } table.pagina > thead { display: table-header-group; } table.pagina > tfoot { display: table-footer-group; } }
`;

function capaSVG() {
  // faixa azul com listras diagonais amarelas, como na capa dos laudos MR
  return `<svg class="base" viewBox="0 0 210 62" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <polygon points="0,6 105,20 210,6 210,62 0,62" fill="#053C66"/>
    <polygon points="0,0 105,14 210,0 210,4 105,18 0,4" fill="#F7BD22"/>
    <polygon points="0,7 105,21 210,7 210,9 105,23 0,9" fill="#D9A21B"/>
    <polygon points="0,11 105,25 210,11 210,12 105,26 0,12" fill="#E8D8A8" opacity=".8"/>
  </svg>`;
}

export function gerarHTML(a: Analise, cfg: Config, logoMR: string): string {
  const limite = cfg.limiteResidual;
  const m = a.maquina;
  const c = a.cliente;
  const d = a.descricao;
  const titulo = a.tipoDocumento || 'Apreciação de Riscos de Máquinas – NR-12';
  const sub = [m.denominacao, c.razaoSocial.split(' ')[0], `Revisão ${a.revisao}`].filter(Boolean).join(' · ');
  const fotoIdx = new Map(a.fotos.map((f, i) => [f.id, i + 1]));
  const calcs = a.perigos.map((p) => calcular(p, limite));
  const plrs = calcs.map((x) => x.plr).filter(Boolean) as string[];
  const plrMax = plrs.sort().at(-1);
  const contatos = `<b>WHATSAPP</b> ${esc(cfg.empresa.whatsapp)} <span class="sep">|</span> <b>E-MAIL</b> ${esc(cfg.empresa.email)} <span class="sep">|</span> <b>SITE</b> ${esc(cfg.empresa.site)}`;

  const linhas = (pares: [string, string][]) => {
    const l = pares.filter(([, v]) => v);
    return l.length ? `<table>${l.map(([k, v]) => `<tr><td class="k">${esc(k)}</td><td>${nl(v)}</td></tr>`).join('')}</table>` : '';
  };
  const tabOp = (nome: string, cod: string, l: typeof LO) =>
    `<p class="legenda"><b>Tabela ${nome}</b></p><table><tr><th style="width:18%">Valor</th><th>${cod}</th></tr>${l
      .map((o) => `<tr><td>${fmt(o.valor)}</td><td>${esc(o.rotulo)}${o.descricao ? ` — ${esc(o.descricao)}` : ''}</td></tr>`)
      .join('')}</table>`;

  let n = 0;
  const sec = (t: string) => `<h1>${++n} ${esc(t)}</h1>`;

  const perigosHTML = a.perigos
    .map((p, i) => {
      const k = calcs[i];
      const fotos = p.fotoIds.map((id) => a.fotos.find((f) => f.id === id)).filter(Boolean);
      return `<div class="perigo">
      <h3>Perigo ${i + 1} — ${esc(p.zona)}</h3>
      ${fotos.length ? `<div>${fotos.map((f) => `<img src="${f!.dataUrl}" alt="">`).join('')}</div>` : ''}
      <table>
        <tr><td class="k">Fase do ciclo de vida / tipo</td><td colspan="3">${esc(p.fase)} · ${esc(p.tipo)}</td></tr>
        <tr><td class="k">Perigo / situação perigosa</td><td colspan="3">${nl(p.perigo)}</td></tr>
        <tr><td class="k">Evento perigoso / dano possível</td><td colspan="3">${nl(p.dano)}</td></tr>
        <tr><th></th><th>Situação inicial</th><th>Após medidas (residual)</th><th style="width:12%"></th></tr>
        <tr><td class="k">LO – Probabilidade</td><td>${esc(rotuloOpcao(LO, p.lo))}</td><td>${esc(rotuloOpcao(LO, p.loR))}</td><td rowspan="5" style="vertical-align:middle;text-align:center">${k.hrn && k.hrnR != null ? `Redução<br><b>${Math.round((1 - k.hrnR / k.hrn) * 100)}%</b>` : ''}</td></tr>
        <tr><td class="k">FE – Frequência</td><td>${esc(rotuloOpcao(FE, p.fe))}</td><td>${esc(rotuloOpcao(FE, p.feR))}</td></tr>
        <tr><td class="k">DPH – Lesão</td><td>${esc(rotuloOpcao(DPH, p.dph))}</td><td>${esc(rotuloOpcao(DPH, p.dphR))}</td></tr>
        <tr><td class="k">NP – Pessoas</td><td>${esc(rotuloOpcao(NP, p.np))}</td><td>${esc(rotuloOpcao(NP, p.npR))}</td></tr>
        <tr><td class="k">HRN / classe</td><td>${selo(k.hrn)}<br><span class="fonte">${esc(classificar(k.hrn)?.acao ?? '')}</span></td><td>${selo(k.hrnR)}</td></tr>
        <tr><td class="k">Medida de proteção proposta</td><td colspan="3">${nl(p.medida)}</td></tr>
        <tr><td class="k">Etapa (ISO 12100, 6.1) / item NR-12</td><td colspan="3">${esc(p.etapa)}${p.itemNR12 ? ` · NR-12: ${esc(p.itemNR12)}` : ''}</td></tr>
        ${p.funcaoSeguranca || k.plr ? `<tr><td class="k">Função de segurança (ISO 13849-1)</td><td colspan="3">${esc(p.funcaoSeguranca)}${k.plr ? ` — ${p.s}/${p.f}/${p.p} ⇒ <b>PLr ${k.plr}</b> (categoria usual ${CATEGORIA_USUAL[k.plr as keyof typeof CATEGORIA_USUAL]})` : ''}${p.plAlcancado ? ` · PL alcançado: ${esc(p.plAlcancado)}` : ''}</td></tr>` : ''}
        <tr><td class="k">Aceitação do risco residual</td><td colspan="3"><b style="color:${k.aceit?.ok ? '#2e7d32' : '#b71c1c'}">${esc(k.aceit?.texto ?? '—')}</b></td></tr>
      </table></div>`;
    })
    .join('');

  const resumo = `<table><tr><th>Nº</th><th>Zona / perigo</th><th>HRN inicial</th><th>Medida</th><th>PLr</th><th>HRN residual</th><th>Aceitação</th></tr>${a.perigos
    .map((p, i) => {
      const k = calcs[i];
      return `<tr><td>${i + 1}</td><td><b>${esc(p.zona)}</b><br>${esc(p.perigo)}</td><td>${selo(k.hrn)}</td><td>${esc(p.medida)}</td><td>${k.plr ?? 'N/A'}</td><td>${selo(k.hrnR)}</td><td>${esc(k.aceit?.texto ?? '')}</td></tr>`;
    })
    .join('')}</table>`;

  const plano = `<table><tr><th>Nº</th><th>Ação</th><th>Item NR-12</th><th>Prazo indicativo</th><th>Responsável</th><th>Status</th></tr>${a.perigos
    .map((p, i) => {
      const k = calcs[i];
      return `<tr><td>${i + 1}</td><td>${esc(p.medida)}</td><td>${esc(p.itemNR12)}</td><td>${esc(p.prazo || classificar(k.hrn)?.acao || '')}</td><td>${esc(p.responsavel)}</td><td>${esc(p.status)}</td></tr>`;
    })
    .join('')}</table>`;

  const normas = NORMAS.filter((x) => a.normas.includes(x.codigo));

  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titulo)} – ${esc(m.denominacao)}</title><style>${CSS}
@page { @top-right { content: "PÁGINA " counter(page) " de " counter(pages); font: 7pt Arial; color: #4B5868; letter-spacing: 1pt; vertical-align: bottom; } }
@page :first { @top-right { content: none; } }
</style></head><body>
<div class="barra"><button onclick="print()">Imprimir / Salvar PDF</button><span>Use "Salvar como PDF" no destino da impressão.</span></div>
<section class="capa">
  <div class="logos">${c.logoDataUrl ? `<img src="${c.logoDataUrl}" alt="">` : '<span></span>'}<img src="${logoMR}" alt="MR Engenharia"></div>
  <h1 class="titulo">${titulo.split(' – ').map((x) => esc(x.toUpperCase())).join('<br>')}</h1>
  <div class="quadro">
    <div><small>CLIENTE</small>${esc(c.razaoSocial)}<div class="end" style="padding:0;border:0">${esc(c.endereco)}</div></div>
    <div><small>MÁQUINA</small>${esc(m.denominacao)}</div>
    <div><span><small>REVISÃO</small>Revisão ${esc(a.revisao)}</span><span><small>DATA</small>${esc(mesAno(a.dataDocumento))}</span></div>
  </div>
  ${capaSVG()}
  <div class="contatos"><div><small>WHATSAPP</small>${esc(cfg.empresa.whatsapp)}</div><div><small>E-MAIL</small>${esc(cfg.empresa.email)}</div><div><small>SITE</small>${esc(cfg.empresa.site)}</div></div>
</section>

<div class="folha"><table class="pagina"><thead><tr><td><div class="cab">${c.logoDataUrl ? `<img class="lc" src="${c.logoDataUrl}" alt="">` : '<span class="lc"></span>'}<div class="tit"><b>${esc(titulo.toUpperCase())}</b><span>${esc(sub)}</span></div><div class="pg"></div></div></td></tr></thead><tfoot><tr><td><div class="rod"><img src="${logoMR}" alt="MR Engenharia"><div>${contatos}</div></div></td></tr></tfoot><tbody><tr><td>
<h1 style="text-align:center">Controle de revisões</h1>
<table><tr><th>Rev.</th><th>Data</th><th>Descrição</th><th>Elaborado por</th></tr>${a.revisoes
    .map((r) => `<tr><td>${esc(r.rev)}</td><td>${dataBR(r.data)}</td><td>${esc(r.descricao)}</td><td>${esc(r.autor)}</td></tr>`)
    .join('')}</table>

${sec('Identificação')}
<h2>${n}.1 Empresa solicitante</h2>
${linhas([['Razão social', c.razaoSocial], ['CNPJ', c.cnpj], ['CNAE', c.cnae], ['Endereço', c.endereco], ['Acompanhamento', c.acompanhante]])}
<h2>${n}.2 Empresa executante e responsável técnico</h2>
${linhas([['Razão social', cfg.empresa.razaoSocial], ['CNPJ', cfg.empresa.cnpj], ['CNAE', cfg.empresa.cnae], ['Registro', cfg.empresa.crea], ['Endereço', cfg.empresa.endereco], ['Responsável técnico', `${cfg.responsavel.nome} — ${cfg.responsavel.titulo} — ${cfg.responsavel.crea}`]])}
<h2>${n}.3 Identificação da máquina</h2>
${linhas([['Denominação', m.denominacao], ['Fabricante', m.fabricante || 'Não informado'], ['Modelo', m.modelo], ['Nº de série', m.numeroSerie], ['Ano de fabricação', m.ano || 'Não informado'], ['Capacidade de produção', m.capacidade || 'Não informada'], ['Tensão de alimentação', m.tensao], ['Utilidades', m.utilidades], ['Setor / local', m.setor], ['Operadores por turno', m.operadoresTurno], ['Nível de performance requerido', a.plrGeral || (plrMax ? `PLr ${plrMax} (ABNT NBR ISO 13849-1) — categoria usual ${CATEGORIA_USUAL[plrMax as keyof typeof CATEGORIA_USUAL]} (ABNT NBR 14153)` : '')]])}
<h2>${n}.4 Aplicação e descrição do processo</h2>
${d.aplicacao ? `<p>${nl(d.aplicacao)}</p>` : ''}${d.funcionamento ? d.funcionamento.split('\n').filter(Boolean).map((x) => `<p>${esc(x)}</p>`).join('') : ''}

${sec('Introdução')}<p>${esc(T.introducao(a))}</p>
${sec('Motivação')}<p>${esc(T.motivacao(a))}</p>
${sec('Normas referenciadas')}
<p>As seguintes normas foram utilizadas para especificação relacionada à segurança da máquina, sistemas, dispositivos e funções.</p>
<table>${normas.map((x) => `<tr><td class="k">${esc(x.codigo)}</td><td>${esc(x.titulo)}</td></tr>`).join('')}</table>

${sec('Limites da máquina (ABNT NBR ISO 12100, 5.3)')}
${linhas([['Uso previsto', d.usoPrevisto], ['Mau uso razoavelmente previsível', d.mauUsoPrevisivel], ['Modos de operação', d.modosOperacao], ['Limites de espaço', d.limitesEspaco], ['Limites de tempo', d.limitesTempo], ['Pessoas expostas', d.pessoasExpostas], ['Dispositivos de segurança existentes', d.dispositivosExistentes]]) || '<p>—</p>'}

${sec('Metodologia de estimativa de risco')}
<p>${esc(T.metodologiaHRN)}</p>
${tabOp('1 — Probabilidade de ocorrência (LO)', 'Probabilidade', LO)}
${tabOp('2 — Frequência de exposição (FE)', 'Frequência', FE)}
${tabOp('3 — Grau da possível lesão (DPH)', 'Lesão', DPH)}
${tabOp('4 — Número de pessoas expostas (NP)', 'Pessoas', NP)}
<p class="legenda"><b>Tabela 5</b> — Classificação do risco pelo valor de HRN</p>
<table><tr><th>Faixa de HRN</th><th>Classe</th><th>Escala</th><th>Ação recomendada</th></tr>${CLASSES.map((k, i) => `<tr><td>${i === 0 ? '0' : '> ' + fmt(CLASSES[i - 1].ate)}${k.ate === Infinity ? '' : ' a ' + fmt(k.ate)}</td><td><span class="selo" style="background:${k.cor};color:${['#f7bd22', '#c0ca33'].includes(k.cor) ? '#101B2A' : '#fff'}">${k.classe}</span></td><td>${k.escala}</td><td>${k.acao}</td></tr>`).join('')}</table>
<p class="fonte">Fonte: adaptado de Steel (1990) e ABNT ISO/TR 14121-2:2018, conforme escala adotada pela MR Engenharia.</p>
<p>${esc(T.criterioAceitacao(limite))}</p>
<h2>${n}.1 Nível de performance requerido e categoria</h2>
<p>${esc(T.textoPLr)}</p>
<table><tr><th>Parâmetro</th><th>Opção</th><th>Descrição</th></tr>${(['S1', 'S2', 'F1', 'F2', 'P1', 'P2'] as const).map((k) => `<tr><td>${k[0]}</td><td>${k}</td><td>${SFP_DESC[k]}</td></tr>`).join('')}</table>
<p class="fonte">Fonte: adaptado da ABNT NBR ISO 13849-1:2019, Anexo A.</p>

${sec('Relatório fotográfico e itens identificados')}
${a.fotos.map((f, i) => `<div class="foto"><div class="hd"><span>Foto ${i + 1} — ${esc(f.legenda || 'Situação inicial')}</span><span>Itens identificados</span></div><div class="img"><img src="${f.dataUrl}" alt=""></div><div class="txt">${lista(f.observacoes) || '—'}</div></div>`).join('') || '<p>Nenhuma foto registrada.</p>'}

${sec('Apreciação de riscos por perigo')}
${perigosHTML || '<p>Nenhum perigo registrado.</p>'}
<h2>${n}.1 Resumo da apreciação</h2>
${resumo}

${sec('Plano de ação e recomendações')}
${plano}
${a.recomendacoes ? lista(a.recomendacoes) : ''}

${sec('Parecer técnico')}
<p>${nl(a.parecer || T.parecerPadrao(a))}</p>
<p><i>Obs.: ${esc(T.obsRevisao)}</i></p>
<div class="ass"><div class="linha"></div><b>${esc(cfg.responsavel.nome)}</b><br>${esc(cfg.responsavel.titulo)}<br>${esc(cfg.responsavel.crea)}</div>

${a.oportunidades ? `${sec('Oportunidades de melhoria')}<p>Ações de melhoria para atendimento a outros requisitos da norma:</p>${lista(a.oportunidades)}` : ''}
<p class="fonte" style="margin-top:14pt">Fotos referenciadas: ${a.perigos.map((p, i) => `P${i + 1}→${p.fotoIds.map((id) => 'F' + fotoIdx.get(id)).join(',') || '—'}`).join(' · ')}</p>
</td></tr></tbody></table></div></body></html>`;
}

export async function carregarLogoMR(): Promise<string> {
  const r = await fetch(`${import.meta.env.BASE_URL}logo-mr.png`);
  const b = await r.blob();
  return new Promise((ok) => {
    const fr = new FileReader();
    fr.onload = () => ok(fr.result as string);
    fr.readAsDataURL(b);
  });
}
