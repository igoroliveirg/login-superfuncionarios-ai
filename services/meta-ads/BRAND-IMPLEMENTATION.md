---
name: Meta Ads — SuperFuncionários
description: Registro da implementação operacional existente, subordinado à marca e à direção do módulo.
colors:
  bg: "#020812"
  panel: "#071421"
  raised: "#0b1a29"
  ink: "#f4ede3"
  muted: "#a7b6c6"
  gold: "#efb94f"
  cyan: "#61d8ce"
  line: "#283747"
typography:
  headline:
    fontFamily: '"SF Pro Text", Inter, ui-sans-serif, system-ui, -apple-system, sans-serif'
    fontSize: "28px"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  title:
    fontSize: "18px"
    lineHeight: 1.35
  body:
    fontFamily: '"SF Pro Text", Inter, ui-sans-serif, system-ui, -apple-system, sans-serif'
    fontSize: "14px"
    lineHeight: 1.5
  label:
    fontSize: "12px"
rounded:
  surface: "12px"
  field: "9px"
  status: "4px"
spacing:
  compact: "12px"
  standard: "16px"
  panel: "22px"
  section: "24px"
components:
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.bg}"
    rounded: "{rounded.surface}"
    padding: "9px 16px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.surface}"
    padding: "9px 16px"
  field:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "9px 12px"
  panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.surface}"
    padding: "22px"
---

# Implementação visual: Meta Ads — SuperFuncionários

## Overview

Este registro descreve o código após as correções revisadas em 4 de setembro de 2026. Não substitui o `DESIGN.md` global nem o `services/meta-ads/DESIGN.md`, que contém a direção do módulo. Os valores acima são a fotografia dos tokens locais em `public/style.css`; a autoridade da marca continua em `assets/brand/tokens.css` na raiz do projeto.

Direção já estabelecida: operar campanhas sem sair do contexto da conta, do período e da fonte. A interface usa o logo SF existente, tipografia sans compacta e números tabulares. Conta e período acompanham as vistas operacionais; o resumo precede a tabela e o gráfico diário aparece depois dela.

A marca exibida é o arquivo `assets/brand/logo-superfuncionarios-dark.png`, referenciado diretamente pelo HTML. Nenhuma nova metáfora, identidade ou decisão qualitativa foi criada nesta documentação.

Evidência: leitura de `public/index.html`, `public/style.css`, `public/app.js`, da direção do módulo, do surface brief e dos tokens de marca. O revisor final informou resolução das cinco correções solicitadas; este registro não executou navegador, produção, VPS ou contas externas. A aprovação de entrega permanece limitada ao escopo dessas correções.

## Colors

O fundo navy e as superfícies escuras recebem texto creme, ouro para ações/seleção e ciano para foco e estados de conexão/atividade. `bg`, `panel`, `raised`, `ink`, `gold` e `cyan` repetem os valores canônicos da marca no CSS local.

Texto secundário (`muted`) e bordas (`line`) usam valores locais próprios registrados no frontmatter. O token canônico `--immersao-muted` continua sendo `#9aabbd`, e `--immersao-border` continua sendo `rgba(239, 185, 79, 0.3)`; o módulo não importa esse CSS diretamente e não redefine a autoridade global.

Os estados combinam cor e texto: ativo em ciano, pausado em ouro suave, demais estados em cinza azulado. Erros têm superfície avermelhada e mensagem explícita. Não se deduz o estado apenas pela cor.

## Typography

O módulo usa a pilha sans registrada acima, sem carregar uma fonte externa. Não usa a fonte serif de display disponível na marca. O corpo e os números herdam `font-variant-numeric: tabular-nums`.

O título principal diminui para 25px no celular. Valores do resumo usam 23px e sobem para 28px em telas a partir de 1500px. Tabelas usam texto de 13px; cabeçalhos, IDs e status usam 11px. Parágrafos comuns têm largura máxima de 75ch, sem limitar a linha de contexto da conta.

## Layout

Em telas acima de 1100px, a navegação lateral fixa mede 220px, e o conteúdo desloca-se pela mesma largura. O `main` tem largura máxima de 1600px e padding de 30px 32px. O resumo possui seis colunas; criativos, três.

| Faixa observada | Comportamento implementado |
| --- | --- |
| Até 1100px | Sidebar de 190px; padding principal de 22px; resumo com três colunas; criativos com duas. Recomendações passam a duas colunas com ação abaixo. |
| Até 720px | Sidebar torna-se cabeçalho em fluxo e navegação horizontal rolável; conteúdo sem margem lateral; seletor de conta ocupa a linha inteira; resumo com duas colunas; criativos e recomendações com uma. Padding de `main`: 24px 16px. |
| A partir de 1500px | Padding principal de 36px 44px, contexto superior com padding lateral de 44px e valores do resumo maiores. |

