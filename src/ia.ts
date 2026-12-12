// Análise assistida por IA (Claude) das fotos da máquina.
// A chave de API fica salva só neste aparelho (IndexedDB) e é enviada direto à Anthropic.
import Anthropic from '@anthropic-ai/sdk';
import type { Analise, Perigo } from './types';
import { DPH, ETAPAS, FASES, FE, LO, NP, TIPOS_PERIGO } from './data/hrn';
import { perigoVazio } from './store';

const MODELO = 'claude-opus-5-5';

const valores = (l: { valor: number }[]) => l.map((o) => o.valor);
const tabela = (nome: string, l: { valor: number; rotulo: string }[]) =>
  `${nome}: ` + l.map((o) => `${o.valor} = ${o.rotulo}`).join('; ');

const SYSTEM = `Você é um engenheiro de segurança do trabalho brasileiro, especialista em apreciação de riscos de máquinas conforme a NR-12 (Portaria SEPRT 916/2019 e alterações), ABNT NBR ISO 12100:2013, ABNT NBR ISO 13849-1, ABNT NBR 14153, ABNT NBR ISO 13857, 14119, 14120, 13850 e 14118.

Você recebe fotos de uma máquina tiradas em campo, com legendas, e a descrição da aplicação e do funcionamento informadas pelo engenheiro. Faça a identificação de perigos (ISO 12100, 5.4) e a estimativa de risco pelo método HRN usado pela MR Engenharia: HRN = LO × FE × DPH × NP.

Use somente estes valores:
${tabela('LO', LO)}
${tabela('FE', FE)}
${tabela('DPH', DPH)}
${tabela('NP', NP)}

Regras:
- Escreva tudo em português do Brasil, em linguagem técnica de laudo.
- Descreva só o que é visível nas fotos ou informado na descrição. Quando não for possível confirmar algo pela foto, diga "verificar em campo".
- Para cada perigo, proponha a medida na ordem da ISO 12100, 6.1 (projeto intrinsecamente seguro, proteção de segurança, informação para uso) e cite os itens da NR-12 vigente (numeração da Portaria 916/2019, ex.: 12.5.1, 12.5.2, 12.6.1). Nunca use a numeração antiga (12.113, 12.130 etc.).
- Se a medida depender de função de segurança de comando (intertravamento, parada de emergência, cortina de luz, rearme), informe S, F e P do gráfico de risco da ISO 13849-1, Anexo A. Caso contrário deixe S, F e P vazios.
- Para o risco residual, use LO = 0,1 (padrão da empresa para medida de engenharia ainda não validada), salvo se a medida for só informação/EPI.
- Em "observacoes_fotos" liste, para cada foto (pelo índice), os itens identificados na imagem: proteções existentes, sensores, botoeiras, aberturas, sinalização, condição do painel etc.`;

const esquema = {
  type: 'object',
  additionalProperties: false,
  required: ['observacoes_fotos', 'perigos'],
  properties: {
    observacoes_fotos: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false, required: ['indice_foto', 'itens'],
        properties: { indice_foto: { type: 'integer' }, itens: { type: 'array', items: { type: 'string' } } },
      },
    },
    perigos: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['indices_fotos', 'zona', 'fase', 'tipo', 'perigo', 'dano', 'lo', 'fe', 'dph', 'np', 'medida', 'etapa', 'item_nr12', 'funcao_seguranca', 's', 'f', 'p', 'lo_residual'],
        properties: {
          indices_fotos: { type: 'array', items: { type: 'integer' } },
          zona: { type: 'string' },
          fase: { type: 'string', enum: FASES },
          tipo: { type: 'string', enum: TIPOS_PERIGO },
          perigo: { type: 'string' },
          dano: { type: 'string' },
          lo: { type: 'number', enum: valores(LO) },
          fe: { type: 'number', enum: valores(FE) },
          dph: { type: 'number', enum: valores(DPH) },
          np: { type: 'number', enum: valores(NP) },
          medida: { type: 'string' },
          etapa: { type: 'string', enum: [...ETAPAS] },
          item_nr12: { type: 'string' },
          funcao_seguranca: { type: 'string' },
          s: { type: 'string', enum: ['S1', 'S2', ''] },
          f: { type: 'string', enum: ['F1', 'F2', ''] },
          p: { type: 'string', enum: ['P1', 'P2', ''] },
          lo_residual: { type: 'number', enum: valores(LO) },
        },
      },
    },
  },
} as const;

