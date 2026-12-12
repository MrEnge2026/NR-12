// Textos padrão dos relatórios da MR Engenharia (adaptados das análises e laudos de referência).
import type { Analise } from '../types';

export const introducao = (a: Analise) =>
  `O presente documento tem por objetivo, por meio de análise baseada nos itens aplicáveis da NR-12, identificar os perigos da ${a.maquina.denominacao || 'máquina'}, estimar e avaliar os riscos e propor medidas para eliminá-los ou reduzi-los, considerando a operação, o ajuste, a limpeza, a manutenção e as demais intervenções, em todas as fases do ciclo de vida da máquina (ABNT NBR ISO 12100:2013).`;

export const motivacao = (a: Analise) =>
  `A adequação de máquinas e equipamentos à NR-12 é uma exigência legal. A Consolidação das Leis do Trabalho (CLT, arts. 157 e 184 a 186) obriga o empregador a cumprir as normas de segurança e saúde no trabalho e a dotar as máquinas de dispositivos que previnam acidentes. A elaboração desta apreciação de riscos é uma iniciativa da ${a.cliente.razaoSocial || 'empresa'} com foco na prevenção e na preservação da saúde e da integridade física de seus trabalhadores.`;

export const metodologiaHRN =
  'Para a estimativa e a classificação dos riscos foi adotado o método Hazard Rating Number (HRN), enquadrado como método de pontuação numérica pela ABNT ISO/TR 14121-2:2018, dentro do processo de apreciação de riscos da ABNT NBR ISO 12100:2013 e do item 12.1.9 da NR-12. O risco associado a cada perigo é obtido por HRN = LO × FE × DPH × NP, em que LO é a probabilidade de ocorrência, FE a frequência de exposição, DPH o grau da possível lesão e NP o número de pessoas expostas.';

export const criterioAceitacao = (limite: number) =>
  `O risco residual é considerado aceitável somente quando: (1) os requisitos aplicáveis da NR-12 e das normas técnicas foram atendidos; (2) para lesão grave (DPH ≥ 8), a medida principal não é apenas informação para uso, procedimento ou EPI (NR-12, 12.1.8); (3) o HRN residual é menor ou igual a ${limite}; (4) o PL alcançado é maior ou igual ao PLr, quando houver função de segurança de comando; e (5) as medidas foram implantadas e validadas. A NR-12 e a ABNT NBR ISO 12100 não fixam valor numérico de risco aceitável; o limite HRN é critério interno da empresa, mais restritivo.`;

export const textoPLr =
  'A NR-12, no subitem 12.5.2, exige que os sistemas de segurança tenham categoria definida conforme a apreciação de riscos e estejam sob responsabilidade técnica de profissional legalmente habilitado. O nível de performance requerido (PLr) é obtido pelo gráfico de risco do Anexo A da ABNT NBR ISO 13849-1, a partir da severidade da lesão (S), da frequência e/ou duração da exposição (F) e da possibilidade de evitar o perigo ou limitar o dano (P).';

export const obsRevisao =
  'Sempre que houver alterações significativas na máquina ou mudança de local com nova instalação, recomenda-se revisar a apreciação de riscos para verificar a integridade da máquina e a necessidade de atualização das medidas de segurança.';

export const parecerPadrao = (a: Analise) => {
  const nome = a.maquina.denominacao || 'A máquina';
  switch (a.conformidade) {
    case 'adequada':
      return `${nome} – Está adequada à Norma Regulamentadora NR-12, considerando os itens verificados nesta apreciação de riscos.`;
    case 'parcial':
      return `${nome} – Está parcialmente adequada à Norma Regulamentadora NR-12. Para regularização, devem ser implantadas as medidas do plano de ação desta apreciação.`;
    default:
      return `${nome} – Não está adequada à Norma Regulamentadora NR-12, considerando o levantamento dos itens exigidos pela norma. Para regularização, é necessário implantar as medidas desta apreciação de riscos, atender às recomendações e providenciar o Laudo de Conformidade.`;
  }
};
