# Evidência visual das demonstrações

05/09/2026. Análise por quadros amostrados e legendas, sem acesso autenticado aos concorrentes. Cada frame citado abaixo foi inspecionado visualmente. Timestamps vêm do relatório do Watch Skill; não são deduzidos de texto de marketing. Não se afirma reprodução integral. Algumas telas são antigas; padrões continuam úteis, aparência atual não foi comprovada.

## Madgicx — How to use Madgicx AI Marketer

[Vídeo oficial](https://www.youtube.com/watch?v=5PoQtKRo72k), 1:23. Seis quadros analisados e legendas disponíveis.

- **00:33:** revisão com audiências, criativos selecionados, métricas de suporte e condições do teste. Explicação, dados e parâmetros convivem na tela. [Frame](video-evidence/madgicx/frame_0001.jpg).
- **01:06:** confirmação para descartar uma recomendação, com campo de feedback. A lista ao fundo tem estados abertos/concluídos/descartados. [Frame](video-evidence/madgicx/frame_0002.jpg).
- **01:10:** fila apresenta ações específicas e botão para detalhes. A observação é sobre o fluxo demonstrado, não prova de eficácia das recomendações.

Aplicação: guardar a decisão e explicar o ajuste antes de executá-lo. Não copiar indicadores promocionais de “trabalho economizado” sem medida real.

## Bïrch — Creating automated rules

[Vídeo oficial](https://www.youtube.com/watch?v=D16UlDr2ywE), 3:50. Dois quadros na primeira amostragem e um no recorte 02:00–03:45, além de legendas.

- **00:33:** biblioteca de templates filtrável por nível/objetivo. [Frame](video-evidence/birch/frame_0000.jpg).
- **01:39:** contagem estimada de conjuntos afetados, tarefa, condição, preview e agenda. [Frame](video-evidence/birch/frame_0001.jpg).
- **02:21:** tarefa de aumento de orçamento, condição e frequência na mesma tela. Legendas explicam limites e revisão, mas o frame isolado não prova execução bem-sucedida.

Aplicação: antes de ativar, exibir alcance da regra, parâmetros e limite. Depois, registrar resultado real. Não chamar uma simulação de agendamento ativo.

## Motion — Uncover creative trends

[Vídeo oficial](https://www.youtube.com/watch?v=119AlIIHirU), 10:17. Dez quadros no passe final com timestamps dirigidos, além de amostragem inicial. Legendas foram obtidas no passe final após indisponibilidade inicial; não se usou transcrição paga.

- **02:18:** grupos de vídeo/imagem comparados com gráfico e tabela. [Frame](video-evidence/motion/frame_0003.jpg).
- **02:56:** troca da métrica da comparação para ROAS.
- **05:08:** construção de grupos por nome do anúncio com campo de texto e filtros.
- **05:50:** tela em carregamento; não usada como prova de conteúdo concluído.
- **07:10:** miniaturas, desempenho e preview em painel sobre a mesma tela. [Frame](video-evidence/motion/frame_0007.jpg).
- **09:00:** comparação com miniaturas, tags e relatórios organizados. [Frame](video-evidence/motion/frame_0008.jpg).

Aplicação: permitir investigar a peça sem sair do resultado. Agrupar por característica ajuda a formular novos testes; associação não demonstra causa.

Também inspecionado o clipe promocional Motion `4lmrmr0lys` (11 segundos; cinco quadros). Ele demonstra o conceito de anotações ao lado da peça, mas não comprova a interface operacional nem a validade das alegações sobre desempenho. Foi indexado como `c35391971827c28c`.

## Escopo, reprodução e instalação

Motor `watch-skill` 1.2.0; skill `watch` instalada pelo instalador oficial do Codex a partir do repositório indicado. A skill guiou aquisição, leitura dos quadros e registro de timestamps. A skill `research` orientou levantamento paralelo em fontes oficiais. Não houve upload para modelo externo, chave de API, cookie de sessão ou geração paga.

Exemplo usado: `watch-skill watch URL --max-frames 6 --resolution 1280 --no-ocr --no-whisper --no-index --out-dir DIRETORIO`. Para Motion, timestamps explícitos foram adicionados. Resultados disponíveis no cache local, em `/tmp/ads-ui-*` e nas imagens preservadas nesta pasta. Não armazenamos transcrições integrais no repositório.

O índice SQLite falhou em processamento paralelo. Recuperação: reaproveitar cache, executar análise sem índice e preservar a evidência. A instalação funciona para extração; indexação concorrente não deve ser considerada validada. `watch-video` foi comparada documentalmente, mas não instalada: seria uma segunda ferramenta redundante para esta entrega.

AdCreative.ai, Smartly, Apollo e Outreach foram analisados documentalmente, não visualmente por vídeos nesta etapa. As recomendações correspondentes estão identificadas em `COMPETITOR-UI-RESEARCH.md`.