interface RespostaIA {
  observacoes_fotos: { indice_foto: number; itens: string[] }[];
  perigos: {
    indices_fotos: number[]; zona: string; fase: string; tipo: string; perigo: string; dano: string;
    lo: number; fe: number; dph: number; np: number; medida: string; etapa: string; item_nr12: string;
    funcao_seguranca: string; s: string; f: string; p: string; lo_residual: number;
  }[];
}

function mais_proximo(v: number, lista: { valor: number }[]) {
  return lista.reduce((a, b) => (Math.abs(b.valor - v) < Math.abs(a.valor - v) ? b : a)).valor;
}

export interface ResultadoIA {
  perigos: Perigo[];
  observacoes: Record<string, string[]>; // fotoId -> itens
}

export async function analisarComIA(a: Analise, apiKey: string, fotoIds?: string[]): Promise<ResultadoIA> {
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  const fotos = a.fotos.filter((f) => !fotoIds || fotoIds.includes(f.id)).slice(0, 20);
  if (!fotos.length) throw new Error('Adicione pelo menos uma foto.');

  const m = a.maquina;
  const d = a.descricao;
  const contexto = [
    `Máquina: ${m.denominacao || '(não informada)'}; fabricante: ${m.fabricante}; modelo: ${m.modelo}; ano: ${m.ano}; tensão: ${m.tensao}; utilidades: ${m.utilidades}; operadores por turno: ${m.operadoresTurno}.`,
    `Aplicação: ${d.aplicacao}`,
    `Funcionamento / processo: ${d.funcionamento}`,
    `Modos de operação: ${d.modosOperacao}`,
    `Uso previsto: ${d.usoPrevisto}`,
    `Mau uso razoavelmente previsível: ${d.mauUsoPrevisivel}`,
    `Pessoas expostas: ${d.pessoasExpostas}`,
    `Dispositivos de segurança existentes: ${d.dispositivosExistentes}`,
  ].join('\n');

  const content: Anthropic.Beta.BetaContentBlockParam[] = [];
  fotos.forEach((f, i) => {
    content.push({ type: 'text', text: `Foto ${i} — ${f.legenda || 'sem legenda'}${f.observacoes ? `. Anotações do engenheiro: ${f.observacoes}` : ''}` });
    content.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: f.dataUrl.split(',')[1] } });
  });
  content.push({ type: 'text', text: `${contexto}\n\nIdentifique os perigos e estime os riscos conforme as regras.` });

  const stream = client.beta.messages.stream({
    model: MODELO,
    max_tokens: 64000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    thinking: { type: 'adaptive' },
    output_config: { effort: 'high', format: { type: 'json_schema', schema: esquema as unknown as Record<string, unknown> } },
    system: SYSTEM,
    messages: [{ role: 'user', content }],
  });
  const msg = await stream.finalMessage();
  if (msg.stop_reason === 'refusal') throw new Error('A IA recusou a solicitação. Tente outras fotos.');
  if (msg.stop_reason === 'max_tokens') throw new Error('A resposta da IA foi cortada. Tente com menos fotos.');
  const texto = msg.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
  const r = JSON.parse(texto) as RespostaIA;

  const observacoes: Record<string, string[]> = {};
  for (const o of r.observacoes_fotos) {
    const f = fotos[o.indice_foto];
    if (f) observacoes[f.id] = o.itens;
  }
  const perigos: Perigo[] = r.perigos.map((p) => ({
    ...perigoVazio(),
    origem: 'ia',
    fotoIds: p.indices_fotos.map((i) => fotos[i]?.id).filter(Boolean) as string[],
    zona: p.zona, fase: p.fase, tipo: p.tipo, perigo: p.perigo, dano: p.dano,
    lo: mais_proximo(p.lo, LO), fe: mais_proximo(p.fe, FE), dph: mais_proximo(p.dph, DPH), np: mais_proximo(p.np, NP),
    medida: p.medida, etapa: p.etapa, itemNR12: p.item_nr12, funcaoSeguranca: p.funcao_seguranca,
    s: (p.s || undefined) as Perigo['s'], f: (p.f || undefined) as Perigo['f'], p: (p.p || undefined) as Perigo['p'],
    loR: mais_proximo(p.lo_residual, LO), feR: mais_proximo(p.fe, FE), dphR: mais_proximo(p.dph, DPH), npR: mais_proximo(p.np, NP),
  }));
  return { perigos, observacoes };
}
