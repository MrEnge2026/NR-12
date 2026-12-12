import { useCallback, useEffect, useRef, useState } from 'react';
import type { Analise, Config } from './types';
import { carregarAnalise, carregarConfig, excluirAnalise, listarAnalises, novaAnalise, salvarAnalise, salvarConfig, uid } from './store';
import { Campo, Cartao, Selo } from './ui';
import { Descricao, Identificacao } from './telas/Identificacao';
import { Fotos } from './telas/Fotos';
import { Riscos } from './telas/Riscos';
import { Relatorio } from './telas/Relatorio';
import { calcHRN } from './data/hrn';

const ETAPAS = [
  { id: 'ident', nome: 'Identificação', icone: '🏭' },
  { id: 'desc', nome: 'Descrição', icone: '📝' },
  { id: 'fotos', nome: 'Fotos', icone: '📷' },
  { id: 'riscos', nome: 'Riscos', icone: '⚠️' },
  { id: 'rel', nome: 'Relatório', icone: '📄' },
] as const;
type Etapa = (typeof ETAPAS)[number]['id'];

type Rota = { tela: 'inicio' } | { tela: 'config' } | { tela: 'analise'; id: string; etapa: Etapa };

function lerRota(): Rota {
  const h = location.hash.slice(1).split('/');
  if (h[0] === 'config') return { tela: 'config' };
  if (h[0] === 'a' && h[1]) return { tela: 'analise', id: h[1], etapa: (ETAPAS.find((e) => e.id === h[2])?.id ?? 'ident') as Etapa };
  return { tela: 'inicio' };
}
const ir = (r: Rota) => {
  location.hash = r.tela === 'analise' ? `a/${r.id}/${r.etapa}` : r.tela === 'config' ? 'config' : '';
};

export default function App() {
  const [rota, setRota] = useState<Rota>(lerRota);
  const [cfg, setCfg] = useState<Config | null>(null);
  useEffect(() => {
    const f = () => setRota(lerRota());
    addEventListener('hashchange', f);
    carregarConfig().then(setCfg);
    navigator.storage?.persist?.();
    return () => removeEventListener('hashchange', f);
  }, []);
  if (!cfg) return null;

  return (
    <div className="app">
      <header className="topo">
        <a href="#" className="marca">
          <img src={`${import.meta.env.BASE_URL}logo-mr.png`} alt="MR Engenharia" />
          <span>
            <b>Análise de Risco NR-12</b>
            <small>MR Engenharia</small>
          </span>
        </a>
        <a href="#config" className="btn-icone" aria-label="Configurações" title="Configurações">⚙️</a>
      </header>
      <div className="listras" aria-hidden />
      <main>
        {rota.tela === 'inicio' && <Inicio />}
        {rota.tela === 'config' && <Configuracoes cfg={cfg} onSalvar={(c) => { setCfg(c); salvarConfig(c); history.back(); }} />}
        {rota.tela === 'analise' && <Editor key={rota.id} id={rota.id} etapa={rota.etapa} cfg={cfg} />}
      </main>
    </div>
  );
}

