// Referências normativas (situação verificada pela MR Engenharia em 02/12/2026,
// aba "Normas" da Calculadora HRN Rev. 01). Confirmar no catálogo ABNT antes de emitir.
export interface Norma {
  codigo: string;
  titulo: string;
  padrao: boolean; // incluída por padrão no relatório
}

export const NORMAS: Norma[] = [
  { codigo: 'NR-12', titulo: 'Segurança no Trabalho em Máquinas e Equipamentos (Portaria SEPRT nº 916/2019 e alterações, até a Portaria MTP nº 4.219/2022)', padrao: true },
  { codigo: 'NR-01', titulo: 'Disposições gerais e gerenciamento de riscos ocupacionais', padrao: true },
  { codigo: 'ABNT NBR ISO 12100:2013', titulo: 'Segurança de máquinas — Princípios gerais de projeto — Apreciação e redução de riscos', padrao: true },
  { codigo: 'ABNT ISO/TR 14121-2:2018', titulo: 'Segurança de máquinas — Apreciação de riscos — Parte 2: Guia prático e exemplos de métodos', padrao: true },
  { codigo: 'ABNT NBR ISO 13849-1:2019', titulo: 'Segurança de máquinas — Partes de sistemas de comando relacionadas à segurança — Princípios gerais de projeto', padrao: true },
  { codigo: 'ABNT NBR ISO 13849-2:2019', titulo: 'Segurança de máquinas — Partes de sistemas de comando relacionadas à segurança — Validação', padrao: true },
  { codigo: 'ABNT NBR 14153:2022', titulo: 'Segurança de máquinas — Partes de sistemas de comando relacionadas à segurança — Princípios gerais para projeto', padrao: true },
  { codigo: 'ABNT NBR ISO 13857:2021', titulo: 'Segurança de máquinas — Distâncias de segurança para impedir o acesso a zonas de perigo pelos membros superiores e inferiores', padrao: true },
  { codigo: 'ABNT NBR NM ISO 13854:2003', titulo: 'Segurança de máquinas — Folgas mínimas para evitar esmagamento de partes do corpo humano', padrao: true },
  { codigo: 'ABNT NBR ISO 13850:2021', titulo: 'Segurança de máquinas — Função de parada de emergência — Princípios para projeto', padrao: true },
  { codigo: 'ABNT NBR ISO 14118:2022', titulo: 'Segurança de máquinas — Prevenção de partida inesperada', padrao: true },
  { codigo: 'ABNT NBR ISO 14119:2021', titulo: 'Segurança de máquinas — Dispositivos de intertravamento associados a proteções — Princípios de projeto e seleção', padrao: true },
  { codigo: 'ABNT NBR ISO 14120:2023', titulo: 'Segurança de máquinas — Proteções — Requisitos gerais para projeto e construção de proteções fixas e móveis', padrao: true },
  { codigo: 'ABNT NBR IEC 60204-1:2025', titulo: 'Segurança de máquinas — Equipamentos elétricos de máquinas — Parte 1: Requisitos gerais', padrao: true },
  { codigo: 'ABNT NBR ISO 13855', titulo: 'Segurança de máquinas — Posicionamento dos equipamentos de proteção com referência à aproximação de partes do corpo humano', padrao: false },
  { codigo: 'ABNT NBR ISO 10218-1 e 10218-2', titulo: 'Robôs e dispositivos robóticos — Requisitos de segurança para robôs industriais', padrao: false },
  { codigo: 'ABNT NBR 5410:2004', titulo: 'Instalações elétricas de baixa tensão', padrao: false },
  { codigo: 'NR-10', titulo: 'Segurança em instalações e serviços em eletricidade', padrao: false },
  { codigo: 'ABNT NBR ISO 14122', titulo: 'Segurança de máquinas — Meios de acesso permanentes', padrao: false },
];
