// Biblioteca de perigos típicos de máquinas (ABNT NBR ISO 12100, Anexo B) com
// medidas de proteção e itens da NR-12 (Portaria SEPRT 916/2019 e alterações).
// Os valores de LO/FE/DPH/NP são sugestões iniciais: o responsável técnico deve
// revisá-los em campo para cada situação.
import type { F, P, S } from './hrn';

export interface ModeloPerigo {
  id: string;
  grupo: string;
  titulo: string;
  tipo: string;
  fase: string;
  perigo: string;
  dano: string;
  lo: number;
  fe: number;
  dph: number;
  np: number;
  medida: string;
  etapa: string;
  itemNR12: string;
  normas: string;
  funcaoSeguranca?: string;
  s?: S;
  f?: F;
  p?: P;
  palavras: string[]; // para sugestão automática a partir da descrição
}

const E2 = '2 – Proteção de segurança e medidas complementares';
const E1 = '1 – Projeto intrinsecamente seguro';
const E3 = '3 – Informação para uso';
const EM = 'Medida organizacional / EPI / capacitação';

export const BIBLIOTECA: ModeloPerigo[] = [
  // ---------------- Partes móveis / transmissões ----------------
  {
    id: 'rolos', grupo: 'Partes móveis', titulo: 'Rolos / cilindros (ponto de convergência)',
    tipo: 'Mecânico', fase: 'Operação normal',
    perigo: 'Acesso das mãos ao ponto de convergência entre rolos/cilindros em movimento',
    dano: 'Arraste e esmagamento de dedos e mão; possível amputação',
    lo: 5, fe: 5, dph: 8, np: 1,
    medida: 'Proteção fixa enclausurando os rolos, com aberturas dimensionadas pela ABNT NBR ISO 13857; proteção móvel intertravada para acesso de ajuste (ABNT NBR ISO 14119)',
    etapa: E2, itemNR12: '12.5.1; 12.5.2; 12.5.11', normas: 'ABNT NBR ISO 13857; ABNT NBR ISO 14119; ABNT NBR ISO 14120',
    funcaoSeguranca: 'Intertravamento da proteção móvel dos rolos', s: 'S2', f: 'F1', p: 'P2',
    palavras: ['rolo', 'cilindro', 'calandra', 'roldana', 'rolete', 'tracionador', 'puxador', 'laminador', 'desempenadeira', 'endireitadeira'],
  },
  {
    id: 'transmissao', grupo: 'Partes móveis', titulo: 'Transmissão por correias, polias ou correntes',
    tipo: 'Mecânico', fase: 'Operação normal',
    perigo: 'Contato com correias, polias, correntes e engrenagens de transmissão expostas',
    dano: 'Arraste, esmagamento e amputação de dedos ou mão',
    lo: 2, fe: 2.5, dph: 8, np: 1,
    medida: 'Enclausurar as transmissões de força com proteção fixa removível somente com ferramenta, com distâncias de segurança da ABNT NBR ISO 13857',
    etapa: E2, itemNR12: '12.5.1; 12.5.9; 12.5.11', normas: 'ABNT NBR ISO 13857; ABNT NBR ISO 14120',
    palavras: ['correia', 'polia', 'corrente', 'engrenagem', 'motor', 'redutor', 'transmissão', 'acoplamento', 'motorredutor'],
  },
  {
    id: 'eixo', grupo: 'Partes móveis', titulo: 'Eixo / árvore rotativa exposta',
    tipo: 'Mecânico', fase: 'Operação normal',
    perigo: 'Contato com eixo ou elemento rotativo exposto (enroscamento de vestimenta ou cabelo)',
    dano: 'Enroscamento, fraturas e lesões graves de membros superiores',
    lo: 1.5, fe: 2.5, dph: 8, np: 1,
    medida: 'Proteção fixa sobre eixos e acoplamentos; proteção com bloqueio quando houver inércia após a parada',
    etapa: E2, itemNR12: '12.5.1; 12.5.9; 12.5.9.1', normas: 'ABNT NBR ISO 14120; ABNT NBR ISO 13857',
    palavras: ['eixo', 'árvore', 'mandril', 'fuso', 'rotativo', 'rotação', 'acoplamento'],
  },
  {
    id: 'corte', grupo: 'Partes móveis', titulo: 'Ferramenta de corte (lâmina, serra, faca)',
    tipo: 'Mecânico', fase: 'Operação normal',
    perigo: 'Acesso à zona de corte com a ferramenta em movimento',
    dano: 'Corte profundo e amputação de dedos ou mão',
    lo: 5, fe: 5, dph: 8, np: 1,
    medida: 'Enclausurar a zona de corte com proteção fixa e proteção móvel intertravada com bloqueio até a parada total (inércia zero)',
    etapa: E2, itemNR12: '12.5.1; 12.5.2; 12.5.8; 12.5.9.1', normas: 'ABNT NBR ISO 14119; ABNT NBR ISO 13857',
    funcaoSeguranca: 'Intertravamento com bloqueio da proteção da zona de corte', s: 'S2', f: 'F1', p: 'P2',
    palavras: ['corte', 'serra', 'lâmina', 'faca', 'guilhotina', 'disco', 'fresa', 'cortadeira', 'tesoura'],
  },
  {
    id: 'prensagem', grupo: 'Partes móveis', titulo: 'Prensagem / estampagem / conformação',
    tipo: 'Mecânico', fase: 'Operação normal',
    perigo: 'Acesso das mãos à zona de prensagem durante o movimento do martelo/punção',
    dano: 'Esmagamento e amputação de mão',
    lo: 5, fe: 5, dph: 8, np: 1,
    medida: 'Ferramenta fechada, proteção fixa ou cortina de luz (ABNT NBR IEC 61496) com monitoramento por CLP/relé de segurança, conforme Anexo VIII da NR-12',
    etapa: E2, itemNR12: '12.5.1; 12.5.2; Anexo VIII', normas: 'ABNT NBR ISO 13855; ABNT NBR ISO 13849-1; IEC 61496',
    funcaoSeguranca: 'Cortina de luz / proteção intertravada da zona de prensagem', s: 'S2', f: 'F2', p: 'P2',
    palavras: ['prensa', 'estampa', 'puncionadeira', 'dobradeira', 'conformação', 'martelo', 'punção', 'matriz'],
  },
  {
    id: 'cilindro_atuador', grupo: 'Partes móveis', titulo: 'Atuador pneumático/hidráulico (esmagamento)',
    tipo: 'Mecânico', fase: 'Ajuste / setup / troca de ferramenta',
    perigo: 'Movimento de cilindro/atuador pneumático ou hidráulico com acesso à zona de esmagamento',
    dano: 'Esmagamento de dedos ou mão',
    lo: 2, fe: 2.5, dph: 4, np: 1,
    medida: 'Proteção fixa ou folgas mínimas conforme ABNT NBR NM ISO 13854; válvula de bloqueio e despressurização no intertravamento',
    etapa: E2, itemNR12: '12.5.1; 12.7.4', normas: 'ABNT NBR NM ISO 13854; ABNT NBR ISO 4414',
    funcaoSeguranca: 'Despressurização / bloqueio do atuador', s: 'S2', f: 'F1', p: 'P1',
    palavras: ['pistão', 'pneumático', 'hidráulico', 'atuador', 'cilindro pneumático', 'garra', 'grampo', 'fixação', 'tampa'],
  },
  {
    id: 'robo', grupo: 'Partes móveis', titulo: 'Robô industrial / célula robotizada',
    tipo: 'Mecânico', fase: 'Operação normal',
    perigo: 'Acesso à área de atuação do robô durante o ciclo automático',
    dano: 'Impacto, esmagamento e lesões graves; possível fatalidade',
    lo: 2, fe: 2.5, dph: 12, np: 1,
    medida: 'Gaiola/proteção perimetral com altura e distâncias da ABNT NBR ISO 13857; porta intertravada com rearme manual externo com visão da área; parada de emergência',
    etapa: E2, itemNR12: '12.5.1; 12.5.3; 12.5.13', normas: 'ABNT NBR ISO 10218-1/-2; ABNT NBR ISO 13857; ABNT NBR ISO 14119',
    funcaoSeguranca: 'Intertravamento da porta da célula com rearme manual', s: 'S2', f: 'F1', p: 'P2',
    palavras: ['robô', 'robo', 'robótico', 'manipulador', 'célula', 'gaiola'],
  },
  {
    id: 'transportador', grupo: 'Partes móveis', titulo: 'Transportador contínuo (esteira, rosca)',
    tipo: 'Mecânico', fase: 'Operação normal',
    perigo: 'Acesso a pontos de convergência de tambores, roletes de retorno e roscas transportadoras',
    dano: 'Arraste, esmagamento e amputação de membros superiores',
    lo: 2, fe: 2.5, dph: 8, np: 2,
    medida: 'Proteção fixa nos pontos de convergência e tambores; dispositivo de parada de emergência ao longo do transportador',
    etapa: E2, itemNR12: '12.8; 12.5.1; 12.6', normas: 'ABNT NBR ISO 13857',
    palavras: ['esteira', 'transportador', 'correia transportadora', 'rosca', 'helicoide', 'tambor', 'elevador de canecas'],
  },
  {
    id: 'abertura_protecao', grupo: 'Proteções', titulo: 'Abertura/vão em proteção permite alcance',
    tipo: 'Mecânico', fase: 'Operação normal',
    perigo: 'Abertura ou vão na proteção existente permite alcançar a zona de perigo',
    dano: 'Contato com partes móveis; esmagamento ou amputação',
    lo: 2, fe: 2.5, dph: 8, np: 1,
    medida: 'Fechar o vão ou redimensionar a abertura conforme distâncias da ABNT NBR ISO 13857',
    etapa: E2, itemNR12: '12.5.1.1; 12.5.12', normas: 'ABNT NBR ISO 13857',
    palavras: ['abertura', 'vão', 'fresta', 'malha', 'tela'],
  },
  {
    id: 'protecao_movel', grupo: 'Proteções', titulo: 'Proteção móvel sem intertravamento de segurança',
    tipo: 'Mecânico', fase: 'Ajuste / setup / troca de ferramenta',
    perigo: 'Abertura da proteção móvel (tampa/porta) com movimentos perigosos ativos',
    dano: 'Contato com partes móveis; esmagamento ou amputação',
    lo: 2, fe: 2.5, dph: 8, np: 1,
    medida: 'Intertravar a proteção móvel com chave/sensor de segurança codificado (ABNT NBR ISO 14119) monitorado por relé/CLP de segurança, na categoria definida pela apreciação (PLr)',
    etapa: E2, itemNR12: '12.5.2; 12.5.6; 12.5.7', normas: 'ABNT NBR ISO 14119; ABNT NBR ISO 13849-1; ABNT NBR 14153',
    funcaoSeguranca: 'Intertravamento da proteção móvel', s: 'S2', f: 'F1', p: 'P2',
    palavras: ['porta', 'tampa', 'proteção móvel', 'sensor magnético', 'fim de curso', 'chave de segurança'],
  },
  {
    id: 'rearme', grupo: 'Proteções', titulo: 'Ausência de rearme manual',
    tipo: 'Mecânico', fase: 'Operação normal',
    perigo: 'Religamento após fechamento da proteção sem rearme manual, com possível pessoa na zona de perigo',
    dano: 'Partida com pessoa na zona de perigo; lesões graves',
    lo: 1, fe: 2.5, dph: 8, np: 1,
    medida: 'Instalar rearme manual externo, fora da zona de perigo e com visão completa dela, monitorado pelo relé de segurança',
    etapa: E2, itemNR12: '12.5.3; 12.5.13', normas: 'ABNT NBR ISO 13849-1',
    funcaoSeguranca: 'Rearme manual', s: 'S2', f: 'F1', p: 'P2',
    palavras: ['rearme', 'reset'],
  },
  // ---------------- Comandos / elétrica ----------------
  {
    id: 'emergencia', grupo: 'Comandos e elétrica', titulo: 'Parada de emergência ausente ou inadequada',
    tipo: 'Mecânico', fase: 'Todas as fases',
    perigo: 'Impossibilidade de parar rapidamente os movimentos perigosos em situação de emergência',
    dano: 'Agravamento de lesões em caso de acidente',
    lo: 1.5, fe: 2.5, dph: 8, np: 1,
    medida: 'Instalar botões de parada de emergência acessíveis, com retenção, ligados a relé de segurança e com rearme manual (ABNT NBR ISO 13850)',
    etapa: E2, itemNR12: '12.6.1; 12.6.2; 12.6.5; 12.6.8', normas: 'ABNT NBR ISO 13850; ABNT NBR ISO 13849-1',
    funcaoSeguranca: 'Parada de emergência', s: 'S2', f: 'F1', p: 'P2',
    palavras: ['emergência', 'botoeira', 'cogumelo', 'parada'],
  },
  {
    id: 'partida_inesperada', grupo: 'Comandos e elétrica', titulo: 'Partida inesperada / retorno de energia',
    tipo: 'Mecânico', fase: 'Manutenção',
    perigo: 'Partida inesperada da máquina após falta e retorno de energia ou durante intervenção',
    dano: 'Lesões graves durante intervenção',
    lo: 1, fe: 1.5, dph: 8, np: 1,
    medida: 'Garantir que a máquina não parta automaticamente ao ser energizada; ensaiar retorno de energia (ABNT NBR ISO 14118)',
    etapa: E1, itemNR12: '12.4.2; 12.5.5', normas: 'ABNT NBR ISO 14118; ABNT NBR IEC 60204-1',
    palavras: ['partida', 'energia', 'religamento'],
  },
  {
    id: 'painel', grupo: 'Comandos e elétrica', titulo: 'Painel elétrico / partes energizadas',
    tipo: 'Elétrico', fase: 'Manutenção',
    perigo: 'Contato com partes energizadas no quadro elétrico (porta aberta, sem proteção contra contato direto)',
    dano: 'Choque elétrico, queimaduras; possível fatalidade',
    lo: 1, fe: 1, dph: 15, np: 1,
    medida: 'Quadro fechado e sinalizado, proteção contra contato direto (IP2X), acesso restrito a autorizados (NR-10), circuitos identificados',
    etapa: E2, itemNR12: '12.3.1; 12.3.5; 12.3.8', normas: 'ABNT NBR IEC 60204-1; ABNT NBR 5410; NR-10',
    palavras: ['painel', 'quadro', 'elétrico', 'disjuntor', 'contator', 'inversor', 'barramento', 'cabo'],
  },
  {
    id: 'aterramento', grupo: 'Comandos e elétrica', titulo: 'Aterramento / equipotencialização',
    tipo: 'Elétrico', fase: 'Operação normal',
    perigo: 'Massas metálicas sem aterramento podem ficar energizadas em caso de falha',
    dano: 'Choque elétrico',
    lo: 1, fe: 2.5, dph: 12, np: 1,
    medida: 'Aterrar a máquina ao Barramento de Equipotencialização Principal (BEP) e verificar continuidade',
    etapa: E1, itemNR12: '12.3.2', normas: 'ABNT NBR 5410; ABNT NBR IEC 60204-1',
    palavras: ['aterramento', 'terra', 'carcaça'],
  },
  {
    id: 'comandos_identificacao', grupo: 'Comandos e elétrica', titulo: 'Comandos sem identificação em português',
    tipo: 'Combinação de perigos', fase: 'Operação normal',
    perigo: 'Botoeiras e comandos sem identificação ou em língua estrangeira, levando a acionamento indevido',
    dano: 'Acionamento involuntário; lesões diversas',
    lo: 1.5, fe: 2.5, dph: 2, np: 1,
    medida: 'Identificar botoeiras, seletores e indicadores em português, de forma legível e durável',
    etapa: E3, itemNR12: '12.4.1; 12.12', normas: 'ABNT NBR IEC 60204-1',
    palavras: ['botão', 'botoeira', 'ihm', 'comando', 'seletor'],
  },
  {
    id: 'bloqueio_energias', grupo: 'Comandos e elétrica', titulo: 'Bloqueio de energias (LOTO) na manutenção',
    tipo: 'Combinação de perigos', fase: 'Manutenção',
    perigo: 'Intervenção sem bloqueio e etiquetagem das fontes de energia (elétrica, pneumática, hidráulica)',
    dano: 'Lesões graves por acionamento acidental ou energia residual',
    lo: 1.5, fe: 1, dph: 8, np: 1,
    medida: 'Chave geral e válvulas com dispositivo para cadeado; procedimento LOTO com dissipação de energias residuais; capacitação',
    etapa: E2, itemNR12: '12.11.3; 12.4.9', normas: 'ABNT NBR ISO 14118',
    palavras: ['manutenção', 'chave geral', 'seccionadora', 'válvula', 'cadeado'],
  },
  // ---------------- Pressurizados ----------------
  {
    id: 'mangueiras', grupo: 'Componentes pressurizados', titulo: 'Mangueiras e tubulações pressurizadas',
    tipo: 'Mecânico', fase: 'Operação normal',
    perigo: 'Ruptura ou desconexão de mangueira pressurizada com chicoteamento ou projeção de fluido',
    dano: 'Impacto, lesões oculares, injeção de fluido',
    lo: 1, fe: 2.5, dph: 4, np: 1,
    medida: 'Proteger e fixar mangueiras; indicar pressão máxima; limitador/regulador de pressão; dispositivos antichicote',
    etapa: E2, itemNR12: '12.7.1; 12.7.3; 12.7.4', normas: 'ABNT NBR ISO 4413; ABNT NBR ISO 4414',
    palavras: ['mangueira', 'ar comprimido', 'pneumática', 'hidráulica', 'óleo', 'pressão', 'tubulação'],
  },
  // ---------------- Outros riscos ----------------
  {
    id: 'projecao', grupo: 'Riscos adicionais', titulo: 'Projeção de partículas / cavacos / peças',
    tipo: 'Mecânico', fase: 'Operação normal',
    perigo: 'Projeção de cavacos, fragmentos ou peças da zona de trabalho',
    dano: 'Lesões oculares e cortes',
    lo: 2, fe: 2.5, dph: 4, np: 2,
    medida: 'Anteparo/enclausuramento da zona de usinagem; óculos de segurança como medida complementar',
    etapa: E2, itemNR12: '12.5.10', normas: 'ABNT NBR ISO 14120',
    palavras: ['cavaco', 'usinagem', 'esmeril', 'rebolo', 'retífica', 'torno', 'projeção', 'fragmento'],
  },
  {
    id: 'quente', grupo: 'Riscos adicionais', titulo: 'Superfícies quentes',
    tipo: 'Térmico', fase: 'Operação normal',
    perigo: 'Contato com superfícies aquecidas (resistências, moldes, fornos)',
    dano: 'Queimaduras',
    lo: 2, fe: 2.5, dph: 2, np: 1,
    medida: 'Isolamento térmico ou proteção afastadora; sinalização de superfície quente',
    etapa: E2, itemNR12: '12.10', normas: 'ABNT NBR ISO 13732-1',
    palavras: ['quente', 'aquecido', 'forno', 'resistência', 'solda', 'molde', 'estufa', 'térmico'],
  },
  {
    id: 'ruido', grupo: 'Riscos adicionais', titulo: 'Ruído',
    tipo: 'Ruído', fase: 'Operação normal',
    perigo: 'Exposição a níveis de ruído elevados durante a operação',
    dano: 'Perda auditiva induzida por ruído',
    lo: 2, fe: 5, dph: 4, np: 2,
    medida: 'Enclausuramento acústico na fonte; avaliação quantitativa (NR-15/NHO-01); protetor auditivo como medida complementar',
    etapa: E2, itemNR12: '12.10', normas: 'NR-15; NHO-01',
    palavras: ['ruído', 'barulho', 'compressor'],
  },
  {
    id: 'ergonomia', grupo: 'Riscos adicionais', titulo: 'Ergonomia – postura e movimentação de cargas',
    tipo: 'Ergonômico', fase: 'Operação normal',
    perigo: 'Posturas inadequadas, alcance excessivo ou movimentação manual de peças/bobinas',
    dano: 'Distúrbios osteomusculares',
    lo: 2, fe: 5, dph: 2, np: 1,
    medida: 'Adequar altura e alcance dos postos de trabalho; dispositivos de movimentação de carga; análise ergonômica (NR-17)',
    etapa: E1, itemNR12: '12.9', normas: 'NR-17; ABNT NBR ISO 14738',
    palavras: ['bobina', 'carga', 'peso', 'postura', 'abastecimento', 'alimentação manual'],
  },
  {
    id: 'acesso_elevado', grupo: 'Riscos adicionais', titulo: 'Acesso a partes elevadas (queda)',
    tipo: 'Mecânico', fase: 'Manutenção',
    perigo: 'Acesso a partes elevadas da máquina sem meio de acesso seguro',
    dano: 'Queda de altura; fraturas',
    lo: 1.5, fe: 1, dph: 8, np: 1,
    medida: 'Meios de acesso permanentes (plataformas, escadas, guarda-corpo) conforme Anexo III da NR-12',
    etapa: E2, itemNR12: 'Anexo III', normas: 'ABNT NBR ISO 14122',
    palavras: ['plataforma', 'escada', 'altura', 'elevado', 'topo'],
  },
  {
    id: 'circulacao', grupo: 'Arranjo físico', titulo: 'Áreas de circulação e arranjo físico',
    tipo: 'Associado ao ambiente de uso', fase: 'Operação normal',
    perigo: 'Áreas de circulação não demarcadas ou obstruídas ao redor da máquina',
    dano: 'Quedas, tropeços e colisões',
    lo: 1.5, fe: 2.5, dph: 2, np: 2,
    medida: 'Demarcar e manter desobstruídas as áreas de circulação e os espaços ao redor da máquina',
    etapa: E2, itemNR12: '12.2.1 a 12.2.5', normas: 'NR-12 item 12.2',
    palavras: ['circulação', 'piso', 'layout', 'corredor'],
  },
  {
    id: 'sinalizacao', grupo: 'Documentação e capacitação', titulo: 'Sinalização de segurança ausente',
    tipo: 'Combinação de perigos', fase: 'Todas as fases',
    perigo: 'Ausência de sinalização dos riscos residuais e das zonas de perigo',
    dano: 'Exposição inadvertida a perigos',
    lo: 1.5, fe: 2.5, dph: 2, np: 2,
    medida: 'Sinalizar riscos residuais, zonas de perigo e informações de segurança em português (NR-26)',
    etapa: E3, itemNR12: '12.12', normas: 'NR-26; ABNT NBR ISO 7010',
    palavras: ['sinalização', 'placa', 'adesivo'],
  },
  {
    id: 'procedimentos', grupo: 'Documentação e capacitação', titulo: 'Manual, procedimentos e capacitação',
    tipo: 'Combinação de perigos', fase: 'Todas as fases',
    perigo: 'Operação e manutenção sem manual, procedimentos de trabalho seguro ou capacitação específica',
    dano: 'Erros operacionais com lesões diversas',
    lo: 1.5, fe: 2.5, dph: 4, np: 1,
    medida: 'Manual em português, procedimentos de trabalho e segurança e capacitação conforme Anexo II da NR-12',
    etapa: EM, itemNR12: '12.13; 12.14; 12.16', normas: 'NR-12 Anexo II',
    palavras: ['manual', 'procedimento', 'treinamento', 'capacitação'],
  },
];

export const GRUPOS = Array.from(new Set(BIBLIOTECA.map((b) => b.grupo)));

/** Sugere modelos de perigo a partir de textos livres (descrição da máquina, legendas de fotos). */
export function sugerirPorTexto(texto: string): ModeloPerigo[] {
  const t = texto.toLowerCase();
  return BIBLIOTECA.filter((b) => b.palavras.some((p) => t.includes(p)));
}