No celular, só Investimento e Leads Meta ficam visíveis inicialmente quando há atividade. “Ver todas as métricas” expande o mesmo resumo, preservando as demais métricas e sincronizando `aria-expanded`; “Ver menos métricas” recolhe. Em estado sem atividade, o resumo mostra apenas “Investimento / Sem atividade”. No desktop, todas as métricas aparecem sem expander.

A tabela operacional usa rolagem horizontal dentro de uma região nomeada e acessível por teclado. Seu contêiner tem altura máxima de 560px e cabeçalhos sticky. O nome quebra linha; valores numéricos permanecem alinhados à direita. A conta e o período permanecem no contexto da página, mas o cabeçalho superior não é sticky.

## Elevation & Depth

O módulo não aplica sombras. A hierarquia resulta de superfícies navy, bordas únicas e realce tonal em hover/seleção. O diálogo de detalhe ocupa a lateral direita (até 520px), com fundo escurecido a 60% e altura de 100dvh. Não há animações ou transições declaradas no CSS observado.

## Shapes

Painéis, botões, mensagens e estados vazios compartilham o raio de superfície do frontmatter. Campos têm raio menor; status são etiquetas compactas. O vazio usa borda tracejada. Miniaturas preservam proporção por `object-fit: contain` em área de 220px; a imagem de detalhe limita a altura a 250px.

## Components

Botões e campos têm altura mínima de 44px. As correções aplicam o mesmo mínimo aos seletores de nível e aos nomes clicáveis das linhas. O foco visível é um contorno ciano de 2px com afastamento de 3px. Links de texto comuns e o `summary` nativo do gráfico diário não recebem a mesma altura mínima no CSS atual; esta documentação não afirma conformidade universal de alvos.

A navegação usa `aria-current="page"`; Campanhas, Conjuntos e Anúncios formam um grupo de botões com `aria-pressed`. Buscar consulta nome ou ID. O filtro “Pausados” reúne `PAUSED`, `CAMPAIGN_PAUSED` e `ADSET_PAUSED`; “Outros” exclui ativos e esses três estados pausados.

O detalhe é um `dialog` nativo aberto com `showModal()`, título e botão Fechar. Reúne status atual, ID, resultados, orçamento diário atual e, quando disponível, imagem/texto fornecidos pela Meta. A ação externa abre a conta no Gerenciador; a interface informa que não alterou o anúncio.

Estados implementados:

- Login ausente: convite para entrar na plataforma.
- Conexão ausente ou expirada: convite para conectar; em configuração, botão desabilitado e aviso de indisponibilidade.
- Nenhuma conta selecionada: instrução para escolher no topo.
- Carregamento: mensagem “Buscando dados na Meta…”, `aria-busy`, limpeza dos dados anteriores e Atualizar/Exportar desabilitados.
- Falha de consulta: erro com instrução para atualizar, sem apresentar o resultado anterior como dado novo.
- Tabela sem correspondências: “Nenhum resultado para estes filtros.” e CSV desabilitado.
- Criativos sem correspondências: “Nenhum anúncio encontrado para esta busca.”
- Miniatura ausente: “Miniatura não disponibilizada pela Meta”; falha ao carregar imagem: aviso para abrir na Meta. Texto ausente recebe indicação específica. Não há mídia substituta inventada.
- Diagnóstico sem sinais: informa que nenhuma campanha atende às regras e que isso não confirma bom desempenho.
- Simulação: exclui métricas ausentes, mostra período e declara “Nenhuma ação executada”.

O resumo usa “Leads Meta” e “ROAS Meta”. A nota de fonte diferencia atribuição Meta de vendas/qualificação no CRM, fuso da conta e resultados do período de status atual. “—” indica dado ausente; CPL fica ausente quando não há leads positivos. Diagnóstico é análise por regras, com evidência e referência ajustável; a simulação local não cria automação, publica, pausa ou altera orçamento.

## Do's and Don'ts

- Do preservar o logo SF oficial, os tokens canônicos e a direção existente do módulo.
- Do manter conta, período, fuso, origem e semântica de ausência disponíveis durante a leitura dos resultados.
- Do manter acesso às métricas recolhidas no celular, aos detalhes e à rolagem da tabela por teclado.
- Do combinar rótulos de status com cor e conservar foco visível.
- Don't apresentar diagnóstico por regras como IA generativa ou simulação como execução.
- Don't substituir dados ou mídias ausentes por valores e imagens inventados.
- Don't tratar esta fotografia do código como nova aprovação de produção ou auditoria completa de acessibilidade.
