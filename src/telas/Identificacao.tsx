import type { Analise } from '../types';
import { Campo, Cartao } from '../ui';
import { comprimirImagem } from '../store';

type Upd = (f: (a: Analise) => Analise) => void;

export function Identificacao({ a, upd }: { a: Analise; upd: Upd }) {
  const c = (k: keyof Analise['cliente']) => (v: string) => upd((x) => ({ ...x, cliente: { ...x.cliente, [k]: v } }));
  const m = (k: keyof Analise['maquina']) => (v: string) => upd((x) => ({ ...x, maquina: { ...x.maquina, [k]: v } }));

  async function logo(file?: File) {
    if (!file) return;
    const url = await comprimirImagem(file, 400, 0.9);
    upd((x) => ({ ...x, cliente: { ...x.cliente, logoDataUrl: url } }));
  }

  return (
    <>
      <Cartao titulo="Documento">
        <div className="grade">
          <Campo rotulo="Tipo de documento" valor={a.tipoDocumento} onChange={(v) => upd((x) => ({ ...x, tipoDocumento: v }))} lista={['Apreciação de Riscos de Máquinas – NR-12', 'Laudo Técnico de Conformidade de Máquinas – NR-12']} />
          <Campo rotulo="Revisão" valor={a.revisao} onChange={(v) => upd((x) => ({ ...x, revisao: v }))} />
          <Campo rotulo="Data" tipo="date" valor={a.dataDocumento} onChange={(v) => upd((x) => ({ ...x, dataDocumento: v }))} />
        </div>
      </Cartao>

      <Cartao titulo="Cliente (empresa solicitante)">
        <div className="grade">
          <Campo rotulo="Razão social" valor={a.cliente.razaoSocial} onChange={c('razaoSocial')} />
          <Campo rotulo="CNPJ" valor={a.cliente.cnpj} onChange={c('cnpj')} tipo="text" placeholder="00.000.000/0000-00" />
          <Campo rotulo="CNAE" valor={a.cliente.cnae} onChange={c('cnae')} />
          <Campo rotulo="Endereço" valor={a.cliente.endereco} onChange={c('endereco')} />
          <Campo rotulo="Acompanhamento (nome e função)" valor={a.cliente.acompanhante} onChange={c('acompanhante')} />
          <label className="campo">
            <span>Logo do cliente (cabeçalho do relatório)</span>
            <div className="linha">
              {a.cliente.logoDataUrl && <img src={a.cliente.logoDataUrl} alt="" className="logo-cli" />}
              <input type="file" accept="image/*" onChange={(e) => logo(e.target.files?.[0])} />
            </div>
          </label>
        </div>
      </Cartao>

      <Cartao titulo="Máquina / equipamento">
        <div className="grade">
          <Campo rotulo="Denominação" valor={a.maquina.denominacao} onChange={m('denominacao')} placeholder="Ex.: Prensa excêntrica 01" />
          <Campo rotulo="Fabricante" valor={a.maquina.fabricante} onChange={m('fabricante')} />
          <Campo rotulo="Modelo" valor={a.maquina.modelo} onChange={m('modelo')} />
          <Campo rotulo="Nº de série / patrimônio" valor={a.maquina.numeroSerie} onChange={m('numeroSerie')} />
          <Campo rotulo="Ano de fabricação" valor={a.maquina.ano} onChange={m('ano')} />
          <Campo rotulo="Capacidade de produção" valor={a.maquina.capacidade} onChange={m('capacidade')} />
          <Campo rotulo="Tensão de alimentação" valor={a.maquina.tensao} onChange={m('tensao')} placeholder="Ex.: 380 V (potência); comando em 24 V" />
          <Campo rotulo="Utilidades" valor={a.maquina.utilidades} onChange={m('utilidades')} placeholder="Ex.: ar comprimido, óleo hidráulico" />
          <Campo rotulo="Setor / local de instalação" valor={a.maquina.setor} onChange={m('setor')} />
          <Campo rotulo="Operadores por turno" valor={a.maquina.operadoresTurno} onChange={m('operadoresTurno')} />
        </div>
      </Cartao>
    </>
  );
}

export function Descricao({ a, upd }: { a: Analise; upd: Upd }) {
  const d = (k: keyof Analise['descricao']) => (v: string) => upd((x) => ({ ...x, descricao: { ...x.descricao, [k]: v } }));
  return (
    <>
      <Cartao titulo="Aplicação e funcionalidade da máquina">
        <Campo rotulo="Aplicação / finalidade" multilinha valor={a.descricao.aplicacao} onChange={d('aplicacao')} placeholder="Para que a máquina é usada, que produto/material processa." />
        <Campo rotulo="Funcionamento e descrição do processo (ciclo)" multilinha={6} valor={a.descricao.funcionamento} onChange={d('funcionamento')} placeholder="Descreva o ciclo passo a passo: alimentação, movimentos, ferramentas, saída da peça. Um parágrafo por linha." />
        <Campo rotulo="Modos de operação" valor={a.descricao.modosOperacao} onChange={d('modosOperacao')} placeholder="Ex.: automático pela IHM; manual para ajuste" />
        <Campo rotulo="Dispositivos de segurança existentes" multilinha valor={a.descricao.dispositivosExistentes} onChange={d('dispositivosExistentes')} placeholder="Ex.: sensores magnéticos nas tampas, botoeira de emergência no painel, relé de segurança..." />
      </Cartao>
      <Cartao titulo="Limites da máquina (ABNT NBR ISO 12100, 5.3)">
        <div className="grade">
          <Campo rotulo="Uso previsto" multilinha valor={a.descricao.usoPrevisto} onChange={d('usoPrevisto')} />
          <Campo rotulo="Mau uso razoavelmente previsível" multilinha valor={a.descricao.mauUsoPrevisivel} onChange={d('mauUsoPrevisivel')} placeholder="Ex.: acesso à zona de perigo para desobstrução com a máquina em movimento" />
          <Campo rotulo="Limites de espaço" multilinha valor={a.descricao.limitesEspaco} onChange={d('limitesEspaco')} placeholder="Dimensões, área de trabalho, acessos" />
          <Campo rotulo="Limites de tempo" multilinha valor={a.descricao.limitesTempo} onChange={d('limitesTempo')} placeholder="Vida útil, turnos, intervalos de manutenção" />
          <Campo rotulo="Pessoas expostas" multilinha valor={a.descricao.pessoasExpostas} onChange={d('pessoasExpostas')} placeholder="Operadores, manutentores, limpeza, terceiros" />
        </div>
      </Cartao>
    </>
  );
}
