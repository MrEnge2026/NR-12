import { useState } from 'react';
import type { Analise, Config, Perigo } from '../types';
import { Campo, Cartao, Escolha, EscolhaNum, Selo } from '../ui';
import { CATEGORIA_USUAL, DPH, ETAPAS, FASES, FE, LO, NP, SFP_DESC, TIPOS_PERIGO, type PL } from '../data/hrn';
import { calcular } from '../report/html';
import { perigoVazio } from '../store';
import { SeletorPerigos } from './Fotos';
import { BIBLIOTECA } from '../data/perigos';
import { perigoDeModelo } from '../store';

type Upd = (f: (a: Analise) => Analise) => void;

export function Riscos({ a, upd, cfg }: { a: Analise; upd: Upd; cfg: Config }) {
  const [aberto, setAberto] = useState<string | null>(null);
  const [biblioteca, setBiblioteca] = useState(false);

  const setP = (id: string, patch: Partial<Perigo>) => upd((x) => ({ ...x, perigos: x.perigos.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  const remover = (id: string) => confirm('Excluir este perigo?') && upd((x) => ({ ...x, perigos: x.perigos.filter((p) => p.id !== id) }));
  const duplicar = (p: Perigo) => upd((x) => ({ ...x, perigos: [...x.perigos, { ...p, id: crypto.randomUUID?.() ?? String(Date.now()), zona: p.zona + ' (cópia)' }] }));
  const novo = () => {
    const p = perigoVazio();
    upd((x) => ({ ...x, perigos: [...x.perigos, p] }));
    setAberto(p.id);
  };

  const calcs = a.perigos.map((p) => calcular(p, cfg.limiteResidual));
  const aceitos = calcs.filter((c) => c.aceit?.ok).length;

  return (
    <>
      <Cartao
        titulo={`Perigos identificados (${a.perigos.length})`}
        acoes={
          <>
            <button className="btn" onClick={() => setBiblioteca(true)}>📋 Da biblioteca</button>
            <button className="btn primario" onClick={novo}>＋ Novo perigo</button>
          </>
        }
      >
        {a.perigos.length === 0 ? (
          <p className="ajuda">Nenhum perigo ainda. Adicione a partir das fotos (etapa Fotos), da biblioteca ou crie um novo.</p>
        ) : (
          <p className="ajuda">
            {aceitos} de {a.perigos.length} com risco residual aceitável (critério: HRN residual ≤ {cfg.limiteResidual}, requisitos NR-12 atendidos, PL ≥ PLr e medidas validadas). Toque em um perigo para editar.
          </p>
        )}
      </Cartao>

      {a.perigos.map((p, i) => {
        const k = calcs[i];
        const fotos = p.fotoIds.map((id) => a.fotos.find((f) => f.id === id)).filter(Boolean);
        const ab = aberto === p.id;
        return (
          <article key={p.id} className={`perigo-card ${ab ? 'aberto' : ''}`}>
            <button className="perigo-resumo" onClick={() => setAberto(ab ? null : p.id)} aria-expanded={ab}>
              <span className="n">{i + 1}</span>
              <span className="txt">
                <b>{p.zona || 'Sem zona definida'}</b>
                <small>{p.perigo || 'Descreva o perigo'}</small>
              </span>
              <span className="selos">
                <Selo hrn={k.hrn} prefixo="Inicial" />
                <Selo hrn={k.hrnR} prefixo="Residual" />
                {k.plr && <span className="selo plr">PLr {k.plr}</span>}
                {p.origem === 'ia' && <span className="selo ia">IA</span>}
              </span>
              <span className="seta">{ab ? '▲' : '▼'}</span>
            </button>
            {ab && (
              <div className="perigo-edicao">
                {fotos.length > 0 && (
                  <div className="miniaturas">
                    {fotos.map((f) => (
                      <img key={f!.id} src={f!.dataUrl} alt="" />
                    ))}
                  </div>
                )}
                <h3>1. Identificação do perigo</h3>
                <div className="grade">
                  <Campo rotulo="Zona / parte da máquina" valor={p.zona} onChange={(v) => setP(p.id, { zona: v })} />
                  <Escolha rotulo="Fase do ciclo de vida" valor={p.fase} opcoes={FASES} onChange={(v) => setP(p.id, { fase: v })} />
                  <Escolha rotulo="Tipo de perigo" valor={p.tipo} opcoes={TIPOS_PERIGO} onChange={(v) => setP(p.id, { tipo: v })} />
                </div>
                <Campo rotulo="Perigo / situação perigosa" multilinha={2} valor={p.perigo} onChange={(v) => setP(p.id, { perigo: v })} />
                <Campo rotulo="Evento perigoso / dano possível" multilinha={2} valor={p.dano} onChange={(v) => setP(p.id, { dano: v })} />
                <div className="linha pequena">
                  Fotos:{' '}
                  {a.fotos.map((f, fi) => (
                    <label key={f.id} className="chip">
                      <input
                        type="checkbox"
                        checked={p.fotoIds.includes(f.id)}
                        onChange={(e) => setP(p.id, { fotoIds: e.target.checked ? [...p.fotoIds, f.id] : p.fotoIds.filter((x) => x !== f.id) })}
                      />
                      F{fi + 1}
                    </label>
                  ))}
                </div>

                <h3>2. Estimativa do risco (HRN = LO × FE × DPH × NP)</h3>
                <div className="hrn-grade">
                  <div>
                    <h4>Situação inicial <Selo hrn={k.hrn} /></h4>
                    <EscolhaNum rotulo="LO – Probabilidade de ocorrência" valor={p.lo} opcoes={LO} onChange={(v) => setP(p.id, { lo: v })} />
                    <EscolhaNum rotulo="FE – Frequência de exposição" valor={p.fe} opcoes={FE} onChange={(v) => setP(p.id, { fe: v })} />
                    <EscolhaNum rotulo="DPH – Grau da possível lesão" valor={p.dph} opcoes={DPH} onChange={(v) => setP(p.id, { dph: v })} />
                    <EscolhaNum rotulo="NP – Pessoas expostas" valor={p.np} opcoes={NP} onChange={(v) => setP(p.id, { np: v })} />
                  </div>
                  <div>
                    <h4>Após medidas (residual) <Selo hrn={k.hrnR} /></h4>
                    <EscolhaNum rotulo="LO residual" valor={p.loR} opcoes={LO} onChange={(v) => setP(p.id, { loR: v })} />
                    <EscolhaNum rotulo="FE residual" valor={p.feR} opcoes={FE} onChange={(v) => setP(p.id, { feR: v })} />
                    <EscolhaNum rotulo="DPH residual" valor={p.dphR} opcoes={DPH} onChange={(v) => setP(p.id, { dphR: v })} />
                    <EscolhaNum rotulo="NP residual" valor={p.npR} opcoes={NP} onChange={(v) => setP(p.id, { npR: v })} />
                    <small className="ajuda">Padrão MR: LO = 0,1 para medida de engenharia ainda não validada.</small>
                  </div>
                </div>

                <h3>3. Redução do risco</h3>
                <Campo rotulo="Medida de proteção proposta" multilinha={3} valor={p.medida} onChange={(v) => setP(p.id, { medida: v })} />
                <div className="grade">
                  <Escolha rotulo="Etapa (ISO 12100, 6.1)" valor={p.etapa} opcoes={ETAPAS} onChange={(v) => setP(p.id, { etapa: v })} />
                  <Campo rotulo="Item(ns) da NR-12" valor={p.itemNR12} onChange={(v) => setP(p.id, { itemNR12: v })} placeholder="Ex.: 12.5.1; 12.5.2" />
                </div>
                <Campo rotulo="Função de segurança (se houver)" valor={p.funcaoSeguranca} onChange={(v) => setP(p.id, { funcaoSeguranca: v })} placeholder="Ex.: intertravamento da porta, parada de emergência" />
                <div className="grade quatro">
                  <Escolha rotulo="S – Severidade" valor={p.s} opcoes={[{ v: 'S1', t: 'S1 – leve' }, { v: 'S2', t: 'S2 – grave' }]} onChange={(v) => setP(p.id, { s: v || undefined })} vazio="N/A" />
                  <Escolha rotulo="F – Frequência" valor={p.f} opcoes={[{ v: 'F1', t: 'F1 – rara/curta' }, { v: 'F2', t: 'F2 – frequente' }]} onChange={(v) => setP(p.id, { f: v || undefined })} vazio="N/A" />
                  <Escolha rotulo="P – Possibilidade de evitar" valor={p.p} opcoes={[{ v: 'P1', t: 'P1 – possível' }, { v: 'P2', t: 'P2 – pouco possível' }]} onChange={(v) => setP(p.id, { p: v || undefined })} vazio="N/A" />
                  <div className="campo">
                    <span>PLr (ISO 13849-1)</span>
                    <div className="plr-res">{k.plr ? <>PLr <b>{k.plr}</b> · Cat. {CATEGORIA_USUAL[k.plr as PL]}</> : 'N/A'}</div>
                  </div>
                </div>
                {p.s && <small className="ajuda">{SFP_DESC[p.s]}{p.f ? ` · ${SFP_DESC[p.f]}` : ''}{p.p ? ` · ${SFP_DESC[p.p]}` : ''}</small>}

                <h3>4. Aceitação e plano de ação</h3>
                <div className="grade quatro">
                  <Escolha rotulo="PL alcançado" valor={p.plAlcancado} opcoes={['a', 'b', 'c', 'd', 'e', 'N/A'] as const} onChange={(v) => setP(p.id, { plAlcancado: v || undefined })} />
                  <Escolha rotulo="Medidas validadas?" valor={p.validado ? 'Sim' : 'Não'} opcoes={['Sim', 'Não'] as const} onChange={(v) => setP(p.id, { validado: v === 'Sim' })} />
                  <Escolha
                    rotulo="Requisitos NR-12 atendidos?"
                    valor={p.requisitosAtendidos == null ? '' : p.requisitosAtendidos ? 'Sim' : 'Não'}
                    opcoes={['Sim', 'Não'] as const}
                    onChange={(v) => setP(p.id, { requisitosAtendidos: v === '' ? null : v === 'Sim' })}
                  />
                  <Escolha rotulo="Status" valor={p.status} opcoes={['Pendente', 'Em implantação', 'Implantada', 'Validada'] as const} onChange={(v) => setP(p.id, { status: v })} />
                  <Campo rotulo="Responsável" valor={p.responsavel} onChange={(v) => setP(p.id, { responsavel: v })} />
                  <Campo rotulo="Prazo" valor={p.prazo} onChange={(v) => setP(p.id, { prazo: v })} placeholder="Padrão: prazo da classe HRN" />
                </div>
                <p className={`aceitacao ${k.aceit?.ok ? 'ok' : ''}`}>{k.aceit?.texto ?? 'Preencha o risco residual'}</p>
                <div className="linha">
                  <button className="btn" onClick={() => duplicar(p)}>Duplicar</button>
                  <button className="btn perigo" onClick={() => remover(p.id)}>Excluir</button>
                  <button className="btn primario" onClick={() => setAberto(null)}>Concluir</button>
                </div>
              </div>
            )}
          </article>
        );
      })}

      {biblioteca && (
        <SeletorPerigos
          sugeridos={[]}
          onFechar={() => setBiblioteca(false)}
          onConfirmar={(ids) => {
            upd((x) => ({ ...x, perigos: [...x.perigos, ...ids.map((id) => perigoDeModelo(BIBLIOTECA.find((b) => b.id === id)!))] }));
            setBiblioteca(false);
          }}
        />
      )}
    </>
  );
}
