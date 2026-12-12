import { useState } from 'react';
import type { Analise, Config } from '../types';
import { Cartao, Modal } from '../ui';
import { comprimirImagem, perigoDeModelo, uid } from '../store';
import { BIBLIOTECA, GRUPOS, sugerirPorTexto } from '../data/perigos';

type Upd = (f: (a: Analise) => Analise) => void;

const LEGENDAS = ['Vista panorâmica', 'Vista frontal', 'Lateral direita', 'Lateral esquerda', 'Vista posterior', 'Painel / quadro elétrico', 'Zona de operação', 'Detalhe'];

export function Fotos({ a, upd, cfg, irParaRiscos }: { a: Analise; upd: Upd; cfg: Config; irParaRiscos: () => void }) {
  const [carregando, setCarregando] = useState(false);
  const [seletor, setSeletor] = useState<{ fotoIds: string[]; zona: string; sugeridos: string[] } | null>(null);
  const [ia, setIa] = useState<{ estado: 'rodando' | 'erro'; msg?: string } | null>(null);

  async function adicionar(files: FileList | null) {
    if (!files?.length) return;
    setCarregando(true);
    try {
      const novas = await Promise.all(
        Array.from(files).map(async (f) => ({ id: uid(), dataUrl: await comprimirImagem(f), legenda: '', observacoes: '', criadaEm: new Date().toISOString() })),
      );
      upd((x) => ({ ...x, fotos: [...x.fotos, ...novas] }));
    } finally {
      setCarregando(false);
    }
  }

  const setFoto = (id: string, k: 'legenda' | 'observacoes', v: string) =>
    upd((x) => ({ ...x, fotos: x.fotos.map((f) => (f.id === id ? { ...f, [k]: v } : f)) }));
  const mover = (i: number, d: number) =>
    upd((x) => {
      const f = [...x.fotos];
      const j = i + d;
      if (j < 0 || j >= f.length) return x;
      [f[i], f[j]] = [f[j], f[i]];
      return { ...x, fotos: f };
    });
  const remover = (id: string) => {
    if (!confirm('Excluir esta foto?')) return;
    upd((x) => ({ ...x, fotos: x.fotos.filter((f) => f.id !== id), perigos: x.perigos.map((p) => ({ ...p, fotoIds: p.fotoIds.filter((i) => i !== id) })) }));
  };

  function abrirSeletor(fotoIds: string[], zona: string, texto: string) {
    setSeletor({ fotoIds, zona, sugeridos: sugerirPorTexto(texto).map((m) => m.id) });
  }

  function gerarPelaBiblioteca() {
    const texto = [a.maquina.denominacao, a.descricao.aplicacao, a.descricao.funcionamento, a.descricao.dispositivosExistentes, ...a.fotos.map((f) => `${f.legenda} ${f.observacoes}`)].join(' ');
    abrirSeletor([], '', texto);
  }

  async function gerarComIA() {
    setIa({ estado: 'rodando' });
    try {
      const { analisarComIA } = await import('../ia');
      const r = await analisarComIA(a, cfg.apiKey);
      upd((x) => ({
        ...x,
        fotos: x.fotos.map((f) => (r.observacoes[f.id] && !f.observacoes.trim() ? { ...f, observacoes: r.observacoes[f.id].join('\n') } : f)),
        perigos: [...x.perigos, ...r.perigos],
      }));
      setIa(null);
      irParaRiscos();
    } catch (e) {
      setIa({ estado: 'erro', msg: e instanceof Error ? e.message : String(e) });
    }
  }

  return (
    <>
      <Cartao titulo="Fotos da máquina">
        <p className="ajuda">Fotografe a máquina por todos os lados, as zonas de perigo, as proteções e o painel elétrico. Dê uma legenda e anote os itens identificados em cada foto.</p>
        <div className="linha botoes-foto">
          <label className="btn primario grande">
            📷 Tirar foto
            <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => { adicionar(e.target.files); e.target.value = ''; }} />
          </label>
          <label className="btn grande">
            🖼️ Escolher da galeria
            <input type="file" accept="image/*" multiple hidden onChange={(e) => { adicionar(e.target.files); e.target.value = ''; }} />
          </label>
        </div>
        {carregando && <p className="ajuda">Processando fotos…</p>}
      </Cartao>

      {a.fotos.length > 0 && (
        <Cartao titulo="Gerar a análise de risco a partir das fotos">
          <p className="ajuda">
            Com a IA, as fotos, legendas e a descrição da máquina são analisadas e os perigos já vêm com HRN, medidas, itens da NR-12 e PLr. Sem IA, o app sugere perigos da biblioteca pelas palavras usadas na descrição e nas fotos. Em ambos os casos revise tudo na etapa Riscos.
          </p>
          <div className="linha">
            <button className="btn primario" disabled={!cfg.apiKey || ia?.estado === 'rodando'} onClick={gerarComIA} title={cfg.apiKey ? '' : 'Configure a chave da IA em Configurações'}>
              {ia?.estado === 'rodando' ? '⏳ Analisando fotos…' : '✨ Gerar com IA'}
            </button>
            <button className="btn" onClick={gerarPelaBiblioteca}>📋 Sugerir pela biblioteca</button>
          </div>
          {!cfg.apiKey && <p className="ajuda">Para usar a IA, informe a chave da API da Anthropic em ⚙️ Configurações.</p>}
          {ia?.estado === 'rodando' && <p className="ajuda">Isso pode levar de 1 a 3 minutos, dependendo da quantidade de fotos.</p>}
          {ia?.estado === 'erro' && <p className="erro">Erro na IA: {ia.msg}</p>}
        </Cartao>
      )}

      <div className="fotos">
        {a.fotos.map((f, i) => {
          const nPerigos = a.perigos.filter((p) => p.fotoIds.includes(f.id)).length;
          return (
            <article key={f.id} className="foto-card">
              <div className="foto-img">
                <img src={f.dataUrl} alt={f.legenda} />
                <span className="num">Foto {i + 1}</span>
              </div>
              <div className="foto-dados">
                <label className="campo">
                  <span>Legenda</span>
                  <input list="legendas" value={f.legenda} placeholder="Ex.: Lateral direita" onChange={(e) => setFoto(f.id, 'legenda', e.target.value)} />
                </label>
                <label className="campo">
                  <span>Itens identificados (um por linha)</span>
                  <textarea rows={4} value={f.observacoes} placeholder={'Ex.: Proteção móvel sem intertravamento\nBotoeira de emergência no painel'} onChange={(e) => setFoto(f.id, 'observacoes', e.target.value)} />
                </label>
                <div className="linha">
                  <button className="btn primario" onClick={() => abrirSeletor([f.id], f.legenda, `${f.legenda} ${f.observacoes}`)}>
                    ⚠️ Adicionar perigo desta foto
                  </button>
                  {nPerigos > 0 && <span className="etiqueta">{nPerigos} perigo(s)</span>}
                </div>
                <div className="linha pequena">
                  <button className="btn-link" onClick={() => mover(i, -1)} disabled={i === 0}>↑ Subir</button>
                  <button className="btn-link" onClick={() => mover(i, 1)} disabled={i === a.fotos.length - 1}>↓ Descer</button>
                  <button className="btn-link perigo" onClick={() => remover(f.id)}>Excluir</button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <datalist id="legendas">{LEGENDAS.map((l) => <option key={l} value={l} />)}</datalist>

      {seletor && (
        <SeletorPerigos
          sugeridos={seletor.sugeridos}
          onFechar={() => setSeletor(null)}
          onConfirmar={(ids) => {
            const novos = ids.map((id) => perigoDeModelo(BIBLIOTECA.find((b) => b.id === id)!, seletor.zona ? `${seletor.zona} – ${BIBLIOTECA.find((b) => b.id === id)!.titulo}` : '', seletor.fotoIds));
            upd((x) => ({ ...x, perigos: [...x.perigos, ...novos] }));
            setSeletor(null);
            if (novos.length) irParaRiscos();
          }}
        />
      )}
    </>
  );
}

export function SeletorPerigos({ sugeridos, onFechar, onConfirmar }: { sugeridos: string[]; onFechar: () => void; onConfirmar: (ids: string[]) => void }) {
  const [marcados, setMarcados] = useState<Set<string>>(new Set(sugeridos));
  const alternar = (id: string) =>
    setMarcados((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  return (
    <Modal
      titulo="Selecione os perigos"
      onFechar={onFechar}
      rodape={
        <>
          <button className="btn" onClick={onFechar}>Cancelar</button>
          <button className="btn primario" onClick={() => onConfirmar([...marcados])}>Adicionar {marcados.size} perigo(s)</button>
        </>
      }
    >
      {sugeridos.length > 0 && <p className="ajuda">✓ Marcamos {sugeridos.length} sugestão(ões) com base nas descrições. Ajuste como quiser.</p>}
      {GRUPOS.map((g) => (
        <fieldset key={g} className="grupo-perigos">
          <legend>{g}</legend>
          {BIBLIOTECA.filter((b) => b.grupo === g).map((b) => (
            <label key={b.id} className={`opcao-perigo ${marcados.has(b.id) ? 'marcado' : ''}`}>
              <input type="checkbox" checked={marcados.has(b.id)} onChange={() => alternar(b.id)} />
              <span>
                <b>{b.titulo}</b>
                {sugeridos.includes(b.id) && <em className="sugerido">sugerido</em>}
                <small>{b.perigo}</small>
              </span>
            </label>
          ))}
        </fieldset>
      ))}
    </Modal>
  );
}
