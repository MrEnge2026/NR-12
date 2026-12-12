import { useId, type ReactNode } from 'react';
import type { Opcao } from './data/hrn';
import { classificar, fmt } from './data/hrn';

export function Campo(props: {
  rotulo: string;
  valor: string;
  onChange: (v: string) => void;
  multilinha?: boolean | number;
  dica?: string;
  tipo?: string;
  placeholder?: string;
  lista?: string[];
}) {
  const id = useId();
  const listId = props.lista ? `${id}-l` : undefined;
  return (
    <label className="campo" htmlFor={id}>
      <span>{props.rotulo}</span>
      {props.multilinha ? (
        <textarea id={id} rows={typeof props.multilinha === 'number' ? props.multilinha : 3} value={props.valor} placeholder={props.placeholder} onChange={(e) => props.onChange(e.target.value)} />
      ) : (
        <input id={id} type={props.tipo ?? 'text'} list={listId} value={props.valor} placeholder={props.placeholder} onChange={(e) => props.onChange(e.target.value)} />
      )}
      {props.lista && (
        <datalist id={listId}>
          {props.lista.map((o) => (
            <option key={o} value={o} />
          ))}
        </datalist>
      )}
      {props.dica && <small>{props.dica}</small>}
    </label>
  );
}

export function Escolha<T extends string>(props: { rotulo: string; valor: T | '' | undefined; opcoes: readonly T[] | { v: T; t: string }[]; onChange: (v: T | '') => void; vazio?: string }) {
  const id = useId();
  const ops = (props.opcoes as (T | { v: T; t: string })[]).map((o) => (typeof o === 'string' ? { v: o, t: o } : o));
  return (
    <label className="campo" htmlFor={id}>
      <span>{props.rotulo}</span>
      <select id={id} value={props.valor ?? ''} onChange={(e) => props.onChange(e.target.value as T | '')}>
        <option value="">{props.vazio ?? '— selecionar —'}</option>
        {ops.map((o) => (
          <option key={o.v} value={o.v}>
            {o.t}
          </option>
        ))}
      </select>
    </label>
  );
}

export function EscolhaNum(props: { rotulo: string; valor?: number; opcoes: Opcao[]; onChange: (v?: number) => void }) {
  const id = useId();
  return (
    <label className="campo" htmlFor={id}>
      <span>{props.rotulo}</span>
      <select id={id} value={props.valor ?? ''} onChange={(e) => props.onChange(e.target.value === '' ? undefined : Number(e.target.value))}>
        <option value="">—</option>
        {props.opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {fmt(o.valor)} – {o.rotulo}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Selo({ hrn, prefixo }: { hrn?: number; prefixo?: string }) {
  const c = classificar(hrn);
  if (!c || hrn == null) return <span className="selo vazio">{prefixo} —</span>;
  const claro = ['#f7bd22', '#c0ca33'].includes(c.cor);
  return (
    <span className="selo" style={{ background: c.cor, color: claro ? '#101B2A' : '#fff' }} title={c.acao}>
      {prefixo} {fmt(hrn)} · {c.classe}
    </span>
  );
}

export function Cartao({ titulo, children, acoes }: { titulo?: ReactNode; children: ReactNode; acoes?: ReactNode }) {
  return (
    <section className="cartao">
      {(titulo || acoes) && (
        <header>
          {titulo && <h2>{titulo}</h2>}
          {acoes && <div className="acoes">{acoes}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export function Modal({ titulo, onFechar, children, rodape }: { titulo: string; onFechar: () => void; children: ReactNode; rodape?: ReactNode }) {
  return (
    <div className="modal-fundo" onClick={onFechar}>
      <div className="modal" role="dialog" aria-label={titulo} onClick={(e) => e.stopPropagation()}>
        <header>
          <h2>{titulo}</h2>
          <button className="btn-icone" onClick={onFechar} aria-label="Fechar">
            ✕
          </button>
        </header>
        <div className="modal-corpo">{children}</div>
        {rodape && <footer>{rodape}</footer>}
      </div>
    </div>
  );
}