function Inicio() {
  const [lista, setLista] = useState<Analise[] | null>(null);
  const [busca, setBusca] = useState('');
  const recarregar = () => listarAnalises().then(setLista);
  useEffect(() => { recarregar(); }, []);

  async function criar() {
    const a = novaAnalise();
    await salvarAnalise(a);
    ir({ tela: 'analise', id: a.id, etapa: 'ident' });
  }
  async function importar(f?: File) {
    if (!f) return;
    try {
      const a = JSON.parse(await f.text()) as Analise;
      if (!a.maquina || !a.perigos) throw new Error('arquivo inválido');
      const existe = await carregarAnalise(a.id);
      if (existe && !confirm('Já existe esta análise neste aparelho. Substituir?')) a.id = uid();
      await salvarAnalise(a);
      recarregar();
    } catch (e) {
      alert('Não foi possível importar: ' + (e instanceof Error ? e.message : e));
    }
  }
  async function excluir(a: Analise) {
    if (!confirm(`Excluir a análise "${a.maquina.denominacao || 'sem nome'}"? Esta ação não pode ser desfeita.`)) return;
    await excluirAnalise(a.id);
    recarregar();
  }
  async function duplicar(a: Analise) {
    const n = { ...structuredClone(a), id: uid(), criadaEm: new Date().toISOString() };
    n.maquina.denominacao += ' (cópia)';
    await salvarAnalise(n);
    recarregar();
  }

  const filtradas = (lista ?? []).filter((a) => `${a.maquina.denominacao} ${a.cliente.razaoSocial}`.toLowerCase().includes(busca.toLowerCase()));

  return (
    <>
      <section className="boas-vindas">
        <h1>Análises de risco</h1>
        <p>Fotografe a máquina no cliente, descreva a aplicação e gere a apreciação de riscos (HRN e PLr) com relatório no padrão MR Engenharia.</p>
        <div className="linha">
          <button className="btn primario grande" onClick={criar}>＋ Nova análise</button>
          <label className="btn">
            📂 Importar backup
            <input type="file" accept="application/json,.json" hidden onChange={(e) => importar(e.target.files?.[0])} />
          </label>
        </div>
      </section>
      {lista && lista.length > 3 && <Campo rotulo="Buscar" valor={busca} onChange={setBusca} placeholder="Máquina ou cliente" />}
      {lista && lista.length === 0 && <p className="ajuda centro">Nenhuma análise ainda. Toque em “Nova análise” para começar.</p>}
      <div className="lista-analises">
        {filtradas.map((a) => {
          const hrns = a.perigos.map((p) => calcHRN(p) ?? 0);
          const max = hrns.length ? Math.max(...hrns) : undefined;
          return (
            <article key={a.id} className="analise-item">
              <a href={`#a/${a.id}/ident`} className="analise-link">
                {a.fotos[0] ? <img src={a.fotos[0].dataUrl} alt="" /> : <div className="sem-foto">📷</div>}
                <div>
                  <b>{a.maquina.denominacao || 'Máquina sem nome'}</b>
                  <small>{a.cliente.razaoSocial || 'Cliente não informado'}</small>
                  <small>
                    Rev. {a.revisao} · {a.fotos.length} foto(s) · {a.perigos.length} perigo(s) · atualizada {new Date(a.atualizadaEm).toLocaleDateString('pt-BR')}
                  </small>
                  {max != null && max > 0 && <Selo hrn={max} prefixo="Maior HRN" />}
                </div>
              </a>
              <div className="linha pequena">
                <button className="btn-link" onClick={() => duplicar(a)}>Duplicar</button>
                <button className="btn-link perigo" onClick={() => excluir(a)}>Excluir</button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

function Editor({ id, etapa, cfg }: { id: string; etapa: Etapa; cfg: Config }) {
  const [a, setA] = useState<Analise | null>(null);
  const [salvo, setSalvo] = useState(true);
  const timer = useRef<number>();
  const atual = useRef<Analise | null>(null);

  useEffect(() => {
    carregarAnalise(id).then((x) => {
      if (!x) return ir({ tela: 'inicio' });
      setA(x);
      atual.current = x;
    });
    const salvarAoSair = () => { if (atual.current) salvarAnalise(atual.current); };
    addEventListener('pagehide', salvarAoSair);
    return () => { removeEventListener('pagehide', salvarAoSair); clearTimeout(timer.current); salvarAoSair(); };
  }, [id]);

  const upd = useCallback((f: (a: Analise) => Analise) => {
    setA((x) => {
      if (!x) return x;
      const n = f(x);
      atual.current = n;
      setSalvo(false);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => salvarAnalise(n).then(() => setSalvo(true)), 600);
      return n;
    });
  }, []);

  useEffect(() => { scrollTo({ top: 0 }); }, [etapa]);

  if (!a) return <p className="ajuda centro">Carregando…</p>;
  const idx = ETAPAS.findIndex((e) => e.id === etapa);
  const irEtapa = (e: Etapa) => ir({ tela: 'analise', id, etapa: e });

  return (
    <div className="editor">
      <div className="editor-topo">
        <a href="#" className="btn-link">← Análises</a>
        <b className="titulo-maquina">{a.maquina.denominacao || 'Nova análise'}</b>
        <span className={`salvo ${salvo ? 'ok' : ''}`}>{salvo ? '✓ Salvo' : 'Salvando…'}</span>
      </div>
      <nav className="etapas" aria-label="Etapas">
        {ETAPAS.map((e, i) => (
          <button key={e.id} className={e.id === etapa ? 'ativa' : ''} onClick={() => irEtapa(e.id)} aria-current={e.id === etapa ? 'step' : undefined}>
            <span className="ic">{e.icone}</span>
            <span className="nm">{i + 1}. {e.nome}</span>
            {e.id === 'fotos' && a.fotos.length > 0 && <em>{a.fotos.length}</em>}
            {e.id === 'riscos' && a.perigos.length > 0 && <em>{a.perigos.length}</em>}
          </button>
        ))}
      </nav>
      {etapa === 'ident' && <Identificacao a={a} upd={upd} />}
      {etapa === 'desc' && <Descricao a={a} upd={upd} />}
      {etapa === 'fotos' && <Fotos a={a} upd={upd} cfg={cfg} irParaRiscos={() => irEtapa('riscos')} />}
      {etapa === 'riscos' && <Riscos a={a} upd={upd} cfg={cfg} />}
      {etapa === 'rel' && <Relatorio a={a} upd={upd} cfg={cfg} />}
      <div className="navegacao">
        {idx > 0 ? <button className="btn" onClick={() => irEtapa(ETAPAS[idx - 1].id)}>← {ETAPAS[idx - 1].nome}</button> : <span />}
        {idx < ETAPAS.length - 1 && <button className="btn primario" onClick={() => irEtapa(ETAPAS[idx + 1].id)}>{ETAPAS[idx + 1].nome} →</button>}
      </div>
    </div>
  );
}

function Configuracoes({ cfg, onSalvar }: { cfg: Config; onSalvar: (c: Config) => void }) {
  const [c, setC] = useState(cfg);
  const e = (k: keyof Config['empresa']) => (v: string) => setC((x) => ({ ...x, empresa: { ...x.empresa, [k]: v } }));
  const r = (k: keyof Config['responsavel']) => (v: string) => setC((x) => ({ ...x, responsavel: { ...x.responsavel, [k]: v } }));
  return (
    <>
      <h1>Configurações</h1>
      <Cartao titulo="Empresa executante">
        <div className="grade">
          <Campo rotulo="Razão social" valor={c.empresa.razaoSocial} onChange={e('razaoSocial')} />
          <Campo rotulo="CNPJ" valor={c.empresa.cnpj} onChange={e('cnpj')} />
          <Campo rotulo="CNAE" valor={c.empresa.cnae} onChange={e('cnae')} />
          <Campo rotulo="Registro no CREA" valor={c.empresa.crea} onChange={e('crea')} />
          <Campo rotulo="Endereço" valor={c.empresa.endereco} onChange={e('endereco')} />
          <Campo rotulo="WhatsApp" valor={c.empresa.whatsapp} onChange={e('whatsapp')} />
          <Campo rotulo="E-mail" valor={c.empresa.email} onChange={e('email')} />
          <Campo rotulo="Site" valor={c.empresa.site} onChange={e('site')} />
        </div>
      </Cartao>
      <Cartao titulo="Responsável técnico">
        <div className="grade">
          <Campo rotulo="Nome" valor={c.responsavel.nome} onChange={r('nome')} />
          <Campo rotulo="Título" valor={c.responsavel.titulo} onChange={r('titulo')} />
          <Campo rotulo="CREA" valor={c.responsavel.crea} onChange={r('crea')} />
        </div>
      </Cartao>
      <Cartao titulo="Critério de aceitação">
        <Campo rotulo="HRN residual máximo aceitável" tipo="number" valor={String(c.limiteResidual)} onChange={(v) => setC((x) => ({ ...x, limiteResidual: Number(v) || 10 }))} dica="Padrão MR Engenharia: 10 (até a classe “Baixo”)." />
      </Cartao>
      <Cartao titulo="Inteligência artificial (opcional)">
        <Campo
          rotulo="Chave da API da Anthropic (Claude)"
          tipo="password"
          valor={c.apiKey}
          onChange={(v) => setC((x) => ({ ...x, apiKey: v.trim() }))}
          dica="Usada para gerar a análise a partir das fotos. Fica salva somente neste aparelho e é enviada apenas à Anthropic. Crie em console.anthropic.com → API Keys. Cada análise consome créditos da sua conta."
        />
      </Cartao>
      <div className="linha">
        <button className="btn" onClick={() => history.back()}>Cancelar</button>
        <button className="btn primario" onClick={() => onSalvar(c)}>Salvar</button>
      </div>
    </>
  );
}
