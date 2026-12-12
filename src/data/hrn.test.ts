import { describe, expect, it } from 'vitest';
import { avaliarAceitacao, calcHRN, calcPLr, classificar } from './hrn';
import { BIBLIOTECA, sugerirPorTexto } from './perigos';

describe('HRN (Calculadora MR Rev. 01)', () => {
  it('calcula o exemplo da planilha: roletes-guia 5 × 5 × 8 × 1 = 200 (Muito alto)', () => {
    const h = calcHRN({ lo: 5, fe: 5, dph: 8, np: 1 });
    expect(h).toBe(200);
    expect(classificar(h)?.classe).toBe('Muito alto');
  });
  it('residual 0,1 × 5 × 8 × 1 = 4 (Muito baixo)', () => {
    expect(classificar(calcHRN({ lo: 0.1, fe: 5, dph: 8, np: 1 }))?.classe).toBe('Muito baixo');
  });
  it('limites superiores são inclusivos', () => {
    expect(classificar(10)?.classe).toBe('Baixo');
    expect(classificar(10.01)?.classe).toBe('Significativo');
    expect(classificar(1)?.classe).toBe('Aceitável');
    expect(classificar(1001)?.classe).toBe('Inaceitável');
  });
  it('fica indefinido com parâmetro faltando', () => {
    expect(calcHRN({ lo: 5, fe: 5, dph: 8 })).toBeUndefined();
  });
});

describe('PLr (ISO 13849-1 Anexo A)', () => {
  it('S2 F1 P2 → d', () => expect(calcPLr('S2', 'F1', 'P2')).toBe('d'));
  it('S1 F1 P1 → a', () => expect(calcPLr('S1', 'F1', 'P1')).toBe('a'));
  it('S2 F2 P2 → e', () => expect(calcPLr('S2', 'F2', 'P2')).toBe('e'));
});

describe('Aceitação do risco residual', () => {
  const base = { hrnResidual: 4, dphResidual: 8, etapa: '2 – Proteção', plr: 'd' as const, plAlcancado: 'd' as const, validado: true, requisitosAtendidos: true };
  it('aceitável quando tudo atendido', () => expect(avaliarAceitacao(base)?.texto).toBe('Aceitável'));
  it('PL < PLr', () => expect(avaliarAceitacao({ ...base, plAlcancado: 'c' })?.texto).toBe('Não aceitável – PL < PLr'));
  it('lesão grave só com informação', () => expect(avaliarAceitacao({ ...base, etapa: '3 – Informação para uso' })?.texto).toContain('engenharia'));
  it('HRN acima do limite', () => expect(avaliarAceitacao({ ...base, hrnResidual: 20 })?.texto).toBe('Não aceitável – reduzir o risco'));
  it('pendente sem validação', () => expect(avaliarAceitacao({ ...base, validado: false })?.texto).toBe('Pendente – validar medidas'));
  it('pendente sem verificação de requisitos', () => expect(avaliarAceitacao({ ...base, requisitosAtendidos: null })?.ok).toBe(false));
});

describe('Biblioteca de perigos', () => {
  it('ids únicos', () => expect(new Set(BIBLIOTECA.map((b) => b.id)).size).toBe(BIBLIOTECA.length));
  it('sugere rolos e corte para endireitadeira com corte orbital', () => {
    const ids = sugerirPorTexto('Endireitadeira com roldanas e corte orbital do tubo').map((b) => b.id);
    expect(ids).toContain('rolos');
    expect(ids).toContain('corte');
  });
});
