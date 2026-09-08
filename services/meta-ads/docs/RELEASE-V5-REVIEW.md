# Correções da revisão final — 05/09/2026

## Spec

- Comparação e grupos de criativos distinguem CPM de custo por resultado. Regressão renderizada com uma peça de reconhecimento e outra de leads.
- Ajustes confirmados têm acompanhamento acessível pelo histórico da revisão, independente da identidade de recomendações futuras. Baseline é salvo ao preparar/editar a proposta. Conjuntos herdam o objetivo da campanha pai; referências manuais têm precedência.
- Consulta manual salva observações criptografadas por usuário/conta/ajuste. Exclui o dia da confirmação, usa o fuso da conta e limita aos primeiros 30 dias completos. Observações do mesmo período são atualizadas. Não há agendamento, escrita na Meta ou consumo de IA nesse acompanhamento.
- Intervalo incompleto é recusado; ausência de métricas não vira zero. O baseline da proposta pode anteceder a execução e ter duração diferente. O texto explicita que a comparação não comprova causalidade. Ajustes antigos podem não ter baseline.

## Standards

- Provisionamento de membership bloqueia redirecionamentos antes de transmitir cabeçalhos a outro destino.
- Ativação do worker verifica configuração e saúde; falha restaura o ambiente anterior e distingue recuperação confirmada de incerta. Não prova execução real de rotina nem validade do JWT.
- Revisão independente aprovou essas correções. Duplicação da sondagem de saúde permanece como manutenção não bloqueante.

## Evidências locais

- 331 testes Node aprovados; um TODO anterior. Oito testes Python aprovados.
- Browser sintético: CPM nos dois consumidores e revisão → confirmação simulada → acompanhamento aguardando o primeiro dia completo.
- Screenshot `/tmp/ads-recommendation-origin.png` inspecionado. Nenhum anúncio ou orçamento real foi alterado para esses testes.
- Orientações aplicadas: Brain Apple `hig-design-principles.md` (clareza e transparência) e `hig-labels.md` (rótulos que esclarecem contexto). Componentes Stardust existentes preservados.

## Ainda não certificado por estes testes

Geração paga com chave própria do usuário, ocorrência de rotina real e equivalência visual exaustiva com todas as telas privadas dos concorrentes. Esta correção não declara entrega integral desses itens.
