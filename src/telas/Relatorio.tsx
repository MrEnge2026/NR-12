import { useMemo, useState } from 'react';
import type { Analise, Config } from '../types';
import { Campo, Cartao, Escolha } from '../ui';
import { NORMAS } from '../data/normas';
import { carregarLogoMR, gerarHTML } from '../report/html';
import { parecerPadrao } from '../report/textos';
import { baixarArquivo, hoje } from '../store';

type Upd = (f: (a: Analise) => Analise) => void;

const nomeArquivo = (a: Analise, ext: string) =>
  `Analise_de_Risco_${(a.maquina.denominacao || 'maquina').replace(/[^\p{L}\p{N}]+/gu, '_')}_rev${a.revisao}.${ext}`;

export function Relatorio({ a, upd, cfg }: { a: Analise; upd: Upd; cfg: Config }) {
  const [ocupado, setOcupado] = useState('');
  const pendencias = useMemo(() => {
    const l: string[] = [];
    if (!a.cliente.razaoSocial) l.push('Razão social do cliente');
    if (!a.maquina.denominacao) l.push('Denominação da máquina');
    if (!a.descricao.funcionamento) l.push('Descrição do funcionamento');
    if (!a.fotos.length) l.push('Fotos');
    if (!a.perigos.length) l.push('Perigos');
    a.perigos.forEach((p, i) => {
      if ([p.lo, p.fe, p.dph, p.np].some((x) => x == null)) l.push(`Perigo ${i + 1}: estimativa inicial incompleta`);
      if (!p.medida) l.push(`Perigo ${i + 1}: medida de proteção`);
    });
    return l;
  }, [a]);

  async function abrirPDF() {
    setOcupado('pdf');
    // abre a janela já no clique (navegadores de celular bloqueiam pop-ups abertos depois)
    const w = window.open('', '_blank');
    try {
      const html = gerarHTML(a, cfg, await carregarLogoMR());
      if (w) {
        w.document.open();
        w.document.write(html);
        w.document.close();
      } else {
        baixarArquivo(nomeArquivo(a, 'html'), new Blob([html], { type: 'text/html' }));
      }
    } finally {
      setOcupado('');
    }
  }

  async function baixarWord() {
    setOcupado('docx');
    try {
      const { gerarDOCX } = await import('../report/docx');
      const blob = await gerarDOCX(a, cfg, await carregarLogoMR());
      baixarArquivo(nomeArquivo(a, 'docx'), blob);
    } catch (e) {
      alert('Erro ao gerar o Word: ' + (e instanceof Error ? e.message : e));
    } finally {
      setOcupado('');
    }
  }

  function backup() {
    baixarArquivo(nomeArquivo(a, 'json'), new Blob([JSON.stringify(a)], { type: 'application/json' }));
  }

  function novaRevisao() {
    const prox = String(Number(a.revisao || '0') + 1).padStart(2, '0');
    const desc = prompt(`Descrição da revisão ${prox}:`, 'Revisão após implantação das medidas.');
    if (desc == null) return;
    upd((x) => ({ ...x, revisao: prox, dataDocumento: hoje(), revisoes: [...x.revisoes, { rev: prox, data: hoje(), descricao: desc, autor: cfg.responsavel.nome }] }));
  }

  return (
    <>
      <Cartao titulo="Parecer técnico">
        <Escolha
          rotulo="Situação da máquina"
          valor={a.conformidade}
          opcoes={[
            { v: 'nao_adequada', t: 'Não está adequada à NR-12' },
            { v: 'parcial', t: 'Parcialmente adequada' },
            { v: 'adequada', t: 'Adequada à NR-12' },
          ]}
          onChange={(v) => upd((x) => ({ ...x, conformidade: v as Analise['conformidade'] }))}
        />
        <Campo rotulo="Texto do parecer (deixe vazio para usar o texto padrão)" multilinha={4} valor={a.parecer} placeholder={parecerPadrao(a)} onChange={(v) => upd((x) => ({ ...x, parecer: v }))} />
        <Campo rotulo="Nível de performance requerido (resumo para a identificação)" valor={a.plrGeral} placeholder="Calculado automaticamente pelo maior PLr" onChange={(v) => upd((x) => ({ ...x, plrGeral: v }))} />
        <Campo rotulo="Recomendações complementares (uma por linha)" multilinha={4} valor={a.recomendacoes} onChange={(v) => upd((x) => ({ ...x, recomendacoes: v }))} />
        <Campo rotulo="Oportunidades de melhoria (uma por linha)" multilinha={4} valor={a.oportunidades} onChange={(v) => upd((x) => ({ ...x, oportunidades: v }))} />
      </Cartao>

      <Cartao titulo="Normas referenciadas">
        <div className="normas">
          {NORMAS.map((n) => (
            <label key={n.codigo} className="chip-linha">
              <input
                type="checkbox"
                checked={a.normas.includes(n.codigo)}
                onChange={(e) => upd((x) => ({ ...x, normas: e.target.checked ? [...x.normas, n.codigo] : x.normas.filter((c) => c !== n.codigo) }))}
              />
              <span><b>{n.codigo}</b> — {n.titulo}</span>
            </label>
          ))}
        </div>
        <p className="ajuda">Edições conforme verificação de 02/12/2026. Confirme no catálogo ABNT antes de emitir.</p>
      </Cartao>

      <Cartao titulo="Controle de revisões" acoes={<button className="btn" onClick={novaRevisao}>＋ Nova revisão</button>}>
        <table className="tabela">
          <thead><tr><th>Rev.</th><th>Data</th><th>Descrição</th></tr></thead>
          <tbody>{a.revisoes.map((r, i) => <tr key={i}><td>{r.rev}</td><td>{r.data.split('-').reverse().join('/')}</td><td>{r.descricao}</td></tr>)}</tbody>
        </table>
      </Cartao>

      <Cartao titulo="Gerar relatório">
        {pendencias.length > 0 && (
          <div className="pendencias">
            <b>Pendências antes de emitir:</b>
            <ul>{pendencias.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        )}
        <div className="linha">
          <button className="btn primario grande" onClick={abrirPDF} disabled={!!ocupado}>{ocupado === 'pdf' ? 'Gerando…' : '📄 Ver / salvar PDF'}</button>
          <button className="btn grande" onClick={baixarWord} disabled={!!ocupado}>{ocupado === 'docx' ? 'Gerando…' : '📝 Baixar Word (.docx)'}</button>
          <button className="btn" onClick={backup}>💾 Backup (.json)</button>
        </div>
        <p className="ajuda">O relatório segue a máscara MR Engenharia (capa, cabeçalho com logo do cliente e paginação, rodapé com contatos). No PDF use "Salvar como PDF" na impressão.</p>
      </Cartao>
    </>
  );
}
