# Análise de Risco NR-12 – MR Engenharia

Aplicativo web (PWA) para elaborar **apreciações de riscos de máquinas e equipamentos conforme a NR-12**, no padrão MR Engenharia. Funciona no celular (em campo, no cliente) e no notebook, inclusive sem internet depois do primeiro acesso.

## Fluxo de uso

1. **Identificação** – cliente (com logo para o cabeçalho), máquina, revisão e data.
2. **Descrição** – aplicação, funcionamento/processo, modos de operação, dispositivos existentes e limites da máquina (ABNT NBR ISO 12100, 5.3).
3. **Fotos** – tire as fotos pela câmera do celular ou escolha da galeria; dê legenda e anote os itens identificados. A partir das fotos o app gera a análise:
   - **✨ Gerar com IA** (opcional): o Claude analisa fotos + descrição e devolve perigos com HRN, medidas, itens da NR-12 e S/F/P. Requer chave da API da Anthropic em ⚙️ Configurações (fica salva só no aparelho).
   - **📋 Sugerir pela biblioteca**: sugere perigos típicos (rolos, transmissões, corte, prensa, robô, painel elétrico, emergência, LOTO etc.) pelas palavras da descrição e das fotos.
4. **Riscos** – revise cada perigo: estimativa inicial e residual pelo **HRN = LO × FE × DPH × NP**, medida (ordem da ISO 12100, 6.1), item da NR-12, função de segurança com **PLr** (ISO 13849-1, Anexo A), PL alcançado, validação e plano de ação. A aceitação do risco residual segue a lógica da *Calculadora HRN NR-12 Rev. 01*.
5. **Relatório** – parecer técnico, normas, controle de revisões e geração do documento:
   - **PDF** (imprimir → salvar como PDF) e **Word (.docx)** com a máscara MR Engenharia: capa com faixa azul/amarela, cabeçalho com logo do cliente e paginação, rodapé com logo MR e contatos.
   - **Backup (.json)** para levar a análise do celular para o notebook (Importar backup na tela inicial).

Os dados ficam no próprio aparelho (IndexedDB). Use o backup para transferir ou guardar.

## Base técnica

- Tabelas LO/FE/DPH/NP, classes de risco, prazos e critério de aceitação (HRN residual ≤ 10, editável): `src/data/hrn.ts`, conforme a Calculadora HRN Rev. 01.
- Biblioteca de perigos com medidas e itens da NR-12 (Portaria SEPRT 916/2019 e alterações): `src/data/perigos.ts`.
- Normas referenciadas (situação de 02/12/2026): `src/data/normas.ts`.
- Textos padrão do relatório: `src/report/textos.ts`.

Os valores sugeridos (biblioteca ou IA) são ponto de partida: a apreciação deve ser revisada e assinada pelo responsável técnico.

## Desenvolvimento

```bash
npm install
npm run dev      # servidor local (acessível pelo celular na mesma rede)
npm test         # testes do cálculo HRN/PLr/aceitação
npm run build    # gera a pasta dist/
```

Publicação: o workflow `.github/workflows/pages.yml` publica no GitHub Pages a cada push na `main` (ative em *Settings → Pages → Source: GitHub Actions*).
