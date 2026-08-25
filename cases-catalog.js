window.MEMBER_CASE_CATEGORIES = ["Todos","Engenharia & produto","Bem-estar & comunidade","Finanças & operações","Marketing & conteúdo","Produção especializada","Atendimento & vendas","Pesquisa & conhecimento"];
window.MEMBER_CASES = [
  {
    "id": "zeroshot-buildbetter",
    "rank": 1,
    "title": "US$ 4 mil → US$ 200/mês",
    "company": "ZeroShot / BuildBetter",
    "eyebrow": "O case mais completo da seleção",
    "category": "Engenharia & produto",
    "sector": "Software",
    "impact": "Redução de custo",
    "implementation_bucket": "1-3 meses",
    "evidence": "Case B",
    "score": 83,
    "result": "US$ 4 mil → US$ 200/mês",
    "result_context": "−95% no custo do fluxo de testes com Playwright",
    "time": "3 meses",
    "source_type": "Fundador no X",
    "problem": "Sessões de agentes repetiam descobertas, consumiam contexto e deixavam correções recorrentes para a revisão de pull requests.",
    "summary": "ZeroShot / BuildBetter aplicou Claude Code, Codex, ZeroShot, Playwright para enfrentar um gargalo em software. O resultado divulgado foi US$ 4 mil → US$ 200/mês. −95% no custo do fluxo de testes com Playwright.",
    "content": "Sessões de agentes repetiam descobertas, consumiam contexto e deixavam correções recorrentes para a revisão de pull requests.",
    "flow": [
      "Claude Code e Codex executam as tarefas de desenvolvimento.",
      "ZeroShot observa as sessões localmente e identifica fricções.",
      "Os padrões viram skills reutilizáveis antes dos próximos PRs.",
      "Playwright executa os fluxos de navegador."
    ],
    "outcomes": [
      "Até 90% menos tokens nos fluxos cobertos.",
      "Aproximadamente 60% menos retrabalho na revisão de PR.",
      "Custo mensal do fluxo reduzido em cerca de 95%."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude Code",
        "short": "CC",
        "logo": "assets/images/cases/bussola-logos/claude.svg",
        "tone": "#f1e6dc"
      },
      {
        "name": "Codex",
        "short": "CX",
        "tone": "#e7efff",
        "logo": null
      },
      {
        "name": "ZeroShot",
        "short": "ZS",
        "tone": "#e8edff",
        "logo": null
      },
      {
        "name": "Playwright",
        "short": "PW",
        "tone": "#e7f7ee",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/zeroshot.jpg",
    "image_alt": "Demonstração do ZeroShot analisando sessões de agentes de programação",
    "media_kind": "vídeo",
    "source_url": "https://x.com/Spshulem/status/2074201243363479599",
    "sources": [
      {
        "label": "Post original do fundador, com vídeo",
        "url": "https://x.com/Spshulem/status/2074201243363479599"
      },
      {
        "label": "Porte e identidade da BuildBetter",
        "url": "https://www.linkedin.com/company/buildbetter"
      }
    ],
    "missing": "Faturas, painel de tokens, quantidade de sessões e método do cálculo das reduções.",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "ZeroShot / BuildBetter aplicou Claude Code, Codex, ZeroShot, Playwright para enfrentar um gargalo em software. O resultado divulgado foi US$ 4 mil → US$ 200/mês. −95% no custo do fluxo de testes com Playwright.",
      "context": "Sessões de agentes repetiam descobertas, consumiam contexto e deixavam correções recorrentes para a revisão de pull requests.",
      "sourceRelationship": "A fonte principal é fundador no x. O material público inclui 2 fontes para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Claude Code e Codex executam as tarefas de desenvolvimento.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "ZeroShot observa as sessões localmente e identifica fricções.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Os padrões viram skills reutilizáveis antes dos próximos PRs.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Playwright executa os fluxos de navegador.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Sessões de agentes repetiam descobertas, consumiam contexto e deixavam correções recorrentes para a revisão de pull requests.",
        "orchestration": "Claude Code e Codex executam as tarefas de desenvolvimento. ZeroShot observa as sessões localmente e identifica fricções. Os padrões viram skills reutilizáveis antes dos próximos PRs. Playwright executa os fluxos de navegador.",
        "human": "Uma pessoa responsável revisa exceções, aprova a saída e interrompe o fluxo quando o resultado foge das regras definidas.",
        "output": "US$ 4 mil → US$ 200/mês. −95% no custo do fluxo de testes com Playwright."
      },
      "metrics": [
        {
          "metric": "Redução de custo",
          "before": "US$ 4 mil",
          "after": "US$ 200/mês",
          "change": "−95% no custo do fluxo de testes com Playwright",
          "period": "3 meses",
          "basis": "Resultado divulgado em fundador no x"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Até 90% menos tokens nos fluxos cobertos.",
          "change": "Conforme relato público",
          "period": "3 meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Aproximadamente 60% menos retrabalho na revisão de PR.",
          "change": "Conforme relato público",
          "period": "3 meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Custo mensal do fluxo reduzido em cerca de 95%.",
          "change": "Conforme relato público",
          "period": "3 meses",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Faturas, painel de tokens, quantidade de sessões e método do cálculo das reduções.",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "dream-stars",
    "rank": 2,
    "title": "US$ 800 → menos de US$ 150/mês",
    "company": "Dream & Stars",
    "eyebrow": "Escala com controle de custo",
    "category": "Bem-estar & comunidade",
    "sector": "Aplicativo de bem-estar",
    "impact": "Redução de custo",
    "implementation_bucket": "4-6 meses",
    "evidence": "Case B",
    "score": 78,
    "result": "US$ 800 → menos de US$ 150/mês",
    "result_context": "com mais de 300 usuários ativos, contra cerca de 50",
    "time": "6 meses em produção",
    "source_type": "Fundador no X",
    "problem": "No primeiro mês, aproximadamente 50 usuários ativos geraram US$ 800 em despesas e o produto sofria com respostas repetidas e inventadas.",
    "summary": "Dream & Stars aplicou OpenAI API, GPT-4, GPT-3.5, Cache KV para enfrentar um gargalo em aplicativo de bem-estar. O resultado divulgado foi US$ 800 → menos de US$ 150/mês. com mais de 300 usuários ativos, contra cerca de 50.",
    "content": "No primeiro mês, aproximadamente 50 usuários ativos geraram US$ 800 em despesas e o produto sofria com respostas repetidas e inventadas.",
    "flow": [
      "GPT-4 processava interpretações via API.",
      "Um cache chave-valor passou a servir entradas idênticas.",
      "Um módulo migrou para GPT-3.5 ajustado.",
      "Uma camada própria de prompts e revisão humana reduz alucinações."
    ],
    "outcomes": [
      "Cache reduziu o custo imediatamente em 40%.",
      "Migração do módulo reduziu seu custo em 90%.",
      "A camada de prompts teria reduzido alucinações em 70%."
    ],
    "controls": [],
    "tools": [
      {
        "name": "OpenAI API",
        "short": "OA",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "GPT-4",
        "short": "G4",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "GPT-3.5",
        "short": "G3",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Cache KV",
        "short": "KV",
        "tone": "#fff7d9",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://x.com/AarslanEmre/status/2080384339552973117",
    "sources": [
      {
        "label": "Relato de seis meses e redução de custos",
        "url": "https://x.com/AarslanEmre/status/2080384339552973117"
      },
      {
        "label": "Stack, custos e limitações",
        "url": "https://x.com/AarslanEmre/status/2080196015454335040"
      },
      {
        "label": "Produto em funcionamento",
        "url": "https://dreamandstars.com"
      }
    ],
    "missing": "Faturas, definição de usuário ativo, método de avaliação das alucinações e prazo da primeira versão.",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Dream & Stars aplicou OpenAI API, GPT-4, GPT-3.5, Cache KV para enfrentar um gargalo em aplicativo de bem-estar. O resultado divulgado foi US$ 800 → menos de US$ 150/mês. com mais de 300 usuários ativos, contra cerca de 50.",
      "context": "No primeiro mês, aproximadamente 50 usuários ativos geraram US$ 800 em despesas e o produto sofria com respostas repetidas e inventadas.",
      "sourceRelationship": "A fonte principal é fundador no x. O material público inclui 3 fontes para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "GPT-4 processava interpretações via API.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Um cache chave-valor passou a servir entradas idênticas.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Um módulo migrou para GPT-3.5 ajustado.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Uma camada própria de prompts e revisão humana reduz alucinações.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "No primeiro mês, aproximadamente 50 usuários ativos geraram US$ 800 em despesas e o produto sofria com respostas repetidas e inventadas.",
        "orchestration": "GPT-4 processava interpretações via API. Um cache chave-valor passou a servir entradas idênticas. Um módulo migrou para GPT-3.5 ajustado. Uma camada própria de prompts e revisão humana reduz alucinações.",
        "human": "Uma pessoa responsável revisa exceções, aprova a saída e interrompe o fluxo quando o resultado foge das regras definidas.",
        "output": "US$ 800 → menos de US$ 150/mês. com mais de 300 usuários ativos, contra cerca de 50."
      },
      "metrics": [
        {
          "metric": "Redução de custo",
          "before": "US$ 800",
          "after": "menos de US$ 150/mês",
          "change": "com mais de 300 usuários ativos, contra cerca de 50",
          "period": "6 meses em produção",
          "basis": "Resultado divulgado em fundador no x"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Cache reduziu o custo imediatamente em 40%.",
          "change": "Conforme relato público",
          "period": "6 meses em produção",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Migração do módulo reduziu seu custo em 90%.",
          "change": "Conforme relato público",
          "period": "6 meses em produção",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "A camada de prompts teria reduzido alucinações em 70%.",
          "change": "Conforme relato público",
          "period": "6 meses em produção",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Faturas, definição de usuário ativo, método de avaliação das alucinações e prazo da primeira versão.",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "nuova",
    "rank": 3,
    "title": "Semanas → 2-3 horas",
    "company": "nuova",
    "eyebrow": "Pesquisa que vira estrutura",
    "category": "Engenharia & produto",
    "sector": "Design de produtos",
    "impact": "Economia de tempo",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 73,
    "result": "Semanas → 2-3 horas",
    "result_context": "para pesquisa, mapeamento e arquitetura de produto",
    "time": "Implantação não divulgada",
    "source_type": "Fundador no X",
    "problem": "Pesquisa, mapeamento de sistemas e exploração de arquiteturas de produto levavam semanas.",
    "summary": "nuova aplicou Claude, Figma, Framer para enfrentar um gargalo em design de produtos. O resultado divulgado foi Semanas → 2-3 horas. para pesquisa, mapeamento e arquitetura de produto.",
    "content": "Pesquisa, mapeamento de sistemas e exploração de arquiteturas de produto levavam semanas.",
    "flow": [
      "A equipe realiza pesquisa e conversa com clientes.",
      "Claude estrutura o material bruto e gera wireframes HTML.",
      "A equipe explora fluxos, hierarquia e arquitetura.",
      "Designers humanos fazem o julgamento e o design final."
    ],
    "outcomes": [
      "Atividades de semanas passaram para duas ou três horas.",
      "O fundador descreve o ganho geral como 10×.",
      "Mais de 20 telas foram estruturadas em dez minutos em um teste."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude",
        "short": "CL",
        "logo": "assets/images/cases/bussola-logos/claude.svg",
        "tone": "#f1e6dc"
      },
      {
        "name": "Figma",
        "short": "FG",
        "logo": "assets/images/cases/bussola-logos/figma.svg",
        "tone": "#fff0ed"
      },
      {
        "name": "Framer",
        "short": "FR",
        "logo": "assets/images/cases/bussola-logos/framer.svg",
        "tone": "#eef2ff"
      }
    ],
    "image_path": "assets/images/cases/bussola/nuova.jpg",
    "image_alt": "Robert Avram apresentando o fluxo de design de produto da nuova",
    "media_kind": "imagem",
    "source_url": "https://x.com/TheRobertAvram/status/2029572679636771159",
    "sources": [
      {
        "label": "Post sobre semanas para duas ou três horas",
        "url": "https://x.com/TheRobertAvram/status/2029572679636771159"
      },
      {
        "label": "Demonstração de mais de 20 telas",
        "url": "https://x.com/TheRobertAvram/status/2037220527543144952"
      }
    ],
    "missing": "Headcount, data de implantação, amostra de projetos e impacto em prazo, margem ou satisfação.",
    "research": {
      "status": "Experimento documentado",
      "readTime": 5,
      "executiveSummary": "nuova aplicou Claude, Figma, Framer para enfrentar um gargalo em design de produtos. O resultado divulgado foi Semanas → 2-3 horas. para pesquisa, mapeamento e arquitetura de produto.",
      "context": "Pesquisa, mapeamento de sistemas e exploração de arquiteturas de produto levavam semanas.",
      "sourceRelationship": "A fonte principal é fundador no x. O material público inclui 2 fontes para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "A equipe realiza pesquisa e conversa com clientes.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Claude estrutura o material bruto e gera wireframes HTML.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "A equipe explora fluxos, hierarquia e arquitetura.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Designers humanos fazem o julgamento e o design final.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Pesquisa, mapeamento de sistemas e exploração de arquiteturas de produto levavam semanas.",
        "orchestration": "A equipe realiza pesquisa e conversa com clientes. Claude estrutura o material bruto e gera wireframes HTML. A equipe explora fluxos, hierarquia e arquitetura. Designers humanos fazem o julgamento e o design final.",
        "human": "Uma pessoa responsável revisa exceções, aprova a saída e interrompe o fluxo quando o resultado foge das regras definidas.",
        "output": "Semanas → 2-3 horas. para pesquisa, mapeamento e arquitetura de produto."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Semanas",
          "after": "2-3 horas",
          "change": "para pesquisa, mapeamento e arquitetura de produto",
          "period": "Implantação não divulgada",
          "basis": "Resultado divulgado em fundador no x"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Atividades de semanas passaram para duas ou três horas.",
          "change": "Conforme relato público",
          "period": "Implantação não divulgada",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "O fundador descreve o ganho geral como 10×.",
          "change": "Conforme relato público",
          "period": "Implantação não divulgada",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Mais de 20 telas foram estruturadas em dez minutos em um teste.",
          "change": "Conforme relato público",
          "period": "Implantação não divulgada",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Headcount, data de implantação, amostra de projetos e impacto em prazo, margem ou satisfação.",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "quantfi",
    "rank": 4,
    "title": "10 dias → 1 dia",
    "company": "QuantFi",
    "eyebrow": "Fechamento financeiro assistido",
    "category": "Finanças & operações",
    "sector": "Contabilidade e finanças",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 72,
    "result": "10 dias → 1 dia",
    "result_context": "redução aproximada de 90% no fechamento mensal",
    "time": "Menos de 4 semanas",
    "source_type": "Relato nominal no X",
    "problem": "O fechamento mensal exigia dez dias e dependia de regras, exceções e decisões anteriores espalhadas pelo processo.",
    "summary": "QuantFi aplicou Claude, Base de conhecimento para enfrentar um gargalo em contabilidade e finanças. O resultado divulgado foi 10 dias → 1 dia. redução aproximada de 90% no fechamento mensal.",
    "content": "O fechamento mensal exigia dez dias e dependia de regras, exceções e decisões anteriores espalhadas pelo processo.",
    "flow": [
      "Políticas e decisões anteriores formam uma base de conhecimento.",
      "Um agente baseado em Claude busca o balancete e sinaliza variações.",
      "O agente rascunha lançamentos e comentários.",
      "Controllers tratam exceções e devolvem decisões aprovadas à memória."
    ],
    "outcomes": [
      "Fechamento mensal caiu de dez dias para um.",
      "A arquitetura documentada tem 18 etapas.",
      "Quatro decisões humanas foram mantidas no fluxo."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude",
        "short": "CL",
        "logo": "assets/images/cases/bussola-logos/claude.svg",
        "tone": "#f1e6dc"
      },
      {
        "name": "Base de conhecimento",
        "short": "KB",
        "tone": "#f0edff",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/quantfi-tau9.jpg",
    "image_alt": "Painel com os casos QuantFi e Tau9 publicado junto ao relato",
    "media_kind": "imagem",
    "source_url": "https://x.com/stuartawillson/status/2080619446268260468",
    "sources": [
      {
        "label": "Relato nominal com imagem e processo",
        "url": "https://x.com/stuartawillson/status/2080619446268260468"
      },
      {
        "label": "Identidade e experiência dos fundadores",
        "url": "https://www.quantfi.us/about"
      }
    ],
    "missing": "Depoimento direto da QuantFi, dashboard, quantidade de ciclos, precisão, custo e versão do Claude.",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "QuantFi aplicou Claude, Base de conhecimento para enfrentar um gargalo em contabilidade e finanças. O resultado divulgado foi 10 dias → 1 dia. redução aproximada de 90% no fechamento mensal.",
      "context": "O fechamento mensal exigia dez dias e dependia de regras, exceções e decisões anteriores espalhadas pelo processo.",
      "sourceRelationship": "A fonte principal é relato nominal no x. O material público inclui 2 fontes para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Políticas e decisões anteriores formam uma base de conhecimento.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Um agente baseado em Claude busca o balancete e sinaliza variações.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "O agente rascunha lançamentos e comentários.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Controllers tratam exceções e devolvem decisões aprovadas à memória.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "O fechamento mensal exigia dez dias e dependia de regras, exceções e decisões anteriores espalhadas pelo processo.",
        "orchestration": "Políticas e decisões anteriores formam uma base de conhecimento. Um agente baseado em Claude busca o balancete e sinaliza variações. O agente rascunha lançamentos e comentários. Controllers tratam exceções e devolvem decisões aprovadas à memória.",
        "human": "Uma pessoa responsável revisa exceções, aprova a saída e interrompe o fluxo quando o resultado foge das regras definidas.",
        "output": "10 dias → 1 dia. redução aproximada de 90% no fechamento mensal."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "10 dias",
          "after": "1 dia",
          "change": "redução aproximada de 90% no fechamento mensal",
          "period": "Menos de 4 semanas",
          "basis": "Resultado divulgado em relato nominal no x"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Fechamento mensal caiu de dez dias para um.",
          "change": "Conforme relato público",
          "period": "Menos de 4 semanas",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "A arquitetura documentada tem 18 etapas.",
          "change": "Conforme relato público",
          "period": "Menos de 4 semanas",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Quatro decisões humanas foram mantidas no fluxo.",
          "change": "Conforme relato público",
          "period": "Menos de 4 semanas",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Depoimento direto da QuantFi, dashboard, quantidade de ciclos, precisão, custo e versão do Claude.",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "leadbird",
    "rank": 5,
    "title": "700 clientes em 1 hora",
    "company": "LeadBird",
    "eyebrow": "Operação para centenas de contas",
    "category": "Finanças & operações",
    "sector": "Geração de demanda",
    "impact": "Escala operacional",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 70,
    "result": "700 clientes em 1 hora",
    "result_context": "CRM reconstruído; operação atende mais de 300 clientes",
    "time": "3 ferramentas em 1 semana",
    "source_type": "Fundador no X",
    "problem": "Dados de clientes, campanhas e relacionamento estavam espalhados e a operação precisava criar scorecards para centenas de contas.",
    "summary": "LeadBird aplicou Claude, Close CRM, Gmail, Calendly para enfrentar um gargalo em geração de demanda. O resultado divulgado foi 700 clientes em 1 hora. CRM reconstruído; operação atende mais de 300 clientes.",
    "content": "Dados de clientes, campanhas e relacionamento estavam espalhados e a operação precisava criar scorecards para centenas de contas.",
    "flow": [
      "Close recebe eventos de Gmail, Calendly e do gravador de chamadas.",
      "Scripts orientam Claude a classificar e transferir dados.",
      "Claude Skills gera scorecards individuais de CSM.",
      "Relatórios de churn, upsell e finanças são consolidados."
    ],
    "outcomes": [
      "Operação suporta mais de 300 clientes.",
      "Setecentos registros foram organizados em uma hora.",
      "Três ferramentas em uma semana encontraram problemas antes invisíveis."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude",
        "short": "CL",
        "logo": "assets/images/cases/bussola-logos/claude.svg",
        "tone": "#f1e6dc"
      },
      {
        "name": "Close CRM",
        "short": "C",
        "tone": "#e9f7ff",
        "logo": null
      },
      {
        "name": "Gmail",
        "short": "GM",
        "logo": "assets/images/cases/bussola-logos/gmail.svg",
        "tone": "#fff0ef"
      },
      {
        "name": "Calendly",
        "short": "CA",
        "logo": "assets/images/cases/bussola-logos/calendly.svg",
        "tone": "#edf4ff"
      }
    ],
    "image_path": "assets/images/cases/bussola/leadbird.jpg",
    "image_alt": "Scorecard operacional de atendimento da LeadBird",
    "media_kind": "imagem",
    "source_url": "https://x.com/NickAbraham12/status/2053536359038533907",
    "sources": [
      {
        "label": "Vídeo dos scorecards com Claude Skills",
        "url": "https://x.com/NickAbraham12/status/2053536359038533907"
      },
      {
        "label": "CRM de 700 clientes em uma hora",
        "url": "https://x.com/NickAbraham12/status/2070205690698744158"
      }
    ],
    "missing": "Horas absolutas, quantidade de erros, custo e vínculo direto entre a IA e a capacidade de 300 clientes.",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "LeadBird aplicou Claude, Close CRM, Gmail, Calendly para enfrentar um gargalo em geração de demanda. O resultado divulgado foi 700 clientes em 1 hora. CRM reconstruído; operação atende mais de 300 clientes.",
      "context": "Dados de clientes, campanhas e relacionamento estavam espalhados e a operação precisava criar scorecards para centenas de contas.",
      "sourceRelationship": "A fonte principal é fundador no x. O material público inclui 2 fontes para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Close recebe eventos de Gmail, Calendly e do gravador de chamadas.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Scripts orientam Claude a classificar e transferir dados.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Claude Skills gera scorecards individuais de CSM.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Relatórios de churn, upsell e finanças são consolidados.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Dados de clientes, campanhas e relacionamento estavam espalhados e a operação precisava criar scorecards para centenas de contas.",
        "orchestration": "Close recebe eventos de Gmail, Calendly e do gravador de chamadas. Scripts orientam Claude a classificar e transferir dados. Claude Skills gera scorecards individuais de CSM. Relatórios de churn, upsell e finanças são consolidados.",
        "human": "Uma pessoa responsável revisa exceções, aprova a saída e interrompe o fluxo quando o resultado foge das regras definidas.",
        "output": "700 clientes em 1 hora. CRM reconstruído; operação atende mais de 300 clientes."
      },
      "metrics": [
        {
          "metric": "Escala operacional",
          "before": "Base não divulgada",
          "after": "700 clientes em 1 hora",
          "change": "CRM reconstruído; operação atende mais de 300 clientes",
          "period": "3 ferramentas em 1 semana",
          "basis": "Resultado divulgado em fundador no x"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Operação suporta mais de 300 clientes.",
          "change": "Conforme relato público",
          "period": "3 ferramentas em 1 semana",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Setecentos registros foram organizados em uma hora.",
          "change": "Conforme relato público",
          "period": "3 ferramentas em 1 semana",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Três ferramentas em uma semana encontraram problemas antes invisíveis.",
          "change": "Conforme relato público",
          "period": "3 ferramentas em 1 semana",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Horas absolutas, quantidade de erros, custo e vínculo direto entre a IA e a capacidade de 300 clientes.",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "misha-editorial",
    "rank": 6,
    "title": "316 mil visitas",
    "company": "Projeto editorial de Misha Yakovenko",
    "eyebrow": "Conteúdo orgânico em escala",
    "category": "Marketing & conteúdo",
    "sector": "Mídia e SEO",
    "impact": "Crescimento",
    "implementation_bucket": "4-6 meses",
    "evidence": "Lead qualificado",
    "score": 69,
    "result": "316 mil visitas",
    "result_context": "do Google em pouco mais de um ano, com US$ 4.730",
    "time": "6 meses até 30 mil/mês",
    "source_type": "Cofundador no X",
    "problem": "O projeto partiu do zero e precisava disputar tráfego orgânico em escala com equipe e orçamento pequenos.",
    "summary": "Projeto editorial de Misha Yakovenko aplicou OpenAI API, Google Cloud, Ahrefs para enfrentar um gargalo em mídia e seo. O resultado divulgado foi 316 mil visitas. do Google em pouco mais de um ano, com US$ 4.730.",
    "content": "O projeto partiu do zero e precisava disputar tráfego orgânico em escala com equipe e orçamento pequenos.",
    "flow": [
      "Conteúdo é gerado com OpenAI API.",
      "Uma pessoa familiarizada com o tema faz edição humana leve.",
      "Google Cloud sustenta a infraestrutura.",
      "Backlinks e gestão editorial completam cerca de 1.200 páginas."
    ],
    "outcomes": [
      "316 mil visitas do Google em pouco mais de um ano.",
      "Mais de duas mil palavras-chave no top 3.",
      "Custo total divulgado de US$ 4.730."
    ],
    "controls": [],
    "tools": [
      {
        "name": "OpenAI API",
        "short": "OA",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Google Cloud",
        "short": "GC",
        "logo": "assets/images/cases/bussola-logos/google-cloud.svg",
        "tone": "#edf4ff"
      },
      {
        "name": "Ahrefs",
        "short": "AH",
        "tone": "#fff0e7",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/misha.png",
    "image_alt": "Gráfico de visitas orgânicas publicado pelo cofundador do projeto",
    "media_kind": "imagem",
    "source_url": "https://x.com/mishayako/status/1962893203297742911",
    "sources": [
      {
        "label": "Números, custos e capturas de analytics",
        "url": "https://x.com/mishayako/status/1962893203297742911"
      },
      {
        "label": "Resumo dos cliques e custo",
        "url": "https://x.com/mishayako/status/1962898662729662849"
      }
    ],
    "missing": "Nome e URL da empresa beneficiária, receita, lucro, tempo humano de edição e origem auditável dos custos.",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Projeto editorial de Misha Yakovenko aplicou OpenAI API, Google Cloud, Ahrefs para enfrentar um gargalo em mídia e seo. O resultado divulgado foi 316 mil visitas. do Google em pouco mais de um ano, com US$ 4.730.",
      "context": "O projeto partiu do zero e precisava disputar tráfego orgânico em escala com equipe e orçamento pequenos.",
      "sourceRelationship": "A fonte principal é cofundador no x. O material público inclui 2 fontes para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Conteúdo é gerado com OpenAI API.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Uma pessoa familiarizada com o tema faz edição humana leve.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Google Cloud sustenta a infraestrutura.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Backlinks e gestão editorial completam cerca de 1.200 páginas.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "O projeto partiu do zero e precisava disputar tráfego orgânico em escala com equipe e orçamento pequenos.",
        "orchestration": "Conteúdo é gerado com OpenAI API. Uma pessoa familiarizada com o tema faz edição humana leve. Google Cloud sustenta a infraestrutura. Backlinks e gestão editorial completam cerca de 1.200 páginas.",
        "human": "Uma pessoa responsável revisa exceções, aprova a saída e interrompe o fluxo quando o resultado foge das regras definidas.",
        "output": "316 mil visitas. do Google em pouco mais de um ano, com US$ 4.730."
      },
      "metrics": [
        {
          "metric": "Crescimento",
          "before": "Base não divulgada",
          "after": "316 mil visitas",
          "change": "do Google em pouco mais de um ano, com US$ 4.730",
          "period": "6 meses até 30 mil/mês",
          "basis": "Resultado divulgado em cofundador no x"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "316 mil visitas do Google em pouco mais de um ano.",
          "change": "Conforme relato público",
          "period": "6 meses até 30 mil/mês",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Mais de duas mil palavras-chave no top 3.",
          "change": "Conforme relato público",
          "period": "6 meses até 30 mil/mês",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Custo total divulgado de US$ 4.730.",
          "change": "Conforme relato público",
          "period": "6 meses até 30 mil/mês",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Nome e URL da empresa beneficiária, receita, lucro, tempo humano de edição e origem auditável dos custos.",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "ascensionn",
    "rank": 7,
    "title": "Centenas de anúncios por semana",
    "company": "Ascensionn",
    "eyebrow": "Produção criativa multiplicada",
    "category": "Marketing & conteúdo",
    "sector": "Marketing de performance",
    "impact": "Escala operacional",
    "implementation_bucket": "Não divulgado",
    "evidence": "Lead qualificado",
    "score": 67,
    "result": "Centenas de anúncios por semana",
    "result_context": "contra um custo anterior de US$ 3-5 mil por anúncio",
    "time": "Implantação não divulgada",
    "source_type": "Cofundador no X",
    "problem": "Um anúncio animado podia custar de US$ 3 mil a US$ 5 mil e envolver vários especialistas.",
    "summary": "Ascensionn aplicou Claude, Higgsfield, Dados em CSV para enfrentar um gargalo em marketing de performance. O resultado divulgado foi Centenas de anúncios por semana. contra um custo anterior de US$ 3-5 mil por anúncio.",
    "content": "Um anúncio animado podia custar de US$ 3 mil a US$ 5 mil e envolver vários especialistas.",
    "flow": [
      "Pesquisa, produto, diretrizes e avaliações em CSV entram no Claude.",
      "Claude escreve o roteiro e a equipe revisa o texto.",
      "O roteiro é dividido em cenas de três a cinco segundos.",
      "Higgsfield anima as imagens; pessoas refinam o resultado."
    ],
    "outcomes": [
      "Centenas de anúncios de animação produzidos por semana.",
      "Custo anterior substituído por assinaturas de ferramentas.",
      "Menos profissionais necessários em cada peça."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude",
        "short": "CL",
        "logo": "assets/images/cases/bussola-logos/claude.svg",
        "tone": "#f1e6dc"
      },
      {
        "name": "Higgsfield",
        "short": "HF",
        "tone": "#f4eeff",
        "logo": null
      },
      {
        "name": "Dados em CSV",
        "short": "CSV",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/ascensionn.jpg",
    "image_alt": "Exemplo de anúncio criado no fluxo da Ascensionn",
    "media_kind": "imagem",
    "source_url": "https://x.com/AlexPhotiouOfcl/status/2076969958542922027",
    "sources": [
      {
        "label": "Fluxo original com mídia",
        "url": "https://x.com/AlexPhotiouOfcl/status/2076969958542922027"
      },
      {
        "label": "Vídeo de demonstração do formato",
        "url": "https://x.com/AlexPhotiouOfcl/status/2059617635092807705"
      }
    ],
    "missing": "Headcount, custo atual, tempo por anúncio, quantidade exata, período e métricas de ROAS ou vendas.",
    "research": {
      "status": "Experimento documentado",
      "readTime": 5,
      "executiveSummary": "Ascensionn aplicou Claude, Higgsfield, Dados em CSV para enfrentar um gargalo em marketing de performance. O resultado divulgado foi Centenas de anúncios por semana. contra um custo anterior de US$ 3-5 mil por anúncio.",
      "context": "Um anúncio animado podia custar de US$ 3 mil a US$ 5 mil e envolver vários especialistas.",
      "sourceRelationship": "A fonte principal é cofundador no x. O material público inclui 2 fontes para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Pesquisa, produto, diretrizes e avaliações em CSV entram no Claude.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Claude escreve o roteiro e a equipe revisa o texto.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "O roteiro é dividido em cenas de três a cinco segundos.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Higgsfield anima as imagens; pessoas refinam o resultado.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Um anúncio animado podia custar de US$ 3 mil a US$ 5 mil e envolver vários especialistas.",
        "orchestration": "Pesquisa, produto, diretrizes e avaliações em CSV entram no Claude. Claude escreve o roteiro e a equipe revisa o texto. O roteiro é dividido em cenas de três a cinco segundos. Higgsfield anima as imagens; pessoas refinam o resultado.",
        "human": "Uma pessoa responsável revisa exceções, aprova a saída e interrompe o fluxo quando o resultado foge das regras definidas.",
        "output": "Centenas de anúncios por semana. contra um custo anterior de US$ 3-5 mil por anúncio."
      },
      "metrics": [
        {
          "metric": "Escala operacional",
          "before": "Base não divulgada",
          "after": "Centenas de anúncios por semana",
          "change": "contra um custo anterior de US$ 3-5 mil por anúncio",
          "period": "Implantação não divulgada",
          "basis": "Resultado divulgado em cofundador no x"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Centenas de anúncios de animação produzidos por semana.",
          "change": "Conforme relato público",
          "period": "Implantação não divulgada",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Custo anterior substituído por assinaturas de ferramentas.",
          "change": "Conforme relato público",
          "period": "Implantação não divulgada",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Menos profissionais necessários em cada peça.",
          "change": "Conforme relato público",
          "period": "Implantação não divulgada",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Headcount, custo atual, tempo por anúncio, quantidade exata, período e métricas de ROAS ou vendas.",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "tau9-labs",
    "rank": 8,
    "title": "US$ 40 mil no 1º mês",
    "company": "Tau9 Labs",
    "eyebrow": "Cotação industrial em tempo real",
    "category": "Produção especializada",
    "sector": "Manufatura",
    "impact": "Crescimento",
    "implementation_bucket": "4-6 meses",
    "evidence": "Lead qualificado",
    "score": 66,
    "result": "US$ 40 mil no 1º mês",
    "result_context": "cotação de dias por e-mail para um checkout de 7 cliques",
    "time": "4 meses",
    "source_type": "Relato nominal no X",
    "problem": "Cotações eram tratadas por e-mail, demoravam dias e as ferramentas prontas não atendiam ao nicho do fabricante.",
    "summary": "Tau9 Labs aplicou IA de programação, C++, Motor próprio para enfrentar um gargalo em manufatura. O resultado divulgado foi US$ 40 mil no 1º mês. cotação de dias por e-mail para um checkout de 7 cliques.",
    "content": "Cotações eram tratadas por e-mail, demoravam dias e as ferramentas prontas não atendiam ao nicho do fabricante.",
    "flow": [
      "Um motor próprio em C++ lê o arquivo da peça.",
      "O sistema calcula viabilidade e preço em tempo real.",
      "O checkout leva do upload ao pagamento em sete cliques.",
      "Ferramentas de programação com IA aceleraram o desenvolvimento."
    ],
    "outcomes": [
      "Cotação passou de dias para um processo instantâneo.",
      "Cerca de US$ 40 mil de receita no primeiro mês.",
      "O cliente ampliou o contrato."
    ],
    "controls": [],
    "tools": [
      {
        "name": "IA de programação",
        "short": "IA",
        "tone": "#e8edff",
        "logo": null
      },
      {
        "name": "C++",
        "short": "C+",
        "logo": "assets/images/cases/bussola-logos/cplusplus.svg",
        "tone": "#eaf2ff"
      },
      {
        "name": "Motor próprio",
        "short": "M",
        "tone": "#ecf3ff",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/quantfi-tau9.jpg",
    "image_alt": "Painel com o resumo do case industrial da Tau9 Labs",
    "media_kind": "imagem",
    "source_url": "https://x.com/stuartawillson/status/2080619446268260468",
    "sources": [
      {
        "label": "Relato nominal com imagem",
        "url": "https://x.com/stuartawillson/status/2080619446268260468"
      },
      {
        "label": "Porte e identidade da Tau9 Labs",
        "url": "https://www.linkedin.com/company/tau9labs"
      }
    ],
    "missing": "Nome do fabricante, ferramentas de IA exatas, margem da receita, tela do sistema e confirmação direta do cliente.",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Tau9 Labs aplicou IA de programação, C++, Motor próprio para enfrentar um gargalo em manufatura. O resultado divulgado foi US$ 40 mil no 1º mês. cotação de dias por e-mail para um checkout de 7 cliques.",
      "context": "Cotações eram tratadas por e-mail, demoravam dias e as ferramentas prontas não atendiam ao nicho do fabricante.",
      "sourceRelationship": "A fonte principal é relato nominal no x. O material público inclui 2 fontes para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Um motor próprio em C++ lê o arquivo da peça.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "O sistema calcula viabilidade e preço em tempo real.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "O checkout leva do upload ao pagamento em sete cliques.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Ferramentas de programação com IA aceleraram o desenvolvimento.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Cotações eram tratadas por e-mail, demoravam dias e as ferramentas prontas não atendiam ao nicho do fabricante.",
        "orchestration": "Um motor próprio em C++ lê o arquivo da peça. O sistema calcula viabilidade e preço em tempo real. O checkout leva do upload ao pagamento em sete cliques. Ferramentas de programação com IA aceleraram o desenvolvimento.",
        "human": "Uma pessoa responsável revisa exceções, aprova a saída e interrompe o fluxo quando o resultado foge das regras definidas.",
        "output": "US$ 40 mil no 1º mês. cotação de dias por e-mail para um checkout de 7 cliques."
      },
      "metrics": [
        {
          "metric": "Crescimento",
          "before": "Base não divulgada",
          "after": "US$ 40 mil no 1º mês",
          "change": "cotação de dias por e-mail para um checkout de 7 cliques",
          "period": "4 meses",
          "basis": "Resultado divulgado em relato nominal no x"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Cotação passou de dias para um processo instantâneo.",
          "change": "Conforme relato público",
          "period": "4 meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Cerca de US$ 40 mil de receita no primeiro mês.",
          "change": "Conforme relato público",
          "period": "4 meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "O cliente ampliou o contrato.",
          "change": "Conforme relato público",
          "period": "4 meses",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Nome do fabricante, ferramentas de IA exatas, margem da receita, tela do sistema e confirmação direta do cliente.",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "grateful-giraffes",
    "rank": 9,
    "title": "38 conversas recuperadas",
    "company": "Grateful Giraffes",
    "eyebrow": "Um acervo volta a circular",
    "category": "Bem-estar & comunidade",
    "sector": "Comunidade e bem-estar",
    "impact": "Relacionamento",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Lead qualificado",
    "score": 63,
    "result": "38 conversas recuperadas",
    "result_context": "de um acervo com mais de 50 gravações",
    "time": "1 semana",
    "source_type": "Perfil oficial no X",
    "problem": "Mais de 50 conversas gravadas ao longo de dois anos estavam paradas em uma pasta, sem distribuição.",
    "summary": "Grateful Giraffes aplicou Claude, Edição de vídeo para enfrentar um gargalo em comunidade e bem-estar. O resultado divulgado foi 38 conversas recuperadas. de um acervo com mais de 50 gravações.",
    "content": "Mais de 50 conversas gravadas ao longo de dois anos estavam paradas em uma pasta, sem distribuição.",
    "flow": [
      "As gravações antigas são reunidas.",
      "Claude ajuda a recuperar e recortar o acervo.",
      "A equipe seleciona os trechos.",
      "Os cortes são publicados gradualmente no X."
    ],
    "outcomes": [
      "Trinta e oito conversas recuperadas.",
      "Acervo original de mais de cinquenta conversas.",
      "Primeiros trechos publicados nos dois dias seguintes."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude",
        "short": "CL",
        "logo": "assets/images/cases/bussola-logos/claude.svg",
        "tone": "#f1e6dc"
      },
      {
        "name": "Edição de vídeo",
        "short": "VD",
        "tone": "#fff0f4",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/grateful.jpg",
    "image_alt": "Trecho em vídeo recuperado do acervo da Grateful Giraffes",
    "media_kind": "vídeo",
    "source_url": "https://x.com/TheGratefulDAO/status/2080333560821789113",
    "sources": [
      {
        "label": "Post oficial com o resultado",
        "url": "https://x.com/TheGratefulDAO/status/2080045868628185422"
      },
      {
        "label": "Exemplo de vídeo recuperado",
        "url": "https://x.com/TheGratefulDAO/status/2080333560821789113"
      }
    ],
    "missing": "Software de transcrição e edição, horas humanas, custo, alcance, receita e demonstração do processo.",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Grateful Giraffes aplicou Claude, Edição de vídeo para enfrentar um gargalo em comunidade e bem-estar. O resultado divulgado foi 38 conversas recuperadas. de um acervo com mais de 50 gravações.",
      "context": "Mais de 50 conversas gravadas ao longo de dois anos estavam paradas em uma pasta, sem distribuição.",
      "sourceRelationship": "A fonte principal é perfil oficial no x. O material público inclui 2 fontes para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "As gravações antigas são reunidas.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Claude ajuda a recuperar e recortar o acervo.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "A equipe seleciona os trechos.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Os cortes são publicados gradualmente no X.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Mais de 50 conversas gravadas ao longo de dois anos estavam paradas em uma pasta, sem distribuição.",
        "orchestration": "As gravações antigas são reunidas. Claude ajuda a recuperar e recortar o acervo. A equipe seleciona os trechos. Os cortes são publicados gradualmente no X.",
        "human": "Uma pessoa responsável revisa exceções, aprova a saída e interrompe o fluxo quando o resultado foge das regras definidas.",
        "output": "38 conversas recuperadas. de um acervo com mais de 50 gravações."
      },
      "metrics": [
        {
          "metric": "Relacionamento",
          "before": "Base não divulgada",
          "after": "38 conversas recuperadas",
          "change": "de um acervo com mais de 50 gravações",
          "period": "1 semana",
          "basis": "Resultado divulgado em perfil oficial no x"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Trinta e oito conversas recuperadas.",
          "change": "Conforme relato público",
          "period": "1 semana",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Acervo original de mais de cinquenta conversas.",
          "change": "Conforme relato público",
          "period": "1 semana",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Primeiros trechos publicados nos dois dias seguintes.",
          "change": "Conforme relato público",
          "period": "1 semana",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Software de transcrição e edição, horas humanas, custo, alcance, receita e demonstração do processo.",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "curious-refuge",
    "rank": 10,
    "title": "Horas de máscara manual poupadas",
    "company": "Curious Refuge",
    "eyebrow": "Código aberto vira aplicativo",
    "category": "Produção especializada",
    "sector": "Cinema e VFX",
    "impact": "Economia de tempo",
    "implementation_bucket": "Não divulgado",
    "evidence": "Lead qualificado",
    "score": 62,
    "result": "Horas de máscara manual poupadas",
    "result_context": "projeto técnico transformado em aplicativo nativo",
    "time": "Prazo não divulgado",
    "source_type": "Perfil oficial no X",
    "problem": "Instalar e executar o SAM2 Matting exigia configuração técnica, enquanto máscaras detalhadas consumiam horas.",
    "summary": "Curious Refuge aplicou Claude, Meta SAM 2, Aplicativo macOS para enfrentar um gargalo em cinema e vfx. O resultado divulgado foi Horas de máscara manual poupadas. projeto técnico transformado em aplicativo nativo.",
    "content": "Instalar e executar o SAM2 Matting exigia configuração técnica, enquanto máscaras detalhadas consumiam horas.",
    "flow": [
      "O código aberto SAM2 Matting serve como base.",
      "Claude ajuda a compilar o projeto.",
      "O resultado vira um aplicativo nativo para macOS.",
      "Artistas usam o app e revisam a composição final."
    ],
    "outcomes": [
      "Configuração manual do projeto eliminada.",
      "Ferramenta transformada em aplicativo nativo.",
      "Economia descrita como horas de mascaramento manual."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude",
        "short": "CL",
        "logo": "assets/images/cases/bussola-logos/claude.svg",
        "tone": "#f1e6dc"
      },
      {
        "name": "Meta SAM 2",
        "short": "M2",
        "logo": "assets/images/cases/bussola-logos/meta.svg",
        "tone": "#edf4ff"
      },
      {
        "name": "Aplicativo macOS",
        "short": "OS",
        "tone": "#f0f1f2",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/curious.jpg",
    "image_alt": "Demonstração do aplicativo de máscaras criado pela Curious Refuge",
    "media_kind": "vídeo",
    "source_url": "https://x.com/CuriousRefuge/status/2080360311165493743",
    "sources": [
      {
        "label": "Post oficial com vídeo da ferramenta",
        "url": "https://x.com/CuriousRefuge/status/2080360311165493743"
      },
      {
        "label": "Porte e identidade da empresa",
        "url": "https://www.linkedin.com/company/curiousrefuge"
      }
    ],
    "missing": "Horas antes e depois, número de usuários e projetos, prazo, versão do Claude e comparação de qualidade.",
    "research": {
      "status": "Experimento documentado",
      "readTime": 5,
      "executiveSummary": "Curious Refuge aplicou Claude, Meta SAM 2, Aplicativo macOS para enfrentar um gargalo em cinema e vfx. O resultado divulgado foi Horas de máscara manual poupadas. projeto técnico transformado em aplicativo nativo.",
      "context": "Instalar e executar o SAM2 Matting exigia configuração técnica, enquanto máscaras detalhadas consumiam horas.",
      "sourceRelationship": "A fonte principal é perfil oficial no x. O material público inclui 2 fontes para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "O código aberto SAM2 Matting serve como base.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Claude ajuda a compilar o projeto.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "O resultado vira um aplicativo nativo para macOS.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Artistas usam o app e revisam a composição final.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Instalar e executar o SAM2 Matting exigia configuração técnica, enquanto máscaras detalhadas consumiam horas.",
        "orchestration": "O código aberto SAM2 Matting serve como base. Claude ajuda a compilar o projeto. O resultado vira um aplicativo nativo para macOS. Artistas usam o app e revisam a composição final.",
        "human": "Uma pessoa responsável revisa exceções, aprova a saída e interrompe o fluxo quando o resultado foge das regras definidas.",
        "output": "Horas de máscara manual poupadas. projeto técnico transformado em aplicativo nativo."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Horas de máscara manual poupadas",
          "change": "projeto técnico transformado em aplicativo nativo",
          "period": "Prazo não divulgado",
          "basis": "Resultado divulgado em perfil oficial no x"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Configuração manual do projeto eliminada.",
          "change": "Conforme relato público",
          "period": "Prazo não divulgado",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Ferramenta transformada em aplicativo nativo.",
          "change": "Conforme relato público",
          "period": "Prazo não divulgado",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Economia descrita como horas de mascaramento manual.",
          "change": "Conforme relato público",
          "period": "Prazo não divulgado",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Horas antes e depois, número de usuários e projetos, prazo, versão do Claude e comparação de qualidade.",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "polyfair-research",
    "rank": 11,
    "title": "3 horas → 6 minutos",
    "company": "PolyFair",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Pesquisa & conhecimento",
    "sector": "Pesquisa de mercado",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 82,
    "result": "3 horas → 6 minutos",
    "result_context": "pesquisa estruturada, infográfico e arquivo em Markdown",
    "time": "Fluxo executado em 6 min; implantação não divulgada",
    "source_type": "Relato direto no X",
    "problem": "O fundador gastava cerca de três horas pesquisando vídeos e terminava com anotações dispersas.",
    "summary": "O fundador da PolyFair transformou uma pesquisa manual de vídeos em um comando que localiza fontes, organiza o material e arquiva a análise. O ganho divulgado é de três horas para seis minutos por pesquisa, mas a qualidade do resultado e o efeito sobre o negócio ainda não foram medidos publicamente.",
    "content": "O fundador gastava cerca de três horas pesquisando vídeos e terminava com anotações dispersas.",
    "flow": [
      "Claude Code encontra dez fontes relevantes no YouTube.",
      "NotebookLM estrutura as fontes e o resultado é salvo no Obsidian."
    ],
    "outcomes": [
      "Redução divulgada de aproximadamente 97% no tempo por pesquisa.",
      "Um único comando entrega análise, infográfico e arquivo reutilizável."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude Code",
        "short": "CC",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      },
      {
        "name": "NotebookLM",
        "short": "NL",
        "tone": "#edf4ff",
        "logo": "assets/images/cases/bussola-logos/google.svg"
      },
      {
        "name": "Obsidian",
        "short": "OB",
        "tone": "#f0eaff",
        "logo": "assets/images/cases/bussola-logos/obsidian.svg"
      }
    ],
    "image_path": "assets/images/cases/bussola/new-polyfair.jpg",
    "image_alt": "Vídeo do fluxo de pesquisa com Claude Code e NotebookLM",
    "media_kind": "vídeo",
    "source_url": "https://x.com/monokern/status/2061058943959351555",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/monokern/status/2061058943959351555"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/monokern"
      }
    ],
    "missing": "Tempo de implantação, volume de pesquisas, qualidade comparada e vínculo do fluxo com resultados financeiros da PolyFair.",
    "research": {
      "status": "Fluxo recorrente",
      "readTime": 5,
      "executiveSummary": "O fundador da PolyFair transformou uma pesquisa manual de vídeos em um comando que localiza fontes, organiza o material e arquiva a análise. O ganho divulgado é de três horas para seis minutos por pesquisa, mas a qualidade do resultado e o efeito sobre o negócio ainda não foram medidos publicamente.",
      "context": "O fluxo atende pesquisa de mercado feita pelo próprio fundador. Antes, a busca por vídeos terminava em notas dispersas, difíceis de reutilizar. A mudança importante não foi apenas resumir conteúdo: foi criar uma cadeia que entrega um artefato estruturado e persistente.",
      "sourceRelationship": "Relato em primeira pessoa de um perfil que se identifica como fundador da PolyFair. O post demonstra o fluxo, mas não apresenta painel de uso, amostra histórica ou validação financeira.",
      "implementation": [
        {
          "title": "Definir o tema em linguagem natural",
          "detail": "O operador inicia o trabalho com um tópico único no Claude Code, substituindo a busca manual em várias abas.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Localizar dez fontes em vídeo",
          "detail": "O agente pesquisa no YouTube e reúne dez fontes consideradas relevantes para o tema.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Enviar o corpus ao NotebookLM",
          "detail": "As fontes são encaminhadas ao notebook para síntese ancorada no material coletado.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Gerar artefatos reutilizáveis",
          "detail": "A saída inclui análise estruturada, infográfico e arquivo Markdown salvo no cofre do Obsidian.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Revisar antes de usar",
          "detail": "O relato não descreve a checagem de qualidade. Para uso profissional, as fontes e conclusões precisam de revisão humana antes de orientar uma decisão.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Tema de pesquisa e critérios implícitos do fundador.",
        "orchestration": "Claude Code pesquisa e entrega as URLs ao NotebookLM, que sintetiza o corpus.",
        "human": "O fundador escolhe o tema e deve validar relevância, diversidade e conclusões das fontes.",
        "output": "Análise estruturada, infográfico e arquivo Markdown persistido no Obsidian."
      },
      "metrics": [
        {
          "metric": "Tempo por pesquisa",
          "before": "3 horas",
          "after": "6 minutos",
          "change": "−97% aproximadamente",
          "period": "Uma execução divulgada",
          "basis": "Comparação informada pelo fundador no post original"
        },
        {
          "metric": "Fontes coletadas",
          "before": "Busca manual, volume não informado",
          "after": "10 vídeos por comando",
          "change": "Padronização do corpus",
          "period": "Por execução",
          "basis": "Quantidade declarada no fluxo"
        }
      ],
      "lessons": [
        "A economia aparece quando a pesquisa termina em um artefato reutilizável, não apenas em uma resposta de chat.",
        "Limitar a quantidade de fontes torna o fluxo previsível, mas pode reduzir diversidade e cobertura.",
        "A revisão deve avaliar a fonte original, não apenas a síntese do NotebookLM."
      ],
      "risks": [
        "Seleção enviesada de vídeos ou fontes pouco confiáveis.",
        "Síntese correta do texto, mas inadequada ao contexto da decisão.",
        "Ausência de dados públicos sobre frequência, retrabalho e qualidade comparada."
      ],
      "editorialVerdict": "Processo bem explicado e visualmente demonstrado. É um case forte de produtividade individual, ainda sem prova de impacto econômico na PolyFair."
    }
  },
  {
    "id": "closeai-gstack",
    "rank": 12,
    "title": "Dias → horas",
    "company": "CloseAI",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Marketing & conteúdo",
    "sector": "Agência de marketing",
    "impact": "Escala operacional",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 78,
    "result": "Dias → horas",
    "result_context": "operação solo com planejamento, design, QA e documentação",
    "time": "Algumas semanas de uso",
    "source_type": "Relato direto no X",
    "problem": "Uma agência solo precisava executar atividades que normalmente seriam divididas entre várias contratações.",
    "summary": "Uma agência solo passou a usar o repositório gstack como sistema operacional de entrega: escopo, arquitetura, variações de design, testes e documentação são executados por comandos especializados no Claude Code. O autor afirma que tarefas de dias passaram a levar horas.",
    "content": "Uma agência solo precisava executar atividades que normalmente seriam divididas entre várias contratações.",
    "flow": [
      "Claude Code executa um repositório com 23 skills especializadas.",
      "Os comandos cobrem escopo, variações de design, testes e documentação."
    ],
    "outcomes": [
      "Entregas que levavam dias passaram a sair em horas.",
      "O escopo de lançamento caiu de 30 para cerca de 5 minutos."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude Code",
        "short": "CC",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      },
      {
        "name": "gstack",
        "short": "GS",
        "tone": "#fff1e7",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/new-closeai.jpg",
    "image_alt": "Demonstração das skills usadas na agência solo CloseAI",
    "media_kind": "vídeo",
    "source_url": "https://x.com/DeRonin_/status/2063573847220052325",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/DeRonin_/status/2063573847220052325"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/DeRonin_"
      }
    ],
    "missing": "Quantidade de projetos, período comparável, taxa de erro, custo total e confirmação por clientes.",
    "research": {
      "status": "Fluxo recorrente",
      "readTime": 6,
      "executiveSummary": "Uma agência solo passou a usar o repositório gstack como sistema operacional de entrega: escopo, arquitetura, variações de design, testes e documentação são executados por comandos especializados no Claude Code. O autor afirma que tarefas de dias passaram a levar horas.",
      "context": "O gargalo era a amplitude do trabalho. Uma única pessoa precisava desempenhar funções normalmente distribuídas entre produto, design, engenharia, QA e documentação. O sistema tenta reduzir a troca de contexto mantendo as decisões entre fases.",
      "sourceRelationship": "Relato em primeira pessoa do operador da agência. A existência e a estrutura do gstack podem ser verificadas no repositório oficial, mas a economia de tempo da agência não foi auditada.",
      "implementation": [
        {
          "title": "Instalar o repositório de skills",
          "detail": "O gstack reúne comandos especializados que organizam descoberta, planejamento, implementação, QA e documentação.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Reduzir o escopo antes de construir",
          "detail": "O comando de office hours é usado para transformar uma ideia de lançamento em um escopo executável; o autor compara cerca de 30 minutos com 5 minutos.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Produzir variações em paralelo",
          "detail": "O comando de design gera entre quatro e seis direções para comparação, evitando depender de uma única primeira resposta.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar o produto em navegador real",
          "detail": "A etapa de QA abre os fluxos, procura quebras e devolve os problemas antes da entrega ao cliente.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Preservar contexto e documentação",
          "detail": "A memória do sistema retém voz e histórico de cada cliente; o comando de release atualiza os materiais finais.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Brief do cliente, histórico, voz da marca e escopo desejado.",
        "orchestration": "Claude Code executa uma sequência de skills do gstack e transfere contexto entre as fases.",
        "human": "O operador escolhe o escopo, compara variações, revisa o QA e aprova a entrega.",
        "output": "Produto, variações de design, relatório de QA e documentação atualizada."
      },
      "metrics": [
        {
          "metric": "Tempo de entrega",
          "before": "Dias",
          "after": "Horas",
          "change": "Não quantificada",
          "period": "Algumas semanas de uso",
          "basis": "Estimativa do operador"
        },
        {
          "metric": "Definição de escopo",
          "before": "30 minutos",
          "after": "5 minutos",
          "change": "−83% aproximadamente",
          "period": "Por lançamento",
          "basis": "Comparação declarada no post"
        }
      ],
      "lessons": [
        "O ganho vem da passagem de contexto entre etapas, não apenas da geração de código.",
        "Skills funcionam melhor quando cada uma tem uma função e uma saída verificável.",
        "O navegador e a revisão humana continuam necessários para impedir que velocidade vire retrabalho."
      ],
      "risks": [
        "Não há amostra de projetos, defeitos ou satisfação de clientes.",
        "Memória persistente pode misturar contexto entre clientes se o isolamento for fraco.",
        "A economia de cinco contratações é uma analogia operacional, não uma conta financeira comprovada."
      ],
      "editorialVerdict": "A arquitetura do trabalho está bem descrita e o repositório é verificável. A prova de resultado ainda depende somente do depoimento do operador.",
      "additionalSources": [
        {
          "label": "Repositório oficial do gstack e comandos disponíveis",
          "url": "https://github.com/garrytan/gstack"
        }
      ]
    }
  },
  {
    "id": "dot-launch",
    "rank": 13,
    "title": "US$ 3,3 mil em 10 dias",
    "company": "Dot",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Engenharia & produto",
    "sector": "Software de IA",
    "impact": "Crescimento",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 81,
    "result": "US$ 3,3 mil em 10 dias",
    "result_context": "receita e créditos de inferência após a abertura pública",
    "time": "10 dias de operação pública",
    "source_type": "Relato direto no X",
    "problem": "O produto precisava provar demanda real e ativar pagamentos por inferência logo após o lançamento.",
    "summary": "Nos dez primeiros dias de acesso público, a Dot divulgou mais de 30 milhões de tokens processados e US$ 3,3 mil entre atividade de inferência e créditos empresariais. O caso mostra ativação comercial inicial, mas mistura receita, créditos e contratos em finalização.",
    "content": "O produto precisava provar demanda real e ativar pagamentos por inferência logo após o lançamento.",
    "flow": [
      "Lovable e Cursor apoiam a criação do produto e de integrações.",
      "Pagamentos por inferência e créditos empresariais são liquidados no próprio produto."
    ],
    "outcomes": [
      "Mais de 30 milhões de tokens processados.",
      "US$ 3,3 mil divulgados em receita no período de dez dias."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Lovable",
        "short": "LO",
        "tone": "#fff0f4",
        "logo": null
      },
      {
        "name": "Cursor",
        "short": "CU",
        "tone": "#eef0f4",
        "logo": "assets/images/cases/bussola-logos/cursor.svg"
      }
    ],
    "image_path": "assets/images/cases/bussola/new-dot.jpg",
    "image_alt": "Painel divulgado pela Dot com métricas de uso e receita",
    "media_kind": "imagem",
    "source_url": "https://x.com/stagedhappen/status/2071882844348031366",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/stagedhappen/status/2071882844348031366"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/stagedhappen"
      }
    ],
    "missing": "Separação entre receita recebida e créditos, custos, margem, clientes ativos e confirmação financeira independente.",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Nos dez primeiros dias de acesso público, a Dot divulgou mais de 30 milhões de tokens processados e US$ 3,3 mil entre atividade de inferência e créditos empresariais. O caso mostra ativação comercial inicial, mas mistura receita, créditos e contratos em finalização.",
      "context": "O objetivo era validar um produto de inferência com pagamento nativo logo após o lançamento. A equipe usou ferramentas de construção assistida para acelerar produto e integrações, enquanto o próprio sistema registrava uso e liquidação.",
      "sourceRelationship": "Atualização publicada por uma pessoa ligada ao projeto. A publicação traz números de uso e categorias de receita, mas não contém extrato, painel completo, site oficial verificável ou reconciliação contábil.",
      "implementation": [
        {
          "title": "Abrir o produto ao público",
          "detail": "A medição começa no lançamento do acesso público e cobre os dez primeiros dias de operação.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Instrumentar uso por tokens",
          "detail": "A plataforma contabiliza o volume de inferência; o post informa mais de 30 milhões de tokens processados.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Ativar pagamentos de inferência",
          "detail": "Pagamentos em DOT são liquidados e queimados dentro do mecanismo do produto.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Adicionar contratos empresariais",
          "detail": "Créditos de uma primeira implantação são liquidados e uma segunda implantação é descrita como em finalização.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Separar uso, crédito e caixa",
          "detail": "Para medir receita profissionalmente, cada categoria deveria ser reconciliada com recebimento, custo de inferência e margem.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Solicitações de inferência de usuários e clientes empresariais.",
        "orchestration": "A aplicação construída com apoio de Lovable e Cursor processa tokens e registra créditos e pagamentos.",
        "human": "A equipe negocia contratos, acompanha integrações e reconcilia as categorias financeiras.",
        "output": "Inferências processadas, créditos consumidos e pagamentos liquidados."
      },
      "metrics": [
        {
          "metric": "Volume processado",
          "before": "Produto sem acesso público",
          "after": "30 milhões+ de tokens",
          "change": "Ativação inicial",
          "period": "10 dias",
          "basis": "Número divulgado pelo projeto"
        },
        {
          "metric": "Valor gerado",
          "before": "US$ 0 antes do lançamento",
          "after": "US$ 3,3 mil divulgados",
          "change": "+US$ 3,3 mil",
          "period": "10 dias",
          "basis": "Soma declarada de inferência, créditos e contrato"
        }
      ],
      "lessons": [
        "Um lançamento deve distinguir atividade técnica de receita efetivamente reconhecida.",
        "Créditos empresariais ajudam a provar intenção de uso, mas não equivalem automaticamente a caixa recebido.",
        "Volume de tokens só é útil quando aparece junto de custo, preço e margem."
      ],
      "risks": [
        "Mistura entre receita, crédito concedido e contrato ainda não concluído.",
        "Ausência de clientes ativos, retenção, custo de inferência e margem.",
        "Dependência de ativo ou pagamento nativo com possível volatilidade."
      ],
      "editorialVerdict": "É um bom registro de tração inicial, não ainda um case financeiro maduro. O valor deve ser lido como divulgado pelo projeto."
    }
  },
  {
    "id": "entelligence-router",
    "rank": 14,
    "title": "US$ 1.200 → US$ 373",
    "company": "Entelligence AI",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Engenharia & produto",
    "sector": "Ferramentas para desenvolvedores",
    "impact": "Redução de custo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 84,
    "result": "US$ 1.200 → US$ 373",
    "result_context": "queda de 69% na conta de API de programação",
    "time": "Algumas semanas em uso diário",
    "source_type": "Relato direto no X",
    "problem": "Tarefas simples usavam modelos de fronteira e pagavam o mesmo preço de atividades complexas.",
    "summary": "A Entelligence colocou um roteador entre os agentes de programação e os modelos. Em vez de enviar toda tarefa ao modelo mais caro, o sistema classifica cada solicitação e escolhe uma faixa de custo e capacidade. O fundador relata queda da conta de US$ 1.200 para US$ 373.",
    "content": "Tarefas simples usavam modelos de fronteira e pagavam o mesmo preço de atividades complexas.",
    "flow": [
      "O Model Router classifica a tarefa e escolhe o modelo adequado.",
      "Claude Code, Cursor e Codex continuam como interfaces de trabalho."
    ],
    "outcomes": [
      "Economia divulgada de US$ 827 no ciclo observado.",
      "Redução aproximada de 69% no gasto de API."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Model Router",
        "short": "MR",
        "tone": "#eaf2ff",
        "logo": null
      },
      {
        "name": "Claude Code",
        "short": "CC",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      },
      {
        "name": "Cursor",
        "short": "CU",
        "tone": "#eef0f4",
        "logo": "assets/images/cases/bussola-logos/cursor.svg"
      },
      {
        "name": "Codex",
        "short": "CX",
        "tone": "#e8f7f2",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/new-entelligence.jpg",
    "image_alt": "Demonstração do Model Router da Entelligence AI",
    "media_kind": "vídeo",
    "source_url": "https://x.com/adxtyahq/status/2077781053146833350",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/adxtyahq/status/2077781053146833350"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/adxtyahq"
      }
    ],
    "missing": "Período exato da fatura, volume e mix de tarefas, comparação de qualidade e documentos de cobrança.",
    "research": {
      "status": "Em produção",
      "readTime": 6,
      "executiveSummary": "A Entelligence colocou um roteador entre os agentes de programação e os modelos. Em vez de enviar toda tarefa ao modelo mais caro, o sistema classifica cada solicitação e escolhe uma faixa de custo e capacidade. O fundador relata queda da conta de US$ 1.200 para US$ 373.",
      "context": "O problema era econômico e arquitetural: tarefas simples e complexas recebiam o mesmo tratamento. O roteador preserva Claude Code, Cursor e Codex como interfaces, alterando apenas a decisão de qual modelo executa cada parte.",
      "sourceRelationship": "O resultado de US$ 1.200 para US$ 373 é relato do fundador. A arquitetura, a instalação em duas etapas e o princípio de três faixas de modelos são corroborados pela página oficial da Entelligence.",
      "implementation": [
        {
          "title": "Interpor um gateway",
          "detail": "A CLI da Entelligence é instalada entre o agente de programação e os provedores de modelo, sem trocar a interface usada pela equipe.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Analisar cada solicitação",
          "detail": "Um classificador local avalia complexidade e divide a tarefa em partes antes da escolha do modelo.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Rotear por três faixas",
          "detail": "Tarefas são encaminhadas para modelos baratos, intermediários ou de fronteira, equilibrando qualidade, latência e custo.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Usar diariamente e comparar a conta",
          "detail": "O fundador usou o sistema por algumas semanas e comparou a cobrança observada com o ciclo anterior.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Auditar a qualidade",
          "detail": "Uma implantação profissional deve comparar defeitos, reprocessamento e tempo, não somente valor da fatura.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Prompts e tarefas produzidos em Claude Code, Cursor ou Codex.",
        "orchestration": "Classificador avalia cada turno, divide subtarefas e seleciona um modelo da faixa adequada.",
        "human": "A equipe define limites, acompanha custo e intervém quando qualidade ou risco exigem modelo superior.",
        "output": "Resposta do modelo escolhido, devolvida à mesma interface de programação."
      },
      "metrics": [
        {
          "metric": "Conta de API",
          "before": "US$ 1.200",
          "after": "US$ 373",
          "change": "−69% / US$ 827",
          "period": "Ciclo não especificado",
          "basis": "Comparação do fundador"
        },
        {
          "metric": "Economia típica do produto",
          "before": "Todo turno no modelo de fronteira",
          "after": "Roteamento dinâmico",
          "change": "46%+ segundo a página oficial",
          "period": "Média do produto",
          "basis": "Material comercial da Entelligence; não é a mesma amostra do case"
        }
      ],
      "lessons": [
        "O maior desperdício pode estar na escolha do modelo, não no tamanho do prompt.",
        "Roteamento precisa registrar qual modelo executou cada etapa para explicar custo e qualidade.",
        "Economia sem teste de regressão pode apenas transferir custo para retrabalho."
      ],
      "risks": [
        "Período e volume da comparação individual não foram divulgados.",
        "Não há avaliação pública de qualidade antes e depois.",
        "O roteador passa a ser uma dependência central da operação de engenharia."
      ],
      "editorialVerdict": "Case tecnicamente coerente e corroborado na arquitetura. A redução individual de 69% ainda precisa de fatura, volume e teste de qualidade.",
      "additionalSources": [
        {
          "label": "Arquitetura e instalação do Model Router",
          "url": "https://entelligence.ai/model-router"
        },
        {
          "label": "Métricas e recursos da CLI da Entelligence",
          "url": "https://entelligence.ai/cli"
        }
      ]
    }
  },
  {
    "id": "aiinsights-meetings",
    "rank": 15,
    "title": "2 horas → 2 minutos",
    "company": "AIInsights",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Finanças & operações",
    "sector": "Agência e comunidade de tecnologia",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 79,
    "result": "2 horas → 2 minutos",
    "result_context": "preparação de slides após reuniões de equipe",
    "time": "Fluxo executado após cada reunião; implantação não divulgada",
    "source_type": "Relato direto no X",
    "problem": "Reuniões de uma hora geravam pouca atenção, ações pouco claras e mais horas de preparação manual.",
    "summary": "Uma agência combinou transcrição de reunião com geração automática de apresentações. O responsável afirma que a reunião caiu de 60 para 35 minutos e que a preparação posterior passou de duas horas para dois minutos.",
    "content": "Reuniões de uma hora geravam pouca atenção, ações pouco claras e mais horas de preparação manual.",
    "flow": [
      "Gemini captura e resume a conversa.",
      "Gamma transforma o resumo em apresentação e itens de ação."
    ],
    "outcomes": [
      "Reuniões caíram de 60 para 35 minutos.",
      "O autor atribui aumento de 90% no acompanhamento das ações."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Gemini",
        "short": "GE",
        "tone": "#edf4ff",
        "logo": "assets/images/cases/bussola-logos/gemini.svg"
      },
      {
        "name": "Gamma",
        "short": "GA",
        "tone": "#f0edff",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/new-aiinsights.jpg",
    "image_alt": "Vídeo mostrando o fluxo de reunião com Gemini e Gamma",
    "media_kind": "vídeo",
    "source_url": "https://x.com/Div_pradeep/status/1938283716792688668",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/Div_pradeep/status/1938283716792688668"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/Div_pradeep"
      }
    ],
    "missing": "Número de reuniões, definição de produtividade, método dos 90%, custo e data de implantação.",
    "research": {
      "status": "Fluxo recorrente",
      "readTime": 5,
      "executiveSummary": "Uma agência combinou transcrição de reunião com geração automática de apresentações. O responsável afirma que a reunião caiu de 60 para 35 minutos e que a preparação posterior passou de duas horas para dois minutos.",
      "context": "O processo anterior acumulava três perdas: reunião longa, baixa atenção e trabalho manual para transformar a conversa em slides e ações. A automação separa captura, síntese e apresentação.",
      "sourceRelationship": "Relato em primeira pessoa do fundador, acompanhado de demonstração. A existência do fluxo é plausível, mas o nome e o vínculo da empresa, a amostra e a taxa de acompanhamento não estão documentados fora do post.",
      "implementation": [
        {
          "title": "Capturar a reunião",
          "detail": "Gemini ou outro anotador registra a conversa e produz um resumo ao final do encontro.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Exportar o resumo",
          "detail": "O arquivo de reunião é baixado e usado como única entrada para a etapa de apresentação.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Gerar a apresentação",
          "detail": "O conteúdo é enviado ao Gamma, que recebe o formato Meeting Notes e um template visual.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Converter discussão em ações",
          "detail": "A saída combina slides e itens de ação, reduzindo a edição manual posterior.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Confirmar responsáveis e prazos",
          "detail": "O relato não informa como os itens são validados. Para operar, a equipe deve confirmar dono, prazo e texto de cada ação.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Áudio ou transcrição da reunião.",
        "orchestration": "Gemini resume; Gamma estrutura a narrativa e produz a apresentação.",
        "human": "Participantes corrigem o resumo, confirmam decisões e assumem os itens de ação.",
        "output": "Slides de reunião e lista de ações distribuível."
      },
      "metrics": [
        {
          "metric": "Duração da reunião",
          "before": "60 minutos",
          "after": "35 minutos",
          "change": "−42% aproximadamente",
          "period": "Não divulgado",
          "basis": "Comparação declarada pelo fundador"
        },
        {
          "metric": "Preparação de slides",
          "before": "2 horas",
          "after": "2 minutos",
          "change": "−98% aproximadamente",
          "period": "Por reunião",
          "basis": "Comparação declarada pelo fundador"
        },
        {
          "metric": "Acompanhamento das ações",
          "before": "Base não divulgada",
          "after": "+90%",
          "change": "Método não informado",
          "period": "Não divulgado",
          "basis": "Estimativa do autor"
        }
      ],
      "lessons": [
        "A automação funciona melhor quando a reunião já termina com um resumo estruturado.",
        "Gerar slides não garante execução; responsáveis e prazos precisam de confirmação.",
        "A métrica mais útil é o tempo total do ciclo, incluindo correções posteriores."
      ],
      "risks": [
        "Transcrição incorreta pode transformar uma fala em decisão.",
        "Dados confidenciais podem circular entre dois fornecedores.",
        "A taxa de 90% não tem definição ou amostra pública."
      ],
      "editorialVerdict": "Fluxo copiável e bem delimitado, mas os resultados dependem de uma única fonte e carecem de amostra.",
      "additionalSources": [
        {
          "label": "Produto utilizado para gerar as apresentações",
          "url": "https://gamma.app"
        }
      ]
    }
  },
  {
    "id": "moritz-newsletter",
    "rank": 16,
    "title": "4 horas → 15 minutos",
    "company": "Moritz Kremb AI",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Marketing & conteúdo",
    "sector": "Consultoria e newsletter",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 82,
    "result": "4 horas → 15 minutos",
    "result_context": "produção diária da newsletter com revisão humana",
    "time": "15 min por edição; implantação não divulgada",
    "source_type": "Relato direto no X",
    "problem": "Gravar, transcrever, escrever e formatar uma edição consumia cerca de quatro horas.",
    "summary": "Moritz Kremb conectou gravação, transcrição, templates editoriais e publicação. A edição diária da newsletter teria caído de quatro horas para quinze minutos, mantendo uma revisão humana dos 10% finais.",
    "content": "Gravar, transcrever, escrever e formatar uma edição consumia cerca de quatro horas.",
    "flow": [
      "Tella grava; Claude Code importa a transcrição e usa modelos editoriais.",
      "O MCP do beehiiv monta a edição; o autor revisa os 10% finais."
    ],
    "outcomes": [
      "Redução divulgada de aproximadamente 94% no tempo por edição.",
      "A revisão humana permanece antes da publicação."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Tella",
        "short": "TE",
        "tone": "#fff0f4",
        "logo": null
      },
      {
        "name": "Claude Code",
        "short": "CC",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      },
      {
        "name": "beehiiv",
        "short": "BH",
        "tone": "#fff4df",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/new-moritz.jpg",
    "image_alt": "Vídeo do fluxo de newsletter de Moritz Kremb",
    "media_kind": "vídeo",
    "source_url": "https://x.com/moritzkremb/status/2071232325728473434",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/moritzkremb/status/2071232325728473434"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/moritzkremb"
      }
    ],
    "missing": "Quantidade de edições medidas, qualidade, audiência, custo e data de entrada em produção.",
    "research": {
      "status": "Fluxo recorrente",
      "readTime": 6,
      "executiveSummary": "Moritz Kremb conectou gravação, transcrição, templates editoriais e publicação. A edição diária da newsletter teria caído de quatro horas para quinze minutos, mantendo uma revisão humana dos 10% finais.",
      "context": "O gargalo não era somente escrever. O ciclo incluía gravar, obter a transcrição, adaptar a voz da newsletter, formatar e criar o rascunho dentro da ferramenta de envio. O uso de conectores reduz as passagens manuais entre essas etapas.",
      "sourceRelationship": "Relato direto do autor, também publicado em seu LinkedIn. O fluxo e a atividade editorial são corroborados pelo site do Prompt Warrior; audiência, qualidade e tempo acumulado não foram auditados.",
      "implementation": [
        {
          "title": "Gravar o conteúdo-base",
          "detail": "O autor registra um vídeo no Tella, usando a fala como primeira versão do conteúdo.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Importar a transcrição",
          "detail": "Claude Code acessa a transcrição pelo conector do Tella, evitando copiar e colar o material.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Aplicar templates e voz",
          "detail": "Modelos editoriais salvos no ambiente Claude OS orientam estrutura, tom e seções da newsletter.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Criar o rascunho no beehiiv",
          "detail": "O conector do beehiiv monta a edição já formatada dentro da plataforma.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Revisar os 10% finais",
          "detail": "O autor trata a primeira saída como aproximadamente 90% pronta e faz a edição final antes de publicar.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Vídeo do autor, transcrição e templates históricos da newsletter.",
        "orchestration": "MCPs do Tella e do beehiiv conectam captação, escrita no Claude Code e montagem da edição.",
        "human": "O autor grava a ideia, define os templates e revisa os últimos 10% do texto e da formatação.",
        "output": "Rascunho completo e formatado dentro do beehiiv."
      },
      "metrics": [
        {
          "metric": "Tempo por edição",
          "before": "4 horas",
          "after": "15 minutos",
          "change": "−94% aproximadamente",
          "period": "Rotina diária; número de edições não divulgado",
          "basis": "Comparação do autor"
        },
        {
          "metric": "Participação da IA no rascunho",
          "before": "Não aplicável",
          "after": "Cerca de 90%",
          "change": "10% permanece em revisão humana",
          "period": "Por edição",
          "basis": "Estimativa editorial do autor"
        }
      ],
      "lessons": [
        "Falar primeiro pode preservar autoria melhor do que gerar um texto a partir de um tema vazio.",
        "Templates reduzem o tempo gasto reexplicando voz, estrutura e formato.",
        "O último controle humano é parte do fluxo, não um defeito a eliminar."
      ],
      "risks": [
        "A transcrição pode retirar nuance ou introduzir erros de nomes e números.",
        "A qualidade depende da manutenção dos templates editoriais.",
        "Não há dados públicos de abertura, retenção ou comparação de qualidade."
      ],
      "editorialVerdict": "Case forte de processo editorial porque descreve entradas, integrações e revisão. Falta uma série histórica para comprovar o ganho de 94%.",
      "additionalSources": [
        {
          "label": "Relato espelhado no LinkedIn do autor",
          "url": "https://www.linkedin.com/posts/moritzkremb_i-write-my-newsletter-in-15-minutes-a-day-activity-7476998002897960960-2H3n"
        },
        {
          "label": "Publicação e identidade editorial do Prompt Warrior",
          "url": "https://www.thepromptwarrior.com/"
        }
      ]
    }
  },
  {
    "id": "alice-bob-accounting",
    "rank": 17,
    "title": "8 horas → 2 horas",
    "company": "Alice und Bob",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Finanças & operações",
    "sector": "Consultoria de tecnologia",
    "impact": "Economia de tempo",
    "implementation_bucket": "4-6 meses",
    "evidence": "Case B",
    "score": 86,
    "result": "8 horas → 2 horas",
    "result_context": "fechamento contábil trimestral após um ano de evolução",
    "time": "1 ano de construção incremental",
    "source_type": "Relato direto no X",
    "problem": "Baixar, renomear, organizar e enviar faturas consumia um dia inteiro a cada trimestre.",
    "summary": "Alice und Bob documentou um procedimento contábil trimestral como uma skill e foi acrescentando subskills e conectores ao longo de um ano. O tempo caiu de oito para duas horas por trimestre depois de três ciclos de aprendizado.",
    "content": "Baixar, renomear, organizar e enviar faturas consumia um dia inteiro a cada trimestre.",
    "flow": [
      "Uma skill central registra o procedimento de fechamento.",
      "Subskills e MCPs do Gmail e Drive coletam e organizam as faturas."
    ],
    "outcomes": [
      "Economia atual de seis horas por trimestre.",
      "O ganho evoluiu de duas para quatro e depois seis horas."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude",
        "short": "CL",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      },
      {
        "name": "Gmail",
        "short": "GM",
        "tone": "#fff0ef",
        "logo": "assets/images/cases/bussola-logos/gmail.svg"
      },
      {
        "name": "Google Drive",
        "short": "GD",
        "tone": "#edf4ff",
        "logo": "assets/images/cases/bussola-logos/google-drive.svg"
      }
    ],
    "image_path": "assets/images/cases/bussola/new-alice-bob.png",
    "image_alt": "Captura da skill contábil e de seus conectores",
    "media_kind": "imagem",
    "source_url": "https://x.com/alice_und_bob/status/2046273737033462114",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/alice_und_bob/status/2046273737033462114"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/alice_und_bob"
      }
    ],
    "missing": "Empresa contábil usada, taxa de erro, amostra de documentos, custos e revisão profissional.",
    "research": {
      "status": "Em produção",
      "readTime": 6,
      "executiveSummary": "Alice und Bob documentou um procedimento contábil trimestral como uma skill e foi acrescentando subskills e conectores ao longo de um ano. O tempo caiu de oito para duas horas por trimestre depois de três ciclos de aprendizado.",
      "context": "O trabalho era repetitivo, mas distribuído: localizar faturas, baixar arquivos, renomear documentos, organizar pastas e enviar o conjunto ao processo contábil. O case mostra que o ganho não apareceu no primeiro trimestre; ele foi acumulado conforme as exceções viravam instruções.",
      "sourceRelationship": "Relato em primeira pessoa do operador. Uma empresa de tecnologia com o mesmo nome existe publicamente, mas o post não fornece vínculo suficiente para assumir que é a mesma organização; por isso a identidade empresarial permanece parcialmente verificada.",
      "implementation": [
        {
          "title": "Registrar o procedimento principal",
          "detail": "A skill central descreve o fechamento trimestral de ponta a ponta e a ordem em que as tarefas devem ocorrer.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Separar tarefas em subskills",
          "detail": "Download, renomeação e upload de faturas são tratados como unidades menores e reutilizáveis.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Conectar Gmail e Drive",
          "detail": "MCPs dão acesso às mensagens e à pasta contábil para localizar e organizar a maior parte dos documentos.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Aprender em três ciclos",
          "detail": "O primeiro trimestre duplicou o trabalho por causa da documentação; o segundo e o terceiro economizaram duas e quatro horas.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Estabilizar a skill",
          "detail": "Após um ano, o operador relata seis horas poupadas e nenhuma necessidade de desenvolvimento adicional naquele ciclo.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "E-mails, faturas, pasta contábil e procedimento trimestral.",
        "orchestration": "Uma skill principal coordena subskills de coleta, nomenclatura e organização via Gmail e Drive.",
        "human": "O operador resolve exceções, atualiza instruções e faz a entrega final ao contador.",
        "output": "Pasta trimestral organizada e documentos prontos para o fechamento."
      },
      "metrics": [
        {
          "metric": "Tempo por fechamento",
          "before": "8 horas",
          "after": "2 horas",
          "change": "−75% / 6 horas",
          "period": "Depois de 1 ano",
          "basis": "Tempo declarado pelo operador"
        },
        {
          "metric": "Retorno acumulado do desenvolvimento",
          "before": "8 horas extras no primeiro ciclo",
          "after": "2h, 4h e 6h poupadas nos ciclos seguintes",
          "change": "Ponto de equilíbrio após os primeiros ciclos",
          "period": "Quatro trimestres",
          "basis": "Linha do tempo descrita no post"
        }
      ],
      "lessons": [
        "Automação contábil pode começar mais lenta porque o procedimento precisa ser explicitado.",
        "Separar subskills permite corrigir uma etapa sem reescrever todo o processo.",
        "A revisão profissional continua indispensável para classificação e conformidade."
      ],
      "risks": [
        "Acesso de conectores a documentos financeiros e dados pessoais.",
        "Fatura ausente ou renomeada incorretamente pode passar despercebida.",
        "Empresa beneficiária e contador não foram identificados no relato."
      ],
      "editorialVerdict": "Um dos melhores relatos de aprendizado incremental da base. O fluxo e a série temporal são claros; faltam identidade empresarial e controle de erro.",
      "additionalSources": [
        {
          "label": "Referência oficial sobre criação e uso de skills no Claude",
          "url": "https://claude.com/skills"
        }
      ]
    }
  },
  {
    "id": "ai-with-remy-growth",
    "rank": 18,
    "title": "0 → 22 mil assinantes",
    "company": "AI with Remy",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Marketing & conteúdo",
    "sector": "Educação e mídia",
    "impact": "Crescimento",
    "implementation_bucket": "4-6 meses",
    "evidence": "Case B",
    "score": 85,
    "result": "0 → 22 mil assinantes",
    "result_context": "e 70 mil seguidores sem equipe ou anúncios",
    "time": "6 meses",
    "source_type": "Relato direto no X",
    "problem": "O modelo anterior de agência exigia mais pessoas e jornadas de até doze horas.",
    "summary": "Depois de abandonar uma agência que escalava por headcount, Remy montou uma operação individual apoiada por ChatGPT, Claude e Claude Code. Em seis meses, relata 22 mil assinantes, 70 mil seguidores e uma primeira turma esgotada em sete dias.",
    "content": "O modelo anterior de agência exigia mais pessoas e jornadas de até doze horas.",
    "flow": [
      "ChatGPT e Claude apoiam texto, criativos e sistemas editoriais.",
      "Claude Code transforma os processos em ferramentas operadas por uma pessoa."
    ],
    "outcomes": [
      "Newsletter chegou a 22 mil assinantes.",
      "Primeira turma foi esgotada em sete dias."
    ],
    "controls": [],
    "tools": [
      {
        "name": "ChatGPT",
        "short": "CG",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Claude",
        "short": "CL",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      },
      {
        "name": "Claude Code",
        "short": "CC",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      }
    ],
    "image_path": "assets/images/cases/bussola/new-ai-with-remy.jpg",
    "image_alt": "Imagem publicada com o relato de crescimento da AI with Remy",
    "media_kind": "imagem",
    "source_url": "https://x.com/aiwithremy/status/2077224382284575012",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/aiwithremy/status/2077224382284575012"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/aiwithremy"
      }
    ],
    "missing": "Receita, custos, analytics, parcela atribuível à IA e documentação dos fluxos individuais.",
    "research": {
      "status": "Em produção",
      "readTime": 6,
      "executiveSummary": "Depois de abandonar uma agência que escalava por headcount, Remy montou uma operação individual apoiada por ChatGPT, Claude e Claude Code. Em seis meses, relata 22 mil assinantes, 70 mil seguidores e uma primeira turma esgotada em sete dias.",
      "context": "O problema anterior era estrutural: cada novo cliente exigia mais pessoas e ampliava jornadas de trabalho. A nova operação troca parte da execução por sistemas editoriais e ferramentas próprias, mantendo a direção, o gosto e o julgamento com o fundador.",
      "sourceRelationship": "Narrativa em primeira pessoa do fundador. O site oficial confirma a existência da newsletter e da operação educacional; crescimento, atribuição à IA e vendas da turma não estão expostos em analytics públicos.",
      "implementation": [
        {
          "title": "Encerrar o modelo anterior",
          "detail": "O fundador vendeu a carteira da agência e deixou uma operação que dependia de crescimento proporcional do time.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Padronizar produção com contexto",
          "detail": "Prompts, arquivos de contexto e instruções de sistema registram voz, estrutura e jornada narrativa.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Automatizar texto e criativos",
          "detail": "ChatGPT e Claude apoiam copy, anúncios e materiais de conteúdo que antes seriam divididos com equipe.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Construir ferramentas próprias",
          "detail": "Claude Code é usado para transformar procedimentos em sistemas operados pelo próprio fundador.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Medir aquisição por canal",
          "detail": "Para separar efeito de IA de audiência e posicionamento, o negócio precisaria expor origem dos inscritos, horas e taxa de conversão.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Ideias do fundador, arquivos de contexto, sistemas de voz e jornada do cliente.",
        "orchestration": "ChatGPT e Claude geram materiais; Claude Code transforma procedimentos recorrentes em ferramentas.",
        "human": "O fundador escolhe ideias, julga qualidade, publica e conduz a oferta educacional.",
        "output": "Newsletter, conteúdo social, materiais de venda e sistemas internos."
      },
      "metrics": [
        {
          "metric": "Assinantes da newsletter",
          "before": "0",
          "after": "22 mil",
          "change": "+22 mil",
          "period": "6 meses",
          "basis": "Número declarado pelo fundador"
        },
        {
          "metric": "Seguidores no Instagram",
          "before": "0",
          "after": "70 mil",
          "change": "+70 mil",
          "period": "6 meses",
          "basis": "Número declarado pelo fundador"
        },
        {
          "metric": "Primeira turma",
          "before": "Não aplicável",
          "after": "Esgotada",
          "change": "Venda completa",
          "period": "7 dias",
          "basis": "Relato do fundador, sem número de vagas ou receita"
        }
      ],
      "lessons": [
        "Arquivos de contexto são o elo entre automação e consistência de voz.",
        "IA reduz execução, mas não substitui posicionamento, distribuição e julgamento editorial.",
        "Crescimento de audiência não prova sozinho ganho financeiro ou margem."
      ],
      "risks": [
        "Atribuir todo o crescimento à IA ignora audiência, oferta e capacidade do fundador.",
        "Ausência de receita, custo de ferramentas e horas investidas.",
        "Automação excessiva pode homogeneizar a voz e reduzir confiança."
      ],
      "editorialVerdict": "Narrativa empresarial consistente e organização confirmada. É um case de crescimento assistido por IA, não uma demonstração causal do impacto de cada ferramenta.",
      "additionalSources": [
        {
          "label": "Site oficial da operação AI with Remy",
          "url": "https://www.aiwithremy.com/"
        },
        {
          "label": "Perfil profissional e produtos do fundador",
          "url": "https://www.remygaskell.com/"
        }
      ]
    }
  },
  {
    "id": "georanks-launch",
    "rank": 19,
    "title": "US$ 389 MRR em 15 dias",
    "company": "GeoRanks",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Engenharia & produto",
    "sector": "SaaS de SEO",
    "impact": "Crescimento",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 84,
    "result": "US$ 389 MRR em 15 dias",
    "result_context": "570 usuários e 9.420 visitas sem equipe ou anúncios",
    "time": "15 dias desde a criação",
    "source_type": "Relato direto no X",
    "problem": "O fundador precisava validar um produto novo sem equipe, investimento ou campanha paga.",
    "summary": "GeoRanks foi lançado por uma pessoa e chegou a dez clientes pagantes e US$ 389 de receita recorrente mensal em quinze dias. Cursor apoiou a construção; GitHub, Coolify, Hetzner, Cloudflare, Clarity, GA4 e Resend formaram a operação.",
    "content": "O fundador precisava validar um produto novo sem equipe, investimento ou campanha paga.",
    "flow": [
      "Cursor acelera a implementação do produto.",
      "Coolify, Hetzner e Cloudflare sustentam uma operação automatizada."
    ],
    "outcomes": [
      "Dez clientes pagantes em duas semanas.",
      "Crescimento divulgado de 240% em usuários e 410% em visitas."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Cursor",
        "short": "CU",
        "tone": "#eef0f4",
        "logo": "assets/images/cases/bussola-logos/cursor.svg"
      },
      {
        "name": "Railway",
        "short": "RA",
        "tone": "#eff3f4",
        "logo": "assets/images/cases/bussola-logos/railway.svg"
      }
    ],
    "image_path": "assets/images/cases/bussola/new-georanks.jpg",
    "image_alt": "Painel da GeoRanks com visitas, usuários e receita",
    "media_kind": "imagem",
    "source_url": "https://x.com/amousyl/status/1999476596697166244",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/amousyl/status/1999476596697166244"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/amousyl"
      },
      {
        "label": "Produto ou site relacionado",
        "url": "https://georanks.app"
      }
    ],
    "missing": "Horas de desenvolvimento, origem dos percentuais, churn, custos e prova de pagamentos.",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "GeoRanks foi lançado por uma pessoa e chegou a dez clientes pagantes e US$ 389 de receita recorrente mensal em quinze dias. Cursor apoiou a construção; GitHub, Coolify, Hetzner, Cloudflare, Clarity, GA4 e Resend formaram a operação.",
      "context": "O fundador partiu de zero: sem produto, tráfego, usuários ou receita. O objetivo do período não era eficiência de um processo existente, mas validação rápida de mercado com instrumentação e infraestrutura suficiente para operar sem equipe.",
      "sourceRelationship": "Relato em primeira pessoa acompanhado de métricas e site público. O produto existe e apresenta a proposta de auditoria para busca por IA; pagamentos, custos e crescimento percentual não foram auditados.",
      "implementation": [
        {
          "title": "Construir o produto com Cursor",
          "detail": "O fundador usou o editor para implementar o SaaS e iterar diariamente durante o lançamento.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Publicar infraestrutura automatizada",
          "detail": "GitHub, Coolify e Hetzner cuidam do código e da hospedagem; Cloudflare atua na borda.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Instrumentar tráfego",
          "detail": "Clarity e GA4 acompanham visitas e comportamento, permitindo publicar números do 15º dia.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Operar comunicação",
          "detail": "Resend envia mensagens do produto sem uma equipe separada de marketing ou suporte.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Entregar uma auditoria específica",
          "detail": "O site público descreve análise de visibilidade em mecanismos de IA, score e lista priorizada de correções.",
          "support": "Corroborado por fonte oficial"
        }
      ],
      "architecture": {
        "input": "URL ou marca do cliente e sinais públicos de presença em busca por IA.",
        "orchestration": "O SaaS analisa as fontes; infraestrutura e analytics mantêm o lançamento mensurável.",
        "human": "O fundador desenvolve, acompanha os usuários e ajusta o produto diariamente.",
        "output": "Relatório de GEO/SEO, score e recomendações de correção."
      },
      "metrics": [
        {
          "metric": "MRR",
          "before": "US$ 0",
          "after": "US$ 389",
          "change": "+US$ 389",
          "period": "15 dias",
          "basis": "Painel divulgado pelo fundador"
        },
        {
          "metric": "Clientes pagantes",
          "before": "0",
          "after": "10",
          "change": "+10",
          "period": "15 dias",
          "basis": "Relato do fundador"
        },
        {
          "metric": "Visitas e usuários",
          "before": "Base inicial não divulgada",
          "after": "9.420 visitas e 570 usuários",
          "change": "+410% e +240% declarados",
          "period": "15 dias",
          "basis": "Analytics resumido no post"
        }
      ],
      "lessons": [
        "Lançar rápido é mais útil quando analytics e cobrança já estão instalados.",
        "Infraestrutura simples e observável permite operar sem equipe no início.",
        "Quinze dias provam tração, mas não retenção, margem ou sustentabilidade."
      ],
      "risks": [
        "Percentuais de crescimento sem a base inicial completa.",
        "Ausência de churn, custo de infraestrutura e prova de pagamento.",
        "O site público contém números promocionais que não devem ser usados para validar o MRR do post."
      ],
      "editorialVerdict": "Bom case de lançamento enxuto com produto verificável. Ainda é uma fotografia de tração inicial, não uma prova de negócio sustentável.",
      "additionalSources": [
        {
          "label": "Produto GeoRanks em funcionamento",
          "url": "https://georanks.app"
        },
        {
          "label": "Descrição pública da auditoria de GEO",
          "url": "https://georanks.co/"
        }
      ]
    }
  },
  {
    "id": "agland-one-person",
    "rank": 20,
    "title": "Operação de uma pessoa",
    "company": "AgLand UK",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Finanças & operações",
    "sector": "Portal imobiliário agrícola",
    "impact": "Escala operacional",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 77,
    "result": "Operação de uma pessoa",
    "result_context": "vendas, marketing, administração e rotinas automatizadas",
    "time": "2,5 anos de evolução",
    "source_type": "Relato direto no X",
    "problem": "Um portal especializado precisava operar sem uma equipe dedicada para cada função de negócio.",
    "summary": "A fundadora da AgLand UK construiu um portal imobiliário agrícola e uma rede de automações para manter vendas, marketing, administração e operações como empresa de uma pessoa. Depois de 2,5 anos, decidiu reconstruir o produto em Claude Code ao descobrir que o público precisava de outra ferramenta.",
    "content": "Um portal especializado precisava operar sem uma equipe dedicada para cada função de negócio.",
    "flow": [
      "WordPress, Elementor e Crocoblock formam a plataforma.",
      "Make e Uncanny Automator coordenam agentes e rotinas diárias."
    ],
    "outcomes": [
      "A fundadora manteve a operação como empresa de uma pessoa.",
      "A automação cobre vendas, marketing, administração e operações."
    ],
    "controls": [],
    "tools": [
      {
        "name": "WordPress",
        "short": "WP",
        "tone": "#eff3f4",
        "logo": "assets/images/cases/bussola-logos/wordpress.svg"
      },
      {
        "name": "Elementor",
        "short": "EL",
        "tone": "#fff0f4",
        "logo": "assets/images/cases/bussola-logos/elementor.svg"
      },
      {
        "name": "Make",
        "short": "MK",
        "tone": "#f0edff",
        "logo": "assets/images/cases/bussola-logos/make.svg"
      },
      {
        "name": "Uncanny Automator",
        "short": "UA",
        "tone": "#eef7e8",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/new-agland.jpg",
    "image_alt": "Mapa das automações que operam a AgLand UK",
    "media_kind": "imagem",
    "source_url": "https://x.com/drmillybarker/status/2080716483290628134",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/drmillybarker/status/2080716483290628134"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/drmillybarker"
      }
    ],
    "missing": "Horas poupadas, receita, quantidade de fluxos, falhas, custo mensal e parcela realmente executada por IA.",
    "research": {
      "status": "Em produção",
      "readTime": 7,
      "executiveSummary": "A fundadora da AgLand UK construiu um portal imobiliário agrícola e uma rede de automações para manter vendas, marketing, administração e operações como empresa de uma pessoa. Depois de 2,5 anos, decidiu reconstruir o produto em Claude Code ao descobrir que o público precisava de outra ferramenta.",
      "context": "Este case é valioso porque inclui uma falha estratégica. O primeiro sistema funcionava e era usado, mas não resolvia o problema mais importante do público. A automação manteve a operação leve; a pesquisa com o mercado levou a uma mudança de produto.",
      "sourceRelationship": "Relato detalhado em primeira pessoa da fundadora, com imagem da malha de cenários no Make. A organização e o produto são nomeados, mas não há indicadores públicos de receita, tempo ou volume.",
      "implementation": [
        {
          "title": "Construir o portal inicial",
          "detail": "WordPress, Elementor Pro e Crocoblock formaram o produto que uma pessoa conseguiu colocar em operação.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Automatizar rotinas de negócio",
          "detail": "Cenários no Make e Uncanny Automator passaram a executar vendas, marketing, administração e tarefas gerais.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Operar com agentes iniciais",
          "detail": "A fundadora descreve automações semelhantes aos agentes atuais cuidando da rotina diária da empresa.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Validar o problema com usuários",
          "detail": "O público usava o portal e dizia precisar dele, mas a pesquisa revelou uma necessidade mais importante.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Reconstruir com Claude Code",
          "detail": "Em poucos dias, a fundadora iniciou uma plataforma mais avançada e estimou que apenas 10% dos cenários antigos seriam necessários.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Dados de imóveis rurais, eventos de usuários e rotinas comerciais.",
        "orchestration": "WordPress e plugins sustentam o portal; Make e Uncanny coordenam tarefas entre ferramentas.",
        "human": "A fundadora pesquisa clientes, define o produto e audita quais automações ainda fazem sentido.",
        "output": "Portal, tarefas operacionais executadas e nova plataforma em reconstrução."
      },
      "metrics": [
        {
          "metric": "Tempo de evolução",
          "before": "Projeto inexistente",
          "after": "Portal e automações em operação",
          "change": "Empresa de uma pessoa viabilizada",
          "period": "2,5 anos",
          "basis": "Linha do tempo declarada pela fundadora"
        },
        {
          "metric": "Cenários reaproveitáveis",
          "before": "Malha atual completa",
          "after": "Estimativa de 10%",
          "change": "Possível redução de 90%",
          "period": "Reconstrução em andamento",
          "basis": "Estimativa, não resultado medido"
        }
      ],
      "lessons": [
        "Automatizar um produto não corrige uma proposta de valor mal escolhida.",
        "Pesquisa com usuários deve preceder a expansão da malha de automações.",
        "Uma reconstrução é oportunidade para eliminar fluxos que só sustentavam limitações antigas."
      ],
      "risks": [
        "Sem dados públicos de receita, horas, custo ou confiabilidade dos cenários.",
        "Reconstrução ainda em andamento e resultado final não medido.",
        "Concentração de produto, operação e manutenção em uma única pessoa."
      ],
      "editorialVerdict": "Case profissionalmente útil por mostrar automação e mudança de estratégia. O impacto é operacional e qualitativo; faltam métricas quantitativas."
    }
  },
  {
    "id": "miss-excel-copilot",
    "rank": 21,
    "title": "150 horas poupadas",
    "company": "Miss Excel",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Finanças & operações",
    "sector": "Educação e produtividade",
    "impact": "Economia de tempo",
    "implementation_bucket": "4-6 meses",
    "evidence": "Case B",
    "score": 82,
    "result": "150 horas poupadas",
    "result_context": "em limpeza e preparação de dados ao longo de um ano",
    "time": "Resultado acumulado em 1 ano",
    "source_type": "Relato direto no X",
    "problem": "Limpar e estruturar dados repetitivos ocupava horas semanais de trabalho manual.",
    "summary": "Kat Norton, da Miss Excel, relata 150 horas economizadas em um ano ao usar o modo agente do Copilot para repetir rotinas de limpeza de dados. O caso representa produtividade pessoal em uma empresa de educação, não um experimento controlado.",
    "content": "Limpar e estruturar dados repetitivos ocupava horas semanais de trabalho manual.",
    "flow": [
      "Excel recebe os arquivos e regras de limpeza.",
      "O modo agente do Copilot repete o procedimento definido pela usuária."
    ],
    "outcomes": [
      "Economia declarada de 150 horas no ano.",
      "Menos trabalho manual em rotinas recorrentes de dados."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Microsoft Copilot",
        "short": "CP",
        "tone": "#eaf2ff",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/new-miss-excel.jpg",
    "image_alt": "Vídeo da Miss Excel demonstrando o Copilot no Excel",
    "media_kind": "vídeo",
    "source_url": "https://x.com/themissexcel/status/2077863193402056811",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/themissexcel/status/2077863193402056811"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/themissexcel"
      }
    ],
    "missing": "Baseline por tarefa, número de arquivos, método de soma das horas, custo e taxa de correção.",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Kat Norton, da Miss Excel, relata 150 horas economizadas em um ano ao usar o modo agente do Copilot para repetir rotinas de limpeza de dados. O caso representa produtividade pessoal em uma empresa de educação, não um experimento controlado.",
      "context": "A tarefa anterior exigia limpar, organizar e padronizar arquivos repetidamente. A mudança foi ensinar ao agente como a usuária queria que o trabalho fosse feito e reaplicar esse padrão em novas planilhas.",
      "sourceRelationship": "Relato direto da fundadora com mídia demonstrativa. O site oficial confirma a empresa, sua atuação em treinamento e o uso de Excel e IA; não publica os arquivos, o cálculo das 150 horas ou a taxa de correção.",
      "implementation": [
        {
          "title": "Selecionar uma rotina repetitiva",
          "detail": "A usuária concentra o uso do Copilot em limpeza e preparação de dados que se repetem ao longo do ano.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Definir o resultado esperado",
          "detail": "As instruções descrevem como os dados devem ser extraídos, limpos e organizados, em vez de pedir uma resposta genérica.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Executar no modo agente",
          "detail": "O Copilot manipula a planilha e repete o procedimento definido pela usuária.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Conferir fórmulas e exceções",
          "detail": "O post não descreve controle de qualidade. Em dados profissionais, amostras e totais precisam ser comparados antes de substituir a versão original.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Arquivos do Excel, colunas despadronizadas e regras de limpeza.",
        "orchestration": "Copilot Agent Mode interpreta a instrução e executa transformações recorrentes na planilha.",
        "human": "A usuária define regras, verifica exceções e decide quando o arquivo está pronto.",
        "output": "Dados extraídos, limpos e organizados para o próximo processo."
      },
      "metrics": [
        {
          "metric": "Horas poupadas",
          "before": "Rotina manual; horas por arquivo não divulgadas",
          "after": "150 horas acumuladas",
          "change": "150 horas declaradas",
          "period": "1 ano",
          "basis": "Soma informada pela fundadora"
        },
        {
          "metric": "Frequência",
          "before": "Trabalho manual recorrente",
          "after": "Automação repetida semanalmente",
          "change": "Menos intervenção manual",
          "period": "Ao longo do ano",
          "basis": "Descrição qualitativa no post"
        }
      ],
      "lessons": [
        "Rotinas de dados geram ganho acumulado quando o mesmo padrão é reutilizado muitas vezes.",
        "A instrução deve explicar a regra de negócio, não apenas a transformação visual.",
        "Automação em planilhas exige amostragem e reconciliação de totais."
      ],
      "risks": [
        "Fórmulas ou dados críticos podem ser alterados sem detecção.",
        "Não há número de arquivos, baseline por tarefa ou método do cálculo anual.",
        "Arquivos sensíveis exigem política de acesso e armazenamento adequada."
      ],
      "editorialVerdict": "Case claro de economia de tempo, com empresa e ferramenta verificáveis. A métrica anual ainda depende de memória ou registro não publicado.",
      "additionalSources": [
        {
          "label": "Site oficial da Miss Excel e oferta de Excel com IA",
          "url": "https://www.miss-excel.com/"
        }
      ]
    }
  },
  {
    "id": "beehiiv-adoption",
    "rank": 22,
    "title": "85% usam IA diariamente",
    "company": "beehiiv",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Engenharia & produto",
    "sector": "SaaS de newsletters",
    "impact": "Escala operacional",
    "implementation_bucket": "1-3 meses",
    "evidence": "Case B",
    "score": 80,
    "result": "85% usam IA diariamente",
    "result_context": "após programa interno de adoção",
    "time": "Alguns meses",
    "source_type": "Relato direto no X",
    "problem": "A maior parte da empresa considerava as ferramentas de IA intimidadoras e não as incorporava ao trabalho.",
    "summary": "A beehiiv tratou adoção de IA como mudança organizacional, não como compra de software. Em quatro meses, o CEO relata 85% de uso diário; uma publicação interna posterior informa mais de 90% em dois meses de uma nova fase, com ferramentas construídas por quase todas as equipes.",
    "content": "A maior parte da empresa considerava as ferramentas de IA intimidadoras e não as incorporava ao trabalho.",
    "flow": [
      "Toda a equipe recebeu conta corporativa do Claude.",
      "Slack, office hours, demonstrações e hackathon criaram rotina de uso."
    ],
    "outcomes": [
      "Adoção diária chegou a 85% da empresa.",
      "O programa incluiu um hackathon de 36 horas."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude",
        "short": "CL",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      },
      {
        "name": "Slack",
        "short": "SL",
        "tone": "#f3edff",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/new-beehiiv.jpg",
    "image_alt": "Imagem do programa interno de adoção de IA da beehiiv",
    "media_kind": "imagem",
    "source_url": "https://x.com/denk_tweets/status/2074535839284211938",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/denk_tweets/status/2074535839284211938"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/denk_tweets"
      }
    ],
    "missing": "Ganho financeiro, horas economizadas, headcount, método da taxa de adoção e produtividade por equipe.",
    "research": {
      "status": "Em produção",
      "readTime": 7,
      "executiveSummary": "A beehiiv tratou adoção de IA como mudança organizacional, não como compra de software. Em quatro meses, o CEO relata 85% de uso diário; uma publicação interna posterior informa mais de 90% em dois meses de uma nova fase, com ferramentas construídas por quase todas as equipes.",
      "context": "No início, a maior parte da empresa considerava a IA intimidadora. A liderança combinou acesso universal, um canal de comunidade, suporte semanal, demonstrações e um hackathon para transformar uso individual em hábito coletivo.",
      "sourceRelationship": "Relato direto do CEO, corroborado por artigo de um líder de produto da própria beehiiv. As fontes descrevem o programa e percentuais semelhantes, mas usam janelas diferentes e não publicam o instrumento de medição.",
      "implementation": [
        {
          "title": "Dar acesso a toda a empresa",
          "detail": "Cada funcionário recebeu uma conta corporativa do Claude, removendo a barreira de compra ou autorização individual.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Criar um espaço de aprendizagem",
          "detail": "Um canal dedicado no Slack permitiu compartilhar usos reais, dúvidas e pequenos sistemas entre as equipes.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Oferecer suporte semanal",
          "detail": "Office hours às segundas-feiras deram apoio de engenharia a pessoas ainda inseguras com a ferramenta.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Demonstrar resultados",
          "detail": "Show and tell às sextas transformou exemplos internos em referência para outros times.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Concentrar experimentação",
          "detail": "Um hackathon de 36 horas reuniu mais de 40 equipes; vários projetos viraram features ou ferramentas internas.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Converter experimentos em operação",
          "detail": "A publicação interna descreve workflows, skills e automações usados diariamente, não apenas chats de consulta.",
          "support": "Corroborado por fonte oficial"
        }
      ],
      "architecture": {
        "input": "Processos de cada equipe, conta corporativa e exemplos compartilhados no Slack.",
        "orchestration": "Claude, sessões de apoio, demos e hackathon formam um ciclo de aprendizagem e construção.",
        "human": "Lideranças removem bloqueios; equipes definem problemas, demonstram soluções e decidem o que vira produção.",
        "output": "Ferramentas internas, dashboards, automações e maior frequência de uso."
      },
      "metrics": [
        {
          "metric": "Adoção diária",
          "before": "Uso descrito como intimidante para a maioria",
          "after": "85% dos funcionários",
          "change": "Mudança ampla de hábito",
          "period": "4 meses",
          "basis": "Levantamento interno citado pelo CEO"
        },
        {
          "metric": "Tempo poupado",
          "before": "Não divulgado",
          "after": "2/3 poupam 4h+ por semana; 1/4 poupa 8h+",
          "change": "Economia auto-relatada",
          "period": "Após 4 meses",
          "basis": "Pesquisa interna resumida no post"
        },
        {
          "metric": "Participação no hackathon",
          "before": "Sem programa concentrado",
          "after": "40+ equipes",
          "change": "Toda a empresa envolvida",
          "period": "36 horas",
          "basis": "Relato do CEO"
        }
      ],
      "lessons": [
        "Acesso sem suporte não resolve insegurança ou falta de repertório.",
        "Demonstrações internas tornam o uso concreto e reduzem o custo de começar.",
        "Adoção deve medir frequência e resultado, não apenas licenças ativadas."
      ],
      "risks": [
        "Percentuais são auto-relatados e a população total não foi divulgada.",
        "Ferramentas internas precisam de segurança, manutenção e responsáveis definidos.",
        "Horas poupadas podem contar tarefas deslocadas para revisão ou correção."
      ],
      "editorialVerdict": "Um dos cases mais completos de gestão da mudança na base. A execução é corroborada; faltam instrumento da pesquisa e indicadores financeiros.",
      "additionalSources": [
        {
          "label": "Relato interno com 13 práticas de adoção na beehiiv",
          "url": "https://the-release-notes.beehiiv.com/p/13-tactics-for-company-wide-ai-adoption"
        },
        {
          "label": "Perfil institucional do CEO na beehiiv",
          "url": "https://www.beehiiv.com/blog/author/tyler-denk"
        }
      ]
    }
  },
  {
    "id": "klydone-support",
    "rank": 23,
    "title": "−60% de tickets",
    "company": "Klydone / Resvelle AI",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Atendimento & vendas",
    "sector": "Estúdio de software e automação",
    "impact": "Escala operacional",
    "implementation_bucket": "1-3 meses",
    "evidence": "Case B",
    "score": 79,
    "result": "−60% de tickets",
    "result_context": "com regras explícitas de resposta e escalonamento",
    "time": "90 dias",
    "source_type": "Relato direto no X",
    "problem": "Perguntas repetitivas consumiam a equipe, enquanto casos jurídicos, financeiros e de segurança exigiam humanos.",
    "summary": "A Klydone relata redução de 60% dos tickets em 90 dias depois de limitar deliberadamente o escopo do agente. A automação responde perguntas repetitivas e encaminha cobrança, jurídico, segurança, clientes irritados e baixa confiança para pessoas.",
    "content": "Perguntas repetitivas consumiam a equipe, enquanto casos jurídicos, financeiros e de segurança exigiam humanos.",
    "flow": [
      "O agente atende FAQs, configuração e problemas básicos.",
      "Disputas, riscos e respostas de baixa confiança são encaminhadas."
    ],
    "outcomes": [
      "Redução divulgada de 60% no volume de tickets.",
      "A empresa manteve revisão humana para situações de risco."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Agente próprio de IA",
        "short": "AI",
        "tone": "#e8edff",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/new-klydone.jpg",
    "image_alt": "Imagem do fluxo de suporte publicado pela Klydone",
    "media_kind": "imagem",
    "source_url": "https://x.com/klydone/status/2052751293379199289",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/klydone/status/2052751293379199289"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/klydone"
      }
    ],
    "missing": "Produto e modelo usados, volume absoluto, taxa de resolução, custos e confirmação por clientes.",
    "research": {
      "status": "Em produção",
      "readTime": 6,
      "executiveSummary": "A Klydone relata redução de 60% dos tickets em 90 dias depois de limitar deliberadamente o escopo do agente. A automação responde perguntas repetitivas e encaminha cobrança, jurídico, segurança, clientes irritados e baixa confiança para pessoas.",
      "context": "O problema não era apenas volume. Havia risco de um agente responder casos sensíveis como se fossem FAQs. O desenho do fluxo começou pelo que a IA nunca deveria decidir.",
      "sourceRelationship": "Relato publicado pelo perfil da empresa. O site oficial confirma que a Klydone constrói triagem de tickets com aprovação humana e divulga indicadores semelhantes em outros projetos; não identifica o cliente ou a base deste resultado de 60%.",
      "implementation": [
        {
          "title": "Classificar a demanda",
          "detail": "O agente separa perguntas repetitivas de situações que exigem julgamento, negociação ou acesso privilegiado.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Automatizar o baixo risco",
          "detail": "FAQs, configuração de conta, orientação de fluxo e troubleshooting básico ficam no primeiro nível.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Criar regras de bloqueio",
          "detail": "Cobrança, jurídico, segurança, clientes irritados e respostas de baixa confiança nunca recebem resolução automática.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Encaminhar com contexto",
          "detail": "Casos bloqueados seguem para a equipe, preservando o histórico para reduzir retrabalho.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Manter aprovação humana",
          "detail": "A oferta oficial da Klydone descreve classificação, rascunho e roteamento com aprovação humana em um clique.",
          "support": "Corroborado por fonte oficial"
        }
      ],
      "architecture": {
        "input": "Ticket, intenção do usuário, contexto da conta e confiança da resposta.",
        "orchestration": "Classificador aplica regras de escopo, busca resposta aprovada e decide resolver ou escalar.",
        "human": "Pessoas tratam categorias sensíveis, aprovam rascunhos e revisam exceções.",
        "output": "Resposta automática de baixo risco ou ticket enriquecido para atendimento humano."
      },
      "metrics": [
        {
          "metric": "Volume de tickets",
          "before": "100% do volume anterior",
          "after": "40% do volume anterior",
          "change": "−60%",
          "period": "90 dias",
          "basis": "Percentual divulgado pela empresa"
        },
        {
          "metric": "Escopo automatizado",
          "before": "Equipe tratava todas as categorias",
          "after": "Quatro grupos de baixo risco automatizados",
          "change": "Escopo definido por risco",
          "period": "Após implantação",
          "basis": "Regras descritas no post"
        }
      ],
      "lessons": [
        "A lista do que a IA não pode responder é tão importante quanto a base de conhecimento.",
        "Confiança baixa deve ser uma condição de escalonamento, não uma tentativa extra de resposta.",
        "Redução de tickets precisa ser acompanhada de CSAT, reabertura e tempo de primeira resposta."
      ],
      "risks": [
        "Cliente, volume absoluto, modelo e base de conhecimento não foram identificados.",
        "Um limiar de confiança mal calibrado pode escalar demais ou responder casos perigosos.",
        "O site oficial traz exemplos comerciais, não auditoria deste mesmo case."
      ],
      "editorialVerdict": "Desenho de controle profissional e copiável. A prova de 60% permanece limitada por anonimato do cliente e ausência de volume absoluto.",
      "additionalSources": [
        {
          "label": "Arquitetura de triagem e aprovação humana da Klydone",
          "url": "https://www.klydone.com/"
        }
      ]
    }
  },
  {
    "id": "vibemarketer-openclaw",
    "rank": 24,
    "title": "10 horas/semana poupadas",
    "company": "VibeMarketer",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Marketing & conteúdo",
    "sector": "Mídia e marketing",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 80,
    "result": "10 horas/semana poupadas",
    "result_context": "na pesquisa diária de tendências e preparação de posts",
    "time": "Execução diária desde o lançamento",
    "source_type": "Relato direto no X",
    "problem": "A pesquisa manual de tendências no X consumia muitas horas e ainda deixava oportunidades passarem.",
    "summary": "Um agente de conteúdo pesquisa tendências no X todas as manhãs, envia opções ao Discord, recebe aprovação humana e volta no dia seguinte para avaliar o desempenho. O operador estima dez horas por semana economizadas.",
    "content": "A pesquisa manual de tendências no X consumia muitas horas e ainda deixava oportunidades passarem.",
    "flow": [
      "OpenClaw e tarefas agendadas pesquisam o X às 7h.",
      "O agente envia opções ao Discord; a pessoa revisa, publica e devolve feedback."
    ],
    "outcomes": [
      "Custo de mão de obra declarado como zero.",
      "Economia estimada de cerca de dez horas por semana."
    ],
    "controls": [],
    "tools": [
      {
        "name": "OpenClaw",
        "short": "OC",
        "tone": "#fff0ef",
        "logo": null
      },
      {
        "name": "Discord",
        "short": "DC",
        "tone": "#eef0ff",
        "logo": "assets/images/cases/bussola-logos/discord.svg"
      }
    ],
    "image_path": "assets/images/cases/bussola/new-vibemarketer.jpg",
    "image_alt": "Captura do agente de pesquisa de conteúdo da VibeMarketer",
    "media_kind": "imagem",
    "source_url": "https://x.com/VibeMarketer_/status/2022793222011912443",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/VibeMarketer_/status/2022793222011912443"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/VibeMarketer_"
      }
    ],
    "missing": "Data de implantação, custos de infraestrutura, número de posts, alcance e método de estimativa das horas.",
    "research": {
      "status": "Fluxo recorrente",
      "readTime": 6,
      "executiveSummary": "Um agente de conteúdo pesquisa tendências no X todas as manhãs, envia opções ao Discord, recebe aprovação humana e volta no dia seguinte para avaliar o desempenho. O operador estima dez horas por semana economizadas.",
      "context": "A pesquisa de tendências era manual, frequente e sujeita a perder sinais. O fluxo adiciona dois ciclos: geração antes da publicação e aprendizagem depois de 24 horas.",
      "sourceRelationship": "Relato em primeira pessoa do operador, sem empresa ou produto verificável fora do perfil. O fluxo é detalhado, mas os resultados não possuem analytics, custo de infraestrutura ou histórico público.",
      "implementation": [
        {
          "title": "Agendar a coleta",
          "detail": "Tarefas cron iniciam às 7h e acionam skills de pesquisa no X.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Analisar sinais de engajamento",
          "detail": "O agente procura temas de marketing e IA e compara padrões do que está ganhando tração.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Gerar opções de conteúdo",
          "detail": "Resumos e ângulos são enviados ao Discord para consumo rápido.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Manter aprovação humana",
          "detail": "O operador escolhe uma sugestão, edita quando necessário e decide o que publicar.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Fechar o ciclo em 24 horas",
          "detail": "O agente volta ao perfil, observa engajamento e armazena feedback para ajustar os próximos posts.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Posts públicos do X, sinais de engajamento e histórico do perfil.",
        "orchestration": "OpenClaw executa skills de pesquisa por cron, resume padrões e publica opções no Discord.",
        "human": "O operador seleciona, edita e publica; a decisão final não é automatizada.",
        "output": "Sugestões diárias e registro de desempenho após 24 horas."
      },
      "metrics": [
        {
          "metric": "Tempo de pesquisa",
          "before": "Pesquisa manual de tendências",
          "after": "Agente diário com revisão",
          "change": "10 horas por semana estimadas",
          "period": "Semanal",
          "basis": "Estimativa do operador"
        },
        {
          "metric": "Custo de mão de obra",
          "before": "Horas do próprio operador",
          "after": "US$ 0 declarado",
          "change": "Não inclui infraestrutura ou assinaturas",
          "period": "Após lançamento",
          "basis": "Relato do operador"
        }
      ],
      "lessons": [
        "Um agente de conteúdo precisa de feedback posterior, não apenas de geração anterior.",
        "A aprovação humana preserva posicionamento e reduz publicação oportunista.",
        "O custo deve incluir API, hospedagem e revisão, não apenas mão de obra externa."
      ],
      "risks": [
        "Dependência de coleta do X e de regras da plataforma.",
        "Otimização para engajamento pode reduzir qualidade ou originalidade.",
        "Não há data de implantação, alcance comparado ou custo total."
      ],
      "editorialVerdict": "Fluxo operacional bem descrito e com loop de aprendizagem. Ainda é um relato individual, sem identidade empresarial ou evidência externa."
    }
  },
  {
    "id": "nextjsstarter-directory",
    "rank": 25,
    "title": "Produto lançado em 8 horas",
    "company": "NextJSStarter",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Marketing & conteúdo",
    "sector": "Diretório de software",
    "impact": "Crescimento",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 81,
    "result": "Produto lançado em 8 horas",
    "result_context": "com tráfego orgânico e monetização por anúncios e indicações",
    "time": "8 horas para a primeira versão",
    "source_type": "Relato direto no X",
    "problem": "O fundador queria aproveitar uma palavra-chave aquecida antes que a oportunidade perdesse tração.",
    "summary": "John Rush lançou a primeira versão do NextJSStarter em oito horas: validou palavra-chave, comprou domínio, montou um diretório, coletou ferramentas e automatizou conteúdo e indexação. O site passou a monetizar posições em destaque, anúncios e indicações.",
    "content": "O fundador queria aproveitar uma palavra-chave aquecida antes que a oportunidade perdesse tração.",
    "flow": [
      "Unicorn Platform monta o diretório e DALL·E cria a marca.",
      "SEO Bot produz artigos; itens são coletados de comunidades e diretórios."
    ],
    "outcomes": [
      "Cerca de 150 itens reunidos no lançamento.",
      "Receita divulgada por patrocínios, anúncios e afiliados."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Unicorn Platform",
        "short": "UP",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "DALL·E",
        "short": "DE",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "SEO Bot",
        "short": "SB",
        "tone": "#eef7e8",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/new-nextjsstarter.png",
    "image_alt": "Capturas do diretório NextJSStarter e de seu tráfego",
    "media_kind": "imagem",
    "source_url": "https://x.com/johnrushx/status/1785358653022675009",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/johnrushx/status/1785358653022675009"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/johnrushx"
      },
      {
        "label": "Produto ou site relacionado",
        "url": "https://nextjsstarter.com"
      }
    ],
    "missing": "Valor de receita, janela de tráfego, custo total, horas de manutenção e analytics verificáveis.",
    "research": {
      "status": "Em produção",
      "readTime": 7,
      "executiveSummary": "John Rush lançou a primeira versão do NextJSStarter em oito horas: validou palavra-chave, comprou domínio, montou um diretório, coletou ferramentas e automatizou conteúdo e indexação. O site passou a monetizar posições em destaque, anúncios e indicações.",
      "context": "O objetivo era capturar uma oportunidade de busca enquanto o tema ainda estava aquecido. A IA entrou em marca e produção de conteúdo; o trabalho mais relevante foi escolher a palavra-chave, estruturar o diretório e criar distribuição.",
      "sourceRelationship": "Relato detalhado do fundador com URL do produto e ferramentas nomeadas. A existência do diretório é verificável; receita, tráfego e horas de manutenção não foram publicados.",
      "implementation": [
        {
          "title": "Validar demanda",
          "detail": "Google Keyword Planner foi usado para encontrar termos de alto tráfego e concorrência relativamente baixa.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Garantir domínio e posicionamento",
          "detail": "O fundador comprou um domínio .com diretamente ligado à busca principal.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Montar a primeira versão",
          "detail": "Unicorn Platform e um template criaram o diretório em menos de uma hora; DALL·E produziu a marca inicial.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Preencher a base",
          "detail": "Cerca de 50 itens foram coletados de comunidades e diretórios; outros 100 vieram de submissões posteriores.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Criar conteúdo e indexação",
          "detail": "SEO Bot gerou 100 artigos e IndexRusher apoiou a indexação das aproximadamente 250 páginas.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Aquecer antes de expandir",
          "detail": "O site ficou dois meses sem o blog; o conteúdo foi lançado no terceiro mês para evitar a tentativa anterior de publicar tudo de uma vez.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Palavra-chave validada, lista de produtos e submissões de autores.",
        "orchestration": "Unicorn Platform publica o diretório; DALL·E cria marca; SEO Bot produz artigos; serviço de indexação envia páginas.",
        "human": "O fundador escolhe nicho, revisa listagens, define monetização e decide o ritmo de publicação.",
        "output": "Diretório com cerca de 250 páginas, conteúdo orgânico e posições patrocinadas."
      },
      "metrics": [
        {
          "metric": "Tempo da primeira versão",
          "before": "Produto inexistente",
          "after": "Diretório publicado",
          "change": "8 horas",
          "period": "Construção inicial",
          "basis": "Tempo declarado pelo fundador"
        },
        {
          "metric": "Itens do diretório",
          "before": "0",
          "after": "Cerca de 150",
          "change": "+150 itens",
          "period": "Lançamento e submissões posteriores",
          "basis": "50 coletados e 100 submetidos segundo o relato"
        },
        {
          "metric": "Receita",
          "before": "US$ 0",
          "after": "Valor não divulgado",
          "change": "Monetização ativada",
          "period": "Após crescimento orgânico",
          "basis": "Patrocínios, anúncios e referências declarados"
        }
      ],
      "lessons": [
        "A validação da palavra-chave veio antes da construção.",
        "Conteúdo programático foi lançado em etapas depois de falhas anteriores com volume imediato.",
        "A IA acelerou produção, mas distribuição e timing definiram a monetização."
      ],
      "risks": [
        "Conteúdo gerado em escala pode perder precisão ou sofrer com mudanças de busca.",
        "Receita e tráfego não têm números verificáveis.",
        "Oito horas cobrem a primeira versão, não curadoria e operação contínuas."
      ],
      "editorialVerdict": "Relato de implementação excepcionalmente detalhado. O resultado comercial existe de forma qualitativa, mas não pode ser quantificado com o material público.",
      "additionalSources": [
        {
          "label": "Produto NextJSStarter citado pelo fundador",
          "url": "https://nextjsstarter.com"
        }
      ]
    }
  },
  {
    "id": "cursor-cms-migration",
    "rank": 26,
    "title": "Semanas → 3 dias",
    "company": "Cursor",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Engenharia & produto",
    "sector": "Software para desenvolvedores",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 84,
    "result": "Semanas → 3 dias",
    "result_context": "migração do site de CMS para código e Markdown",
    "time": "3 dias",
    "source_type": "Relato direto no X",
    "problem": "Migrar o site institucional e seu conteúdo havia sido estimado em várias semanas.",
    "summary": "A Cursor removeu o CMS do próprio site e migrou conteúdo para código e Markdown em três dias. O artigo do responsável documenta 344 solicitações a agentes, 297,4 milhões de tokens, US$ 260,32, 67 commits e redução de 2× no tempo de build.",
    "content": "Migrar o site institucional e seu conteúdo havia sido estimado em várias semanas.",
    "flow": [
      "Centenas de agentes converteram páginas e conteúdo para código e Markdown.",
      "O responsável acompanhou estatísticas e revisou os resultados."
    ],
    "outcomes": [
      "Projeto concluído em três dias.",
      "Custo divulgado de US$ 260 em tokens."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Cursor",
        "short": "CU",
        "tone": "#eef0f4",
        "logo": "assets/images/cases/bussola-logos/cursor.svg"
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://x.com/leerob/status/1999513884382597485",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/leerob/status/1999513884382597485"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/leerob"
      },
      {
        "label": "Produto ou site relacionado",
        "url": "https://leerob.com/agents"
      }
    ],
    "missing": "Horas humanas, quantidade de páginas, erros encontrados, tamanho da equipe e comparação de manutenção.",
    "research": {
      "status": "Em produção",
      "readTime": 9,
      "executiveSummary": "A Cursor removeu o CMS do próprio site e migrou conteúdo para código e Markdown em três dias. O artigo do responsável documenta 344 solicitações a agentes, 297,4 milhões de tokens, US$ 260,32, 67 commits e redução de 2× no tempo de build.",
      "context": "O CMS havia facilitado edição visual, mas aumentava atrito, complexidade, dependência de APIs e custo de CDN. A equipe queria voltar a tratar conteúdo como código para que pessoas e agentes pudessem pesquisar, alterar e publicar no mesmo repositório.",
      "sourceRelationship": "Post e artigo técnico do responsável pela migração, então integrante da Cursor. A fonte inclui método, código gerado para medir uso e números operacionais; a resposta do antigo CMS oferece um contraponto sobre trade-offs.",
      "implementation": [
        {
          "title": "Questionar a abstração",
          "detail": "A equipe identificou que o CMS havia tornado conteúdo mais difícil de alterar e separado produto, marketing e código.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Planejar com Opus",
          "detail": "O agente produziu um plano, fez perguntas e sugeriu usar a API existente para exportar o conteúdo.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Automatizar exportação",
          "detail": "Scripts buscaram dados, validaram a estrutura, converteram páginas para Markdown e moveram mídia para object storage.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Executar agentes por página",
          "detail": "A primeira passagem chegou a aproximadamente 80%; páginas incompletas receberam tarefas específicas de comparação com produção.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Revisar e consolidar",
          "detail": "O trabalho finalizou 67 commits com grande remoção de código e validação humana das diferenças.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Medir efeitos posteriores",
          "detail": "A mudança permitiu editar pelo celular, reunir produto e marketing no mesmo PR e cortar I/O externo durante builds.",
          "support": "Corroborado por fonte oficial"
        }
      ],
      "architecture": {
        "input": "Conteúdo do CMS, API de exportação, páginas existentes e arquivos de mídia.",
        "orchestration": "Agentes escrevem scripts, convertem dados, reconstroem páginas e enviam mídia para object storage.",
        "human": "O responsável planeja, compara páginas com produção, corrige os últimos 20% e aprova commits.",
        "output": "Site em Next.js/React com conteúdo em código e Markdown e mídia fora do CMS."
      },
      "metrics": [
        {
          "metric": "Prazo da migração",
          "before": "Estimativa de 1-2 semanas e possível agência",
          "after": "3 dias",
          "change": "Redução de pelo menos 40%",
          "period": "Um fim de semana prolongado",
          "basis": "Artigo técnico do responsável"
        },
        {
          "metric": "Custo dos agentes",
          "before": "Agência não orçada",
          "after": "US$ 260,32",
          "change": "Custo direto documentado",
          "period": "Toda a migração",
          "basis": "Script de uso criado para o projeto"
        },
        {
          "metric": "Execução",
          "before": "CMS, API e CDN externos",
          "after": "344 agent requests; 67 commits",
          "change": "+43 mil / −322 mil linhas",
          "period": "3 dias",
          "basis": "Estatísticas publicadas no artigo"
        },
        {
          "metric": "Build",
          "before": "Rede e CMS durante prerender",
          "after": "2× mais rápido",
          "change": "Tempo reduzido pela metade",
          "period": "Após migração",
          "basis": "Medição declarada no artigo"
        }
      ],
      "lessons": [
        "Agentes podem tornar código simples mais acessível que uma interface pesada para certos times.",
        "A primeira passagem automatiza volume; os últimos 20% ainda concentram julgamento e correção.",
        "Custos de abstração devem incluir CDN, API, build e dificuldade de alteração."
      ],
      "risks": [
        "A solução favorece equipes confortáveis com repositório e revisão por PR.",
        "Centenas de agentes ampliam a superfície de revisão e falhas silenciosas.",
        "O resultado vem da própria empresa que desenvolve a ferramenta usada."
      ],
      "editorialVerdict": "É o case mais bem documentado entre os 40 novos: identidade, processo, números, arquitetura e efeitos posteriores estão em uma fonte técnica primária.",
      "additionalSources": [
        {
          "label": "Artigo técnico completo da migração",
          "url": "https://leerob.com/agents"
        },
        {
          "label": "Contraponto do CMS sobre os trade-offs",
          "url": "https://www.sanity.io/blog/you-should-never-build-a-cms"
        }
      ]
    }
  },
  {
    "id": "noel-ceta-meta",
    "rank": 27,
    "title": "+23% no CTR",
    "company": "Noel Ceta SEO",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Marketing & conteúdo",
    "sector": "Agência de SEO",
    "impact": "Crescimento",
    "implementation_bucket": "4-6 meses",
    "evidence": "Case B",
    "score": 79,
    "result": "+23% no CTR",
    "result_context": "teste de descrições com IA em 500 páginas",
    "time": "6 meses de teste",
    "source_type": "Relato direto no X",
    "problem": "Escrever descrições manualmente em centenas de páginas consumia tempo e não garantia melhor taxa de clique.",
    "summary": "Noel Ceta afirma ter comparado descrições humanas e geradas por IA em 500 páginas durante seis meses. As páginas com descrições de IA teriam obtido CTR médio 23% maior e economizado mais de 20 horas de escrita.",
    "content": "Escrever descrições manualmente em centenas de páginas consumia tempo e não garantia melhor taxa de clique.",
    "flow": [
      "Descrições humanas e geradas por IA foram aplicadas em páginas comparáveis.",
      "A agência acompanhou o CTR ao longo de seis meses."
    ],
    "outcomes": [
      "Aumento médio divulgado de 23% no CTR.",
      "Mais de vinte horas de escrita poupadas."
    ],
    "controls": [],
    "tools": [
      {
        "name": "ChatGPT",
        "short": "CG",
        "tone": "#e8f7f2",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://x.com/noelcetaSEO/status/1995500669189386675",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/noelcetaSEO/status/1995500669189386675"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/noelcetaSEO"
      }
    ],
    "missing": "Distribuição dos grupos, origem do tráfego, significância, modelos usados e captura dos resultados.",
    "research": {
      "status": "Experimento documentado",
      "readTime": 6,
      "executiveSummary": "Noel Ceta afirma ter comparado descrições humanas e geradas por IA em 500 páginas durante seis meses. As páginas com descrições de IA teriam obtido CTR médio 23% maior e economizado mais de 20 horas de escrita.",
      "context": "Escrever centenas de meta descriptions era uma tarefa de alto volume, e qualidade de texto não garantia clique. O experimento tentou medir desempenho observado em busca, não apenas velocidade de produção.",
      "sourceRelationship": "Relato do fundador de uma agência de SEO com identidade verificável. A publicação informa tamanho e duração, mas não mostra grupos, consulta, dispositivo, significância ou exportação do Search Console.",
      "implementation": [
        {
          "title": "Selecionar 500 páginas",
          "detail": "O autor definiu um conjunto amplo de páginas para acompanhar durante seis meses.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Produzir duas abordagens",
          "detail": "Descrições escritas por pessoas e descrições geradas por IA foram aplicadas a páginas comparáveis.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Manter condições de comparação",
          "detail": "Uma leitura profissional exige controlar intenção de busca, posição, dispositivo, país e mudança de título; esses controles não foram divulgados.",
          "support": "Reconstrução editorial"
        },
        {
          "title": "Acompanhar CTR",
          "detail": "A taxa de clique foi observada ao longo do período e resumida como média para o grupo de IA.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Revisar qualidade e compliance",
          "detail": "Descrições devem ser revisadas para precisão, marca e promessas antes da publicação em escala.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Conteúdo e palavra-chave de cada página.",
        "orchestration": "ChatGPT gera descrições; o CMS publica; analytics de busca acompanha impressões e cliques.",
        "human": "Equipe define grupos, revisa o texto e interpreta diferenças de CTR.",
        "output": "Meta descriptions publicadas e série de CTR por página."
      },
      "metrics": [
        {
          "metric": "CTR médio",
          "before": "Grupo humano; valor absoluto não divulgado",
          "after": "Grupo IA",
          "change": "+23% em média",
          "period": "6 meses",
          "basis": "Resultado resumido pelo fundador"
        },
        {
          "metric": "Tempo de escrita",
          "before": "Produção manual em 500 páginas",
          "after": "Geração em escala com revisão",
          "change": "20+ horas poupadas",
          "period": "Projeto completo",
          "basis": "Estimativa do autor"
        }
      ],
      "lessons": [
        "Conteúdo gerado deve ser avaliado por comportamento real, não por preferência do redator.",
        "CTR só é comparável se posição, consulta e dispositivo forem controlados.",
        "Um ganho médio pode esconder páginas em que a IA piorou o resultado."
      ],
      "risks": [
        "Sem desenho experimental, exportação de dados ou significância estatística.",
        "O modelo e o processo de revisão não foram divulgados.",
        "Mudanças de ranking e snippet podem explicar parte da diferença."
      ],
      "editorialVerdict": "Amostra e duração são promissoras, mas o material público é insuficiente para validar causalidade. Deve ser lido como resultado declarado.",
      "additionalSources": [
        {
          "label": "Site da agência vinculada ao autor",
          "url": "https://apollodigital.io"
        }
      ]
    }
  },
  {
    "id": "trioseo-prompts",
    "rank": 28,
    "title": "10+ horas/semana poupadas",
    "company": "TrioSEO",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Marketing & conteúdo",
    "sector": "Agência de SEO",
    "impact": "Economia de tempo",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 73,
    "result": "10+ horas/semana poupadas",
    "result_context": "em estratégia, pesquisa e reaproveitamento de conteúdo",
    "time": "Uso recorrente; implantação não divulgada",
    "source_type": "Relato direto no X",
    "problem": "Estratégia, pesquisa competitiva, funis e reaproveitamento exigiam muitas tarefas manuais.",
    "summary": "Connor Gillivan, fundador da TrioSEO, usa um conjunto de vinte prompts para estratégia, SEO, e-mail, redes e geração de demanda. Ele estima mais de dez horas semanais poupadas, mas o post é um playbook, não um estudo de medição.",
    "content": "Estratégia, pesquisa competitiva, funis e reaproveitamento exigiam muitas tarefas manuais.",
    "flow": [
      "ChatGPT recebe contexto de negócio e prompts separados por etapa.",
      "A equipe revisa e adapta os materiais para SEO, e-mail e redes."
    ],
    "outcomes": [
      "Mais de dez horas semanais poupadas segundo o fundador.",
      "Um conjunto de vinte prompts cobre as rotinas principais."
    ],
    "controls": [],
    "tools": [
      {
        "name": "ChatGPT",
        "short": "CG",
        "tone": "#e8f7f2",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/new-trioseo.jpg",
    "image_alt": "Material de prompts publicado pelo fundador da TrioSEO",
    "media_kind": "imagem",
    "source_url": "https://x.com/ConnorGillivan/status/1962862566562037835",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/ConnorGillivan/status/1962862566562037835"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/ConnorGillivan"
      }
    ],
    "missing": "Baseline por tarefa, período, amostra, clientes afetados, qualidade e custo.",
    "research": {
      "status": "Fluxo recorrente",
      "readTime": 5,
      "executiveSummary": "Connor Gillivan, fundador da TrioSEO, usa um conjunto de vinte prompts para estratégia, SEO, e-mail, redes e geração de demanda. Ele estima mais de dez horas semanais poupadas, mas o post é um playbook, não um estudo de medição.",
      "context": "O fluxo consolida tarefas que se repetem em uma agência: pesquisa competitiva, clusters de palavras-chave, funis, e-mails e reaproveitamento. A eficiência depende de fornecer contexto e revisar cada saída.",
      "sourceRelationship": "Relato direto do fundador e identidade confirmada no site da TrioSEO. O site publica outros cases comerciais de SEO/GEO, mas não documenta o baseline das dez horas deste fluxo de prompts.",
      "implementation": [
        {
          "title": "Separar o trabalho por objetivo",
          "detail": "Os vinte prompts são agrupados em estratégia, SEO, e-mail, social, lead generation e perguntas de apoio.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Fornecer contexto do negócio",
          "detail": "Cada prompt exige persona, setor, oferta, URL ou texto de origem em vez de pedir conteúdo genérico.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Gerar a primeira estrutura",
          "detail": "ChatGPT produz clusters, outlines, sequências, hooks ou adaptações para cada canal.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Refinar em ciclos",
          "detail": "O fundador destaca que a qualidade depende de perguntas melhores e de continuar refinando.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Registrar o tempo por tarefa",
          "detail": "Para sustentar a economia semanal, a agência precisaria medir uma amostra antes e depois em cada categoria.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Contexto do cliente, persona, oferta, concorrentes e conteúdo existente.",
        "orchestration": "ChatGPT executa prompts especializados por canal e formato.",
        "human": "A equipe seleciona estratégia, valida pesquisa, adapta voz e aprova publicação.",
        "output": "Planos, clusters, outlines, e-mails, posts e materiais de geração de demanda."
      },
      "metrics": [
        {
          "metric": "Tempo semanal",
          "before": "Rotinas manuais em vários canais",
          "after": "Primeiras versões com ChatGPT",
          "change": "10+ horas poupadas",
          "period": "Por semana",
          "basis": "Estimativa do fundador"
        },
        {
          "metric": "Cobertura do playbook",
          "before": "Processos dispersos",
          "after": "20 prompts em 5 grupos",
          "change": "Padronização do trabalho",
          "period": "Uso recorrente",
          "basis": "Lista publicada pelo autor"
        }
      ],
      "lessons": [
        "Prompts organizados por decisão são mais úteis que uma biblioteca sem contexto.",
        "O ganho principal está na primeira versão; estratégia e julgamento continuam humanos.",
        "A agência deve separar tempo poupado de tempo gasto corrigindo material genérico."
      ],
      "risks": [
        "O post não mostra clientes, amostra, qualidade ou custo.",
        "Prompts públicos tendem a gerar resultados semelhantes entre concorrentes.",
        "A afirmação de dez horas não possui registro antes e depois."
      ],
      "editorialVerdict": "Bom playbook operacional com autor identificado, mas evidência fraca de resultado. Profissionalmente, é um relato de prática, não um case causal.",
      "additionalSources": [
        {
          "label": "Perfil do fundador no site da TrioSEO",
          "url": "https://trioseo.com/author/connor/"
        }
      ]
    }
  },
  {
    "id": "allie-miller-skill",
    "rank": 29,
    "title": "1 hora de configuração",
    "company": "Allie K. Miller",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Marketing & conteúdo",
    "sector": "Consultoria e educação em IA",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 72,
    "result": "1 hora de configuração",
    "result_context": "para poupar horas por semana em tarefas editoriais",
    "time": "1 hora",
    "source_type": "Relato direto no X",
    "problem": "Tarefas recorrentes como assuntos de newsletter e edição de e-mails repetiam as mesmas preferências.",
    "summary": "Allie K. Miller transformou uma conversa bem-sucedida em uma skill reutilizável. Em cerca de uma hora, Claude extraiu regras, preferências e formato para tarefas como assuntos de newsletter e edição de e-mails; a consultora estima horas semanais poupadas.",
    "content": "Tarefas recorrentes como assuntos de newsletter e edição de e-mails repetiam as mesmas preferências.",
    "flow": [
      "Claude entrevista a usuária sobre regras e exemplos.",
      "A conversa vira uma skill reutilizada nas próximas tarefas."
    ],
    "outcomes": [
      "Horas semanais poupadas segundo a consultora.",
      "Regras de voz e estrutura passam a ser aplicadas automaticamente."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude",
        "short": "CL",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://x.com/alliekmiller/status/2012215019346214949",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/alliekmiller/status/2012215019346214949"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/alliekmiller"
      }
    ],
    "missing": "Horas absolutas antes/depois, quantidade de tarefas, janela de medição, custo e amostras de qualidade.",
    "research": {
      "status": "Fluxo recorrente",
      "readTime": 6,
      "executiveSummary": "Allie K. Miller transformou uma conversa bem-sucedida em uma skill reutilizável. Em cerca de uma hora, Claude extraiu regras, preferências e formato para tarefas como assuntos de newsletter e edição de e-mails; a consultora estima horas semanais poupadas.",
      "context": "O desperdício vinha de reexplicar os mesmos critérios. A solução parte de um exemplo real aprovado, entrevista a especialista e abstrai o processo para novos conteúdos.",
      "sourceRelationship": "Relato direto de uma consultora identificada e com atividade pública verificável. A mecânica de skills é corroborada pela documentação do Claude; a economia de horas não tem série de medição.",
      "implementation": [
        {
          "title": "Escolher um exemplo aprovado",
          "detail": "A usuária abre uma conversa em que já concluiu bem uma tarefa recorrente.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Pedir abstração",
          "detail": "Claude recebe a instrução de generalizar aquele caso e fazer perguntas para descobrir regras reutilizáveis.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Responder às perguntas",
          "detail": "A especialista dita critérios de voz, estrutura, preferência e ordem de saída.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Converter em skill",
          "detail": "O sistema organiza as regras e a usuária usa o comando de copiar para Skills.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Acionar com um pedido curto",
          "detail": "Novas tarefas passam a herdar padrões sem reescrever todo o contexto.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Conversa de referência, exemplos aprovados e respostas da especialista.",
        "orchestration": "Claude abstrai regras, estrutura uma skill e a aplica quando a tarefa correspondente é solicitada.",
        "human": "A especialista escolhe a referência, responde perguntas e aprova cada nova saída.",
        "output": "Skill reutilizável e conteúdo em formato consistente."
      },
      "metrics": [
        {
          "metric": "Tempo de configuração",
          "before": "Reexplicação recorrente",
          "after": "Skill pronta",
          "change": "1 hora de investimento",
          "period": "Uma configuração",
          "basis": "Tempo declarado pela autora"
        },
        {
          "metric": "Tempo poupado",
          "before": "Horas semanais não quantificadas",
          "after": "Pedido curto com regras aplicadas",
          "change": "Horas por semana, sem valor absoluto",
          "period": "Uso recorrente",
          "basis": "Estimativa da autora"
        }
      ],
      "lessons": [
        "Começar de uma entrega aprovada reduz o risco de automatizar um padrão ruim.",
        "A entrevista transforma preferência tácita em regra explícita.",
        "Skills precisam ser atualizadas quando voz, público ou objetivo mudam."
      ],
      "risks": [
        "Regras rígidas podem repetir fórmulas e reduzir novidade.",
        "Não há horas absolutas, número de tarefas ou avaliação de qualidade.",
        "Exemplos podem conter dados sensíveis de clientes."
      ],
      "editorialVerdict": "Processo replicável e bem explicado. A evidência comprova a construção da skill, não a quantidade de horas economizadas.",
      "additionalSources": [
        {
          "label": "Perfil profissional e produtos da autora",
          "url": "https://www.alliekmiller.com/"
        },
        {
          "label": "Como skills funcionam no Claude",
          "url": "https://support.claude.com/en/articles/12512180-use-skills-in-claude"
        }
      ]
    }
  },
  {
    "id": "espressio-insights",
    "rank": 30,
    "title": "Horas → 1 minuto",
    "company": "Espressio AI / Lunar Strategy",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Marketing & conteúdo",
    "sector": "Agência de marketing",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 72,
    "result": "Horas → 1 minuto",
    "result_context": "auditoria de uso e otimização do Claude Code",
    "time": "1 minuto por relatório",
    "source_type": "Relato direto no X",
    "problem": "Revisar sessões e descobrir desperdícios, regras e automações exigia análise manual.",
    "summary": "O fundador da Espressio AI e da Lunar Strategy usa o comando /insights do Claude Code para transformar histórico de sessões em um relatório HTML com desperdícios, regras, skills, agentes, hooks e automações sugeridas. O relatório sai em cerca de um minuto.",
    "content": "Revisar sessões e descobrir desperdícios, regras e automações exigia análise manual.",
    "flow": [
      "O comando /insights lê as sessões do Claude Code.",
      "Um relatório HTML aponta desperdícios, skills, agentes e melhorias."
    ],
    "outcomes": [
      "Relatório gerado em cerca de um minuto.",
      "O fundador descreve economia de horas de otimização."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude Code",
        "short": "CC",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      }
    ],
    "image_path": "assets/images/cases/bussola/new-espressio.jpg",
    "image_alt": "Relatório de insights usado na Espressio AI",
    "media_kind": "imagem",
    "source_url": "https://x.com/shannholmberg/status/2030977153312117148",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/shannholmberg/status/2030977153312117148"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/shannholmberg"
      }
    ],
    "missing": "Horas exatas, frequência, ações executadas, impacto em clientes e custo.",
    "research": {
      "status": "Fluxo recorrente",
      "readTime": 5,
      "executiveSummary": "O fundador da Espressio AI e da Lunar Strategy usa o comando /insights do Claude Code para transformar histórico de sessões em um relatório HTML com desperdícios, regras, skills, agentes, hooks e automações sugeridas. O relatório sai em cerca de um minuto.",
      "context": "O problema era metatrabalho: revisar manualmente muitas sessões para descobrir padrões de desperdício e oportunidades de padronização. O comando usa o próprio histórico como corpus de melhoria.",
      "sourceRelationship": "Relato direto de um fundador identificado. O site oficial confirma que a equipe constrói sistemas para clientes e usa internamente o que vende; horas poupadas e ações decorrentes do relatório não foram publicadas.",
      "implementation": [
        {
          "title": "Acumular histórico de sessões",
          "detail": "O comando trabalha sobre o uso anterior do Claude Code, então depende de volume suficiente para identificar padrões.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Executar /insights",
          "detail": "Uma instrução inicia a análise agregada das sessões e gera um relatório local em HTML.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Classificar oportunidades",
          "detail": "A saída separa desperdícios, regras para CLAUDE.md, candidatos a skills, agentes, hooks e automações.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Priorizar por frequência e impacto",
          "detail": "O post não explica priorização. Uma equipe deve escolher mudanças recorrentes e mensuráveis antes de alterar o sistema.",
          "support": "Reconstrução editorial"
        },
        {
          "title": "Aplicar e medir",
          "detail": "O valor aparece somente depois de implementar recomendações e comparar custo, retrabalho e qualidade.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Histórico de sessões, padrões de uso e arquivos de configuração.",
        "orchestration": "Claude Code analisa recorrência e produz um relatório HTML de oportunidades.",
        "human": "A equipe valida as sugestões, escolhe o que virar regra ou skill e acompanha regressões.",
        "output": "Relatório de uso com ações de otimização priorizáveis."
      },
      "metrics": [
        {
          "metric": "Tempo de geração",
          "before": "Análise manual de várias sessões",
          "after": "1 minuto",
          "change": "Horas declaradas como poupadas",
          "period": "Por relatório",
          "basis": "Comparação do fundador"
        },
        {
          "metric": "Categorias analisadas",
          "before": "Revisão dispersa",
          "after": "8 grupos de recomendação",
          "change": "Estrutura padronizada",
          "period": "Cada relatório",
          "basis": "Itens listados no post"
        }
      ],
      "lessons": [
        "Logs de uso podem virar backlog de melhoria da própria operação de IA.",
        "Uma recomendação só é ganho quando é implementada e medida.",
        "Mudanças em regras e skills precisam de revisão porque afetam todas as sessões futuras."
      ],
      "risks": [
        "Históricos podem conter código, dados de cliente ou segredos.",
        "O comando pode sugerir otimizações que aumentam rigidez ou reduzem qualidade.",
        "Não há números antes/depois após aplicar as recomendações."
      ],
      "editorialVerdict": "Boa prática de observabilidade do trabalho com agentes. O case comprova geração rápida do relatório, ainda não o impacto das mudanças sugeridas.",
      "additionalSources": [
        {
          "label": "Site oficial da Espressio AI e identidade do fundador",
          "url": "https://www.lunarailab.com/"
        }
      ]
    }
  },
  {
    "id": "basis365-sops",
    "rank": 31,
    "title": "Horas poupadas por SOP",
    "company": "Basis365 Accounting",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Finanças & operações",
    "sector": "Contabilidade",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 71,
    "result": "Horas poupadas por SOP",
    "result_context": "vídeo vira procedimento operacional documentado",
    "time": "Fluxo aplicado a cada novo SOP",
    "source_type": "Relato direto no X",
    "problem": "Escrever procedimentos operacionais do zero consumia horas da equipe contábil.",
    "summary": "A Basis365 transforma gravações de tarefas em procedimentos operacionais: Loom registra a execução, ChatGPT reorganiza a transcrição com um roteiro próprio e Tettra publica o SOP. O cofundador relata economia de horas por documento.",
    "content": "Escrever procedimentos operacionais do zero consumia horas da equipe contábil.",
    "flow": [
      "Loom grava a execução e produz a transcrição.",
      "ChatGPT reescreve o material com um script; Tettra armazena o SOP."
    ],
    "outcomes": [
      "O cofundador relata economia de horas na documentação.",
      "O formato cria um padrão repetível para novos procedimentos."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Loom",
        "short": "LM",
        "tone": "#f0edff",
        "logo": "assets/images/cases/bussola-logos/loom.svg"
      },
      {
        "name": "ChatGPT",
        "short": "CG",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Tettra",
        "short": "TT",
        "tone": "#edf4ff",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://x.com/michaeltdoan/status/1866211264785187316",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/michaeltdoan/status/1866211264785187316"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/michaeltdoan"
      }
    ],
    "missing": "Tempo antes/depois, número de SOPs, implementação, qualidade, custo e imagem do fluxo.",
    "research": {
      "status": "Em produção",
      "readTime": 7,
      "executiveSummary": "A Basis365 transforma gravações de tarefas em procedimentos operacionais: Loom registra a execução, ChatGPT reorganiza a transcrição com um roteiro próprio e Tettra publica o SOP. O cofundador relata economia de horas por documento.",
      "context": "A empresa de contabilidade precisava padronizar a execução para clientes e manter procedimentos atualizados. Antes, o conhecimento ficava em documentos de 80 a 100 páginas, difíceis de pesquisar e republicar quando o processo mudava.",
      "sourceRelationship": "Relato direto do cofundador sobre o uso de ChatGPT, corroborado por um case da Tettra que identifica a Basis365, o problema anterior, a base pesquisável e a integração com Loom.",
      "implementation": [
        {
          "title": "Substituir o manual monolítico",
          "detail": "A empresa migrou de um documento longo em Word/PDF para uma base de conhecimento pesquisável e atualizável.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Gravar a tarefa real",
          "detail": "O responsável executa o procedimento enquanto grava um Loom, preservando ordem, decisões e detalhes de tela.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Extrair a transcrição",
          "detail": "A transcrição automática do Loom vira matéria-prima textual, evitando escrever o procedimento do zero.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Aplicar um roteiro no ChatGPT",
          "detail": "Um script interno orienta estrutura, linguagem e formatação; o cofundador pede correções quando necessário.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Publicar no Tettra",
          "detail": "O SOP final entra na base consultada pela equipe, com atualização mais simples que a republicação diária de PDFs.",
          "support": "Corroborado por fonte oficial"
        }
      ],
      "architecture": {
        "input": "Execução gravada de uma tarefa, áudio, tela e roteiro de documentação.",
        "orchestration": "Loom transcreve; ChatGPT estrutura; Tettra armazena e disponibiliza a versão atual.",
        "human": "O especialista demonstra a tarefa, corrige o texto e aprova o procedimento antes da equipe usar.",
        "output": "SOP pesquisável, versionável e associado à demonstração em vídeo."
      },
      "metrics": [
        {
          "metric": "Tempo por SOP",
          "before": "Horas de redação manual",
          "after": "Gravação, revisão e publicação",
          "change": "Horas poupadas, sem valor absoluto",
          "period": "Por novo procedimento",
          "basis": "Estimativa do cofundador"
        },
        {
          "metric": "Atualização",
          "before": "Republicar PDF de 80-100 páginas",
          "after": "Editar página na base",
          "change": "Ciclo descentralizado",
          "period": "Operação contínua",
          "basis": "Problema e solução documentados no case da Tettra"
        }
      ],
      "lessons": [
        "Gravar a tarefa captura conhecimento tácito que uma página em branco costuma perder.",
        "A IA deve estruturar a demonstração; o especialista continua responsável pela exatidão.",
        "Uma base pesquisável reduz o custo de atualização, não apenas o de criação."
      ],
      "risks": [
        "Transcrição pode errar valores, contas e termos técnicos.",
        "Procedimentos contábeis desatualizados criam risco de execução e compliance.",
        "Tempo antes e depois, número de SOPs e custo não foram publicados."
      ],
      "editorialVerdict": "Case bem sustentado por duas fontes e por contexto operacional real. Falta apenas a medição quantitativa do ganho de tempo e da adoção.",
      "additionalSources": [
        {
          "label": "Case da Basis365 publicado pela Tettra",
          "url": "https://tettra.com/case-study/basis-365/"
        }
      ]
    }
  },
  {
    "id": "standard-metrics-board",
    "rank": 32,
    "title": "Horas → minutos",
    "company": "Standard Metrics",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Finanças & operações",
    "sector": "Gestão de portfólio",
    "impact": "Economia de tempo",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 78,
    "result": "Horas → minutos",
    "result_context": "preparação de reuniões de conselho com um comando",
    "time": "Tempo de implementação não divulgado",
    "source_type": "Relato direto no X",
    "problem": "Investidores reuniam agenda, métricas das empresas e notas em sistemas separados.",
    "summary": "A Standard Metrics conecta Claude ao calendário, aos dados de portfólio e ao Notion. Um único pedido localiza as próximas reuniões, agrega as métricas de cada empresa, escreve um resumo e atualiza as notas de conselho.",
    "content": "Investidores reuniam agenda, métricas das empresas e notas em sistemas separados.",
    "flow": [
      "Claude consulta o Calendar e identifica as empresas da reunião.",
      "Standard Metrics agrega desempenho e atualiza o resumo no Notion."
    ],
    "outcomes": [
      "Preparação de conselho reduzida de horas para minutos.",
      "A saída fica registrada diretamente no espaço de trabalho."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude",
        "short": "CL",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      },
      {
        "name": "Google Calendar",
        "short": "GC",
        "tone": "#edf4ff",
        "logo": "assets/images/cases/bussola-logos/google-calendar.svg"
      },
      {
        "name": "Standard Metrics",
        "short": "SM",
        "tone": "#eef2ff",
        "logo": null
      },
      {
        "name": "Notion",
        "short": "NO",
        "tone": "#eff3f4",
        "logo": "assets/images/cases/bussola-logos/notion.svg"
      }
    ],
    "image_path": "assets/images/cases/bussola/new-standard-metrics.jpg",
    "image_alt": "Vídeo do fluxo entre Claude, Standard Metrics e Notion",
    "media_kind": "vídeo",
    "source_url": "https://x.com/jmelaskyriazi/status/1956028042616430872",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/jmelaskyriazi/status/1956028042616430872"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/jmelaskyriazi"
      }
    ],
    "missing": "Duração da implantação, número de reuniões, precisão, custo e comparação de qualidade.",
    "research": {
      "status": "Em produção",
      "readTime": 7,
      "executiveSummary": "A Standard Metrics conecta Claude ao calendário, aos dados de portfólio e ao Notion. Um único pedido localiza as próximas reuniões, agrega as métricas de cada empresa, escreve um resumo e atualiza as notas de conselho.",
      "context": "Preparar reuniões exigia alternar entre agenda, sistema financeiro e notas. O fluxo reduz a busca e a montagem, mas mantém o investidor responsável por interpretar a performance e decidir o que levar ao conselho.",
      "sourceRelationship": "Demonstração do fundador e tutorial oficial da própria Standard Metrics com ferramentas, prompt, vídeo e passos. A redução de horas para minutos é declarada pelo fornecedor e não acompanhada de amostra.",
      "implementation": [
        {
          "title": "Conectar o MCP",
          "detail": "A Standard Metrics disponibiliza um servidor MCP para clientes compatíveis e documenta a conexão com Claude.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Ler a agenda",
          "detail": "Claude consulta o Google Calendar e identifica quais empresas possuem reunião na semana seguinte.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Agregar dados do portfólio",
          "detail": "Para cada empresa, o agente busca desempenho, métricas e contexto dentro da Standard Metrics.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Escrever o resumo",
          "detail": "O modelo sintetiza os indicadores em um briefing orientado à reunião.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Atualizar a nota correta",
          "detail": "Quando solicitado, Claude grava o resumo no espaço correspondente do Notion.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Enriquecer com fontes opcionais",
          "detail": "O guia sugere decks anteriores, Granola ou Affinity para ampliar contexto, exigindo controles de acesso.",
          "support": "Corroborado por fonte oficial"
        }
      ],
      "architecture": {
        "input": "Agenda, empresas, métricas financeiras, notas anteriores e documentos autorizados.",
        "orchestration": "Claude usa conectores do Calendar, MCP da Standard Metrics e Notion para localizar, sintetizar e gravar.",
        "human": "O investidor valida números, interpreta desvios e ajusta a narrativa antes da reunião.",
        "output": "Resumo de performance e notas de conselho atualizadas."
      },
      "metrics": [
        {
          "metric": "Tempo de preparação",
          "before": "Horas",
          "after": "Minutos",
          "change": "Redução não quantificada",
          "period": "Por ciclo de reuniões",
          "basis": "Resultado declarado em tutorial oficial"
        },
        {
          "metric": "Sistemas consultados",
          "before": "Busca manual em ferramentas separadas",
          "after": "Calendar + Standard Metrics + Notion",
          "change": "3 fontes orquestradas",
          "period": "Por execução",
          "basis": "Fluxo demonstrado"
        }
      ],
      "lessons": [
        "MCP gera valor quando conecta dados estruturados à decisão, não apenas quando resume texto.",
        "A nota final deve preservar links para os dados que sustentam cada conclusão.",
        "Dados financeiros exigem permissões mínimas e revisão antes de chegar ao conselho."
      ],
      "risks": [
        "Resumo pode omitir um desvio material ou comparar períodos incorretos.",
        "Conectores ampliam o alcance de dados sensíveis.",
        "Prazo de implantação, amostra e precisão não foram divulgados."
      ],
      "editorialVerdict": "Fluxo profissional, reproduzível e documentado oficialmente. A automação é comprovada; o ganho de tempo ainda é uma estimativa do fornecedor.",
      "additionalSources": [
        {
          "label": "Tutorial oficial da preparação de conselho",
          "url": "https://standardmetrics.io/mcp-cookbook/streamline-board-meeting-preparation/"
        },
        {
          "label": "Guia oficial para conectar o MCP",
          "url": "https://intercom.help/standardmetrics/en/articles/12149705-connecting-standard-metrics-to-mcp-clients"
        }
      ]
    }
  },
  {
    "id": "buildprint-agency",
    "rank": 33,
    "title": "90% do trabalho implementado",
    "company": "Nocode Consulting / Buildprint",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Engenharia & produto",
    "sector": "Desenvolvimento no-code",
    "impact": "Escala operacional",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 77,
    "result": "90% do trabalho implementado",
    "result_context": "por Buildprint com revisão da equipe sênior",
    "time": "Implantação não divulgada",
    "source_type": "Relato direto no X",
    "problem": "Construir aplicativos complexos em Bubble exigia execução manual em grande parte do projeto.",
    "summary": "A Nocode Consulting afirma que 90% da implementação de seus aplicativos Bubble passa hoje por Buildprint, Claude Code e Codex, com orientação e revisão da equipe sênior. A ferramenta expõe banco, workflows, lógica e logs do Bubble aos agentes.",
    "content": "Construir aplicativos complexos em Bubble exigia execução manual em grande parte do projeto.",
    "flow": [
      "Buildprint fornece o contexto dos aplicativos Bubble.",
      "Claude Code e Codex implementam; profissionais seniores orientam e revisam."
    ],
    "outcomes": [
      "A agência atribui 90% da implementação ao novo fluxo.",
      "A revisão humana foi mantida como etapa obrigatória."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Buildprint",
        "short": "BP",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Bubble",
        "short": "BU",
        "tone": "#eef2ff",
        "logo": null
      },
      {
        "name": "Claude Code",
        "short": "CC",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      },
      {
        "name": "Codex",
        "short": "CX",
        "tone": "#e8f7f2",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/new-buildprint.jpg",
    "image_alt": "Imagem do fluxo Buildprint usado pela Nocode Consulting",
    "media_kind": "imagem",
    "source_url": "https://x.com/george_nqu/status/2073029855889793183",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/george_nqu/status/2073029855889793183"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/george_nqu"
      }
    ],
    "missing": "Período, amostra de projetos, horas, custos, defeitos e comparação de satisfação.",
    "research": {
      "status": "Em produção",
      "readTime": 7,
      "executiveSummary": "A Nocode Consulting afirma que 90% da implementação de seus aplicativos Bubble passa hoje por Buildprint, Claude Code e Codex, com orientação e revisão da equipe sênior. A ferramenta expõe banco, workflows, lógica e logs do Bubble aos agentes.",
      "context": "O obstáculo não era gerar código, mas dar ao agente contexto confiável sobre um aplicativo no-code complexo. Sem esse contexto, sugestões exigiam cópia manual de logs e podiam ignorar regras existentes.",
      "sourceRelationship": "Relato direto do fundador da agência. O produto, a empresa operadora, a arquitetura MCP, os agentes, logs, testes e controles são documentados oficialmente; o percentual de 90% não tem amostra publicada.",
      "implementation": [
        {
          "title": "Conectar o aplicativo Bubble",
          "detail": "Buildprint lê banco, workflows, lógica e observabilidade da aplicação por uma integração dedicada.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Expor contexto ao agente",
          "detail": "Claude Code ou Codex acessa o aplicativo por MCP, reduzindo cópia manual e respostas sem contexto.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Delegar a maior parte da implementação",
          "detail": "A agência afirma usar o sistema para aproximadamente 90% do trabalho de construção.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Executar mudanças delimitadas",
          "detail": "A plataforma descreve alterações com escopo, reversibilidade, logs e entendimento dos workflows existentes.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Manter revisão sênior",
          "detail": "Profissionais experientes orientam as tarefas e revisam o que os agentes implementam.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Aplicativo Bubble, banco, workflows, logs, requisitos e tarefa do cliente.",
        "orchestration": "Buildprint transforma o contexto em ferramentas MCP; Claude Code e Codex analisam e modificam.",
        "human": "Equipe sênior define escopo, revisa lógica, testa e aprova publicação.",
        "output": "Mudanças em aplicativos Bubble com rastreabilidade e contexto operacional."
      },
      "metrics": [
        {
          "metric": "Participação da automação",
          "before": "Implementação majoritariamente manual",
          "after": "90% atribuídos ao fluxo",
          "change": "Adoção ampla",
          "period": "Operação atual",
          "basis": "Percentual declarado pela agência"
        },
        {
          "metric": "Supervisão",
          "before": "Equipe executava e revisava",
          "after": "Agentes executam; equipe sênior orienta e revisa",
          "change": "Mudança de papel",
          "period": "Por projeto",
          "basis": "Processo descrito no post"
        }
      ],
      "lessons": [
        "Agentes precisam de modelo de dados, lógica e logs para trabalhar em sistemas existentes.",
        "A revisão sênior deve se concentrar em regra de negócio, segurança e regressão.",
        "Percentual de código gerado não substitui métricas de prazo, defeitos e satisfação."
      ],
      "risks": [
        "A ferramenta está em beta e seus próprios termos alertam para saídas incompletas.",
        "Acesso a banco e workflows exige permissões e rollback rigorosos.",
        "Não há amostra de projetos, horas, custo ou defeitos antes e depois."
      ],
      "editorialVerdict": "Arquitetura e controles são bem documentados. O resultado de 90% é uma medida de participação, não ainda uma prova de eficiência ou qualidade.",
      "additionalSources": [
        {
          "label": "Produto e arquitetura oficial do Buildprint",
          "url": "https://www.buildprint.ai/"
        },
        {
          "label": "Documentação de agentes, testes e segurança",
          "url": "https://docs.buildprint.ai/"
        },
        {
          "label": "Termos e limitações de saídas de IA",
          "url": "https://www.buildprint.ai/terms"
        }
      ]
    }
  },
  {
    "id": "ownerless-agent",
    "rank": 34,
    "title": "20+ horas/semana poupadas",
    "company": "Ownerless",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Finanças & operações",
    "sector": "Consultoria para serviços",
    "impact": "Economia de tempo",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 74,
    "result": "20+ horas/semana poupadas",
    "result_context": "por um agente que opera analytics, conteúdo e produto",
    "time": "Execução diária; implantação não divulgada",
    "source_type": "Relato direto no X",
    "problem": "Uma pessoa com emprego e três filhos mantinha analytics, conteúdo, desenvolvimento e briefing.",
    "summary": "Tim Shirley, fundador da Ownerless, descreve um agente que verifica analytics, pesquisa tendências, prepara e publica conteúdo, constrói features, abre pull requests e entrega um briefing diário. Ele estima mais de vinte horas semanais poupadas.",
    "content": "Uma pessoa com emprego e três filhos mantinha analytics, conteúdo, desenvolvimento e briefing.",
    "flow": [
      "O agente verifica analytics e tendências todas as manhãs.",
      "Também publica rascunhos, abre pull requests e envia um briefing diário."
    ],
    "outcomes": [
      "Mais de vinte horas semanais poupadas segundo o fundador.",
      "Custo descrito como inferior a uma assinatura de streaming."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Agente próprio",
        "short": "AI",
        "tone": "#e8edff",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://x.com/tshirley/status/2024469891193995284",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/tshirley/status/2024469891193995284"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/tshirley"
      },
      {
        "label": "Produto ou site relacionado",
        "url": "https://ownerless.co"
      }
    ],
    "missing": "Modelo, integrações, custo exato, data de implantação, logs e material visual público.",
    "research": {
      "status": "Fluxo recorrente",
      "readTime": 6,
      "executiveSummary": "Tim Shirley, fundador da Ownerless, descreve um agente que verifica analytics, pesquisa tendências, prepara e publica conteúdo, constrói features, abre pull requests e entrega um briefing diário. Ele estima mais de vinte horas semanais poupadas.",
      "context": "A restrição era pessoal e operacional: uma pessoa com emprego e três filhos mantinha várias funções de um negócio. O agente não substitui só uma tarefa; ele organiza uma fila assíncrona para que o fundador revise quando estiver disponível.",
      "sourceRelationship": "Relato direto do fundador. O site oficial confirma a consultoria e a especialização em retirar dependência do dono com automação cognitiva; stack, logs, custo e métricas do agente não são públicos.",
      "implementation": [
        {
          "title": "Executar uma rotina matinal",
          "detail": "O agente consulta analytics e tendências antes de o fundador iniciar o dia.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Preparar conteúdo",
          "detail": "Posts são escritos e publicados dentro das regras definidas pelo operador.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Trabalhar no produto",
          "detail": "Features são construídas em segundo plano e entregues como pull requests para revisão.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Consolidar um briefing",
          "detail": "Clima, tarefas e temas do nicho são reunidos em uma comunicação diária.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Criar limites de autonomia",
          "detail": "Publicação, código e acesso a analytics exigem permissões separadas, logs e aprovação proporcional ao risco.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Analytics, backlog, tendências, tarefas e regras do negócio.",
        "orchestration": "Agente agendado executa coleta, escrita e tarefas de produto durante a noite.",
        "human": "O fundador define prioridades e revisa especialmente pull requests e decisões externas.",
        "output": "Conteúdo, PRs, análises e briefing diário."
      },
      "metrics": [
        {
          "metric": "Tempo semanal",
          "before": "Múltiplas tarefas manuais",
          "after": "Agente com revisão assíncrona",
          "change": "20+ horas poupadas",
          "period": "Por semana",
          "basis": "Estimativa do fundador"
        },
        {
          "metric": "Custo",
          "before": "Não divulgado",
          "after": "Menos que uma assinatura de streaming",
          "change": "Valor exato ausente",
          "period": "Mensal",
          "basis": "Comparação qualitativa do fundador"
        }
      ],
      "lessons": [
        "Execução noturna gera valor quando a saída espera revisão em uma fila clara.",
        "Uma única automação pode servir operações, marketing e produto se as permissões forem separadas.",
        "A métrica deve incluir tempo de revisão e correção do fundador."
      ],
      "risks": [
        "Stack, permissões, logs e data de implantação não foram divulgados.",
        "Publicação automática e mudanças de código têm riscos externos distintos.",
        "O ganho de vinte horas não possui diário de tempo ou amostra."
      ],
      "editorialVerdict": "Boa descrição de um modelo operacional assíncrono, mas a evidência é inteiramente auto-relatada e sem demonstração pública.",
      "additionalSources": [
        {
          "label": "Site oficial da Ownerless e método de trabalho",
          "url": "https://ownerless.co/"
        }
      ]
    }
  },
  {
    "id": "incvangal-crm",
    "rank": 35,
    "title": "US$ 600/mês poupados",
    "company": "IncVangal",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Finanças & operações",
    "sector": "Private equity",
    "impact": "Redução de custo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 82,
    "result": "US$ 600/mês poupados",
    "result_context": "CRM próprio substituiu o HubSpot em uma equipe abaixo de 100",
    "time": "7 meses em operação",
    "source_type": "Relato direto no X",
    "problem": "O CRM contratado era mais complexo que o necessário para um processo de aquisições muito específico.",
    "summary": "Uma empresa de private equity com menos de cem pessoas substituiu seu uso limitado do HubSpot por um CRM gerado com Claude. Sete meses depois, o responsável relata pouca manutenção, uso em 21 aquisições e economia de aproximadamente US$ 600 por mês.",
    "content": "O CRM contratado era mais complexo que o necessário para um processo de aquisições muito específico.",
    "flow": [
      "Claude gerou um aplicativo de CRM ajustado ao processo do fundo.",
      "O sistema atende 21 aquisições e substitui também parte do Confluence."
    ],
    "outcomes": [
      "Economia declarada de aproximadamente US$ 600 por mês.",
      "Pouca manutenção foi necessária ao longo de sete meses."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude",
        "short": "CL",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      },
      {
        "name": "HubSpot",
        "short": "HS",
        "tone": "#fff0e7",
        "logo": "assets/images/cases/bussola-logos/hubspot.svg"
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://x.com/mukund/status/2042371378272428261",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/mukund/status/2042371378272428261"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/mukund"
      }
    ],
    "missing": "Tempo e custo de construção, segurança, usuários ativos, falhas e prova das assinaturas canceladas.",
    "research": {
      "status": "Em produção",
      "readTime": 6,
      "executiveSummary": "Uma empresa de private equity com menos de cem pessoas substituiu seu uso limitado do HubSpot por um CRM gerado com Claude. Sete meses depois, o responsável relata pouca manutenção, uso em 21 aquisições e economia de aproximadamente US$ 600 por mês.",
      "context": "O CRM comercial era mais amplo e rígido do que o processo específico de aquisições exigia. A decisão de construir só fez sentido porque o uso anterior era limitado e a empresa não precisava da maior parte dos recursos do produto.",
      "sourceRelationship": "Relato direto de uma liderança da organização, mas o post não identifica claramente a razão social nem fornece URL do CRM. A transparência sobre limites e possível falta de escala fortalece o relato.",
      "implementation": [
        {
          "title": "Delimitar o uso real",
          "detail": "A equipe reconheceu que usava uma parcela pequena do HubSpot e tinha um processo de CRM muito específico.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Descrever o processo ao Claude",
          "detail": "O aplicativo foi gerado sob medida para os campos e movimentos de aquisição necessários.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Migrar para a ferramenta própria",
          "detail": "O novo CRM substituiu a assinatura e também parte do uso de Confluence.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Operar por sete meses",
          "detail": "A empresa informa que quase não precisou alterar ou atualizar o sistema nesse período.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Registrar o limite de escala",
          "detail": "O responsável admite que a solução pode não funcionar se o portfólio chegar a 50 aquisições; atualmente são 21.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Registros de aquisição, campos próprios e etapas do processo do fundo.",
        "orchestration": "Aplicativo gerado com Claude organiza somente as funções necessárias do CRM.",
        "human": "Equipe atualiza negociações, valida dados e decide quando a solução deixa de atender a escala.",
        "output": "CRM customizado e documentação interna substituindo parte de dois SaaS."
      },
      "metrics": [
        {
          "metric": "Economia mensal",
          "before": "Assinaturas anteriores",
          "after": "Aplicativo próprio",
          "change": "≈ US$ 600 por mês",
          "period": "7 meses em operação",
          "basis": "Estimativa da liderança"
        },
        {
          "metric": "Escala atual",
          "before": "Processo no HubSpot",
          "after": "21 aquisições no CRM próprio",
          "change": "Aderente ao uso atual",
          "period": "Operação atual",
          "basis": "Quantidade declarada no post"
        }
      ],
      "lessons": [
        "Build versus buy depende do escopo realmente usado, não da lista total de recursos do SaaS.",
        "Declarar o limite esperado de escala torna o case mais útil para decisão.",
        "Economia de licença precisa incluir manutenção, segurança e custo de migração."
      ],
      "risks": [
        "Tempo, custo de construção e horas de manutenção não foram informados.",
        "CRM próprio pode falhar em permissões, auditoria, backup e integração.",
        "Identidade da empresa e prova das assinaturas canceladas são incompletas."
      ],
      "editorialVerdict": "Relato equilibrado e com sete meses de operação, mas sem artefato público ou identidade empresarial suficientemente comprovada."
    }
  },
  {
    "id": "amigov-delivery",
    "rank": 36,
    "title": "2 meses → 2 semanas",
    "company": "Amigov AI",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Engenharia & produto",
    "sector": "Software financeiro",
    "impact": "Escala operacional",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 78,
    "result": "2 meses → 2 semanas",
    "result_context": "mesmo volume de desenvolvimento, segundo o fundador",
    "time": "14 dias de uso",
    "source_type": "Relato direto no X",
    "problem": "O fluxo anterior no Cursor quebrava código e alongava a implementação de novas funções.",
    "summary": "O fundador da Amigov AI relata que, em duas semanas com Claude Code dentro do Cursor, entregou o mesmo volume que havia produzido em dois meses usando apenas o fluxo anterior. O ganho declarado é de 4×.",
    "content": "O fluxo anterior no Cursor quebrava código e alongava a implementação de novas funções.",
    "flow": [
      "Claude Code foi instalado dentro do fluxo do Cursor.",
      "O fundador passou a delegar mudanças com o contexto do projeto."
    ],
    "outcomes": [
      "Produção de duas semanas comparada a dois meses anteriores.",
      "Ganho divulgado de aproximadamente 4×."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude Code",
        "short": "CC",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      },
      {
        "name": "Cursor",
        "short": "CU",
        "tone": "#eef0f4",
        "logo": "assets/images/cases/bussola-logos/cursor.svg"
      }
    ],
    "image_path": "assets/images/cases/bussola/new-amigov.jpg",
    "image_alt": "Vídeo do fluxo de desenvolvimento da Amigov AI",
    "media_kind": "vídeo",
    "source_url": "https://x.com/Amigov_AI/status/1937418167887843688",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/Amigov_AI/status/1937418167887843688"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/Amigov_AI"
      }
    ],
    "missing": "Linhas, features, qualidade, custos, horas e base comparável entre os períodos.",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "O fundador da Amigov AI relata que, em duas semanas com Claude Code dentro do Cursor, entregou o mesmo volume que havia produzido em dois meses usando apenas o fluxo anterior. O ganho declarado é de 4×.",
      "context": "O problema percebido era qualidade de execução: mudanças quebravam código ou adicionavam complexidade. A nova configuração mantém o editor, mas delega tarefas com mais contexto ao Claude Code.",
      "sourceRelationship": "Relato publicado pelo perfil oficial do produto. Há mídia do uso, mas nenhuma lista de features, commits, defeitos ou comparação de horas entre os dois períodos.",
      "implementation": [
        {
          "title": "Adicionar Claude Code ao ambiente",
          "detail": "A ferramenta foi instalada dentro do fluxo já usado no Cursor, evitando trocar o repositório e o editor.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Delegar mudanças com contexto",
          "detail": "O agente passa a ler o projeto e executar tarefas maiores do que sugestões de autocomplete.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Limitar sobre-engenharia",
          "detail": "O autor afirma que o novo fluxo não quebra nem complica o código, mas não publica as instruções ou critérios usados.",
          "support": "Reconstrução editorial"
        },
        {
          "title": "Comparar dois períodos",
          "detail": "Duas semanas recentes foram comparadas ao volume de dois meses no fluxo anterior.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Verificar produção equivalente",
          "detail": "Uma comparação profissional precisa normalizar complexidade, horas trabalhadas, testes e bugs.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Repositório, tarefa, contexto do projeto e instruções do fundador.",
        "orchestration": "Claude Code executa mudanças dentro do ambiente Cursor.",
        "human": "O fundador escolhe tarefas, revisa o diff e aceita ou corrige a implementação.",
        "output": "Features e alterações integradas ao produto Amigov AI."
      },
      "metrics": [
        {
          "metric": "Volume de desenvolvimento",
          "before": "2 meses no fluxo anterior",
          "after": "2 semanas com Claude Code",
          "change": "≈4×",
          "period": "14 dias versus 2 meses",
          "basis": "Comparação subjetiva do fundador"
        },
        {
          "metric": "Qualidade",
          "before": "Código quebrado e sobre-engenharia, segundo o autor",
          "after": "Problemas descritos como eliminados",
          "change": "Sem medição",
          "period": "2 semanas",
          "basis": "Percepção do fundador"
        }
      ],
      "lessons": [
        "Integrar o agente ao fluxo existente reduz custo de adoção.",
        "Volume entregue precisa ser acompanhado de bugs e complexidade.",
        "Comparações curtas sofrem com diferenças de tarefa e efeito de novidade."
      ],
      "risks": [
        "Ausência de features, commits, horas e taxa de defeitos.",
        "Períodos comparados podem conter trabalho de complexidade diferente.",
        "Duas semanas ainda não demonstram manutenção ou estabilidade."
      ],
      "editorialVerdict": "Sinal forte de ganho percebido, mas evidência insuficiente para sustentar 4× como produtividade comparável."
    }
  },
  {
    "id": "scheemun-studio",
    "rank": 37,
    "title": "US$ 20 mil em 12 dias",
    "company": "Scheemun Micro-SaaS",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Engenharia & produto",
    "sector": "Estúdio de micro-SaaS",
    "impact": "Crescimento",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 79,
    "result": "US$ 20 mil em 12 dias",
    "result_context": "trabalho para clientes, MVP e várias features entregues",
    "time": "12 dias",
    "source_type": "Relato direto no X",
    "problem": "Um estúdio solo precisava avançar vários produtos e clientes em paralelo.",
    "summary": "Em doze dias, o fundador de um estúdio de micro-SaaS relata ter entregue um MVP, um boilerplate multitenant, features em dois produtos, melhorias de infraestrutura e US$ 20 mil em trabalho para clientes usando Cursor.",
    "content": "Um estúdio solo precisava avançar vários produtos e clientes em paralelo.",
    "flow": [
      "Cursor CLI trabalha em cada projeto no servidor de desenvolvimento.",
      "O fundador revisa MVP, boilerplate e features de produtos existentes."
    ],
    "outcomes": [
      "US$ 20 mil em trabalho de clientes divulgado no período.",
      "Um MVP, um boilerplate e várias features entregues."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Cursor",
        "short": "CU",
        "tone": "#eef0f4",
        "logo": "assets/images/cases/bussola-logos/cursor.svg"
      }
    ],
    "image_path": "assets/images/cases/bussola/new-scheemun.jpg",
    "image_alt": "Painel de uso do Cursor publicado pelo estúdio Scheemun",
    "media_kind": "imagem",
    "source_url": "https://x.com/scheemunai/status/1967625233860345965",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/scheemunai/status/1967625233860345965"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/scheemunai"
      }
    ],
    "missing": "Receita recebida versus contratada, horas, custos do Cursor, bugs e comparação com período anterior.",
    "research": {
      "status": "Piloto em produção",
      "readTime": 6,
      "executiveSummary": "Em doze dias, o fundador de um estúdio de micro-SaaS relata ter entregue um MVP, um boilerplate multitenant, features em dois produtos, melhorias de infraestrutura e US$ 20 mil em trabalho para clientes usando Cursor.",
      "context": "O desafio era avançar produtos próprios e projetos de clientes em paralelo como operador solo. A configuração leva o Cursor CLI para o servidor de desenvolvimento e permite trabalhar em vários repositórios.",
      "sourceRelationship": "Relato em primeira pessoa com captura do gasto e lista do que foi entregue. Produtos são nomeados, mas receita, contratos, custo total, horas e qualidade não aparecem em fontes complementares.",
      "implementation": [
        {
          "title": "Preparar o servidor de desenvolvimento",
          "detail": "O ambiente foi atualizado para permitir Cursor CLI em todos os projetos.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Construir um MVP",
          "detail": "Um SaaS de planejamento e geração de ativos para redes sociais foi entregue no período.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Criar base multitenant",
          "detail": "Um boilerplate reutilizável foi produzido para reduzir configuração em projetos futuros.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Evoluir produtos existentes",
          "detail": "Recapio e OnePersonHealth receberam várias features no mesmo ciclo.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Entregar trabalho de clientes",
          "detail": "O fundador atribui US$ 20 mil em trabalho ao conjunto produzido nos doze dias.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Backlogs de produtos próprios, requisitos de clientes e repositórios no servidor.",
        "orchestration": "Cursor CLI executa tarefas em múltiplos projetos com contexto de cada código.",
        "human": "O fundador prioriza, revisa, testa, conversa com clientes e aceita entregas.",
        "output": "MVP, boilerplate, features e entregas comerciais."
      },
      "metrics": [
        {
          "metric": "Valor de trabalho",
          "before": "Não divulgado",
          "after": "US$ 20 mil",
          "change": "Valor entregue ou contratado",
          "period": "12 dias",
          "basis": "Relato do fundador; recebimento não confirmado"
        },
        {
          "metric": "Escopo entregue",
          "before": "Backlogs abertos",
          "after": "1 MVP, 1 boilerplate e features em 2 produtos",
          "change": "Vários projetos no mesmo ciclo",
          "period": "12 dias",
          "basis": "Lista publicada pelo fundador"
        }
      ],
      "lessons": [
        "Boilerplates transformam uma entrega rápida em capacidade reutilizável.",
        "Trabalhar em paralelo exige separar contexto e testes por projeto.",
        "Valor faturado, recebido e esforço poupado são métricas diferentes."
      ],
      "risks": [
        "Não há contratos, pagamentos ou comparação com período anterior.",
        "O post afirma qualidade alta sem evidência de testes ou defeitos.",
        "Operação paralela aumenta risco de contexto cruzado e regressões."
      ],
      "editorialVerdict": "Boa fotografia de volume de entrega, ainda insuficiente para provar receita líquida ou qualidade."
    }
  },
  {
    "id": "arango-ai-film",
    "rank": 38,
    "title": "US$ 200 mil e 3 semanas poupados",
    "company": "Arango Raw Films",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Produção especializada",
    "sector": "Cinema e produção audiovisual",
    "impact": "Redução de custo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 83,
    "result": "US$ 200 mil e 3 semanas poupados",
    "result_context": "curta produzido para o desafio Gen48",
    "time": "Menos de 48 horas",
    "source_type": "Relato direto no X",
    "problem": "Uma produção tradicional comparável exigiria equipe, semanas de trabalho e orçamento elevado.",
    "summary": "Alejandro Arango produziu um curta para o desafio Gen48 em menos de 48 horas usando Midjourney, Photoshop, Runway, Suno, ElevenLabs e Topaz. Ele estima ter evitado US$ 200 mil e três semanas de produção tradicional.",
    "content": "Uma produção tradicional comparável exigiria equipe, semanas de trabalho e orçamento elevado.",
    "flow": [
      "Midjourney e Photoshop criam os quadros visuais.",
      "Runway, Suno, ElevenLabs e Topaz animam, narram, sonorizam e finalizam."
    ],
    "outcomes": [
      "Filme concluído em menos de 48 horas.",
      "Economia estimada de US$ 200 mil e três semanas."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Midjourney",
        "short": "MJ",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Adobe Photoshop",
        "short": "PS",
        "tone": "#eaf2ff",
        "logo": null
      },
      {
        "name": "Runway",
        "short": "RW",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Suno",
        "short": "SU",
        "tone": "#fff0f4",
        "logo": "assets/images/cases/bussola-logos/suno.svg"
      },
      {
        "name": "ElevenLabs",
        "short": "EL",
        "tone": "#eff3f4",
        "logo": "assets/images/cases/bussola-logos/elevenlabs.svg"
      },
      {
        "name": "Topaz Labs",
        "short": "TZ",
        "tone": "#eef7e8",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/new-arango.jpg",
    "image_alt": "Trecho do filme produzido por Arango Raw com ferramentas de IA",
    "media_kind": "vídeo",
    "source_url": "https://x.com/arangoraw/status/1835195154481000535",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/arangoraw/status/1835195154481000535"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/arangoraw"
      }
    ],
    "missing": "Orçamento de referência, horas, equipe comparável, custos das ferramentas e critérios de qualidade.",
    "research": {
      "status": "Experimento documentado",
      "readTime": 7,
      "executiveSummary": "Alejandro Arango produziu um curta para o desafio Gen48 em menos de 48 horas usando Midjourney, Photoshop, Runway, Suno, ElevenLabs e Topaz. Ele estima ter evitado US$ 200 mil e três semanas de produção tradicional.",
      "context": "O projeto comprimiu funções de concept art, composição, animação, voz, música e finalização em uma cadeia de ferramentas. O curta e a janela do desafio são verificáveis; a economia é um orçamento contrafactual.",
      "sourceRelationship": "Relato direto do cineasta, acompanhado do filme final publicado no YouTube. As ferramentas e o prazo são identificados, mas não há orçamento tradicional equivalente, equipe comparável ou registro de custos.",
      "implementation": [
        {
          "title": "Desenvolver a história",
          "detail": "O criador definiu uma narrativa de vida para o desafio com prazo inferior a 48 horas.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Criar quadros e composição",
          "detail": "Midjourney gerou material visual e Photoshop foi usado para preparar e corrigir os quadros.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Animar as cenas",
          "detail": "Runway converteu imagens e instruções em sequências de vídeo.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Produzir som e voz",
          "detail": "Suno e ElevenLabs foram usados para música, voz ou elementos sonoros.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Finalizar a imagem",
          "detail": "Topaz apoiou o acabamento e a versão final foi publicada no canal do autor.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Roteiro, referências visuais, prompts, voz e direção criativa.",
        "orchestration": "Ferramentas especializadas geram e transformam ativos por etapa da produção.",
        "human": "O cineasta dirige, seleciona takes, corrige continuidade, monta e aprova o filme.",
        "output": "Curta finalizado e publicado em resolução completa."
      },
      "metrics": [
        {
          "metric": "Prazo",
          "before": "Estimativa tradicional de 3 semanas adicionais",
          "after": "Menos de 48 horas",
          "change": "≈3 semanas evitadas",
          "period": "Desafio Gen48",
          "basis": "Comparação estimada pelo criador"
        },
        {
          "metric": "Orçamento evitado",
          "before": "Produção comparável estimada em US$ 200 mil",
          "after": "Custos das ferramentas não divulgados",
          "change": "Até US$ 200 mil estimados",
          "period": "Um curta",
          "basis": "Contrafactual do criador, sem orçamento aberto"
        }
      ],
      "lessons": [
        "A cadeia combina ferramentas especializadas; nenhuma produz o filme inteiro sozinha.",
        "Direção e seleção humana são o mecanismo de consistência entre saídas.",
        "Economia estimada deve usar orçamento e escopo comparáveis."
      ],
      "risks": [
        "Direitos de imagem, voz, música e dados de treinamento.",
        "Continuidade visual e qualidade podem exigir muitas tentativas não contabilizadas.",
        "US$ 200 mil e três semanas não têm orçamento ou cronograma de referência."
      ],
      "editorialVerdict": "A execução e o produto final são verificáveis. A economia financeira é uma estimativa promocional e deve ser lida como tal.",
      "additionalSources": [
        {
          "label": "Filme completo publicado pelo criador",
          "url": "https://youtu.be/QcNlhMnAUYw"
        }
      ]
    }
  },
  {
    "id": "activate-talent-software",
    "rank": 39,
    "title": "US$ 100 mil/ano poupados",
    "company": "Activate Talent",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Finanças & operações",
    "sector": "Recrutamento",
    "impact": "Redução de custo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 88,
    "result": "US$ 100 mil/ano poupados",
    "result_context": "ATS e funções de CRM reconstruídos internamente",
    "time": "4 semanas",
    "source_type": "Relato direto no X",
    "problem": "A empresa pagava por ATS, funções de HubSpot e outros softwares que não se ajustavam ao processo.",
    "summary": "A chefe de gabinete da Activate Talent, sem experiência prévia em programação, usou Claude Code para reconstruir o ATS, funções centrais do HubSpot e agentes internos em quatro semanas. O CEO estima US$ 100 mil por ano em software evitado.",
    "content": "A empresa pagava por ATS, funções de HubSpot e outros softwares que não se ajustavam ao processo.",
    "flow": [
      "A chefe de gabinete, sem experiência prévia em programação, usa Claude Code.",
      "Ela reconstrói ATS, partes do HubSpot e agentes internos."
    ],
    "outcomes": [
      "Economia anual divulgada de US$ 100 mil.",
      "Conjunto de sistemas concluído em quatro semanas."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude Code",
        "short": "CC",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      },
      {
        "name": "HubSpot",
        "short": "HS",
        "tone": "#fff0e7",
        "logo": "assets/images/cases/bussola-logos/hubspot.svg"
      }
    ],
    "image_path": "assets/images/cases/bussola/new-activate-talent.jpg",
    "image_alt": "Vídeo sobre os sistemas reconstruídos na Activate Talent",
    "media_kind": "vídeo",
    "source_url": "https://x.com/Jaredorkin/status/2063370072257888408",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/Jaredorkin/status/2063370072257888408"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/Jaredorkin"
      }
    ],
    "missing": "Lista de contratos cancelados, custo de trabalho, segurança, manutenção e comparação funcional.",
    "research": {
      "status": "Em produção",
      "readTime": 6,
      "executiveSummary": "A chefe de gabinete da Activate Talent, sem experiência prévia em programação, usou Claude Code para reconstruir o ATS, funções centrais do HubSpot e agentes internos em quatro semanas. O CEO estima US$ 100 mil por ano em software evitado.",
      "context": "A empresa de recrutamento dependia de sistemas genéricos para seleção e CRM. O caso combina conhecimento operacional de uma pessoa não técnica com um agente capaz de transformar regras do processo em software.",
      "sourceRelationship": "Relato direto do CEO e empresa verificável. O site confirma a operação de recrutamento; contratos cancelados, funcionalidades, segurança e cálculo dos US$ 100 mil não foram publicados.",
      "implementation": [
        {
          "title": "Dar acesso à operadora do processo",
          "detail": "A chefe de gabinete recebeu Claude Code mesmo sem histórico de programação.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Reconstruir o ATS",
          "detail": "O sistema de acompanhamento de candidatos foi substituído por uma aplicação interna.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Recriar funções essenciais do CRM",
          "detail": "Somente os recursos centrais do HubSpot necessários ao processo foram implementados.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Adicionar agentes internos",
          "detail": "Automações específicas foram construídas sobre o novo conjunto de sistemas.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Validar antes da migração final",
          "detail": "O post não descreve dados, permissões ou testes. Um ATS exige validação de acesso, histórico e compliance antes de desligar o fornecedor.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Processos de recrutamento, registros de candidatos, etapas e regras de CRM.",
        "orchestration": "Claude Code gera aplicações e agentes a partir das instruções da chefe de gabinete.",
        "human": "A operadora traduz o processo, testa o uso diário e decide o que precisa ser corrigido.",
        "output": "ATS próprio, funções de CRM e agentes internos."
      },
      "metrics": [
        {
          "metric": "Custo anual de software",
          "before": "Stack anterior; contratos não discriminados",
          "after": "Sistemas internos",
          "change": "US$ 100 mil por ano estimados",
          "period": "Projeção anual",
          "basis": "Cálculo divulgado pelo CEO"
        },
        {
          "metric": "Prazo",
          "before": "Sistemas contratados",
          "after": "Conjunto reconstruído",
          "change": "4 semanas",
          "period": "Implantação inicial",
          "basis": "Prazo declarado pelo CEO"
        }
      ],
      "lessons": [
        "Conhecimento do processo pode ser mais valioso que experiência prévia em código para especificar uma ferramenta interna.",
        "Recriar somente funções usadas reduz escopo, mas aumenta responsabilidade de manutenção.",
        "Economia anual deve descontar trabalho, hospedagem, suporte, segurança e evolução."
      ],
      "risks": [
        "ATS contém dados pessoais e decisões de contratação de alto impacto.",
        "Não há lista de sistemas cancelados, testes, auditoria ou custo interno.",
        "Quatro semanas não demonstram manutenção de longo prazo."
      ],
      "editorialVerdict": "Empresa, responsável, prazo e objetivo estão claros. O cálculo de US$ 100 mil e a equivalência funcional ainda precisam de documentação.",
      "additionalSources": [
        {
          "label": "Site oficial e operação da Activate Talent",
          "url": "https://www.activatetalent.com/"
        }
      ]
    }
  },
  {
    "id": "ignyt-client-portal",
    "rank": 40,
    "title": "US$ 200/mês eliminados",
    "company": "Ignyt Labs",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Engenharia & produto",
    "sector": "Desenvolvimento de MVPs",
    "impact": "Redução de custo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 85,
    "result": "US$ 200/mês eliminados",
    "result_context": "portal próprio construído em menos de um dia",
    "time": "Menos de 1 dia",
    "source_type": "Relato direto no X",
    "problem": "A agência pagava por um SaaS de portal de clientes que não precisava manter como dependência.",
    "summary": "A Ignyt Labs substituiu um portal de clientes de US$ 200 por mês por uma aplicação própria construída em menos de um dia. Claude apoiou o plano; Lovable implementou autenticação Google, Stripe, funções de IA, banco com RLS e publicação.",
    "content": "A agência pagava por um SaaS de portal de clientes que não precisava manter como dependência.",
    "flow": [
      "Claude planeja autenticação, pagamentos, IA e banco de dados.",
      "Lovable implementa e publica o portal com referências de design."
    ],
    "outcomes": [
      "Portal completo publicado antes do fim do dia.",
      "Assinatura mensal de US$ 200 substituída."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude",
        "short": "CL",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      },
      {
        "name": "Lovable",
        "short": "LO",
        "tone": "#fff0f4",
        "logo": null
      },
      {
        "name": "Supabase",
        "short": "SB",
        "tone": "#e8f7f2",
        "logo": "assets/images/cases/bussola-logos/supabase.svg"
      }
    ],
    "image_path": "assets/images/cases/bussola/new-ignyt.jpg",
    "image_alt": "Vídeo do portal de clientes construído pela Ignyt Labs",
    "media_kind": "vídeo",
    "source_url": "https://x.com/PrajwalTomar_/status/2067254244428918949",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/PrajwalTomar_/status/2067254244428918949"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/PrajwalTomar_"
      }
    ],
    "missing": "Custo de manutenção, horas exatas, usuários, segurança, falhas e comparação de recursos.",
    "research": {
      "status": "Em produção",
      "readTime": 6,
      "executiveSummary": "A Ignyt Labs substituiu um portal de clientes de US$ 200 por mês por uma aplicação própria construída em menos de um dia. Claude apoiou o plano; Lovable implementou autenticação Google, Stripe, funções de IA, banco com RLS e publicação.",
      "context": "O portal contratado era uma dependência cara para uma agência capaz de construir software. O novo fluxo separa planejamento, geração da base e acabamento visual, acelerando um sistema interno com requisitos reais.",
      "sourceRelationship": "Relato direto do fundador. Outra publicação do próprio responsável documenta o stack mais amplo da agência - Lovable, Supabase, Cursor, CodeRabbit e ChatGPT - e o site da Ignyt confirma entregas rápidas de MVP.",
      "implementation": [
        {
          "title": "Mapear o portal no Claude",
          "detail": "O fundador planejou páginas, autenticação, pagamentos, funções de IA e estrutura de dados antes da construção.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Gerar a base no Lovable",
          "detail": "A plataforma criou UI, autenticação Google, integração Stripe e lógica inicial.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar dados com RLS",
          "detail": "O banco foi preparado com políticas de Row Level Security para separar registros por usuário.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Refinar a interface",
          "detail": "Referências de design orientaram a etapa de polimento antes da publicação.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Usar ferramentas de revisão no processo ampliado",
          "detail": "O stack público da agência acrescenta Cursor para lógica e CodeRabbit para revisão e segurança, embora o post deste portal não confirme seu uso específico.",
          "support": "Corroborado por fonte oficial"
        }
      ],
      "architecture": {
        "input": "Requisitos do portal, usuários, pagamentos, dados de clientes e referências visuais.",
        "orchestration": "Claude estrutura o plano; Lovable gera aplicação e integrações; Supabase armazena dados com RLS.",
        "human": "A agência define requisitos, revisa segurança, testa pagamentos e decide equivalência com o SaaS anterior.",
        "output": "Portal de clientes autenticado, com pagamentos, dados e funções de IA."
      },
      "metrics": [
        {
          "metric": "Custo de licença",
          "before": "US$ 200 por mês",
          "after": "SaaS substituído",
          "change": "US$ 2.400 por ano brutos",
          "period": "Após publicação",
          "basis": "Preço anterior declarado; custo novo ausente"
        },
        {
          "metric": "Prazo",
          "before": "Dependência de fornecedor",
          "after": "Portal próprio publicado",
          "change": "Menos de 1 dia",
          "period": "Construção inicial",
          "basis": "Tempo declarado pelo fundador"
        }
      ],
      "lessons": [
        "Planejamento antes do gerador reduz retrabalho em autenticação, pagamentos e dados.",
        "RLS é um controle essencial, mas precisa de testes de isolamento.",
        "Economia de assinatura só é líquida depois de incluir hospedagem, manutenção e suporte."
      ],
      "risks": [
        "Pagamentos, autenticação e dados de clientes elevam o risco além de um protótipo.",
        "Não há usuários, testes de segurança, manutenção ou custo total.",
        "O stack ampliado da agência não prova que todas as ferramentas foram usadas neste portal."
      ],
      "editorialVerdict": "Escopo e prazo estão claros e a empresa tem processo público compatível. O resultado financeiro permanece bruto e a qualidade de produção não foi demonstrada.",
      "additionalSources": [
        {
          "label": "Stack público da Ignyt Labs para construir MVPs",
          "url": "https://www.linkedin.com/posts/prajwal-tomar-9472081a5_every-ai-tool-we-use-to-build-mvps-fast-for-activity-7391118992322617344-FMkl"
        }
      ]
    }
  },
  {
    "id": "digital-darts-shopify",
    "rank": 41,
    "title": "200 horas → 3 horas",
    "company": "Digital Darts",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Marketing & conteúdo",
    "sector": "Agência de e-commerce",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 82,
    "result": "200 horas → 3 horas",
    "result_context": "migração de tema Shopify e rodada de CRO",
    "time": "3 horas",
    "source_type": "Relato direto no X",
    "problem": "Uma migração complexa com mobile, assinaturas, velocidade e acessibilidade criaria uma longa fila de trabalho.",
    "summary": "A Digital Darts migrou uma loja Shopify altamente customizada para um tema moderno e executou uma rodada de CRO em três horas. O fundador compara o escopo a cerca de 200 horas dois anos antes e documenta sandbox, CLI, revisão no navegador e consolidação de CSS.",
    "content": "Uma migração complexa com mobile, assinaturas, velocidade e acessibilidade criaria uma longa fila de trabalho.",
    "flow": [
      "Shopify CLI conecta Claude Code à pasta do tema.",
      "A extensão do Claude no navegador valida a loja real e devolve feedback."
    ],
    "outcomes": [
      "Migração e correções concluídas em três horas.",
      "O autor compara o mesmo escopo a cerca de 200 horas dois anos antes."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Shopify",
        "short": "SH",
        "tone": "#eef7e8",
        "logo": "assets/images/cases/bussola-logos/shopify.svg"
      },
      {
        "name": "Claude Code",
        "short": "CC",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      },
      {
        "name": "Google Ads",
        "short": "AD",
        "tone": "#edf4ff",
        "logo": "assets/images/cases/bussola-logos/google-ads.svg"
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://x.com/digital_darts/status/2075132100114821354",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/digital_darts/status/2075132100114821354"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/digital_darts"
      }
    ],
    "missing": "Identidade da loja, número de mudanças, revisão externa, defeitos, custo e captura do fluxo.",
    "research": {
      "status": "Em produção",
      "readTime": 9,
      "executiveSummary": "A Digital Darts migrou uma loja Shopify altamente customizada para um tema moderno e executou uma rodada de CRO em três horas. O fundador compara o escopo a cerca de 200 horas dois anos antes e documenta sandbox, CLI, revisão no navegador e consolidação de CSS.",
      "context": "O projeto não era uma troca cosmética. Incluía mais de vinte templates, experiência mobile, assinaturas, velocidade, acessibilidade e preservação do caminho de atualização do tema. A maior contribuição da IA foi reduzir o ciclo descrever-editar-publicar-verificar.",
      "sourceRelationship": "Relato detalhado do fundador da agência, com procedimento técnico e resultado. A Digital Darts possui operação pública em Shopify e Google Ads; a loja cliente e os artefatos de comparação não foram identificados.",
      "implementation": [
        {
          "title": "Criar um sandbox",
          "detail": "Uma loja de desenvolvimento ou tema não publicado protege a operação ao vivo durante as mudanças.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Copiar conteúdo real",
          "detail": "Produtos, coleções, páginas e imagens são transferidos para que o teste use a complexidade verdadeira da loja.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Conectar CLI e Claude Code",
          "detail": "Shopify CLI expõe a pasta do tema; o operador descreve alterações, o agente edita e a versão é enviada ao sandbox.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Escolher arquitetura atualizável",
          "detail": "Um tema com Theme Blocks evita alterar arquivos originais e preserva atualizações futuras da Shopify.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Validar em navegador real",
          "detail": "A extensão do Claude captura telas, mede pixels e compara com referências e diretrizes; o fundador mantém inspeção visual própria.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Consolidar CSS",
          "detail": "Uma etapa final reuniu CSS customizado, introduziu variáveis e reduziu o arquivo de 170 KB para aproximadamente 11 KB.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Loja real, tema de destino, conteúdo, customizações e referências de CRO.",
        "orchestration": "Shopify CLI e Claude Code editam o tema; extensão no navegador fecha o loop visual.",
        "human": "O especialista define CRO, revisa pixels, testa assinaturas e protege compatibilidade com atualizações.",
        "output": "Tema migrado, experiência mobile reconstruída e correções de conversão publicáveis."
      },
      "metrics": [
        {
          "metric": "Tempo do projeto",
          "before": "≈200 horas em processo comparável",
          "after": "3 horas",
          "change": "−98,5% estimados",
          "period": "Uma migração",
          "basis": "Comparação do fundador com prática de dois anos antes"
        },
        {
          "metric": "CSS customizado",
          "before": "170 KB",
          "after": "≈11 KB",
          "change": "−94%",
          "period": "Etapa de consolidação",
          "basis": "Tamanho divulgado no relato"
        },
        {
          "metric": "Cobertura",
          "before": "Tema antigo customizado",
          "after": "20+ páginas e 90% do design replicado",
          "change": "Migração ampla",
          "period": "3 horas",
          "basis": "Escopo descrito pelo fundador"
        }
      ],
      "lessons": [
        "Sandbox e conteúdo real permitem velocidade sem experimentar em produção.",
        "Feedback visual automatizado ajuda, mas o próprio autor insiste em inspeção humana.",
        "Preservar arquivos do tema é parte do resultado porque reduz dívida de manutenção."
      ],
      "risks": [
        "Loja e cliente não foram identificados, impedindo confirmar o antes e depois.",
        "Três horas podem excluir preparação, experiência anterior e correções posteriores.",
        "CRO aplicado não significa aumento de receita sem teste posterior."
      ],
      "editorialVerdict": "Um dos fluxos mais detalhados da base, com controles profissionais e métricas técnicas. O prazo precisa ser lido como relato do especialista.",
      "additionalSources": [
        {
          "label": "Operação oficial da Digital Darts em Shopify",
          "url": "https://www.digitaldarts.com.au/"
        }
      ]
    }
  },
  {
    "id": "hyperbrain-delivery",
    "rank": 42,
    "title": "US$ 16,4 mil em 30 dias",
    "company": "HyperBrain Labs",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Engenharia & produto",
    "sector": "Desenvolvimento de aplicativos",
    "impact": "Crescimento",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 81,
    "result": "US$ 16,4 mil em 30 dias",
    "result_context": "quatro clientes e seis aplicativos entregues por uma pessoa",
    "time": "30 dias",
    "source_type": "Relato direto no X",
    "problem": "Um fundador solo precisava vender e entregar vários aplicativos de produção no mesmo mês.",
    "summary": "A HyperBrain Labs divulgou quatro novos clientes, US$ 16,4 mil em receita de MVP e seis aplicativos de produção em um mês. O fundador usou Cursor e Claude Code e afirma ter operado sem equipe naquele período.",
    "content": "Um fundador solo precisava vender e entregar vários aplicativos de produção no mesmo mês.",
    "flow": [
      "Cursor e Claude Code apoiam construção, correção e entrega.",
      "O fundador mantém a revisão e a relação com os clientes."
    ],
    "outcomes": [
      "Quatro novos clientes fechados.",
      "Seis aplicativos publicados; um cliente chegou a 50 mil usuários."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Cursor",
        "short": "CU",
        "tone": "#eef0f4",
        "logo": "assets/images/cases/bussola-logos/cursor.svg"
      },
      {
        "name": "Claude Code",
        "short": "CC",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://x.com/codewprince/status/2050070245570965527",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/codewprince/status/2050070245570965527"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/codewprince"
      }
    ],
    "missing": "Receita recebida, horas, custos, complexidade dos apps, bugs e satisfação de clientes.",
    "research": {
      "status": "Em produção",
      "readTime": 6,
      "executiveSummary": "A HyperBrain Labs divulgou quatro novos clientes, US$ 16,4 mil em receita de MVP e seis aplicativos de produção em um mês. O fundador usou Cursor e Claude Code e afirma ter operado sem equipe naquele período.",
      "context": "O caso combina vendas e entrega: não basta gerar código, é preciso escopar, construir, publicar e manter comunicação com quatro clientes. O site da empresa descreve um processo de 21 dias, propriedade completa do código e entrega liderada por profissionais seniores.",
      "sourceRelationship": "Relato em primeira pessoa do fundador, cuja identidade, empresa e portfólio são confirmados no site oficial. Receita, horas, custos e complexidade dos seis aplicativos não têm documentação aberta.",
      "implementation": [
        {
          "title": "Escopar com pensamento de produto",
          "detail": "A empresa descreve uma etapa de confrontar especificações e eliminar recursos que não justificam custo.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Construir com agentes de código",
          "detail": "Cursor e Claude Code apoiam implementação, correção e produção em vários projetos.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Entregar em ciclos curtos",
          "detail": "O método oficial prioriza algo clicável a cada semana, em vez de atualizações apenas por apresentação.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Publicar seis aplicativos",
          "detail": "O fundador afirma ter colocado seis apps em produção durante os 30 dias.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Operar relação com clientes",
          "detail": "A mesma pessoa manteve vendas, comunicação e revisão enquanto os agentes aceleravam a execução técnica.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Briefs, escopos, design, repositórios e feedback de quatro clientes.",
        "orchestration": "Cursor e Claude Code apoiam ciclos de implementação e correção.",
        "human": "O fundador vende, questiona o escopo, decide arquitetura, revisa e entrega.",
        "output": "Seis aplicativos em produção e quatro contratos de MVP."
      },
      "metrics": [
        {
          "metric": "Receita de novos MVPs",
          "before": "Não divulgado",
          "after": "US$ 16,4 mil",
          "change": "4 novos clientes",
          "period": "30 dias",
          "basis": "Receita declarada pelo fundador"
        },
        {
          "metric": "Aplicativos publicados",
          "before": "Backlog não divulgado",
          "after": "6",
          "change": "6 entregas",
          "period": "30 dias",
          "basis": "Contagem do fundador"
        },
        {
          "metric": "Escala de cliente",
          "before": "Não divulgado",
          "after": "Um app passou de 50 mil usuários",
          "change": "Adoção do produto",
          "period": "Acumulado",
          "basis": "Número citado no post; causalidade com o mês não demonstrada"
        }
      ],
      "lessons": [
        "Velocidade de código só vira resultado quando escopo, venda e publicação também cabem no ciclo.",
        "Um processo de entrega deve tornar propriedade e infraestrutura transparentes ao cliente.",
        "Contar apps não substitui medir complexidade, defeitos e satisfação."
      ],
      "risks": [
        "Receita pode ser contratada, faturada ou recebida; o post não separa.",
        "Operação solo com seis lançamentos concentra manutenção e suporte.",
        "Não há custos dos agentes, horas ou taxa de defeitos."
      ],
      "editorialVerdict": "Empresa e método estão bem identificados. Os números de um mês são úteis como capacidade declarada, ainda sem reconciliação financeira ou qualidade.",
      "additionalSources": [
        {
          "label": "Método e oferta oficial da HyperBrain Labs",
          "url": "https://www.hyperbrainlabs.com/build-mvp"
        },
        {
          "label": "Perfil da empresa e experiência do fundador",
          "url": "https://www.hyperbrainlabs.com/about"
        }
      ]
    }
  },
  {
    "id": "claudewar-scale",
    "rank": 43,
    "title": "778 mil eventos processados",
    "company": "ClaudeWar LLC",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Engenharia & produto",
    "sector": "Inteligência de fontes abertas",
    "impact": "Escala operacional",
    "implementation_bucket": "1-3 meses",
    "evidence": "Case B",
    "score": 80,
    "result": "778 mil eventos processados",
    "result_context": "e mais de 10 mil alertas publicados por um fundador solo",
    "time": "Desde 4 de maio; cerca de 2 meses no relato",
    "source_type": "Relato direto no X",
    "problem": "Informações públicas de seis domínios precisavam ser reunidas e distribuídas continuamente.",
    "summary": "Após migrar de Replit para Railway, o fundador da ClaudeWar usou Cursor para evoluir uma plataforma de OSINT que registra eventos e distribui alertas. Ele divulga 778.505 eventos, mais de 10 mil alertas e 976.254 linhas criadas ou modificadas desde 4 de maio.",
    "content": "Informações públicas de seis domínios precisavam ser reunidas e distribuídas continuamente.",
    "flow": [
      "Cursor apoia a evolução do código após a migração de Replit para Railway.",
      "A plataforma distribui alertas por Telegram, Discord e seu agente."
    ],
    "outcomes": [
      "976.254 linhas criadas ou modificadas no período.",
      "Mais de 10 mil alertas e 778.505 eventos registrados."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Cursor",
        "short": "CU",
        "tone": "#eef0f4",
        "logo": "assets/images/cases/bussola-logos/cursor.svg"
      },
      {
        "name": "Replit",
        "short": "RE",
        "tone": "#fff0e7",
        "logo": "assets/images/cases/bussola-logos/replit.svg"
      },
      {
        "name": "Railway",
        "short": "RA",
        "tone": "#eff3f4",
        "logo": "assets/images/cases/bussola-logos/railway.svg"
      },
      {
        "name": "Telegram",
        "short": "TG",
        "tone": "#eaf2ff",
        "logo": "assets/images/cases/bussola-logos/telegram.svg"
      },
      {
        "name": "Discord",
        "short": "DC",
        "tone": "#eef0ff",
        "logo": "assets/images/cases/bussola-logos/discord.svg"
      }
    ],
    "image_path": "assets/images/cases/bussola/new-claudewar.jpg",
    "image_alt": "Vídeo e painel operacional da ClaudeWar",
    "media_kind": "vídeo",
    "source_url": "https://x.com/TBG_JUST_G/status/2070637291471843359",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/TBG_JUST_G/status/2070637291471843359"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/TBG_JUST_G"
      },
      {
        "label": "Produto ou site relacionado",
        "url": "http://claudewar.info"
      }
    ],
    "missing": "Receita, horas, custo, precisão dos alertas, falsos positivos e auditoria do volume.",
    "research": {
      "status": "Em produção",
      "readTime": 8,
      "executiveSummary": "Após migrar de Replit para Railway, o fundador da ClaudeWar usou Cursor para evoluir uma plataforma de OSINT que registra eventos e distribui alertas. Ele divulga 778.505 eventos, mais de 10 mil alertas e 976.254 linhas criadas ou modificadas desde 4 de maio.",
      "context": "A plataforma combina fontes públicas de mar, ar, terra, espaço, finanças e biossegurança. O desafio é transformar feeds heterogêneos em mapas, cartões, alertas e análises sem apresentar sinais probabilísticos como fatos.",
      "sourceRelationship": "Relato direto do fundador com repositório e plataforma públicos. A documentação oficial confirma fontes, arquitetura, uso de Azure OpenAI, alertas e advertências; contagens e precisão não foram auditadas externamente.",
      "implementation": [
        {
          "title": "Migrar a hospedagem",
          "detail": "O projeto saiu do Replit e passou a rodar no Railway em 4 de maio.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Evoluir o código com Cursor",
          "detail": "O fundador usa o agente para escrever ou modificar grande volume de código em uma operação solo.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Ingerir múltiplas fontes",
          "detail": "A documentação lista feeds de conflitos, aviação, navegação, clima, saúde, geografia e mercados.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Correlacionar e exibir",
          "detail": "Eventos são apresentados em um globo 3D, cartões estruturados, camadas e painéis de convergência.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Gerar análise e alertas",
          "detail": "Modelos hospedados no Azure produzem análise contextual e texto de broadcast; regras publicam em Telegram, Discord e X.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Declarar limites",
          "detail": "A própria documentação orienta verificar sinais probabilísticos em canais oficiais e não tratar a plataforma como inteligência classificada.",
          "support": "Corroborado por fonte oficial"
        }
      ],
      "architecture": {
        "input": "Feeds públicos e de terceiros em vários domínios de risco.",
        "orchestration": "Pipelines ingerem e correlacionam; Azure OpenAI sintetiza; Mapbox e canais exibem e distribuem.",
        "human": "Usuários e operador validam sinais, ajustam fontes e confirmam eventos em canais oficiais.",
        "output": "Eventos no mapa, cartões de inteligência, análises e alertas multicanal."
      },
      "metrics": [
        {
          "metric": "Eventos registrados",
          "before": "Base anterior não divulgada",
          "after": "778.505",
          "change": "Escala acumulada",
          "period": "Desde a migração; cerca de 2 meses no relato",
          "basis": "Contador divulgado pelo fundador"
        },
        {
          "metric": "Alertas distribuídos",
          "before": "Não divulgado",
          "after": "10 mil+",
          "change": "Distribuição contínua",
          "period": "Mesmo ciclo",
          "basis": "Contagem divulgada e repetida em canal público"
        },
        {
          "metric": "Código alterado",
          "before": "Base no Replit",
          "after": "976.254 linhas",
          "change": "Volume de edição",
          "period": "Desde 4 de maio",
          "basis": "Métrica do repositório citada pelo fundador"
        }
      ],
      "lessons": [
        "Em OSINT, transparência de fontes e incerteza é tão importante quanto escala.",
        "Linhas modificadas medem atividade, não qualidade do produto.",
        "Alertas automatizados precisam de deduplicação, confiança e rota de correção."
      ],
      "risks": [
        "Falsos positivos ou contexto errado podem afetar decisões financeiras e de segurança.",
        "Volume e precisão não possuem auditoria independente.",
        "O projeto combina produto pago e token, exigindo cautela com incentivos promocionais."
      ],
      "editorialVerdict": "Plataforma, arquitetura e fontes são verificáveis. Os números de escala permanecem autorrelatados e devem ser separados de precisão e valor comercial.",
      "additionalSources": [
        {
          "label": "Documentação oficial, fontes e fluxo da ClaudeWar",
          "url": "https://docs.claudewar.info/"
        },
        {
          "label": "Repositório público citado pelo fundador",
          "url": "https://github.com/theBlockchainGods"
        }
      ]
    }
  },
  {
    "id": "grade-custom-crm",
    "rank": 44,
    "title": "CRM próprio por US$ 8",
    "company": "Grade",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Atendimento & vendas",
    "sector": "Software de vendas",
    "impact": "Redução de custo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 80,
    "result": "CRM próprio por US$ 8",
    "result_context": "construído em um dia para substituir o Attio",
    "time": "1 dia",
    "source_type": "Relato direto no X",
    "problem": "O líder de vendas pagava por um CRM genérico e ainda precisava se adaptar à estrutura do produto.",
    "summary": "Lotanna Ezeike relata ter cancelado o Attio depois de construir um CRM sob medida em um dia com Claude Code e US$ 8 em tokens. O benefício principal foi adequação ao próprio processo, não equivalência com todos os recursos do SaaS.",
    "content": "O líder de vendas pagava por um CRM genérico e ainda precisava se adaptar à estrutura do produto.",
    "flow": [
      "Claude Code recebe o processo e constrói o CRM sob medida.",
      "A equipe passa a usar apenas os campos e fluxos necessários."
    ],
    "outcomes": [
      "Assinatura do Attio cancelada.",
      "Custo divulgado de US$ 8 em tokens."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude Code",
        "short": "CC",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      }
    ],
    "image_path": "assets/images/cases/bussola/new-grade-crm.jpg",
    "image_alt": "Captura do CRM próprio construído para a Grade",
    "media_kind": "imagem",
    "source_url": "https://x.com/lottsnomad/status/2029821143897755881",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/lottsnomad/status/2029821143897755881"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/lottsnomad"
      }
    ],
    "missing": "Valor da assinatura anterior, manutenção, segurança, usuários, integrações e equivalência funcional.",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Lotanna Ezeike relata ter cancelado o Attio depois de construir um CRM sob medida em um dia com Claude Code e US$ 8 em tokens. O benefício principal foi adequação ao próprio processo, não equivalência com todos os recursos do SaaS.",
      "context": "O problema era o custo cognitivo de adaptar uma operação pequena a um sistema genérico. A aplicação própria contém apenas os campos, telas e movimentos necessários àquele usuário.",
      "sourceRelationship": "Relato em primeira pessoa com captura do produto. O post não fornece repositório, lista de requisitos, organização beneficiária, assinatura anterior ou período suficiente de uso.",
      "implementation": [
        {
          "title": "Mapear o processo pessoal",
          "detail": "O operador descreveu a estrutura desejada sem tentar copiar toda a plataforma anterior.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Gerar o CRM",
          "detail": "Claude Code construiu a aplicação em um único dia, com custo de tokens divulgado.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Ajustar a interface ao usuário",
          "detail": "Campos e organização foram colocados exatamente como o responsável queria.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Cancelar a assinatura",
          "detail": "Depois da primeira versão, o Attio foi retirado da operação.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Acompanhar manutenção",
          "detail": "Para provar economia, o operador precisaria registrar hospedagem, correções, backup e tempo ao longo de vários meses.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Contatos, oportunidades e regras particulares do processo de vendas.",
        "orchestration": "Claude Code gera a aplicação e a estrutura de dados sob medida.",
        "human": "O usuário define campos, valida registros e assume manutenção e segurança.",
        "output": "CRM próprio com somente as funções necessárias."
      },
      "metrics": [
        {
          "metric": "Tempo de construção",
          "before": "Uso de CRM contratado",
          "after": "Aplicação funcional",
          "change": "1 dia",
          "period": "Construção inicial",
          "basis": "Tempo declarado pelo usuário"
        },
        {
          "metric": "Custo de tokens",
          "before": "Assinatura anterior não divulgada",
          "after": "US$ 8",
          "change": "Custo inicial baixo",
          "period": "Construção",
          "basis": "Valor declarado no post; não inclui operação"
        }
      ],
      "lessons": [
        "Uma solução sob medida pode vencer quando o processo é pequeno e estável.",
        "Comparar com um SaaS exige listar funções realmente usadas.",
        "Custo de geração é só uma fração do custo total de propriedade."
      ],
      "risks": [
        "Não há evidência de autenticação, backup, permissões ou integrações.",
        "Um dia não mede manutenção ou confiabilidade.",
        "Empresa beneficiária e economia recorrente não foram comprovadas."
      ],
      "editorialVerdict": "Case interessante de adequação e custo inicial, ainda muito cedo e pouco documentado para sustentar substituição profissional de CRM."
    }
  },
  {
    "id": "creator-buddy-revenue",
    "rank": 45,
    "title": "US$ 200 mil em 8 meses",
    "company": "Creator Buddy",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Engenharia & produto",
    "sector": "Software para criadores",
    "impact": "Crescimento",
    "implementation_bucket": "4-6 meses",
    "evidence": "Case B",
    "score": 79,
    "result": "US$ 200 mil em 8 meses",
    "result_context": "aplicativo construído paralelamente por poucas horas ao dia",
    "time": "8 meses",
    "source_type": "Relato direto no X",
    "problem": "O fundador queria criar um produto paralelo sem deixar a operação principal.",
    "summary": "Alex Finn relata que um aplicativo construído em paralelo por poucas horas ao dia passou de US$ 200 mil em receita em oito meses. Um artigo do próprio fundador identifica o produto como Creator Buddy e documenta 400 compradores e US$ 235 mil de ARR em três dias de lançamento.",
    "content": "O fundador queria criar um produto paralelo sem deixar a operação principal.",
    "flow": [
      "Codex transforma instruções em mudanças no aplicativo.",
      "O fundador dedica algumas horas por dia à direção e validação."
    ],
    "outcomes": [
      "Receita acumulada superior a US$ 200 mil.",
      "A empresa informa atualmente US$ 300 mil de ARR no perfil do fundador."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Codex",
        "short": "CX",
        "tone": "#e8f7f2",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://x.com/AlexFinn/status/1969881755487510557",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/AlexFinn/status/1969881755487510557"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/AlexFinn"
      }
    ],
    "missing": "Horas totais, custos, margem, usuários, período exato de uso do Codex e prova financeira.",
    "research": {
      "status": "Em produção",
      "readTime": 7,
      "executiveSummary": "Alex Finn relata que um aplicativo construído em paralelo por poucas horas ao dia passou de US$ 200 mil em receita em oito meses. Um artigo do próprio fundador identifica o produto como Creator Buddy e documenta 400 compradores e US$ 235 mil de ARR em três dias de lançamento.",
      "context": "A oportunidade veio da audiência de criadores e da percepção de que produtos de software entregariam mais valor que cursos genéricos. IA ajudou a construir o aplicativo, mas distribuição, posicionamento e oferta tiveram papel central.",
      "sourceRelationship": "Relato e artigo em primeira pessoa do fundador. O produto e o lançamento são identificados; o post mais recente menciona Codex, mas não esclarece quando a ferramenta entrou no projeto nem que parcela do código produziu.",
      "implementation": [
        {
          "title": "Identificar um problema da audiência",
          "detail": "O fundador escolheu melhorar a criação de conteúdo com um produto prático, em vez de lançar outro curso.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Construir em paralelo",
          "detail": "O aplicativo foi desenvolvido por algumas horas ao dia, sem abandonar a operação principal.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Usar agentes de código",
          "detail": "O post atribui ao Codex parte da transformação de prompts em mudanças no aplicativo.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Lançar para a audiência existente",
          "detail": "Em três dias, 400 pessoas compraram o produto, segundo o artigo de lançamento.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Separar receita e ARR",
          "detail": "O artigo cita US$ 235 mil de ARR, enquanto o post cita receita superior a US$ 200 mil em oito meses; são métricas diferentes.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Problemas da audiência, requisitos do produto e instruções de desenvolvimento.",
        "orchestration": "Codex e outras ferramentas de desenvolvimento transformam especificações em software.",
        "human": "O fundador define produto, revisa código, comunica a oferta e converte sua audiência.",
        "output": "Aplicativo para criadores, assinatura e receita recorrente."
      },
      "metrics": [
        {
          "metric": "Receita acumulada",
          "before": "US$ 0",
          "after": "US$ 200 mil+",
          "change": "+US$ 200 mil",
          "period": "8 meses",
          "basis": "Relato do fundador"
        },
        {
          "metric": "Lançamento",
          "before": "Meta de 200 clientes no primeiro mês",
          "after": "400 compradores",
          "change": "2× a meta",
          "period": "3 dias",
          "basis": "Artigo do fundador"
        },
        {
          "metric": "ARR no lançamento",
          "before": "US$ 0",
          "after": "US$ 235 mil",
          "change": "Receita recorrente anualizada",
          "period": "3 dias",
          "basis": "Artigo do fundador; não equivale a caixa anual recebido"
        }
      ],
      "lessons": [
        "Distribuição e conhecimento do público podem ser mais determinantes que a ferramenta de código.",
        "ARR, receita contratada e receita recebida precisam de rótulos distintos.",
        "A participação da IA deve ser ligada a tarefas concretas e períodos específicos."
      ],
      "risks": [
        "O papel exato do Codex durante os oito meses não foi documentado.",
        "Horas totais, custos, margem, churn e usuários ativos estão ausentes.",
        "O produto se beneficia de uma audiência prévia do fundador."
      ],
      "editorialVerdict": "O negócio e o lançamento têm material escrito complementar. É um bom case de produto construído com IA, mas não permite atribuir receita diretamente ao Codex.",
      "additionalSources": [
        {
          "label": "Artigo do fundador sobre o lançamento do Creator Buddy",
          "url": "https://www.alexfinn.ai/p/how-to-launch-a-life-changing-business"
        }
      ]
    }
  },
  {
    "id": "customgpt-support",
    "rank": 46,
    "title": "−90% de tickets",
    "company": "CustomGPT",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Atendimento & vendas",
    "sector": "SaaS de agentes de suporte",
    "impact": "Escala operacional",
    "implementation_bucket": "1-3 meses",
    "evidence": "Case B",
    "score": 84,
    "result": "−90% de tickets",
    "result_context": "após pico de aproximadamente 300 chamados por dia",
    "time": "Algumas semanas até a decisão; implantação não divulgada",
    "source_type": "Relato direto no X",
    "problem": "O crescimento viral elevou o suporte para mais de 300 tickets diários e tirou o fundador do produto.",
    "summary": "Quando um SaaS viralizou e chegou a mais de 300 tickets por dia, Alden DoRosario implantou um agente RAG no site, no produto e na documentação. Depois de iterar sobre alucinações e conversa, ele relata queda de 90% no volume de tickets.",
    "content": "O crescimento viral elevou o suporte para mais de 300 tickets diários e tirou o fundador do produto.",
    "flow": [
      "Um agente RAG ingere site, blog, vídeos e documentação.",
      "O agente atua no site, produto e documentação; casos difíceis seguem para humanos."
    ],
    "outcomes": [
      "Redução divulgada de 90% no volume de tickets.",
      "A equipe enfrentou e ajustou alucinações e conversas de múltiplos turnos."
    ],
    "controls": [],
    "tools": [
      {
        "name": "OpenAI API",
        "short": "OA",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "RAG próprio",
        "short": "RG",
        "tone": "#f0edff",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://x.com/adorosario/status/1825545773829746876",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/adorosario/status/1825545773829746876"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/adorosario"
      }
    ],
    "missing": "Tempo de implantação, volume posterior, modelo, precisão, custo e dashboard.",
    "research": {
      "status": "Em produção",
      "readTime": 8,
      "executiveSummary": "Quando um SaaS viralizou e chegou a mais de 300 tickets por dia, Alden DoRosario implantou um agente RAG no site, no produto e na documentação. Depois de iterar sobre alucinações e conversa, ele relata queda de 90% no volume de tickets.",
      "context": "Antes da IA, o fundador dedicava 90% do tempo ao suporte, uma pessoa de suporte trabalhava 100% e outra pessoa de produto gastava 50%. O objetivo era devolver tempo ao produto sem interromper o aprendizado com clientes cedo demais.",
      "sourceRelationship": "Relato direto do fundador da CustomGPT. A empresa publica arquitetura, documentação e vários resultados de clientes; o post original descreve o sistema inicial, mas não traz painel ou volume posterior.",
      "implementation": [
        {
          "title": "Esperar volume suficiente",
          "detail": "O fundador recomenda conversar manualmente com clientes no início e automatizar apenas quando o volume passa a bloquear o produto.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Ingerir todo o conhecimento",
          "detail": "O pipeline RAG usa site, blog, vídeos do YouTube e documentação como corpus.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Distribuir nos pontos de contato",
          "detail": "O agente foi colocado no site, dentro do aplicativo e na documentação.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Corrigir falhas iniciais",
          "detail": "As primeiras versões sofriam com alucinações, conversa de vários turnos e perguntas curtas em estilo de busca.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Sincronizar mudanças",
          "detail": "Change data capture mantém a base alinhada com atualizações do site e da documentação.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Usar conversas como pesquisa",
          "detail": "Interações passaram a informar produto, preço e outras decisões porque usuários relatavam problemas ao agente.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Site, blog, vídeos, documentação e perguntas de clientes.",
        "orchestration": "Pipeline de ingestão cria a base; RAG recupera trechos e GPT-4 compõe respostas com citações.",
        "human": "Equipe corrige conhecimento, monitora alucinação e trata casos que exigem julgamento.",
        "output": "Resposta em múltiplos pontos de contato e sinais para produto e conversão."
      },
      "metrics": [
        {
          "metric": "Tickets diários",
          "before": "300+ por dia",
          "after": "Volume absoluto não divulgado",
          "change": "−90%",
          "period": "Após algumas iterações",
          "basis": "Relato do fundador"
        },
        {
          "metric": "Tempo do fundador em suporte",
          "before": "90%",
          "after": "10%",
          "change": "−80 pontos percentuais",
          "period": "Após implantação",
          "basis": "Estimativa do fundador"
        },
        {
          "metric": "Tempo de outra pessoa de produto",
          "before": "50%",
          "after": "10%",
          "change": "−40 pontos percentuais",
          "period": "Após implantação",
          "basis": "Estimativa do fundador"
        }
      ],
      "lessons": [
        "Automatizar cedo demais pode eliminar conversas que ainda ensinam o que construir.",
        "RAG precisa de sincronização contínua, não apenas de uma carga inicial.",
        "O histórico do chat pode orientar produto se privacidade e consentimento forem tratados."
      ],
      "risks": [
        "Respostas incorretas de suporte afetam confiança e conversão.",
        "Dispensa de uma pessoa foi citada sem custo completo ou impacto organizacional.",
        "Volume posterior, precisão, prazo e custo do sistema não foram publicados."
      ],
      "editorialVerdict": "Case rico em processo, falhas e mudança de trabalho. A métrica de 90% permanece autorrelatada, mas a arquitetura é consistente com a documentação pública.",
      "additionalSources": [
        {
          "label": "Resultados e cases oficiais da CustomGPT",
          "url": "https://customgpt.ai/testimonials/"
        },
        {
          "label": "Documentação de arquitetura e segurança",
          "url": "https://docs.customgpt.ai/docs/overview"
        },
        {
          "label": "Uso interno do agente na documentação",
          "url": "https://www.linkedin.com/posts/aldendorosario_saas-companies-need-to-have-ai-assistants-activity-7323452924179660801-2BUI"
        }
      ]
    }
  },
  {
    "id": "gateway-n8n",
    "rank": 47,
    "title": "20 horas/semana poupadas",
    "company": "Gateway X",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Finanças & operações",
    "sector": "Fellowship e serviços para fundadores",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 74,
    "result": "20 horas/semana poupadas",
    "result_context": "em propostas, onboarding e relatórios",
    "time": "Dentro do primeiro mês",
    "source_type": "Relato direto no X",
    "problem": "Propostas, entrada de clientes e relatórios repetiam as mesmas tarefas operacionais.",
    "summary": "Jesse Pujji recomenda um stack para negócios de serviços e afirma que sua operação poupou vinte horas semanais no primeiro mês com n8n em propostas, onboarding e relatórios. O restante do conjunto cuida de finanças, conhecimento, voz, agenda, formulários e comunicação.",
    "content": "Propostas, entrada de clientes e relatórios repetiam as mesmas tarefas operacionais.",
    "flow": [
      "n8n coordena uma força de trabalho de automações e IA.",
      "Notion, Loom e Wispr Flow mantêm conhecimento e comunicação."
    ],
    "outcomes": [
      "Vinte horas semanais poupadas no primeiro mês.",
      "Os fluxos passaram a ser reaproveitados entre clientes."
    ],
    "controls": [],
    "tools": [
      {
        "name": "n8n",
        "short": "N8",
        "tone": "#fff0ef",
        "logo": "assets/images/cases/bussola-logos/n8n.svg"
      },
      {
        "name": "Notion",
        "short": "NO",
        "tone": "#eff3f4",
        "logo": "assets/images/cases/bussola-logos/notion.svg"
      },
      {
        "name": "Loom",
        "short": "LM",
        "tone": "#f0edff",
        "logo": "assets/images/cases/bussola-logos/loom.svg"
      },
      {
        "name": "Wispr Flow",
        "short": "WF",
        "tone": "#f0edff",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://x.com/jspujji/status/1943641900973748596",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/jspujji/status/1943641900973748596"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/jspujji"
      },
      {
        "label": "Produto ou site relacionado",
        "url": "https://www.gateway.xyz/"
      }
    ],
    "missing": "Quais fluxos usam IA, volume, horas por atividade, custos, mídia e vínculo exato com a Gateway X.",
    "research": {
      "status": "Fluxo recorrente",
      "readTime": 6,
      "executiveSummary": "Jesse Pujji recomenda um stack para negócios de serviços e afirma que sua operação poupou vinte horas semanais no primeiro mês com n8n em propostas, onboarding e relatórios. O restante do conjunto cuida de finanças, conhecimento, voz, agenda, formulários e comunicação.",
      "context": "A tarefa era reduzir repetição em uma empresa de serviços sem montar uma grande equipe administrativa. O n8n age como camada de orquestração; Notion, Loom e outras ferramentas mantêm conhecimento e interface.",
      "sourceRelationship": "Relato direto do fundador da Gateway X, cuja identidade e operação são verificáveis. O post é uma recomendação de stack e não vincula cada automação a um fluxo, cliente ou demonstração da Gateway X.",
      "implementation": [
        {
          "title": "Escolher três fluxos iniciais",
          "detail": "Propostas, entrada de clientes e relatórios são citados como processos automatizados no primeiro mês.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Orquestrar no n8n",
          "detail": "Workflows conectam gatilhos, dados e tarefas de IA em uma sequência reaproveitável.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Centralizar conhecimento",
          "detail": "Notion armazena wiki, projetos, SOPs e contexto usado pelas rotinas.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Reduzir comunicação síncrona",
          "detail": "Loom registra explicações reutilizáveis e Wispr Flow acelera texto por voz.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Atribuir o ganho por fluxo",
          "detail": "O post fornece a economia total, mas uma implantação profissional precisa medir proposta, onboarding e relatório separadamente.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Dados de clientes, formulários, modelos de proposta, SOPs e calendário.",
        "orchestration": "n8n conecta sistemas e aciona tarefas; Notion e Loom preservam contexto e instruções.",
        "human": "Equipe aprova propostas, exceções de onboarding e relatórios enviados ao cliente.",
        "output": "Propostas, tarefas de entrada, relatórios e documentação reutilizável."
      },
      "metrics": [
        {
          "metric": "Tempo operacional",
          "before": "Rotinas manuais de serviços",
          "after": "Workflows automatizados",
          "change": "20 horas por semana",
          "period": "Dentro do primeiro mês",
          "basis": "Resultado declarado pelo fundador"
        },
        {
          "metric": "Processos citados",
          "before": "Propostas, onboarding e relatórios manuais",
          "after": "3 grupos automatizados",
          "change": "Padronização inicial",
          "period": "Primeiro mês",
          "basis": "Descrição do post"
        }
      ],
      "lessons": [
        "Automação de serviços deve começar por handoffs repetitivos e com saída aprovada.",
        "Orquestração e base de conhecimento são camadas diferentes do sistema.",
        "Uma recomendação de ferramentas não comprova que todas participam do resultado."
      ],
      "risks": [
        "O post não identifica quais fluxos usam IA e quais são automação tradicional.",
        "Vínculo exato com a Gateway X, mídia e logs não foram apresentados.",
        "Erros em propostas ou onboarding podem chegar diretamente a clientes."
      ],
      "editorialVerdict": "Autor e organização são verificáveis, mas o material se aproxima mais de um playbook que de um case fechado. A economia total precisa ser decomposta.",
      "additionalSources": [
        {
          "label": "Site oficial e identidade da Gateway X",
          "url": "https://www.gateway.xyz/"
        }
      ]
    }
  },
  {
    "id": "julian-notebooklm",
    "rank": 48,
    "title": "10 horas poupadas",
    "company": "Julian Goldie SEO",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Marketing & conteúdo",
    "sector": "Agência de SEO",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 73,
    "result": "10 horas poupadas",
    "result_context": "ao transformar notas em vídeo e podcast",
    "time": "Uso pontual; implantação não divulgada",
    "source_type": "Relato direto no X",
    "problem": "Transformar material de pesquisa em vídeo exigia roteiro, vozes, edição e exportação.",
    "summary": "Julian Goldie usou o Studio do NotebookLM para converter notas em um vídeo com diálogo de duas vozes e exportação em MP4. Ele declara dez horas poupadas, mas não publica o tempo real do fluxo, frequência ou etapa de edição.",
    "content": "Transformar material de pesquisa em vídeo exigia roteiro, vozes, edição e exportação.",
    "flow": [
      "NotebookLM recebe as notas e cria um diálogo com duas vozes.",
      "O Studio exporta o resultado em MP4 para publicação."
    ],
    "outcomes": [
      "Economia divulgada de dez horas.",
      "O fluxo entrega vídeo a partir do material já pesquisado."
    ],
    "controls": [],
    "tools": [
      {
        "name": "NotebookLM",
        "short": "NL",
        "tone": "#edf4ff",
        "logo": "assets/images/cases/bussola-logos/google.svg"
      }
    ],
    "image_path": "assets/images/cases/bussola/new-julian-notebooklm.jpg",
    "image_alt": "Demonstração em vídeo do fluxo no NotebookLM",
    "media_kind": "vídeo",
    "source_url": "https://x.com/JulianGoldieSEO/status/2004872085458518391",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/JulianGoldieSEO/status/2004872085458518391"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/JulianGoldieSEO"
      }
    ],
    "missing": "Tempo anterior e posterior, frequência, qualidade, edição humana, custo e data.",
    "research": {
      "status": "Experimento documentado",
      "readTime": 5,
      "executiveSummary": "Julian Goldie usou o Studio do NotebookLM para converter notas em um vídeo com diálogo de duas vozes e exportação em MP4. Ele declara dez horas poupadas, mas não publica o tempo real do fluxo, frequência ou etapa de edição.",
      "context": "O processo tradicional reuniria roteiro, gravação ou síntese de voz, edição e exportação. NotebookLM trabalha a partir de notas já existentes, então o ganho não inclui a pesquisa que produziu o material de origem.",
      "sourceRelationship": "Relato direto de um profissional de SEO com mídia do resultado. A documentação oficial confirma que o Studio transforma fontes e notas em artefatos de áudio e vídeo; a economia de dez horas não foi corroborada.",
      "implementation": [
        {
          "title": "Preparar as notas",
          "detail": "O operador reúne o material que deseja transformar, mantendo as fontes como base do conteúdo.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Adicionar ao notebook",
          "detail": "NotebookLM aceita notas, documentos e URLs e mantém respostas ancoradas nesse corpus.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Gerar o artefato",
          "detail": "O Studio cria um diálogo com duas vozes e uma versão de vídeo a partir do material.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Exportar para publicação",
          "detail": "O resultado é exportado em MP4 e pode ser usado em canais de conteúdo.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Fazer revisão editorial",
          "detail": "Nomes, números, pronúncia, ritmo e direitos de uso precisam ser verificados antes da publicação.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Notas, fontes e material de pesquisa previamente preparado.",
        "orchestration": "NotebookLM usa o corpus para escrever o diálogo, sintetizar vozes e montar o artefato.",
        "human": "O autor seleciona fontes, revisa o conteúdo, corrige pronúncia e decide a publicação.",
        "output": "Áudio ou vídeo exportável em MP4."
      },
      "metrics": [
        {
          "metric": "Tempo poupado",
          "before": "Produção tradicional estimada",
          "after": "Artefato gerado no Studio",
          "change": "10 horas",
          "period": "Uma execução",
          "basis": "Estimativa do autor"
        },
        {
          "metric": "Etapas consolidadas",
          "before": "Roteiro, vozes, edição e exportação separados",
          "after": "Um fluxo no Studio",
          "change": "4 etapas reunidas",
          "period": "Por artefato",
          "basis": "Descrição do post e documentação do produto"
        }
      ],
      "lessons": [
        "A qualidade do vídeo depende do corpus já pesquisado.",
        "Artefato gerado não elimina revisão de fatos e pronúncia.",
        "Tempo poupado deve separar pesquisa, geração e pós-edição."
      ],
      "risks": [
        "Voz e resumo podem distorcer nuance da fonte.",
        "Direitos autorais das notas e materiais importados.",
        "Não há tempo antes/depois, frequência ou qualidade comparada."
      ],
      "editorialVerdict": "Ferramenta e fluxo são verificáveis. O case ainda é uma demonstração pontual com ganho de tempo estimado.",
      "additionalSources": [
        {
          "label": "Documentação oficial sobre notas e artefatos",
          "url": "https://support.google.com/notebooklm/answer/16262519?hl=en"
        },
        {
          "label": "Fontes aceitas e limites do NotebookLM",
          "url": "https://support.google.com/notebooklm/answer/16215270?hl=en"
        }
      ]
    }
  },
  {
    "id": "ai-edge-trading",
    "rank": 49,
    "title": "US$ 8.262 em 7 dias",
    "company": "AI Edge",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Finanças & operações",
    "sector": "Pesquisa e educação financeira",
    "impact": "Crescimento",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 72,
    "result": "US$ 8.262 em 7 dias",
    "result_context": "resultado divulgado de um bot de negociação",
    "time": "7 dias",
    "source_type": "Relato direto no X",
    "problem": "O operador queria executar regras de entrada, saída e risco continuamente sem operação manual.",
    "summary": "Miles Deutscher descreve um bot que conecta Claude Code a uma conta da Bybit por MCP, lê mercado, coloca ordens e aplica regras registradas em CLAUDE.md. Ele afirma lucro de US$ 8.262 em sete dias, sem divulgar capital, extrato, perdas ou taxas.",
    "content": "O operador queria executar regras de entrada, saída e risco continuamente sem operação manual.",
    "flow": [
      "Claude Code conecta um servidor MCP da Bybit à conta.",
      "Um arquivo de regras define pares, posições, limites e execução."
    ],
    "outcomes": [
      "Lucro divulgado de US$ 8.262 no período.",
      "O bot lê mercado, posiciona ordens e acompanha risco."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Claude Code",
        "short": "CC",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      },
      {
        "name": "Bybit MCP",
        "short": "BY",
        "tone": "#fff7d9",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/new-ai-edge.jpg",
    "image_alt": "Captura do bot de negociação publicado pelo fundador da AI Edge",
    "media_kind": "imagem",
    "source_url": "https://x.com/milesdeutscher/status/2061575776869482567",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/milesdeutscher/status/2061575776869482567"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/milesdeutscher"
      }
    ],
    "missing": "Capital inicial, extrato, perdas, taxas, risco, repetibilidade e auditoria independente; resultado financeiro não é garantia.",
    "research": {
      "status": "Experimento documentado",
      "readTime": 8,
      "executiveSummary": "Miles Deutscher descreve um bot que conecta Claude Code a uma conta da Bybit por MCP, lê mercado, coloca ordens e aplica regras registradas em CLAUDE.md. Ele afirma lucro de US$ 8.262 em sete dias, sem divulgar capital, extrato, perdas ou taxas.",
      "context": "O objetivo era transformar uma estratégia escrita em execução contínua. O fluxo inclui uma etapa indispensável de risco: kill switch, limite de perda diária, limite nocional e teto de alavancagem.",
      "sourceRelationship": "Relato em primeira pessoa de um educador financeiro. A Bybit confirma oficialmente a possibilidade de conectar assistentes, recomenda subconta isolada e oferece habilidades próprias; o resultado financeiro individual não é confirmado pela corretora.",
      "implementation": [
        {
          "title": "Conectar as três camadas",
          "detail": "Claude Code, servidor MCP da Bybit e chave da exchange são configurados em um projeto.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Isolar a conta",
          "detail": "A Bybit recomenda uma subconta de IA para separar capital e permissões da conta principal.",
          "support": "Corroborado por fonte oficial"
        },
        {
          "title": "Escrever a estratégia",
          "detail": "CLAUDE.md registra pares permitidos, entradas, saídas, tamanho de posição e protocolo de execução.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Adicionar limites obrigatórios",
          "detail": "Kill switch, perda diária, limite nocional e alavancagem são configurados antes de operar ao vivo.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Executar e monitorar",
          "detail": "O agente consulta mercado, abre e acompanha posições conforme as regras.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Reconciliar o resultado",
          "detail": "Uma análise profissional precisa de saldo inicial, P&L realizado e não realizado, taxas, drawdown e comparação com benchmark.",
          "support": "Reconstrução editorial"
        }
      ],
      "architecture": {
        "input": "Dados de mercado, estratégia escrita, limites e capital em subconta.",
        "orchestration": "Claude Code chama ferramentas MCP da Bybit para consultar e executar ordens.",
        "human": "O operador define estratégia, monitora risco e mantém autoridade sobre o kill switch.",
        "output": "Ordens, posições, registro de risco e resultado financeiro."
      },
      "metrics": [
        {
          "metric": "Lucro divulgado",
          "before": "Capital inicial não informado",
          "after": "US$ 8.262",
          "change": "Retorno percentual impossível de calcular",
          "period": "7 dias",
          "basis": "Captura e relato do operador"
        },
        {
          "metric": "Controles de risco",
          "before": "Execução manual não descrita",
          "after": "4 limites explícitos",
          "change": "Kill switch, perda, nocional e alavancagem",
          "period": "Antes do go-live",
          "basis": "Arquitetura publicada"
        }
      ],
      "lessons": [
        "Resultado absoluto sem capital e drawdown não mede desempenho.",
        "Chaves de exchange devem ficar em subconta com permissões mínimas.",
        "Estratégia e limites precisam ser executáveis, observáveis e testados em simulação."
      ],
      "risks": [
        "Perda total ou superior ao capital em produtos alavancados.",
        "Falha de agente, MCP, rede ou regra pode executar ordem incorreta.",
        "Sem extrato, taxas, benchmark ou auditoria; lucro passado não é garantia."
      ],
      "editorialVerdict": "Arquitetura de risco útil e parcialmente corroborada pela exchange. O lucro não pode ser validado e não deve ser apresentado como recomendação financeira.",
      "additionalSources": [
        {
          "label": "Hub oficial da Bybit para assistentes de IA",
          "url": "https://www.bybit.com/en/ai"
        },
        {
          "label": "Como bots da Bybit executam estratégias",
          "url": "https://www.bybit.com/en/learn/bybit-trading-bot/what-is-bybit-trading-bot"
        }
      ]
    }
  },
  {
    "id": "gtmquant-agents",
    "rank": 50,
    "title": "11 agentes em 2 meses",
    "company": "GTMQuant",
    "eyebrow": "Novo case aprovado na régua",
    "category": "Marketing & conteúdo",
    "sector": "Software de marketing",
    "impact": "Escala operacional",
    "implementation_bucket": "1-3 meses",
    "evidence": "Case B",
    "score": 71,
    "result": "11 agentes em 2 meses",
    "result_context": "sistema de marketing abaixo do custo de um Mac mini",
    "time": "2 meses",
    "source_type": "Relato direto no X",
    "problem": "Uma pessoa não técnica queria construir uma equipe de agentes sem comprar infraestrutura dedicada.",
    "summary": "Uma pessoa não técnica construiu, em dois meses, um conjunto de onze agentes de marketing hospedados na nuvem. Figma organizou fluxo e estrutura; Grok ou GPT apoiou requisitos; Claude e Cursor cuidaram da construção. O gasto total divulgado supera US$ 750.",
    "content": "Uma pessoa não técnica queria construir uma equipe de agentes sem comprar infraestrutura dedicada.",
    "flow": [
      "Figma estrutura o fluxo; Claude, Cursor e Grok apoiam arquitetura e código.",
      "Onze agentes compartilham dados e executam tarefas de marketing na nuvem."
    ],
    "outcomes": [
      "Sistema com onze agentes em operação.",
      "Custo total divulgado acima de US$ 750, com projetos abaixo de US$ 200/mês."
    ],
    "controls": [],
    "tools": [
      {
        "name": "Figma",
        "short": "FG",
        "tone": "#fff0ed",
        "logo": "assets/images/cases/bussola-logos/figma.svg"
      },
      {
        "name": "Claude",
        "short": "CL",
        "tone": "#f1e6dc",
        "logo": "assets/images/cases/bussola-logos/claude.svg"
      },
      {
        "name": "Cursor",
        "short": "CU",
        "tone": "#eef0f4",
        "logo": "assets/images/cases/bussola-logos/cursor.svg"
      },
      {
        "name": "Grok",
        "short": "GR",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": "assets/images/cases/bussola/new-gtmquant.png",
    "image_alt": "Mapa do conjunto de agentes de marketing da GTMQuant",
    "media_kind": "imagem",
    "source_url": "https://x.com/thegreatola/status/2024397378195784042",
    "sources": [
      {
        "label": "Post original com o relato",
        "url": "https://x.com/thegreatola/status/2024397378195784042"
      },
      {
        "label": "Perfil do autor e vínculo declarado",
        "url": "https://x.com/thegreatola"
      },
      {
        "label": "Produto ou site relacionado",
        "url": "http://gtmquant.com"
      }
    ],
    "missing": "Horas poupadas, clientes, receita, custo recorrente exato, disponibilidade e logs de qualidade.",
    "research": {
      "status": "Piloto em produção",
      "readTime": 7,
      "executiveSummary": "Uma pessoa não técnica construiu, em dois meses, um conjunto de onze agentes de marketing hospedados na nuvem. Figma organizou fluxo e estrutura; Grok ou GPT apoiou requisitos; Claude e Cursor cuidaram da construção. O gasto total divulgado supera US$ 750.",
      "context": "O objetivo era evitar hardware dedicado e montar uma operação de agentes que compartilhassem dados. O autor enfatiza que o sistema não funciona com um único prompt: precisou de treinamento, dados, arquitetura e trabalho de produção.",
      "sourceRelationship": "Relato direto do criador com mapa do sistema e site público da GTMQuant. O post é transparente sobre custo e riscos, mas não mostra clientes, horas poupadas, tarefas concluídas ou disponibilidade.",
      "implementation": [
        {
          "title": "Escrever PRD e arquitetura",
          "detail": "O processo começa em um modelo geral, como Grok ou GPT, para transformar a ideia em requisitos e estrutura.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Mapear o fluxo no Figma",
          "detail": "A relação entre agentes, dados e tarefas é organizada visualmente antes da construção.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Construir com modelos avançados",
          "detail": "Claude ou Cursor executa a aplicação a partir do PRD e da arquitetura.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Alimentar com dados reais",
          "detail": "Os onze agentes receberam dados e aprendizados do mundo real durante as semanas de desenvolvimento.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Hospedar na nuvem",
          "detail": "A operação evita um Mac mini e mantém os agentes disponíveis fora da máquina pessoal.",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Reconhecer limites",
          "detail": "O autor aponta contexto esgotado, ataques, vazamento de chaves e custo de manutenção como problemas reais.",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "PRD, dados de marketing, insights reais e tarefas distribuídas entre onze papéis.",
        "orchestration": "Agentes hospedados compartilham contexto e executam funções dentro de um fluxo desenhado no Figma.",
        "human": "O criador dirige, treina, monitora custo, corrige falhas e protege credenciais.",
        "output": "Sistema de onze agentes para tarefas de marketing."
      },
      "metrics": [
        {
          "metric": "Tempo de construção",
          "before": "Sistema inexistente",
          "after": "11 agentes",
          "change": "2 meses",
          "period": "Construção inicial",
          "basis": "Linha do tempo declarada pelo criador"
        },
        {
          "metric": "Custo acumulado",
          "before": "US$ 0",
          "after": "US$ 750+",
          "change": "Maior parte atribuída ao plano do Cursor",
          "period": "2 meses",
          "basis": "Estimativa do autor"
        },
        {
          "metric": "Custo de projetos menores",
          "before": "Não divulgado",
          "after": "Abaixo de US$ 200/mês",
          "change": "Faixa operacional",
          "period": "Mensal",
          "basis": "Estimativa geral, não do conjunto completo"
        }
      ],
      "lessons": [
        "Sistemas multiagente exigem arquitetura e dados, não apenas prompts.",
        "Hospedagem em nuvem transfere custo de hardware para operação recorrente.",
        "O próprio relato mostra que segurança e manutenção são parte do produto."
      ],
      "risks": [
        "Chaves privadas, ataques e isolamento entre agentes.",
        "Contexto esgotado e decisões inconsistentes entre agentes.",
        "Sem horas poupadas, clientes, receita ou logs de qualidade."
      ],
      "editorialVerdict": "Case transparente sobre construção e limitações. Demonstra capacidade técnica, mas ainda não comprova resultado de negócio.",
      "additionalSources": [
        {
          "label": "Site público da GTMQuant",
          "url": "http://gtmquant.com"
        }
      ]
    }
  },
  {
    "id": "reddit-cosmetics-support-helpscout",
    "rank": 51,
    "title": "Suporte de e-commerce caiu de quatro dias para 2,5 horas",
    "company": "Empresa anônima · Cosméticos e e-commerce",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Atendimento & vendas",
    "sector": "Cosméticos e e-commerce",
    "impact": "Crescimento",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 96,
    "result": "Resposta média de 4 dias para 2,5 horas",
    "result_context": "Volume atendido cresceu cerca de 200%",
    "time": "2 semanas após uma semana de auditoria · 6 semanas",
    "source_type": "Relato no Reddit",
    "problem": "Negócio de aproximadamente US$ 2 milhões e mais de 150 tickets semanais. Resposta média de 4 dias. Uma funcionária gastava mais de 6 horas por dia no suporte. CSAT de 2,1/5",
    "summary": "Empresa anônima · Cosméticos e e-commerce aplicou HelpScout, Shopify, Make, OpenAI para enfrentar um gargalo em cosméticos e e-commerce. O resultado divulgado foi Resposta média de 4 dias para 2,5 horas. Volume atendido cresceu cerca de 200%.",
    "content": "Negócio de aproximadamente US$ 2 milhões e mais de 150 tickets semanais. Resposta média de 4 dias. Uma funcionária gastava mais de 6 horas por dia no suporte. CSAT de 2,1/5",
    "flow": [
      "Auditar tickets e separar dúvidas repetitivas de exceções",
      "Capturar o ticket no HelpScout",
      "Consultar pedido, cliente e status no Shopify",
      "Classificar intenção e montar rascunho com IA",
      "Encaminhar casos sensíveis para a atendente",
      "Registrar aprovação, envio e categoria para melhorar as regras"
    ],
    "outcomes": [
      "Resposta média de 4 dias para 2,5 horas",
      "Volume atendido cresceu cerca de 200%",
      "Trabalho repetitivo caiu de 6 para 1,5 hora por dia",
      "CSAT subiu de 2,1 para 4,3",
      "Custo de suporte caiu 43%"
    ],
    "controls": [
      "Revisão humana antes de enviar",
      "Exceções e casos ambíguos não são respondidos automaticamente",
      "Auditoria inicial usada para definir categorias e limites"
    ],
    "tools": [
      {
        "name": "HelpScout",
        "short": "HE",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Shopify",
        "short": "SH",
        "tone": "#eef7e8",
        "logo": null
      },
      {
        "name": "Make",
        "short": "MA",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "OpenAI",
        "short": "OP",
        "tone": "#e8f7f2",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/automation/comments/1npa3j7/how_we_cut_a_clients_customer_support_time_43/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/automation/comments/1npa3j7/how_we_cut_a_clients_customer_support_time_43/"
      }
    ],
    "missing": "Empresa não identificada Resultados declarados pelo implementador",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Cosméticos e e-commerce aplicou HelpScout, Shopify, Make, OpenAI para enfrentar um gargalo em cosméticos e e-commerce. O resultado divulgado foi Resposta média de 4 dias para 2,5 horas. Volume atendido cresceu cerca de 200%.",
      "context": "Negócio de aproximadamente US$ 2 milhões e mais de 150 tickets semanais. Resposta média de 4 dias. Uma funcionária gastava mais de 6 horas por dia no suporte. CSAT de 2,1/5",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Auditar tickets e separar dúvidas repetitivas de exceções",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Capturar o ticket no HelpScout",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Consultar pedido, cliente e status no Shopify",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Classificar intenção e montar rascunho com IA",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Encaminhar casos sensíveis para a atendente",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Registrar aprovação, envio e categoria para melhorar as regras",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Negócio de aproximadamente US$ 2 milhões e mais de 150 tickets semanais. Resposta média de 4 dias. Uma funcionária gastava mais de 6 horas por dia no suporte. CSAT de 2,1/5",
        "orchestration": "Auditar tickets e separar dúvidas repetitivas de exceções Capturar o ticket no HelpScout Consultar pedido, cliente e status no Shopify Classificar intenção e montar rascunho com IA Encaminhar casos sensíveis para a atendente Registrar aprovação, envio e categoria para melhorar as regras",
        "human": "Revisão humana antes de enviar Exceções e casos ambíguos não são respondidos automaticamente Auditoria inicial usada para definir categorias e limites",
        "output": "Resposta média de 4 dias para 2,5 horas. Volume atendido cresceu cerca de 200%."
      },
      "metrics": [
        {
          "metric": "Crescimento",
          "before": "Base não divulgada",
          "after": "Resposta média de 4 dias para 2,5 horas",
          "change": "Volume atendido cresceu cerca de 200%",
          "period": "2 semanas após uma semana de auditoria · 6 semanas",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Resposta média de 4 dias para 2,5 horas",
          "change": "Conforme relato público",
          "period": "2 semanas após uma semana de auditoria · 6 semanas",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Volume atendido cresceu cerca de 200%",
          "change": "Conforme relato público",
          "period": "2 semanas após uma semana de auditoria · 6 semanas",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Trabalho repetitivo caiu de 6 para 1,5 hora por dia",
          "change": "Conforme relato público",
          "period": "2 semanas após uma semana de auditoria · 6 semanas",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "CSAT subiu de 2,1 para 4,3",
          "change": "Conforme relato público",
          "period": "2 semanas após uma semana de auditoria · 6 semanas",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Custo de suporte caiu 43%",
          "change": "Conforme relato público",
          "period": "2 semanas após uma semana de auditoria · 6 semanas",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Revisão humana antes de enviar",
        "Exceções e casos ambíguos não são respondidos automaticamente",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa não identificada Resultados declarados pelo implementador",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-multi-agent-social-content",
    "rank": 52,
    "title": "Equipe multiagente economiza pelo menos três horas por dia em conteúdo",
    "company": "Empresa anônima · Marketing e conteúdo",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Marketing & conteúdo",
    "sector": "Marketing e conteúdo",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 86,
    "result": "Pelo menos 3 horas por dia economizadas",
    "result_context": "Capacidade de reagir mais rápido a tendências",
    "time": "1 semana · 4 semanas",
    "source_type": "Relato no Reddit",
    "problem": "Pesquisa, redação, adaptação por canal, imagem e publicação eram manuais. A equipe quase não conseguia manter frequência no LinkedIn",
    "summary": "Empresa anônima · Marketing e conteúdo aplicou n8n, Notion, Discord, LLM e gerador de imagens não identificados para enfrentar um gargalo em marketing e conteúdo. O resultado divulgado foi Pelo menos 3 horas por dia economizadas. Capacidade de reagir mais rápido a tendências.",
    "content": "Pesquisa, redação, adaptação por canal, imagem e publicação eram manuais. A equipe quase não conseguia manter frequência no LinkedIn",
    "flow": [
      "Iniciar por chat ou automaticamente a cada 12 horas",
      "Agente mestre escolhe e distribui o tema",
      "Subagentes pesquisam, escrevem, criticam e adaptam para LinkedIn e Facebook",
      "Gerar prompt e imagem",
      "Salvar tudo no Notion para edição humana",
      "Publicar e enviar os links ao Discord"
    ],
    "outcomes": [
      "Pelo menos 3 horas por dia economizadas",
      "Capacidade de reagir mais rápido a tendências",
      "Edição final descrita como mínima após quatro semanas"
    ],
    "controls": [
      "Revisão e edição obrigatórias no Notion",
      "Agente crítico dentro do fluxo",
      "Separação de papéis entre subagentes"
    ],
    "tools": [
      {
        "name": "n8n",
        "short": "N8",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Notion",
        "short": "NO",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Discord",
        "short": "DI",
        "tone": "#fff0ef",
        "logo": null
      },
      {
        "name": "LLM e gerador de imagens não identificados",
        "short": "LE",
        "tone": "#e8f7f2",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/n8n/comments/1s5uymw/this_workflow_has_saved_us_a_at_least_3hday/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/n8n/comments/1s5uymw/this_workflow_has_saved_us_a_at_least_3hday/"
      }
    ],
    "missing": "Empresa e modelos não identificados Métrica de engajamento não foi numericamente publicada",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Marketing e conteúdo aplicou n8n, Notion, Discord, LLM e gerador de imagens não identificados para enfrentar um gargalo em marketing e conteúdo. O resultado divulgado foi Pelo menos 3 horas por dia economizadas. Capacidade de reagir mais rápido a tendências.",
      "context": "Pesquisa, redação, adaptação por canal, imagem e publicação eram manuais. A equipe quase não conseguia manter frequência no LinkedIn",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Iniciar por chat ou automaticamente a cada 12 horas",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Agente mestre escolhe e distribui o tema",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Subagentes pesquisam, escrevem, criticam e adaptam para LinkedIn e Facebook",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar prompt e imagem",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Salvar tudo no Notion para edição humana",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Publicar e enviar os links ao Discord",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Pesquisa, redação, adaptação por canal, imagem e publicação eram manuais. A equipe quase não conseguia manter frequência no LinkedIn",
        "orchestration": "Iniciar por chat ou automaticamente a cada 12 horas Agente mestre escolhe e distribui o tema Subagentes pesquisam, escrevem, criticam e adaptam para LinkedIn e Facebook Gerar prompt e imagem Salvar tudo no Notion para edição humana Publicar e enviar os links ao Discord",
        "human": "Revisão e edição obrigatórias no Notion Agente crítico dentro do fluxo Separação de papéis entre subagentes",
        "output": "Pelo menos 3 horas por dia economizadas. Capacidade de reagir mais rápido a tendências."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Pelo menos 3 horas por dia economizadas",
          "change": "Capacidade de reagir mais rápido a tendências",
          "period": "1 semana · 4 semanas",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Pelo menos 3 horas por dia economizadas",
          "change": "Conforme relato público",
          "period": "1 semana · 4 semanas",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Capacidade de reagir mais rápido a tendências",
          "change": "Conforme relato público",
          "period": "1 semana · 4 semanas",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Edição final descrita como mínima após quatro semanas",
          "change": "Conforme relato público",
          "period": "1 semana · 4 semanas",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Revisão e edição obrigatórias no Notion",
        "Agente crítico dentro do fluxo",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa e modelos não identificados Métrica de engajamento não foi numericamente publicada",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-professional-services-onboarding",
    "rank": 53,
    "title": "Onboarding de serviços profissionais caiu de três horas para 25 minutos",
    "company": "Empresa anônima · Serviços profissionais",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Finanças & operações",
    "sector": "Serviços profissionais",
    "impact": "Relacionamento",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 84,
    "result": "Tempo por cliente caiu de 3 horas para 25 minutos",
    "result_context": "Padronização reduziu retrabalho e variação do onboarding",
    "time": "2 semanas de padronização do processo · Não informado",
    "source_type": "Relato no Reddit",
    "problem": "Três horas por novo cliente. E-mails, coleta de documentos e criação de pastas manuais. Processo inconsistente entre clientes",
    "summary": "Empresa anônima · Serviços profissionais aplicou Make, Formulário de intake, Armazenamento e e-mail não identificados para enfrentar um gargalo em serviços profissionais. O resultado divulgado foi Tempo por cliente caiu de 3 horas para 25 minutos. Padronização reduziu retrabalho e variação do onboarding.",
    "content": "Três horas por novo cliente. E-mails, coleta de documentos e criação de pastas manuais. Processo inconsistente entre clientes",
    "flow": [
      "Cliente preenche intake estruturado",
      "Automação valida campos obrigatórios",
      "Cria pasta e estrutura padrão",
      "Dispara solicitação de documentos pendentes",
      "Agenda próximos passos e avisa o responsável",
      "Equipe intervém apenas nas exceções"
    ],
    "outcomes": [
      "Tempo por cliente caiu de 3 horas para 25 minutos",
      "Padronização reduziu retrabalho e variação do onboarding"
    ],
    "controls": [
      "Automação só começou após duas semanas de desenho do processo",
      "Exceções continuam com atendimento humano"
    ],
    "tools": [
      {
        "name": "Make",
        "short": "MA",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Formulário de intake",
        "short": "FD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Armazenamento e e-mail não identificados",
        "short": "AE",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/automation/comments/1tcttu8/5_workflow_automations_that_actually_moved_the/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/automation/comments/1tcttu8/5_workflow_automations_that_actually_moved_the/"
      }
    ],
    "missing": "Empresa e integrações específicas não divulgadas Sem janela de observação",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Serviços profissionais aplicou Make, Formulário de intake, Armazenamento e e-mail não identificados para enfrentar um gargalo em serviços profissionais. O resultado divulgado foi Tempo por cliente caiu de 3 horas para 25 minutos. Padronização reduziu retrabalho e variação do onboarding.",
      "context": "Três horas por novo cliente. E-mails, coleta de documentos e criação de pastas manuais. Processo inconsistente entre clientes",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Cliente preenche intake estruturado",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Automação valida campos obrigatórios",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Cria pasta e estrutura padrão",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Dispara solicitação de documentos pendentes",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Agenda próximos passos e avisa o responsável",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Equipe intervém apenas nas exceções",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Três horas por novo cliente. E-mails, coleta de documentos e criação de pastas manuais. Processo inconsistente entre clientes",
        "orchestration": "Cliente preenche intake estruturado Automação valida campos obrigatórios Cria pasta e estrutura padrão Dispara solicitação de documentos pendentes Agenda próximos passos e avisa o responsável Equipe intervém apenas nas exceções",
        "human": "Automação só começou após duas semanas de desenho do processo Exceções continuam com atendimento humano",
        "output": "Tempo por cliente caiu de 3 horas para 25 minutos. Padronização reduziu retrabalho e variação do onboarding."
      },
      "metrics": [
        {
          "metric": "Relacionamento",
          "before": "Base não divulgada",
          "after": "Tempo por cliente caiu de 3 horas para 25 minutos",
          "change": "Padronização reduziu retrabalho e variação do onboarding",
          "period": "2 semanas de padronização do processo · Não informado",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Tempo por cliente caiu de 3 horas para 25 minutos",
          "change": "Conforme relato público",
          "period": "2 semanas de padronização do processo · Não informado",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Padronização reduziu retrabalho e variação do onboarding",
          "change": "Conforme relato público",
          "period": "2 semanas de padronização do processo · Não informado",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Automação só começou após duas semanas de desenho do processo",
        "Exceções continuam com atendimento humano",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa e integrações específicas não divulgadas Sem janela de observação",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-ecommerce-weekly-ops-report",
    "rank": 54,
    "title": "Relatório operacional de e-commerce caiu de quatro horas para 20 minutos",
    "company": "Empresa anônima · E-commerce",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Atendimento & vendas",
    "sector": "E-commerce",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 83,
    "result": "Rotina semanal caiu de 3-4 horas para aproximadamente 20 minutos",
    "result_context": "O investimento principal passou a ser qualidade de dados, não redação",
    "time": "2 dias para automatizar, após 3 semanas limpando dados · Rotina semanal",
    "source_type": "Relato no Reddit",
    "problem": "Três a quatro horas toda segunda-feira. Dados inconsistentes vindos de várias fontes. Resumo executivo escrito manualmente",
    "summary": "Empresa anônima · E-commerce aplicou Webhook agendado, LLM, Planilhas e fontes de e-commerce não identificadas para enfrentar um gargalo em e-commerce. O resultado divulgado foi Rotina semanal caiu de 3-4 horas para aproximadamente 20 minutos. O investimento principal passou a ser qualidade de dados, não redação.",
    "content": "Três a quatro horas toda segunda-feira. Dados inconsistentes vindos de várias fontes. Resumo executivo escrito manualmente",
    "flow": [
      "Executar webhook em horário fixo",
      "Coletar vendas, operação e exceções",
      "Normalizar nomes, datas e campos",
      "Calcular indicadores determinísticos",
      "Usar LLM apenas para redigir o resumo",
      "Entregar relatório para revisão"
    ],
    "outcomes": [
      "Rotina semanal caiu de 3-4 horas para aproximadamente 20 minutos",
      "O investimento principal passou a ser qualidade de dados, não redação"
    ],
    "controls": [
      "Cálculos feitos antes do LLM",
      "Três semanas dedicadas à limpeza das fontes",
      "Resumo revisado antes de circular"
    ],
    "tools": [
      {
        "name": "Webhook agendado",
        "short": "WA",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "LLM",
        "short": "LL",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Planilhas e fontes de e-commerce não identificadas",
        "short": "PE",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/automation/comments/1tcttu8/5_workflow_automations_that_actually_moved_the/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/automation/comments/1tcttu8/5_workflow_automations_that_actually_moved_the/"
      }
    ],
    "missing": "Empresa e stack completo não divulgados Sem valor financeiro reportado",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · E-commerce aplicou Webhook agendado, LLM, Planilhas e fontes de e-commerce não identificadas para enfrentar um gargalo em e-commerce. O resultado divulgado foi Rotina semanal caiu de 3-4 horas para aproximadamente 20 minutos. O investimento principal passou a ser qualidade de dados, não redação.",
      "context": "Três a quatro horas toda segunda-feira. Dados inconsistentes vindos de várias fontes. Resumo executivo escrito manualmente",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Executar webhook em horário fixo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Coletar vendas, operação e exceções",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Normalizar nomes, datas e campos",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Calcular indicadores determinísticos",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Usar LLM apenas para redigir o resumo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Entregar relatório para revisão",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Três a quatro horas toda segunda-feira. Dados inconsistentes vindos de várias fontes. Resumo executivo escrito manualmente",
        "orchestration": "Executar webhook em horário fixo Coletar vendas, operação e exceções Normalizar nomes, datas e campos Calcular indicadores determinísticos Usar LLM apenas para redigir o resumo Entregar relatório para revisão",
        "human": "Cálculos feitos antes do LLM Três semanas dedicadas à limpeza das fontes Resumo revisado antes de circular",
        "output": "Rotina semanal caiu de 3-4 horas para aproximadamente 20 minutos. O investimento principal passou a ser qualidade de dados, não redação."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Rotina semanal caiu de 3-4 horas para aproximadamente 20 minutos",
          "change": "O investimento principal passou a ser qualidade de dados, não redação",
          "period": "2 dias para automatizar, após 3 semanas limpando dados · Rotina semanal",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Rotina semanal caiu de 3-4 horas para aproximadamente 20 minutos",
          "change": "Conforme relato público",
          "period": "2 dias para automatizar, após 3 semanas limpando dados · Rotina semanal",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "O investimento principal passou a ser qualidade de dados, não redação",
          "change": "Conforme relato público",
          "period": "2 dias para automatizar, após 3 semanas limpando dados · Rotina semanal",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Cálculos feitos antes do LLM",
        "Três semanas dedicadas à limpeza das fontes",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa e stack completo não divulgados Sem valor financeiro reportado",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-whatsapp-pricing-invoicing",
    "rank": 55,
    "title": "Precificação e faturamento pelo WhatsApp passou de 45 para menos de um minuto",
    "company": "Empresa anônima · Vendas e distribuição",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Produção especializada",
    "sector": "Vendas e distribuição",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 91,
    "result": "Primeira versão em Python reduziu o ciclo para 10 minutos",
    "result_context": "Versão n8n + Python reduziu para menos de 1 minuto",
    "time": "4 dias · Uso real por um funcionário de vendas",
    "source_type": "Relato no Reddit",
    "problem": "Consulta de preço e geração de fatura levavam 20-45 minutos. ERP não tinha integração simples para o processo. Operação dependia de navegação manual",
    "summary": "Empresa anônima · Vendas e distribuição aplicou WhatsApp, n8n, Python, ERP via navegador headless para enfrentar um gargalo em vendas e distribuição. O resultado divulgado foi Primeira versão em Python reduziu o ciclo para 10 minutos. Versão n8n + Python reduziu para menos de 1 minuto.",
    "content": "Consulta de preço e geração de fatura levavam 20-45 minutos. ERP não tinha integração simples para o processo. Operação dependia de navegação manual",
    "flow": [
      "Funcionário envia pedido em linguagem natural no WhatsApp",
      "n8n interpreta itens e parâmetros",
      "Python consulta e manipula o ERP",
      "Sistema calcula preço em tempo real",
      "Gera documento de cobrança",
      "Devolve resultado no WhatsApp e registra a execução"
    ],
    "outcomes": [
      "Primeira versão em Python reduziu o ciclo para 10 minutos",
      "Versão n8n + Python reduziu para menos de 1 minuto",
      "Processo passou a ser acionado pelo canal já usado pelo vendedor"
    ],
    "controls": [
      "Automação local para reduzir exposição do ERP",
      "Otimização em duas etapas, preservando uma versão funcional",
      "Entradas estruturadas antes de executar no sistema"
    ],
    "tools": [
      {
        "name": "WhatsApp",
        "short": "WH",
        "tone": "#fff0ef",
        "logo": null
      },
      {
        "name": "n8n",
        "short": "N8",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Python",
        "short": "PY",
        "tone": "#eaf2ff",
        "logo": null
      },
      {
        "name": "ERP via navegador headless",
        "short": "EV",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/automation/comments/1rtif85/i_built_a_real_time_whatsapp_pricing_and/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/automation/comments/1rtif85/i_built_a_real_time_whatsapp_pricing_and/"
      }
    ],
    "missing": "Empresa não identificada Automação por navegador exige monitoramento contra mudanças de interface",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Vendas e distribuição aplicou WhatsApp, n8n, Python, ERP via navegador headless para enfrentar um gargalo em vendas e distribuição. O resultado divulgado foi Primeira versão em Python reduziu o ciclo para 10 minutos. Versão n8n + Python reduziu para menos de 1 minuto.",
      "context": "Consulta de preço e geração de fatura levavam 20-45 minutos. ERP não tinha integração simples para o processo. Operação dependia de navegação manual",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Funcionário envia pedido em linguagem natural no WhatsApp",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "n8n interpreta itens e parâmetros",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Python consulta e manipula o ERP",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Sistema calcula preço em tempo real",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Gera documento de cobrança",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Devolve resultado no WhatsApp e registra a execução",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Consulta de preço e geração de fatura levavam 20-45 minutos. ERP não tinha integração simples para o processo. Operação dependia de navegação manual",
        "orchestration": "Funcionário envia pedido em linguagem natural no WhatsApp n8n interpreta itens e parâmetros Python consulta e manipula o ERP Sistema calcula preço em tempo real Gera documento de cobrança Devolve resultado no WhatsApp e registra a execução",
        "human": "Automação local para reduzir exposição do ERP Otimização em duas etapas, preservando uma versão funcional Entradas estruturadas antes de executar no sistema",
        "output": "Primeira versão em Python reduziu o ciclo para 10 minutos. Versão n8n + Python reduziu para menos de 1 minuto."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Primeira versão em Python reduziu o ciclo para 10 minutos",
          "change": "Versão n8n + Python reduziu para menos de 1 minuto",
          "period": "4 dias · Uso real por um funcionário de vendas",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Primeira versão em Python reduziu o ciclo para 10 minutos",
          "change": "Conforme relato público",
          "period": "4 dias · Uso real por um funcionário de vendas",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Versão n8n + Python reduziu para menos de 1 minuto",
          "change": "Conforme relato público",
          "period": "4 dias · Uso real por um funcionário de vendas",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Processo passou a ser acionado pelo canal já usado pelo vendedor",
          "change": "Conforme relato público",
          "period": "4 dias · Uso real por um funcionário de vendas",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Automação local para reduzir exposição do ERP",
        "Otimização em duas etapas, preservando uma versão funcional",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa não identificada Automação por navegador exige monitoramento contra mudanças de interface",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-email-summary-action-list",
    "rank": 56,
    "title": "E-mails viram resumo, responsável e prazo com aprovação humana",
    "company": "Empresa anônima · Operações e atendimento",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Atendimento & vendas",
    "sector": "Operações e atendimento",
    "impact": "Economia de tempo",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 84,
    "result": "Economia relatada de 30-60 minutos por dia",
    "result_context": "Menos tarefas perdidas entre caixa de entrada e sistema de execução",
    "time": "Não informado · Uso diário",
    "source_type": "Relato no Reddit",
    "problem": "Leitura e transformação manual de e-mails em tarefas. Prazos implícitos eram fonte de erro. 30-60 minutos diários consumidos pelo processo",
    "summary": "Empresa anônima · Operações e atendimento aplicou Gmail, Outlook, Zapier, Make, OpenAI, Notion, Jira para enfrentar um gargalo em operações e atendimento. O resultado divulgado foi Economia relatada de 30-60 minutos por dia. Menos tarefas perdidas entre caixa de entrada e sistema de execução.",
    "content": "Leitura e transformação manual de e-mails em tarefas. Prazos implícitos eram fonte de erro. 30-60 minutos diários consumidos pelo processo",
    "flow": [
      "Capturar e-mail recebido",
      "Gerar resumo de três tópicos",
      "Extrair ação, responsável e prazo",
      "Citar a frase exata que sustenta o prazo",
      "Marcar 'sem prazo explícito' quando não houver evidência",
      "Enviar para aprovação e então criar item no Notion ou Jira"
    ],
    "outcomes": [
      "Economia relatada de 30-60 minutos por dia",
      "Menos tarefas perdidas entre caixa de entrada e sistema de execução"
    ],
    "controls": [
      "Citação obrigatória da origem do prazo",
      "Limiares de confiança",
      "Aprovação humana para ações de maior risco"
    ],
    "tools": [
      {
        "name": "Gmail",
        "short": "GM",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Outlook",
        "short": "OU",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Zapier",
        "short": "ZA",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Make",
        "short": "MA",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "OpenAI",
        "short": "OP",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Notion",
        "short": "NO",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Jira",
        "short": "JI",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/automation/comments/1r91xqh/has_ai_automation_actually_worked_for_you/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/automation/comments/1r91xqh/has_ai_automation_actually_worked_for_you/"
      }
    ],
    "missing": "Empresa e período de implantação não informados Resultado de tempo é estimado",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Operações e atendimento aplicou Gmail, Outlook, Zapier, Make, OpenAI, Notion, Jira para enfrentar um gargalo em operações e atendimento. O resultado divulgado foi Economia relatada de 30-60 minutos por dia. Menos tarefas perdidas entre caixa de entrada e sistema de execução.",
      "context": "Leitura e transformação manual de e-mails em tarefas. Prazos implícitos eram fonte de erro. 30-60 minutos diários consumidos pelo processo",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Capturar e-mail recebido",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar resumo de três tópicos",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Extrair ação, responsável e prazo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Citar a frase exata que sustenta o prazo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Marcar 'sem prazo explícito' quando não houver evidência",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Enviar para aprovação e então criar item no Notion ou Jira",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Leitura e transformação manual de e-mails em tarefas. Prazos implícitos eram fonte de erro. 30-60 minutos diários consumidos pelo processo",
        "orchestration": "Capturar e-mail recebido Gerar resumo de três tópicos Extrair ação, responsável e prazo Citar a frase exata que sustenta o prazo Marcar 'sem prazo explícito' quando não houver evidência Enviar para aprovação e então criar item no Notion ou Jira",
        "human": "Citação obrigatória da origem do prazo Limiares de confiança Aprovação humana para ações de maior risco",
        "output": "Economia relatada de 30-60 minutos por dia. Menos tarefas perdidas entre caixa de entrada e sistema de execução."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Economia relatada de 30-60 minutos por dia",
          "change": "Menos tarefas perdidas entre caixa de entrada e sistema de execução",
          "period": "Não informado · Uso diário",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Economia relatada de 30-60 minutos por dia",
          "change": "Conforme relato público",
          "period": "Não informado · Uso diário",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Menos tarefas perdidas entre caixa de entrada e sistema de execução",
          "change": "Conforme relato público",
          "period": "Não informado · Uso diário",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Citação obrigatória da origem do prazo",
        "Limiares de confiança",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa e período de implantação não informados Resultado de tempo é estimado",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-law-firm-candle-clio",
    "rank": 57,
    "title": "Oito advogados reduziram rascunhos de e-mail de cinco minutos para 30 segundos",
    "company": "Empresa anônima · Jurídico",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Pesquisa & conhecimento",
    "sector": "Jurídico",
    "impact": "Economia de tempo",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 90,
    "result": "Rascunho típico caiu de 5 minutos para cerca de 30 segundos",
    "result_context": "Economia aproximada de 1,5 hora por advogado por dia",
    "time": "Implantação e testes ao longo do último ano · Cerca de 1 ano",
    "source_type": "Relato no Reddit",
    "problem": "Oito advogados. Duas a três horas por dia em e-mail. Cada resposta exigia recuperar o contexto do caso no Clio",
    "summary": "Empresa anônima · Jurídico aplicou Candle AI, Clio, Outlook, Gmail para enfrentar um gargalo em jurídico. O resultado divulgado foi Rascunho típico caiu de 5 minutos para cerca de 30 segundos. Economia aproximada de 1,5 hora por advogado por dia.",
    "content": "Oito advogados. Duas a três horas por dia em e-mail. Cada resposta exigia recuperar o contexto do caso no Clio",
    "flow": [
      "Ler o e-mail recebido",
      "Localizar o caso e recuperar contexto no Clio",
      "Redigir resposta adequada ao histórico",
      "Advogado revisa, edita e envia",
      "Registrar nota ou tarefa correspondente no Clio",
      "Processar caixa em três lotes para reduzir interrupções"
    ],
    "outcomes": [
      "Rascunho típico caiu de 5 minutos para cerca de 30 segundos",
      "Economia aproximada de 1,5 hora por advogado por dia"
    ],
    "controls": [
      "Nenhum e-mail jurídico é enviado sem revisão",
      "Acesso contextual limitado ao caso correspondente",
      "Processamento em lotes evita decisões contínuas e impulsivas"
    ],
    "tools": [
      {
        "name": "Candle AI",
        "short": "CA",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Clio",
        "short": "CL",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Outlook",
        "short": "OU",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Gmail",
        "short": "GM",
        "tone": "#edf4ff",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/automation/comments/1n62yr8/law_firm_automation_process_quote/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/automation/comments/1n62yr8/law_firm_automation_process_quote/"
      }
    ],
    "missing": "Escritório não identificado Cálculo de economia não foi auditado",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Jurídico aplicou Candle AI, Clio, Outlook, Gmail para enfrentar um gargalo em jurídico. O resultado divulgado foi Rascunho típico caiu de 5 minutos para cerca de 30 segundos. Economia aproximada de 1,5 hora por advogado por dia.",
      "context": "Oito advogados. Duas a três horas por dia em e-mail. Cada resposta exigia recuperar o contexto do caso no Clio",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Ler o e-mail recebido",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Localizar o caso e recuperar contexto no Clio",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Redigir resposta adequada ao histórico",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Advogado revisa, edita e envia",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Registrar nota ou tarefa correspondente no Clio",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Processar caixa em três lotes para reduzir interrupções",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Oito advogados. Duas a três horas por dia em e-mail. Cada resposta exigia recuperar o contexto do caso no Clio",
        "orchestration": "Ler o e-mail recebido Localizar o caso e recuperar contexto no Clio Redigir resposta adequada ao histórico Advogado revisa, edita e envia Registrar nota ou tarefa correspondente no Clio Processar caixa em três lotes para reduzir interrupções",
        "human": "Nenhum e-mail jurídico é enviado sem revisão Acesso contextual limitado ao caso correspondente Processamento em lotes evita decisões contínuas e impulsivas",
        "output": "Rascunho típico caiu de 5 minutos para cerca de 30 segundos. Economia aproximada de 1,5 hora por advogado por dia."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Rascunho típico caiu de 5 minutos para cerca de 30 segundos",
          "change": "Economia aproximada de 1,5 hora por advogado por dia",
          "period": "Implantação e testes ao longo do último ano · Cerca de 1 ano",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Rascunho típico caiu de 5 minutos para cerca de 30 segundos",
          "change": "Conforme relato público",
          "period": "Implantação e testes ao longo do último ano · Cerca de 1 ano",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Economia aproximada de 1,5 hora por advogado por dia",
          "change": "Conforme relato público",
          "period": "Implantação e testes ao longo do último ano · Cerca de 1 ano",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Nenhum e-mail jurídico é enviado sem revisão",
        "Acesso contextual limitado ao caso correspondente",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Escritório não identificado Cálculo de economia não foi auditado",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-accountancy-six-workflows",
    "rank": 58,
    "title": "Firma contábil substitui três a quatro horas de redação por 15 minutos de revisão",
    "company": "Empresa anônima · Contabilidade",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Finanças & operações",
    "sector": "Contabilidade",
    "impact": "Economia de tempo",
    "implementation_bucket": "1-3 meses",
    "evidence": "Case B",
    "score": 94,
    "result": "95% de precisão de classificação relatada",
    "result_context": "90% dos rascunhos aprovados sem edição",
    "time": "Alguns meses · Uso diário após implantação",
    "source_type": "Relato no Reddit",
    "problem": "Três a quatro horas por dia escrevendo e organizando comunicações. Chamadas, e-mails, documentos e prazos em sistemas separados",
    "summary": "Empresa anônima · Contabilidade aplicou n8n, OpenAI, Gmail, Google Sheets para enfrentar um gargalo em contabilidade. O resultado divulgado foi 95% de precisão de classificação relatada. 90% dos rascunhos aprovados sem edição.",
    "content": "Três a quatro horas por dia escrevendo e organizando comunicações. Chamadas, e-mails, documentos e prazos em sistemas separados",
    "flow": [
      "Processar chamadas e gerar resumo",
      "Classificar e resumir e-mails",
      "Cobrar documentos pendentes",
      "Monitorar prazos",
      "Ler documentos fiscais",
      "Atualizar uma linha do tempo de atividade por cliente"
    ],
    "outcomes": [
      "95% de precisão de classificação relatada",
      "90% dos rascunhos aprovados sem edição",
      "Revisão diária de 10-15 minutos no lugar de 3-4 horas de escrita"
    ],
    "controls": [
      "Comunicações permanecem como rascunho",
      "Alertas para prazos e falhas",
      "Separação em seis workflows reduz impacto de erro"
    ],
    "tools": [
      {
        "name": "n8n",
        "short": "N8",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "OpenAI",
        "short": "OP",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Gmail",
        "short": "GM",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Google Sheets",
        "short": "GS",
        "tone": "#edf4ff",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/AiAutomations/comments/1ska28n/built_a_6workflow_ai_automation_system_for_an/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/AiAutomations/comments/1ska28n/built_a_6workflow_ai_automation_system_for_an/"
      }
    ],
    "missing": "Firma não identificada Amostra usada para as taxas não foi publicada",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Contabilidade aplicou n8n, OpenAI, Gmail, Google Sheets para enfrentar um gargalo em contabilidade. O resultado divulgado foi 95% de precisão de classificação relatada. 90% dos rascunhos aprovados sem edição.",
      "context": "Três a quatro horas por dia escrevendo e organizando comunicações. Chamadas, e-mails, documentos e prazos em sistemas separados",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Processar chamadas e gerar resumo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Classificar e resumir e-mails",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Cobrar documentos pendentes",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Monitorar prazos",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Ler documentos fiscais",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Atualizar uma linha do tempo de atividade por cliente",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Três a quatro horas por dia escrevendo e organizando comunicações. Chamadas, e-mails, documentos e prazos em sistemas separados",
        "orchestration": "Processar chamadas e gerar resumo Classificar e resumir e-mails Cobrar documentos pendentes Monitorar prazos Ler documentos fiscais Atualizar uma linha do tempo de atividade por cliente",
        "human": "Comunicações permanecem como rascunho Alertas para prazos e falhas Separação em seis workflows reduz impacto de erro",
        "output": "95% de precisão de classificação relatada. 90% dos rascunhos aprovados sem edição."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "95% de precisão de classificação relatada",
          "change": "90% dos rascunhos aprovados sem edição",
          "period": "Alguns meses · Uso diário após implantação",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "95% de precisão de classificação relatada",
          "change": "Conforme relato público",
          "period": "Alguns meses · Uso diário após implantação",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "90% dos rascunhos aprovados sem edição",
          "change": "Conforme relato público",
          "period": "Alguns meses · Uso diário após implantação",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Revisão diária de 10-15 minutos no lugar de 3-4 horas de escrita",
          "change": "Conforme relato público",
          "period": "Alguns meses · Uso diário após implantação",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Comunicações permanecem como rascunho",
        "Alertas para prazos e falhas",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Firma não identificada Amostra usada para as taxas não foi publicada",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-restaurant-social-automation",
    "rank": 59,
    "title": "Restaurante economiza 15 horas semanais e triplica engajamento",
    "company": "Empresa anônima · Restaurantes",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Produção especializada",
    "sector": "Restaurantes",
    "impact": "Crescimento",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 90,
    "result": "Cerca de 15 horas por semana economizadas",
    "result_context": "Engajamento cresceu aproximadamente 300%",
    "time": "Não informado; fluxos testados em cozinhas reais · Rotina semanal",
    "source_type": "Relato no Reddit",
    "problem": "Conteúdo dependia de fotos dispersas e disponibilidade do gerente. Menu, avaliações e redes sociais eram atualizados separadamente",
    "summary": "Empresa anônima · Restaurantes aplicou Google Drive, Dropbox, Slack, Airtable, Zapier, Make, Canva, ChatGPT, Buffer, Google Sheets, Trello para enfrentar um gargalo em restaurantes. O resultado divulgado foi Cerca de 15 horas por semana economizadas. Engajamento cresceu aproximadamente 300%.",
    "content": "Conteúdo dependia de fotos dispersas e disponibilidade do gerente. Menu, avaliações e redes sociais eram atualizados separadamente",
    "flow": [
      "Equipe deposita fotos e vídeos em uma pasta",
      "Automação organiza mídia e gera rascunhos",
      "Canva produz peças a partir de templates",
      "Responsável aprova e agenda",
      "UGC e avaliações são coletados e respondidos",
      "Mudanças de menu sincronizam canais",
      "Indicadores viram relatório e tarefas"
    ],
    "outcomes": [
      "Cerca de 15 horas por semana economizadas",
      "Engajamento cresceu aproximadamente 300%",
      "Menos divergência entre menu, perfis e campanhas"
    ],
    "controls": [
      "Aprovação humana antes de publicar",
      "Templates visuais limitam variação de marca",
      "Tarefas criadas quando há exceção ou avaliação sensível"
    ],
    "tools": [
      {
        "name": "Google Drive",
        "short": "GD",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Dropbox",
        "short": "DR",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Slack",
        "short": "SL",
        "tone": "#fff0ef",
        "logo": null
      },
      {
        "name": "Airtable",
        "short": "AI",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Zapier",
        "short": "ZA",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Make",
        "short": "MA",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Canva",
        "short": "CA",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "ChatGPT",
        "short": "CH",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Buffer",
        "short": "BU",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Google Sheets",
        "short": "GS",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Trello",
        "short": "TR",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/SocialMediaMarketing/comments/1ndhvyf/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/SocialMediaMarketing/comments/1ndhvyf/"
      }
    ],
    "missing": "Restaurante não identificado Período exato de observação não informado",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Restaurantes aplicou Google Drive, Dropbox, Slack, Airtable, Zapier, Make, Canva, ChatGPT, Buffer, Google Sheets, Trello para enfrentar um gargalo em restaurantes. O resultado divulgado foi Cerca de 15 horas por semana economizadas. Engajamento cresceu aproximadamente 300%.",
      "context": "Conteúdo dependia de fotos dispersas e disponibilidade do gerente. Menu, avaliações e redes sociais eram atualizados separadamente",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Equipe deposita fotos e vídeos em uma pasta",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Automação organiza mídia e gera rascunhos",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Canva produz peças a partir de templates",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Responsável aprova e agenda",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "UGC e avaliações são coletados e respondidos",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Mudanças de menu sincronizam canais",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Indicadores viram relatório e tarefas",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Conteúdo dependia de fotos dispersas e disponibilidade do gerente. Menu, avaliações e redes sociais eram atualizados separadamente",
        "orchestration": "Equipe deposita fotos e vídeos em uma pasta Automação organiza mídia e gera rascunhos Canva produz peças a partir de templates Responsável aprova e agenda UGC e avaliações são coletados e respondidos Mudanças de menu sincronizam canais Indicadores viram relatório e tarefas",
        "human": "Aprovação humana antes de publicar Templates visuais limitam variação de marca Tarefas criadas quando há exceção ou avaliação sensível",
        "output": "Cerca de 15 horas por semana economizadas. Engajamento cresceu aproximadamente 300%."
      },
      "metrics": [
        {
          "metric": "Crescimento",
          "before": "Base não divulgada",
          "after": "Cerca de 15 horas por semana economizadas",
          "change": "Engajamento cresceu aproximadamente 300%",
          "period": "Não informado; fluxos testados em cozinhas reais · Rotina semanal",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Cerca de 15 horas por semana economizadas",
          "change": "Conforme relato público",
          "period": "Não informado; fluxos testados em cozinhas reais · Rotina semanal",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Engajamento cresceu aproximadamente 300%",
          "change": "Conforme relato público",
          "period": "Não informado; fluxos testados em cozinhas reais · Rotina semanal",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Menos divergência entre menu, perfis e campanhas",
          "change": "Conforme relato público",
          "period": "Não informado; fluxos testados em cozinhas reais · Rotina semanal",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Aprovação humana antes de publicar",
        "Templates visuais limitam variação de marca",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Restaurante não identificado Período exato de observação não informado",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-apollo-clinic-documentation",
    "rank": 60,
    "title": "Apollo Clinic Kuwait: Apollo Clinic reduz documentação ambulatorial para 1-1,5 minuto",
    "company": "Apollo Clinic Kuwait",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Bem-estar & comunidade",
    "sector": "Saúde",
    "impact": "Relacionamento",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 92,
    "result": "Documentação caiu para 1-1,5 minuto por paciente",
    "result_context": "Outro local reportou redução de 85-90%",
    "time": "Semanas em modo sombra antes do uso efetivo · Mais de 30 pacientes por médico/dia no piloto",
    "source_type": "Relato no Reddit",
    "problem": "Documentação levava 10-15 minutos por paciente. Clínica multilíngue, com inglês e árabe. Seis a oito médicos e mais de 30 atendimentos diários",
    "summary": "Apollo Clinic Kuwait aplicou Surgyy, Microfones, EHR, Codificação ICD para enfrentar um gargalo em saúde. O resultado divulgado foi Documentação caiu para 1-1,5 minuto por paciente. Outro local reportou redução de 85-90%.",
    "content": "Documentação levava 10-15 minutos por paciente. Clínica multilíngue, com inglês e árabe. Seis a oito médicos e mais de 30 atendimentos diários",
    "flow": [
      "Capturar a conversa passivamente durante o atendimento, sem exigir digitação contínua do médico",
      "Separar falas e alternância entre inglês e árabe antes de estruturar a documentação",
      "Gerar uma nota clínica estruturada a partir da conversa capturada",
      "Sugerir códigos ICD associados ao conteúdo da nota para revisão",
      "Médico revisa a nota, corrige conteúdo e confirma os códigos sugeridos",
      "Enviar a versão aprovada ao EHR para manter o prontuário como registro final"
    ],
    "outcomes": [
      "Documentação caiu para 1-1,5 minuto por paciente",
      "Outro local reportou redução de 85-90%",
      "Menos digitação durante e depois da consulta"
    ],
    "controls": [
      "Modo sombra por semanas",
      "Revisão obrigatória do médico",
      "Ajustes de microfone, idioma e especialidade antes de escalar",
      "Ferramenta de consentimento/divulgação foi construída"
    ],
    "tools": [
      {
        "name": "Surgyy",
        "short": "SU",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Microfones",
        "short": "MI",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "EHR",
        "short": "EH",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Codificação ICD",
        "short": "CI",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/HealthInformatics/comments/1rce4ek/we_cut_opd_documentation_time_from_15_minutes_to/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/HealthInformatics/comments/1rce4ek/we_cut_opd_documentation_time_from_15_minutes_to/"
      }
    ],
    "missing": "Autor declara vínculo com a empresa fornecedora Resultados não auditados independentemente",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Apollo Clinic Kuwait aplicou Surgyy, Microfones, EHR, Codificação ICD para enfrentar um gargalo em saúde. O resultado divulgado foi Documentação caiu para 1-1,5 minuto por paciente. Outro local reportou redução de 85-90%.",
      "context": "Documentação levava 10-15 minutos por paciente. Clínica multilíngue, com inglês e árabe. Seis a oito médicos e mais de 30 atendimentos diários",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Capturar a conversa passivamente durante o atendimento, sem exigir digitação contínua do médico",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Separar falas e alternância entre inglês e árabe antes de estruturar a documentação",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar uma nota clínica estruturada a partir da conversa capturada",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Sugerir códigos ICD associados ao conteúdo da nota para revisão",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Médico revisa a nota, corrige conteúdo e confirma os códigos sugeridos",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Enviar a versão aprovada ao EHR para manter o prontuário como registro final",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Documentação levava 10-15 minutos por paciente. Clínica multilíngue, com inglês e árabe. Seis a oito médicos e mais de 30 atendimentos diários",
        "orchestration": "Capturar a conversa passivamente durante o atendimento, sem exigir digitação contínua do médico Separar falas e alternância entre inglês e árabe antes de estruturar a documentação Gerar uma nota clínica estruturada a partir da conversa capturada Sugerir códigos ICD associados ao conteúdo da nota para revisão Médico revisa a nota, corrige conteúdo e confirma os códigos sugeridos Enviar a versão aprovada ao EHR para manter o prontuário como registro final",
        "human": "Modo sombra por semanas Revisão obrigatória do médico Ajustes de microfone, idioma e especialidade antes de escalar Ferramenta de consentimento/divulgação foi construída",
        "output": "Documentação caiu para 1-1,5 minuto por paciente. Outro local reportou redução de 85-90%."
      },
      "metrics": [
        {
          "metric": "Relacionamento",
          "before": "Base não divulgada",
          "after": "Documentação caiu para 1-1,5 minuto por paciente",
          "change": "Outro local reportou redução de 85-90%",
          "period": "Semanas em modo sombra antes do uso efetivo · Mais de 30 pacientes por médico/dia no piloto",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Documentação caiu para 1-1,5 minuto por paciente",
          "change": "Conforme relato público",
          "period": "Semanas em modo sombra antes do uso efetivo · Mais de 30 pacientes por médico/dia no piloto",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Outro local reportou redução de 85-90%",
          "change": "Conforme relato público",
          "period": "Semanas em modo sombra antes do uso efetivo · Mais de 30 pacientes por médico/dia no piloto",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Menos digitação durante e depois da consulta",
          "change": "Conforme relato público",
          "period": "Semanas em modo sombra antes do uso efetivo · Mais de 30 pacientes por médico/dia no piloto",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Modo sombra por semanas",
        "Revisão obrigatória do médico",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Autor declara vínculo com a empresa fornecedora Resultados não auditados independentemente",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-london-dentist-receptionist",
    "rank": 61,
    "title": "Clínica odontológica opera recepcionista de voz por cerca de £47/mês",
    "company": "Empresa anônima · Odontologia",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Bem-estar & comunidade",
    "sector": "Odontologia",
    "impact": "Redução de custo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 84,
    "result": "Custo relatado de cerca de £47/mês para 200 chamadas",
    "result_context": "Cobertura fora do horário sem contratar nova recepção",
    "time": "2-3 horas para clonar o blueprint · 3 meses e aproximadamente 200 chamadas/mês",
    "source_type": "Relato no Reddit",
    "problem": "Chamadas precisavam ser atendidas e registradas manualmente. Risco de conflito de agenda e captura incorreta de nomes",
    "summary": "Empresa anônima · Odontologia aplicou Twilio, Make, OpenAI, Google Calendar, Google Sheets para enfrentar um gargalo em odontologia. O resultado divulgado foi Custo relatado de cerca de £47/mês para 200 chamadas. Cobertura fora do horário sem contratar nova recepção.",
    "content": "Chamadas precisavam ser atendidas e registradas manualmente. Risco de conflito de agenda e captura incorreta de nomes",
    "flow": [
      "Twilio recebe a ligação",
      "OpenAI Realtime conduz a conversa",
      "Fluxo confirma nome, telefone e intenção",
      "Consulta disponibilidade no calendário",
      "Aplica trava para evitar dupla reserva",
      "Cria horário e registra resumo na planilha"
    ],
    "outcomes": [
      "Custo relatado de cerca de £47/mês para 200 chamadas",
      "Cobertura fora do horário sem contratar nova recepção",
      "Blueprint reutilizável em poucas horas"
    ],
    "controls": [
      "Consentimento para gravação",
      "Sem coleta de dados clínicos",
      "Política de retenção para GDPR",
      "Confirmação por soletração e trava de agenda"
    ],
    "tools": [
      {
        "name": "Twilio",
        "short": "TW",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Make",
        "short": "MA",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "OpenAI",
        "short": "OP",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Google Calendar",
        "short": "GC",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Google Sheets",
        "short": "GS",
        "tone": "#edf4ff",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/AiForBusinessesUK/comments/1qneu3p/how_we_built_a_47month_ai_receptionist_for_a/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/AiForBusinessesUK/comments/1qneu3p/how_we_built_a_47month_ai_receptionist_for_a/"
      }
    ],
    "missing": "Clínica não identificada Não há taxa de resolução ou receita quantificada",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Odontologia aplicou Twilio, Make, OpenAI, Google Calendar, Google Sheets para enfrentar um gargalo em odontologia. O resultado divulgado foi Custo relatado de cerca de £47/mês para 200 chamadas. Cobertura fora do horário sem contratar nova recepção.",
      "context": "Chamadas precisavam ser atendidas e registradas manualmente. Risco de conflito de agenda e captura incorreta de nomes",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Twilio recebe a ligação",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "OpenAI Realtime conduz a conversa",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Fluxo confirma nome, telefone e intenção",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Consulta disponibilidade no calendário",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Aplica trava para evitar dupla reserva",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Cria horário e registra resumo na planilha",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Chamadas precisavam ser atendidas e registradas manualmente. Risco de conflito de agenda e captura incorreta de nomes",
        "orchestration": "Twilio recebe a ligação OpenAI Realtime conduz a conversa Fluxo confirma nome, telefone e intenção Consulta disponibilidade no calendário Aplica trava para evitar dupla reserva Cria horário e registra resumo na planilha",
        "human": "Consentimento para gravação Sem coleta de dados clínicos Política de retenção para GDPR Confirmação por soletração e trava de agenda",
        "output": "Custo relatado de cerca de £47/mês para 200 chamadas. Cobertura fora do horário sem contratar nova recepção."
      },
      "metrics": [
        {
          "metric": "Redução de custo",
          "before": "Base não divulgada",
          "after": "Custo relatado de cerca de £47/mês para 200 chamadas",
          "change": "Cobertura fora do horário sem contratar nova recepção",
          "period": "2-3 horas para clonar o blueprint · 3 meses e aproximadamente 200 chamadas/mês",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Custo relatado de cerca de £47/mês para 200 chamadas",
          "change": "Conforme relato público",
          "period": "2-3 horas para clonar o blueprint · 3 meses e aproximadamente 200 chamadas/mês",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Cobertura fora do horário sem contratar nova recepção",
          "change": "Conforme relato público",
          "period": "2-3 horas para clonar o blueprint · 3 meses e aproximadamente 200 chamadas/mês",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Blueprint reutilizável em poucas horas",
          "change": "Conforme relato público",
          "period": "2-3 horas para clonar o blueprint · 3 meses e aproximadamente 200 chamadas/mês",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Consentimento para gravação",
        "Sem coleta de dados clínicos",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Clínica não identificada Não há taxa de resolução ou receita quantificada",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-consulting-morning-digest",
    "rank": 62,
    "title": "Consultoria recupera 40 minutos por dia com briefing operacional das 6h",
    "company": "Empresa anônima · Consultoria",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Finanças & operações",
    "sector": "Consultoria",
    "impact": "Relacionamento",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 89,
    "result": "40 minutos por dia recuperados",
    "result_context": "Follow-up deixou de variar até 36 horas e passou a sair rapidamente",
    "time": "4 horas · Uso diário",
    "source_type": "Relato no Reddit",
    "problem": "Cerca de 40 minutos toda manhã buscando informações. Faturas, reuniões, tarefas e mensagens estavam em fontes separadas. Follow-ups podiam demorar entre 10 minutos e 36 horas",
    "summary": "Empresa anônima · Consultoria aplicou n8n, Claude, Gmail, Google Calendar, Stripe, DigitalOcean para enfrentar um gargalo em consultoria. O resultado divulgado foi 40 minutos por dia recuperados. Follow-up deixou de variar até 36 horas e passou a sair rapidamente.",
    "content": "Cerca de 40 minutos toda manhã buscando informações. Faturas, reuniões, tarefas e mensagens estavam em fontes separadas. Follow-ups podiam demorar entre 10 minutos e 36 horas",
    "flow": [
      "Executar às 6h em servidor próprio",
      "Buscar faturas vencidas no Stripe",
      "Ler calendário e preparar contexto das reuniões",
      "Coletar tarefas e e-mails do dia",
      "Claude organiza um briefing priorizado",
      "Enviar o digest e acionar follow-ups quando necessário"
    ],
    "outcomes": [
      "40 minutos por dia recuperados",
      "Follow-up deixou de variar até 36 horas e passou a sair rapidamente",
      "Custo total relatado de aproximadamente US$ 25/mês"
    ],
    "controls": [
      "Fontes e indicadores coletados de forma determinística",
      "Claude organiza, mas não altera os sistemas financeiros",
      "Implantação incremental"
    ],
    "tools": [
      {
        "name": "n8n",
        "short": "N8",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Claude",
        "short": "CL",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Gmail",
        "short": "GM",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Google Calendar",
        "short": "GC",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Stripe",
        "short": "ST",
        "tone": "#eef7e8",
        "logo": null
      },
      {
        "name": "DigitalOcean",
        "short": "DI",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/AiForSmallBusiness/comments/1s5eno7/whats_the_first_ai_automation_that_gave_your/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/AiForSmallBusiness/comments/1s5eno7/whats_the_first_ai_automation_that_gave_your/"
      }
    ],
    "missing": "Consultoria não identificada Sem captura do painel",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Consultoria aplicou n8n, Claude, Gmail, Google Calendar, Stripe, DigitalOcean para enfrentar um gargalo em consultoria. O resultado divulgado foi 40 minutos por dia recuperados. Follow-up deixou de variar até 36 horas e passou a sair rapidamente.",
      "context": "Cerca de 40 minutos toda manhã buscando informações. Faturas, reuniões, tarefas e mensagens estavam em fontes separadas. Follow-ups podiam demorar entre 10 minutos e 36 horas",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Executar às 6h em servidor próprio",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Buscar faturas vencidas no Stripe",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Ler calendário e preparar contexto das reuniões",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Coletar tarefas e e-mails do dia",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Claude organiza um briefing priorizado",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Enviar o digest e acionar follow-ups quando necessário",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Cerca de 40 minutos toda manhã buscando informações. Faturas, reuniões, tarefas e mensagens estavam em fontes separadas. Follow-ups podiam demorar entre 10 minutos e 36 horas",
        "orchestration": "Executar às 6h em servidor próprio Buscar faturas vencidas no Stripe Ler calendário e preparar contexto das reuniões Coletar tarefas e e-mails do dia Claude organiza um briefing priorizado Enviar o digest e acionar follow-ups quando necessário",
        "human": "Fontes e indicadores coletados de forma determinística Claude organiza, mas não altera os sistemas financeiros Implantação incremental",
        "output": "40 minutos por dia recuperados. Follow-up deixou de variar até 36 horas e passou a sair rapidamente."
      },
      "metrics": [
        {
          "metric": "Relacionamento",
          "before": "Base não divulgada",
          "after": "40 minutos por dia recuperados",
          "change": "Follow-up deixou de variar até 36 horas e passou a sair rapidamente",
          "period": "4 horas · Uso diário",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "40 minutos por dia recuperados",
          "change": "Conforme relato público",
          "period": "4 horas · Uso diário",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Follow-up deixou de variar até 36 horas e passou a sair rapidamente",
          "change": "Conforme relato público",
          "period": "4 horas · Uso diário",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Custo total relatado de aproximadamente US$ 25/mês",
          "change": "Conforme relato público",
          "period": "4 horas · Uso diário",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Fontes e indicadores coletados de forma determinística",
        "Claude organiza, mas não altera os sistemas financeiros",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Consultoria não identificada Sem captura do painel",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-restaurant-pos-whatsapp-agent",
    "rank": 63,
    "title": "Fornecedor de POS reduz atendimento de duas horas para menos de dois minutos",
    "company": "Empresa anônima · Tecnologia para restaurantes",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Produção especializada",
    "sector": "Tecnologia para restaurantes",
    "impact": "Relacionamento",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 95,
    "result": "Resposta caiu de mais de 2 horas para menos de 2 minutos",
    "result_context": "Redução de custo alegada de aproximadamente 90% contra atendimento dedicado",
    "time": "30 dias · Primeiro cliente pagante em produção",
    "source_type": "Relato no Reddit",
    "problem": "Respostas podiam levar mais de duas horas. Atendimento em árabe e inglês. Clientes enviavam texto e áudio pelo WhatsApp. Alternativa de mercado custava aproximadamente US$ 100/mês",
    "summary": "Empresa anônima · Tecnologia para restaurantes aplicou n8n, Gemini, PostgreSQL, ElevenLabs, Telegram, WhatsApp Business API para enfrentar um gargalo em tecnologia para restaurantes. O resultado divulgado foi Resposta caiu de mais de 2 horas para menos de 2 minutos. Redução de custo alegada de aproximadamente 90% contra atendimento dedicado.",
    "content": "Respostas podiam levar mais de duas horas. Atendimento em árabe e inglês. Clientes enviavam texto e áudio pelo WhatsApp. Alternativa de mercado custava aproximadamente US$ 100/mês",
    "flow": [
      "Receber texto ou áudio no WhatsApp",
      "Transcrever e detectar idioma",
      "Consultar base de conhecimento",
      "Gerar resposta e manter contexto no PostgreSQL",
      "Criar follow-up quando necessário",
      "Escalar para humano pelo Telegram",
      "Exibir histórico e estado em dashboard"
    ],
    "outcomes": [
      "Resposta caiu de mais de 2 horas para menos de 2 minutos",
      "Redução de custo alegada de aproximadamente 90% contra atendimento dedicado",
      "Custo de infraestrutura próximo de US$ 10/mês",
      "Disponibilidade 24/7"
    ],
    "controls": [
      "Handoff humano",
      "Persistência de contexto",
      "Tratamento de race conditions",
      "Saída JSON validada e base de conhecimento delimitada"
    ],
    "tools": [
      {
        "name": "n8n",
        "short": "N8",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Gemini",
        "short": "GE",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "PostgreSQL",
        "short": "PO",
        "tone": "#eaf2ff",
        "logo": null
      },
      {
        "name": "ElevenLabs",
        "short": "EL",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Telegram",
        "short": "TE",
        "tone": "#fff0ef",
        "logo": null
      },
      {
        "name": "WhatsApp Business API",
        "short": "WB",
        "tone": "#fff0ef",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/n8n_ai_agents/comments/1naq6u7/my_first_paying_client_building_a_whatsapp_ai/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/n8n_ai_agents/comments/1naq6u7/my_first_paying_client_building_a_whatsapp_ai/"
      }
    ],
    "missing": "Cliente não identificado Economia compara cenários e não auditoria contábil",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Tecnologia para restaurantes aplicou n8n, Gemini, PostgreSQL, ElevenLabs, Telegram, WhatsApp Business API para enfrentar um gargalo em tecnologia para restaurantes. O resultado divulgado foi Resposta caiu de mais de 2 horas para menos de 2 minutos. Redução de custo alegada de aproximadamente 90% contra atendimento dedicado.",
      "context": "Respostas podiam levar mais de duas horas. Atendimento em árabe e inglês. Clientes enviavam texto e áudio pelo WhatsApp. Alternativa de mercado custava aproximadamente US$ 100/mês",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Receber texto ou áudio no WhatsApp",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Transcrever e detectar idioma",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Consultar base de conhecimento",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar resposta e manter contexto no PostgreSQL",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Criar follow-up quando necessário",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Escalar para humano pelo Telegram",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Exibir histórico e estado em dashboard",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Respostas podiam levar mais de duas horas. Atendimento em árabe e inglês. Clientes enviavam texto e áudio pelo WhatsApp. Alternativa de mercado custava aproximadamente US$ 100/mês",
        "orchestration": "Receber texto ou áudio no WhatsApp Transcrever e detectar idioma Consultar base de conhecimento Gerar resposta e manter contexto no PostgreSQL Criar follow-up quando necessário Escalar para humano pelo Telegram Exibir histórico e estado em dashboard",
        "human": "Handoff humano Persistência de contexto Tratamento de race conditions Saída JSON validada e base de conhecimento delimitada",
        "output": "Resposta caiu de mais de 2 horas para menos de 2 minutos. Redução de custo alegada de aproximadamente 90% contra atendimento dedicado."
      },
      "metrics": [
        {
          "metric": "Relacionamento",
          "before": "Base não divulgada",
          "after": "Resposta caiu de mais de 2 horas para menos de 2 minutos",
          "change": "Redução de custo alegada de aproximadamente 90% contra atendimento dedicado",
          "period": "30 dias · Primeiro cliente pagante em produção",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Resposta caiu de mais de 2 horas para menos de 2 minutos",
          "change": "Conforme relato público",
          "period": "30 dias · Primeiro cliente pagante em produção",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Redução de custo alegada de aproximadamente 90% contra atendimento dedicado",
          "change": "Conforme relato público",
          "period": "30 dias · Primeiro cliente pagante em produção",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Custo de infraestrutura próximo de US$ 10/mês",
          "change": "Conforme relato público",
          "period": "30 dias · Primeiro cliente pagante em produção",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Disponibilidade 24/7",
          "change": "Conforme relato público",
          "period": "30 dias · Primeiro cliente pagante em produção",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Handoff humano",
        "Persistência de contexto",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Cliente não identificado Economia compara cenários e não auditoria contábil",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-b2b-lead-qualification",
    "rank": 64,
    "title": "Empresa B2B reduz qualificação de leads de 12 para duas horas semanais",
    "company": "Empresa anônima · Serviços B2B",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Finanças & operações",
    "sector": "Serviços B2B",
    "impact": "Relacionamento",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 84,
    "result": "Carga manual caiu de 12 para cerca de 2 horas por semana",
    "result_context": "Resposta caiu de 24-48 horas para menos de 2 horas",
    "time": "Alguns dias · Rotina semanal",
    "source_type": "Relato no Reddit",
    "problem": "Aproximadamente 12 horas semanais de pesquisa e triagem manual. Resposta levava 24-48 horas",
    "summary": "Empresa anônima · Serviços B2B aplicou Agente de IA, Fontes públicas de empresas, CRM e e-mail não identificados para enfrentar um gargalo em serviços b2b. O resultado divulgado foi Carga manual caiu de 12 para cerca de 2 horas por semana. Resposta caiu de 24-48 horas para menos de 2 horas.",
    "content": "Aproximadamente 12 horas semanais de pesquisa e triagem manual. Resposta levava 24-48 horas",
    "flow": [
      "Receber lead",
      "Buscar dados da empresa",
      "Comparar perfil com critérios de fit",
      "Pontuar e justificar a classificação",
      "Redigir resposta apropriada",
      "Encaminhar bons leads ou recusar os incompatíveis"
    ],
    "outcomes": [
      "Carga manual caiu de 12 para cerca de 2 horas por semana",
      "Resposta caiu de 24-48 horas para menos de 2 horas"
    ],
    "controls": [
      "Critérios de fit explícitos",
      "Justificativa acompanha a nota",
      "Revisão humana dos casos encaminhados"
    ],
    "tools": [
      {
        "name": "Agente de IA",
        "short": "AD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Fontes públicas de empresas",
        "short": "FP",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "CRM e e-mail não identificados",
        "short": "CE",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/user/Catalitium/comments/1s6b3qy/we_replaced_a_full_manual_workflow_for_a_small/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/user/Catalitium/comments/1s6b3qy/we_replaced_a_full_manual_workflow_for_a_small/"
      }
    ],
    "missing": "Ferramentas e empresa não identificadas Sem taxa de conversão pós-implantação",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Serviços B2B aplicou Agente de IA, Fontes públicas de empresas, CRM e e-mail não identificados para enfrentar um gargalo em serviços b2b. O resultado divulgado foi Carga manual caiu de 12 para cerca de 2 horas por semana. Resposta caiu de 24-48 horas para menos de 2 horas.",
      "context": "Aproximadamente 12 horas semanais de pesquisa e triagem manual. Resposta levava 24-48 horas",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Receber lead",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Buscar dados da empresa",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Comparar perfil com critérios de fit",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Pontuar e justificar a classificação",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Redigir resposta apropriada",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Encaminhar bons leads ou recusar os incompatíveis",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Aproximadamente 12 horas semanais de pesquisa e triagem manual. Resposta levava 24-48 horas",
        "orchestration": "Receber lead Buscar dados da empresa Comparar perfil com critérios de fit Pontuar e justificar a classificação Redigir resposta apropriada Encaminhar bons leads ou recusar os incompatíveis",
        "human": "Critérios de fit explícitos Justificativa acompanha a nota Revisão humana dos casos encaminhados",
        "output": "Carga manual caiu de 12 para cerca de 2 horas por semana. Resposta caiu de 24-48 horas para menos de 2 horas."
      },
      "metrics": [
        {
          "metric": "Relacionamento",
          "before": "Base não divulgada",
          "after": "Carga manual caiu de 12 para cerca de 2 horas por semana",
          "change": "Resposta caiu de 24-48 horas para menos de 2 horas",
          "period": "Alguns dias · Rotina semanal",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Carga manual caiu de 12 para cerca de 2 horas por semana",
          "change": "Conforme relato público",
          "period": "Alguns dias · Rotina semanal",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Resposta caiu de 24-48 horas para menos de 2 horas",
          "change": "Conforme relato público",
          "period": "Alguns dias · Rotina semanal",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Critérios de fit explícitos",
        "Justificativa acompanha a nota",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Ferramentas e empresa não identificadas Sem taxa de conversão pós-implantação",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-supplier-quote-normalization",
    "rank": 65,
    "title": "Compras internacionais automatiza comparação de cotações em quatro horas",
    "company": "Empresa anônima · Compras e suprimentos",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Produção especializada",
    "sector": "Compras e suprimentos",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 90,
    "result": "30-45 minutos economizados por cotação",
    "result_context": "Com 5-10 cotações semanais, economia potencial de 2,5-7,5 horas",
    "time": "4 horas · 5-10 cotações por semana",
    "source_type": "Relato no Reddit",
    "problem": "Cotações chegavam em PDF, Excel e texto. Moedas, unidades, frete e termos variavam por fornecedor. Cada comparação levava 30-45 minutos",
    "summary": "Empresa anônima · Compras e suprimentos aplicou n8n, E-mail, LLM de extração, Google Sheets, Telegram para enfrentar um gargalo em compras e suprimentos. O resultado divulgado foi 30-45 minutos economizados por cotação. Com 5-10 cotações semanais, economia potencial de 2,5-7,5 horas.",
    "content": "Cotações chegavam em PDF, Excel e texto. Moedas, unidades, frete e termos variavam por fornecedor. Cada comparação levava 30-45 minutos",
    "flow": [
      "Detectar e-mail e anexo",
      "Extrair preço, MOQ, prazo, pagamento e frete",
      "Normalizar moeda, unidade e custo posto",
      "Acrescentar linha à planilha comparativa",
      "Calcular diferença para a melhor oferta",
      "Avisar no Telegram quando houver vantagem"
    ],
    "outcomes": [
      "30-45 minutos economizados por cotação",
      "Com 5-10 cotações semanais, economia potencial de 2,5-7,5 horas",
      "Build inicial concluído em cerca de 4 horas"
    ],
    "controls": [
      "Campos de saída fixos",
      "Cálculo de custo separado da extração por IA",
      "Planilha preserva trilha comparativa"
    ],
    "tools": [
      {
        "name": "n8n",
        "short": "N8",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "E-mail",
        "short": "EM",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "LLM de extração",
        "short": "LD",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Google Sheets",
        "short": "GS",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Telegram",
        "short": "TE",
        "tone": "#fff0ef",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/n8n/comments/1s9sc7l/whats_one_small_automation_youve_built_that_saves/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/n8n/comments/1s9sc7l/whats_one_small_automation_youve_built_that_saves/"
      }
    ],
    "missing": "Empresa e modelo não identificados Não há taxa de erro publicada",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Compras e suprimentos aplicou n8n, E-mail, LLM de extração, Google Sheets, Telegram para enfrentar um gargalo em compras e suprimentos. O resultado divulgado foi 30-45 minutos economizados por cotação. Com 5-10 cotações semanais, economia potencial de 2,5-7,5 horas.",
      "context": "Cotações chegavam em PDF, Excel e texto. Moedas, unidades, frete e termos variavam por fornecedor. Cada comparação levava 30-45 minutos",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Detectar e-mail e anexo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Extrair preço, MOQ, prazo, pagamento e frete",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Normalizar moeda, unidade e custo posto",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Acrescentar linha à planilha comparativa",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Calcular diferença para a melhor oferta",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Avisar no Telegram quando houver vantagem",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Cotações chegavam em PDF, Excel e texto. Moedas, unidades, frete e termos variavam por fornecedor. Cada comparação levava 30-45 minutos",
        "orchestration": "Detectar e-mail e anexo Extrair preço, MOQ, prazo, pagamento e frete Normalizar moeda, unidade e custo posto Acrescentar linha à planilha comparativa Calcular diferença para a melhor oferta Avisar no Telegram quando houver vantagem",
        "human": "Campos de saída fixos Cálculo de custo separado da extração por IA Planilha preserva trilha comparativa",
        "output": "30-45 minutos economizados por cotação. Com 5-10 cotações semanais, economia potencial de 2,5-7,5 horas."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "30-45 minutos economizados por cotação",
          "change": "Com 5-10 cotações semanais, economia potencial de 2,5-7,5 horas",
          "period": "4 horas · 5-10 cotações por semana",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "30-45 minutos economizados por cotação",
          "change": "Conforme relato público",
          "period": "4 horas · 5-10 cotações por semana",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Com 5-10 cotações semanais, economia potencial de 2,5-7,5 horas",
          "change": "Conforme relato público",
          "period": "4 horas · 5-10 cotações por semana",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Build inicial concluído em cerca de 4 horas",
          "change": "Conforme relato público",
          "period": "4 horas · 5-10 cotações por semana",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Campos de saída fixos",
        "Cálculo de custo separado da extração por IA",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa e modelo não identificados Não há taxa de erro publicada",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-automated-lead-manager",
    "rank": 66,
    "title": "Gestor automático de leads elimina dez horas semanais de triagem",
    "company": "Empresa anônima · Vendas",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Atendimento & vendas",
    "sector": "Vendas",
    "impact": "Relacionamento",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 84,
    "result": "Cerca de 10 horas semanais economizadas",
    "result_context": "Resposta inicial caiu de horas para segundos",
    "time": "Não informado · Rotina semanal",
    "source_type": "Relato no Reddit",
    "problem": "Duas horas por dia copiando, classificando e encaminhando leads. Primeira resposta levava horas",
    "summary": "Empresa anônima · Vendas aplicou n8n, CRM, Slack, WhatsApp, Formulário web, LLM para enfrentar um gargalo em vendas. O resultado divulgado foi Cerca de 10 horas semanais economizadas. Resposta inicial caiu de horas para segundos.",
    "content": "Duas horas por dia copiando, classificando e encaminhando leads. Primeira resposta levava horas",
    "flow": [
      "Receber formulário por webhook",
      "Validar interesse e orçamento",
      "Pontuar o lead",
      "Enviar baixo orçamento para nutrição",
      "Priorizar oportunidades de alto valor",
      "Criar registro no CRM",
      "Notificar vendas no Slack ou WhatsApp"
    ],
    "outcomes": [
      "Cerca de 10 horas semanais economizadas",
      "Resposta inicial caiu de horas para segundos"
    ],
    "controls": [
      "Regras de orçamento antes do componente generativo",
      "Rotas diferentes por faixa de pontuação",
      "Equipe recebe alerta dos casos prioritários"
    ],
    "tools": [
      {
        "name": "n8n",
        "short": "N8",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "CRM",
        "short": "CR",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Slack",
        "short": "SL",
        "tone": "#fff0ef",
        "logo": null
      },
      {
        "name": "WhatsApp",
        "short": "WH",
        "tone": "#fff0ef",
        "logo": null
      },
      {
        "name": "Formulário web",
        "short": "FW",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "LLM",
        "short": "LL",
        "tone": "#e8f7f2",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/Entrepreneur/comments/1qwenoo/how_i_built_an_automated_ai_lead_manager_using/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/Entrepreneur/comments/1qwenoo/how_i_built_an_automated_ai_lead_manager_using/"
      }
    ],
    "missing": "Empresa, CRM e tempo de implantação não informados",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Vendas aplicou n8n, CRM, Slack, WhatsApp, Formulário web, LLM para enfrentar um gargalo em vendas. O resultado divulgado foi Cerca de 10 horas semanais economizadas. Resposta inicial caiu de horas para segundos.",
      "context": "Duas horas por dia copiando, classificando e encaminhando leads. Primeira resposta levava horas",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Receber formulário por webhook",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Validar interesse e orçamento",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Pontuar o lead",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Enviar baixo orçamento para nutrição",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Priorizar oportunidades de alto valor",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Criar registro no CRM",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Notificar vendas no Slack ou WhatsApp",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Duas horas por dia copiando, classificando e encaminhando leads. Primeira resposta levava horas",
        "orchestration": "Receber formulário por webhook Validar interesse e orçamento Pontuar o lead Enviar baixo orçamento para nutrição Priorizar oportunidades de alto valor Criar registro no CRM Notificar vendas no Slack ou WhatsApp",
        "human": "Regras de orçamento antes do componente generativo Rotas diferentes por faixa de pontuação Equipe recebe alerta dos casos prioritários",
        "output": "Cerca de 10 horas semanais economizadas. Resposta inicial caiu de horas para segundos."
      },
      "metrics": [
        {
          "metric": "Relacionamento",
          "before": "Base não divulgada",
          "after": "Cerca de 10 horas semanais economizadas",
          "change": "Resposta inicial caiu de horas para segundos",
          "period": "Não informado · Rotina semanal",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Cerca de 10 horas semanais economizadas",
          "change": "Conforme relato público",
          "period": "Não informado · Rotina semanal",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Resposta inicial caiu de horas para segundos",
          "change": "Conforme relato público",
          "period": "Não informado · Rotina semanal",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Regras de orçamento antes do componente generativo",
        "Rotas diferentes por faixa de pontuação",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa, CRM e tempo de implantação não informados",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-agency-ai-content-six-months",
    "rank": 67,
    "title": "Agência de 12 pessoas reduz ciclo de conteúdo após seis meses de IA",
    "company": "Empresa anônima · Agência de marketing",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Marketing & conteúdo",
    "sector": "Agência de marketing",
    "impact": "Redução de custo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 88,
    "result": "Ciclo de 3-5 dias caiu para 1-2 dias",
    "result_context": "Gasto de produção foi reduzido",
    "time": "2 semanas para adoção inicial · 6 meses",
    "source_type": "Relato no Reddit",
    "problem": "Agência de 12 pessoas atendendo 15 clientes. Lotes de conteúdo levavam 3-5 dias. Custo de produção e coordenação era alto",
    "summary": "Empresa anônima · Agência de marketing aplicou HeyVid, Modelos de vídeo e imagem, Ferramentas de edição não identificadas para enfrentar um gargalo em agência de marketing. O resultado divulgado foi Ciclo de 3-5 dias caiu para 1-2 dias. Gasto de produção foi reduzido.",
    "content": "Agência de 12 pessoas atendendo 15 clientes. Lotes de conteúdo levavam 3-5 dias. Custo de produção e coordenação era alto",
    "flow": [
      "Selecionar tarefa e modelo apropriado",
      "Gerar variações de conteúdo",
      "Equipe criativa seleciona e edita",
      "Aplicar checklist de marca e produto",
      "Obter aprovação do cliente",
      "Publicar ou refazer quando o cliente proíbe IA"
    ],
    "outcomes": [
      "Ciclo de 3-5 dias caiu para 1-2 dias",
      "Gasto de produção foi reduzido",
      "Equipe adotou o novo fluxo em cerca de 2 semanas"
    ],
    "controls": [
      "Revisão visual obrigatória após erro em imagem de skincare",
      "Preferência do cliente registrada antes da geração",
      "IA não substitui aprovação criativa"
    ],
    "tools": [
      {
        "name": "HeyVid",
        "short": "HE",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Modelos de vídeo e imagem",
        "short": "MD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Ferramentas de edição não identificadas",
        "short": "FD",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/content_marketing/comments/1s6w3sy/we_brought_ai_tools_into_our_agency_workflow_6/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/content_marketing/comments/1s6w3sy/we_brought_ai_tools_into_our_agency_workflow_6/"
      }
    ],
    "missing": "Nome da agência e redução exata de custo não informados",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Agência de marketing aplicou HeyVid, Modelos de vídeo e imagem, Ferramentas de edição não identificadas para enfrentar um gargalo em agência de marketing. O resultado divulgado foi Ciclo de 3-5 dias caiu para 1-2 dias. Gasto de produção foi reduzido.",
      "context": "Agência de 12 pessoas atendendo 15 clientes. Lotes de conteúdo levavam 3-5 dias. Custo de produção e coordenação era alto",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Selecionar tarefa e modelo apropriado",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar variações de conteúdo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Equipe criativa seleciona e edita",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Aplicar checklist de marca e produto",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Obter aprovação do cliente",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Publicar ou refazer quando o cliente proíbe IA",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Agência de 12 pessoas atendendo 15 clientes. Lotes de conteúdo levavam 3-5 dias. Custo de produção e coordenação era alto",
        "orchestration": "Selecionar tarefa e modelo apropriado Gerar variações de conteúdo Equipe criativa seleciona e edita Aplicar checklist de marca e produto Obter aprovação do cliente Publicar ou refazer quando o cliente proíbe IA",
        "human": "Revisão visual obrigatória após erro em imagem de skincare Preferência do cliente registrada antes da geração IA não substitui aprovação criativa",
        "output": "Ciclo de 3-5 dias caiu para 1-2 dias. Gasto de produção foi reduzido."
      },
      "metrics": [
        {
          "metric": "Redução de custo",
          "before": "Base não divulgada",
          "after": "Ciclo de 3-5 dias caiu para 1-2 dias",
          "change": "Gasto de produção foi reduzido",
          "period": "2 semanas para adoção inicial · 6 meses",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Ciclo de 3-5 dias caiu para 1-2 dias",
          "change": "Conforme relato público",
          "period": "2 semanas para adoção inicial · 6 meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Gasto de produção foi reduzido",
          "change": "Conforme relato público",
          "period": "2 semanas para adoção inicial · 6 meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Equipe adotou o novo fluxo em cerca de 2 semanas",
          "change": "Conforme relato público",
          "period": "2 semanas para adoção inicial · 6 meses",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Revisão visual obrigatória após erro em imagem de skincare",
        "Preferência do cliente registrada antes da geração",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Nome da agência e redução exata de custo não informados",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-accounting-anomaly-sweep",
    "rank": 68,
    "title": "Escritório contábil reduz revisão de anomalias de duas horas para cinco minutos",
    "company": "Empresa anônima · Contabilidade",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Finanças & operações",
    "sector": "Contabilidade",
    "impact": "Economia de tempo",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 86,
    "result": "Revisão de 2 horas caiu para aproximadamente 5 minutos",
    "result_context": "Execução permanece local e reutilizável",
    "time": "Não informado · Uso recorrente com relatórios de clientes",
    "source_type": "Relato no Reddit",
    "problem": "Revisão manual de razão e relatórios fiscais levava cerca de 2 horas. Dados de clínicas odontológicas e médicas eram inconsistentes",
    "summary": "Empresa anônima · Contabilidade aplicou Claude, Python, Mu para enfrentar um gargalo em contabilidade. O resultado divulgado foi Revisão de 2 horas caiu para aproximadamente 5 minutos. Execução permanece local e reutilizável.",
    "content": "Revisão manual de razão e relatórios fiscais levava cerca de 2 horas. Dados de clínicas odontológicas e médicas eram inconsistentes",
    "flow": [
      "Remover ou proteger dados identificáveis",
      "Carregar razão ou relatório B&O",
      "Executar script Python local",
      "Aplicar regras para detectar anomalias",
      "Sinalizar distribuições de S-Corp e depreciações suspeitas",
      "Contador revisa apenas os itens marcados"
    ],
    "outcomes": [
      "Revisão de 2 horas caiu para aproximadamente 5 minutos",
      "Execução permanece local e reutilizável"
    ],
    "controls": [
      "Processamento privado/local",
      "IA escreve o código, mas regras executam de forma determinística",
      "Contador valida as exceções"
    ],
    "tools": [
      {
        "name": "Claude",
        "short": "CL",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Python",
        "short": "PY",
        "tone": "#eaf2ff",
        "logo": null
      },
      {
        "name": "Mu",
        "short": "MU",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/Accountant/comments/1qn3z2r/has_someone_really_saved_significant_hours_by/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/Accountant/comments/1qn3z2r/has_someone_really_saved_significant_hours_by/"
      }
    ],
    "missing": "Empresa e taxa de falsos positivos não informadas",
    "research": {
      "status": "Experimento documentado",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Contabilidade aplicou Claude, Python, Mu para enfrentar um gargalo em contabilidade. O resultado divulgado foi Revisão de 2 horas caiu para aproximadamente 5 minutos. Execução permanece local e reutilizável.",
      "context": "Revisão manual de razão e relatórios fiscais levava cerca de 2 horas. Dados de clínicas odontológicas e médicas eram inconsistentes",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Remover ou proteger dados identificáveis",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Carregar razão ou relatório B&O",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Executar script Python local",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Aplicar regras para detectar anomalias",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Sinalizar distribuições de S-Corp e depreciações suspeitas",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Contador revisa apenas os itens marcados",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Revisão manual de razão e relatórios fiscais levava cerca de 2 horas. Dados de clínicas odontológicas e médicas eram inconsistentes",
        "orchestration": "Remover ou proteger dados identificáveis Carregar razão ou relatório B&O Executar script Python local Aplicar regras para detectar anomalias Sinalizar distribuições de S-Corp e depreciações suspeitas Contador revisa apenas os itens marcados",
        "human": "Processamento privado/local IA escreve o código, mas regras executam de forma determinística Contador valida as exceções",
        "output": "Revisão de 2 horas caiu para aproximadamente 5 minutos. Execução permanece local e reutilizável."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Revisão de 2 horas caiu para aproximadamente 5 minutos",
          "change": "Execução permanece local e reutilizável",
          "period": "Não informado · Uso recorrente com relatórios de clientes",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Revisão de 2 horas caiu para aproximadamente 5 minutos",
          "change": "Conforme relato público",
          "period": "Não informado · Uso recorrente com relatórios de clientes",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Execução permanece local e reutilizável",
          "change": "Conforme relato público",
          "period": "Não informado · Uso recorrente com relatórios de clientes",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Processamento privado/local",
        "IA escreve o código, mas regras executam de forma determinística",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa e taxa de falsos positivos não informadas",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-accounting-monthly-allocation",
    "rank": 69,
    "title": "Alocação contábil mensal caiu de duas semanas para uma atualização de até 45 minutos",
    "company": "Empresa anônima · Contabilidade corporativa",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Finanças & operações",
    "sector": "Contabilidade corporativa",
    "impact": "Economia de tempo",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 82,
    "result": "Processo caiu de 1-2 semanas para 15-45 minutos de atualização",
    "result_context": "Capacidade foi criada em menos de um ano com assistência de IA",
    "time": "Aprendizado e implantação em menos de 1 ano · Ciclo mensal",
    "source_type": "Relato no Reddit",
    "problem": "Lançamento de alocação mensal levava de 1 a 2 semanas. Responsável começou sem conhecimento prévio das ferramentas",
    "summary": "Empresa anônima · Contabilidade corporativa aplicou ChatGPT, Python, SQL, Power Query, Power Automate, Power BI para enfrentar um gargalo em contabilidade corporativa. O resultado divulgado foi Processo caiu de 1-2 semanas para 15-45 minutos de atualização. Capacidade foi criada em menos de um ano com assistência de IA.",
    "content": "Lançamento de alocação mensal levava de 1 a 2 semanas. Responsável começou sem conhecimento prévio das ferramentas",
    "flow": [
      "Extrair dados das fontes contábeis",
      "Transformar e padronizar com SQL, Python ou Power Query",
      "Gerar template de lançamento",
      "Atualizar dashboards e controles",
      "Executar refresh mensal",
      "Revisar o lançamento antes de contabilizar"
    ],
    "outcomes": [
      "Processo caiu de 1-2 semanas para 15-45 minutos de atualização",
      "Capacidade foi criada em menos de um ano com assistência de IA"
    ],
    "controls": [
      "Transformações codificadas e reproduzíveis",
      "Revisão contábil permanece humana",
      "Dashboard permite conferir indicadores"
    ],
    "tools": [
      {
        "name": "ChatGPT",
        "short": "CH",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Python",
        "short": "PY",
        "tone": "#eaf2ff",
        "logo": null
      },
      {
        "name": "SQL",
        "short": "SQ",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Power Query",
        "short": "PQ",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Power Automate",
        "short": "PA",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Power BI",
        "short": "PB",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/Accountant/comments/1qn3z2r/has_someone_really_saved_significant_hours_by/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/Accountant/comments/1qn3z2r/has_someone_really_saved_significant_hours_by/"
      }
    ],
    "missing": "Empresa, volume e tempo exato de build não informados",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Contabilidade corporativa aplicou ChatGPT, Python, SQL, Power Query, Power Automate, Power BI para enfrentar um gargalo em contabilidade corporativa. O resultado divulgado foi Processo caiu de 1-2 semanas para 15-45 minutos de atualização. Capacidade foi criada em menos de um ano com assistência de IA.",
      "context": "Lançamento de alocação mensal levava de 1 a 2 semanas. Responsável começou sem conhecimento prévio das ferramentas",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Extrair dados das fontes contábeis",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Transformar e padronizar com SQL, Python ou Power Query",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar template de lançamento",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Atualizar dashboards e controles",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Executar refresh mensal",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Revisar o lançamento antes de contabilizar",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Lançamento de alocação mensal levava de 1 a 2 semanas. Responsável começou sem conhecimento prévio das ferramentas",
        "orchestration": "Extrair dados das fontes contábeis Transformar e padronizar com SQL, Python ou Power Query Gerar template de lançamento Atualizar dashboards e controles Executar refresh mensal Revisar o lançamento antes de contabilizar",
        "human": "Transformações codificadas e reproduzíveis Revisão contábil permanece humana Dashboard permite conferir indicadores",
        "output": "Processo caiu de 1-2 semanas para 15-45 minutos de atualização. Capacidade foi criada em menos de um ano com assistência de IA."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Processo caiu de 1-2 semanas para 15-45 minutos de atualização",
          "change": "Capacidade foi criada em menos de um ano com assistência de IA",
          "period": "Aprendizado e implantação em menos de 1 ano · Ciclo mensal",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Processo caiu de 1-2 semanas para 15-45 minutos de atualização",
          "change": "Conforme relato público",
          "period": "Aprendizado e implantação em menos de 1 ano · Ciclo mensal",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Capacidade foi criada em menos de um ano com assistência de IA",
          "change": "Conforme relato público",
          "period": "Aprendizado e implantação em menos de 1 ano · Ciclo mensal",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Transformações codificadas e reproduzíveis",
        "Revisão contábil permanece humana",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa, volume e tempo exato de build não informados",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-accounting-state-vouchers",
    "rank": 70,
    "title": "Cem vouchers contábeis passaram de 100 horas para 20 minutos",
    "company": "Empresa anônima · Contabilidade e setor público",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Finanças & operações",
    "sector": "Contabilidade e setor público",
    "impact": "Economia de tempo",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 88,
    "result": "Lote de 100 vouchers caiu de cerca de 100 horas para 20 minutos",
    "result_context": "Processo virou execução reproduzível a partir de um CSV",
    "time": "Não informado; script construído e depurado com ChatGPT · Lote de 100 documentos",
    "source_type": "Relato no Reddit",
    "problem": "Equipe terceirizada gastava aproximadamente 100 horas por lote. Era necessário preencher Excel, salvar PDF e anexar a cada voucher",
    "summary": "Empresa anônima · Contabilidade e setor público aplicou ChatGPT, Python, Excel, PDF, CSV para enfrentar um gargalo em contabilidade e setor público. O resultado divulgado foi Lote de 100 vouchers caiu de cerca de 100 horas para 20 minutos. Processo virou execução reproduzível a partir de um CSV.",
    "content": "Equipe terceirizada gastava aproximadamente 100 horas por lote. Era necessário preencher Excel, salvar PDF e anexar a cada voucher",
    "flow": [
      "Receber CSV com os dados",
      "Mapear colunas para células específicas do template",
      "Preencher planilha automaticamente",
      "Gerar PDF",
      "Associar o arquivo à pasta do voucher correto",
      "Validar amostra e completar o lote"
    ],
    "outcomes": [
      "Lote de 100 vouchers caiu de cerca de 100 horas para 20 minutos",
      "Processo virou execução reproduzível a partir de um CSV"
    ],
    "controls": [
      "Mapeamento explícito de coluna para célula",
      "Python executa regras determinísticas",
      "ChatGPT foi usado para construir e corrigir, não decidir valores"
    ],
    "tools": [
      {
        "name": "ChatGPT",
        "short": "CH",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Python",
        "short": "PY",
        "tone": "#eaf2ff",
        "logo": null
      },
      {
        "name": "Excel",
        "short": "EX",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "PDF",
        "short": "PD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "CSV",
        "short": "CS",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/Accounting/comments/1jmpven/has_ai_actually_automated_anything_in_your/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/Accounting/comments/1jmpven/has_ai_actually_automated_anything_in_your/"
      }
    ],
    "missing": "Organização e duração do desenvolvimento não informadas",
    "research": {
      "status": "Experimento documentado",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Contabilidade e setor público aplicou ChatGPT, Python, Excel, PDF, CSV para enfrentar um gargalo em contabilidade e setor público. O resultado divulgado foi Lote de 100 vouchers caiu de cerca de 100 horas para 20 minutos. Processo virou execução reproduzível a partir de um CSV.",
      "context": "Equipe terceirizada gastava aproximadamente 100 horas por lote. Era necessário preencher Excel, salvar PDF e anexar a cada voucher",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Receber CSV com os dados",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Mapear colunas para células específicas do template",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Preencher planilha automaticamente",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar PDF",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Associar o arquivo à pasta do voucher correto",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Validar amostra e completar o lote",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Equipe terceirizada gastava aproximadamente 100 horas por lote. Era necessário preencher Excel, salvar PDF e anexar a cada voucher",
        "orchestration": "Receber CSV com os dados Mapear colunas para células específicas do template Preencher planilha automaticamente Gerar PDF Associar o arquivo à pasta do voucher correto Validar amostra e completar o lote",
        "human": "Mapeamento explícito de coluna para célula Python executa regras determinísticas ChatGPT foi usado para construir e corrigir, não decidir valores",
        "output": "Lote de 100 vouchers caiu de cerca de 100 horas para 20 minutos. Processo virou execução reproduzível a partir de um CSV."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Lote de 100 vouchers caiu de cerca de 100 horas para 20 minutos",
          "change": "Processo virou execução reproduzível a partir de um CSV",
          "period": "Não informado; script construído e depurado com ChatGPT · Lote de 100 documentos",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Lote de 100 vouchers caiu de cerca de 100 horas para 20 minutos",
          "change": "Conforme relato público",
          "period": "Não informado; script construído e depurado com ChatGPT · Lote de 100 documentos",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Processo virou execução reproduzível a partir de um CSV",
          "change": "Conforme relato público",
          "period": "Não informado; script construído e depurado com ChatGPT · Lote de 100 documentos",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Mapeamento explícito de coluna para célula",
        "Python executa regras determinísticas",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Organização e duração do desenvolvimento não informadas",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-d2c-apparel-lead-followup",
    "rank": 71,
    "title": "Marca D2C economiza 60 horas mensais e aumenta conversão em 12%",
    "company": "Empresa anônima · Moda e e-commerce",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Atendimento & vendas",
    "sector": "Moda e e-commerce",
    "impact": "Crescimento",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 91,
    "result": "Aproximadamente 60 horas mensais economizadas",
    "result_context": "Taxa de resposta cresceu 48%",
    "time": "Não informado · Mais de 3 meses sem falhas relevantes",
    "source_type": "Relato no Reddit",
    "problem": "Marca D2C de porte médio. Leads de Meta Ads eram copiados para planilha e Klaviyo. Processo consumia 2-3 horas por dia e atrasava o contato",
    "summary": "Empresa anônima · Moda e e-commerce aplicou n8n, Google Sheets, Meta, Shopify, CRM, Klaviyo, WhatsApp para enfrentar um gargalo em moda e e-commerce. O resultado divulgado foi Aproximadamente 60 horas mensais economizadas. Taxa de resposta cresceu 48%.",
    "content": "Marca D2C de porte médio. Leads de Meta Ads eram copiados para planilha e Klaviyo. Processo consumia 2-3 horas por dia e atrasava o contato",
    "flow": [
      "Capturar lead de Meta ou formulário Shopify",
      "Criar ou atualizar contato no CRM",
      "Identificar anúncio, presente, oferta ou coleção",
      "Aplicar tag e segmento",
      "Disparar e-mail ou WhatsApp em até 5 minutos",
      "Registrar resposta e continuidade"
    ],
    "outcomes": [
      "Aproximadamente 60 horas mensais economizadas",
      "Taxa de resposta cresceu 48%",
      "Conversão aumentou 12%",
      "Fluxo operou por mais de três meses"
    ],
    "controls": [
      "Segmentação baseada na origem do anúncio",
      "CRM preserva histórico",
      "Canais oficiais usados para a mensagem"
    ],
    "tools": [
      {
        "name": "n8n",
        "short": "N8",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Google Sheets",
        "short": "GS",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Meta",
        "short": "ME",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Shopify",
        "short": "SH",
        "tone": "#eef7e8",
        "logo": null
      },
      {
        "name": "CRM",
        "short": "CR",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Klaviyo",
        "short": "KL",
        "tone": "#eef7e8",
        "logo": null
      },
      {
        "name": "WhatsApp",
        "short": "WH",
        "tone": "#fff0ef",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/ecommerce/comments/1ohdr4o/what_was_the_first_automation_you_paid_for_and/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/ecommerce/comments/1ohdr4o/what_was_the_first_automation_you_paid_for_and/"
      }
    ],
    "missing": "Marca e custo do projeto não divulgados",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Moda e e-commerce aplicou n8n, Google Sheets, Meta, Shopify, CRM, Klaviyo, WhatsApp para enfrentar um gargalo em moda e e-commerce. O resultado divulgado foi Aproximadamente 60 horas mensais economizadas. Taxa de resposta cresceu 48%.",
      "context": "Marca D2C de porte médio. Leads de Meta Ads eram copiados para planilha e Klaviyo. Processo consumia 2-3 horas por dia e atrasava o contato",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Capturar lead de Meta ou formulário Shopify",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Criar ou atualizar contato no CRM",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Identificar anúncio, presente, oferta ou coleção",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Aplicar tag e segmento",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Disparar e-mail ou WhatsApp em até 5 minutos",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Registrar resposta e continuidade",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Marca D2C de porte médio. Leads de Meta Ads eram copiados para planilha e Klaviyo. Processo consumia 2-3 horas por dia e atrasava o contato",
        "orchestration": "Capturar lead de Meta ou formulário Shopify Criar ou atualizar contato no CRM Identificar anúncio, presente, oferta ou coleção Aplicar tag e segmento Disparar e-mail ou WhatsApp em até 5 minutos Registrar resposta e continuidade",
        "human": "Segmentação baseada na origem do anúncio CRM preserva histórico Canais oficiais usados para a mensagem",
        "output": "Aproximadamente 60 horas mensais economizadas. Taxa de resposta cresceu 48%."
      },
      "metrics": [
        {
          "metric": "Crescimento",
          "before": "Base não divulgada",
          "after": "Aproximadamente 60 horas mensais economizadas",
          "change": "Taxa de resposta cresceu 48%",
          "period": "Não informado · Mais de 3 meses sem falhas relevantes",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Aproximadamente 60 horas mensais economizadas",
          "change": "Conforme relato público",
          "period": "Não informado · Mais de 3 meses sem falhas relevantes",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Taxa de resposta cresceu 48%",
          "change": "Conforme relato público",
          "period": "Não informado · Mais de 3 meses sem falhas relevantes",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Conversão aumentou 12%",
          "change": "Conforme relato público",
          "period": "Não informado · Mais de 3 meses sem falhas relevantes",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Fluxo operou por mais de três meses",
          "change": "Conforme relato público",
          "period": "Não informado · Mais de 3 meses sem falhas relevantes",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Segmentação baseada na origem do anúncio",
        "CRM preserva histórico",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Marca e custo do projeto não divulgados",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-pizza-ai-phone-orders",
    "rank": 72,
    "title": "Pizzaria recupera US$ 105 mil em três meses com atendimento telefônico por IA",
    "company": "Empresa anônima · Restaurantes",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Produção especializada",
    "sector": "Restaurantes",
    "impact": "Relacionamento",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 93,
    "result": "US$ 105 mil adicionais relatados nos primeiros 3 meses",
    "result_context": "Chamadas perdidas foram convertidas em pedidos",
    "time": "Não informado · Primeiros 3 meses",
    "source_type": "Relato no Reddit",
    "problem": "Mais de 200 chamadas em uma sexta-feira. 30-40% das ligações não eram atendidas. Pedidos exigiam modificadores e confirmação de endereço",
    "summary": "Empresa anônima · Restaurantes aplicou AI Bunny, Telefonia, POS, Sistema de cozinha para enfrentar um gargalo em restaurantes. O resultado divulgado foi US$ 105 mil adicionais relatados nos primeiros 3 meses. Chamadas perdidas foram convertidas em pedidos.",
    "content": "Mais de 200 chamadas em uma sexta-feira. 30-40% das ligações não eram atendidas. Pedidos exigiam modificadores e confirmação de endereço",
    "flow": [
      "Atender até oito chamadas ao mesmo tempo",
      "Identificar cliente e endereço",
      "Capturar itens e modificadores",
      "Confirmar pedido e dúvidas",
      "Enviar diretamente ao POS e à cozinha",
      "Escalar exceções para uma pessoa"
    ],
    "outcomes": [
      "US$ 105 mil adicionais relatados nos primeiros 3 meses",
      "Chamadas perdidas foram convertidas em pedidos",
      "Capacidade simultânea de oito chamadas"
    ],
    "controls": [
      "Desambiguação para ruído",
      "Confirmação de modificadores",
      "Handoff humano",
      "Integração direta reduz redigitação"
    ],
    "tools": [
      {
        "name": "AI Bunny",
        "short": "AB",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Telefonia",
        "short": "TE",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "POS",
        "short": "PO",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Sistema de cozinha",
        "short": "SD",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/SaaS/comments/1o10t0b/ai_for_restaurants_whats_actually_working_and/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/SaaS/comments/1o10t0b/ai_for_restaurants_whats_actually_working_and/"
      }
    ],
    "missing": "Restaurante de Massachusetts não identificado Receita declarada pelo fornecedor",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Restaurantes aplicou AI Bunny, Telefonia, POS, Sistema de cozinha para enfrentar um gargalo em restaurantes. O resultado divulgado foi US$ 105 mil adicionais relatados nos primeiros 3 meses. Chamadas perdidas foram convertidas em pedidos.",
      "context": "Mais de 200 chamadas em uma sexta-feira. 30-40% das ligações não eram atendidas. Pedidos exigiam modificadores e confirmação de endereço",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Atender até oito chamadas ao mesmo tempo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Identificar cliente e endereço",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Capturar itens e modificadores",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Confirmar pedido e dúvidas",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Enviar diretamente ao POS e à cozinha",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Escalar exceções para uma pessoa",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Mais de 200 chamadas em uma sexta-feira. 30-40% das ligações não eram atendidas. Pedidos exigiam modificadores e confirmação de endereço",
        "orchestration": "Atender até oito chamadas ao mesmo tempo Identificar cliente e endereço Capturar itens e modificadores Confirmar pedido e dúvidas Enviar diretamente ao POS e à cozinha Escalar exceções para uma pessoa",
        "human": "Desambiguação para ruído Confirmação de modificadores Handoff humano Integração direta reduz redigitação",
        "output": "US$ 105 mil adicionais relatados nos primeiros 3 meses. Chamadas perdidas foram convertidas em pedidos."
      },
      "metrics": [
        {
          "metric": "Relacionamento",
          "before": "Base não divulgada",
          "after": "US$ 105 mil adicionais relatados nos primeiros 3 meses",
          "change": "Chamadas perdidas foram convertidas em pedidos",
          "period": "Não informado · Primeiros 3 meses",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "US$ 105 mil adicionais relatados nos primeiros 3 meses",
          "change": "Conforme relato público",
          "period": "Não informado · Primeiros 3 meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Chamadas perdidas foram convertidas em pedidos",
          "change": "Conforme relato público",
          "period": "Não informado · Primeiros 3 meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Capacidade simultânea de oito chamadas",
          "change": "Conforme relato público",
          "period": "Não informado · Primeiros 3 meses",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Desambiguação para ruído",
        "Confirmação de modificadores",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Restaurante de Massachusetts não identificado Receita declarada pelo fornecedor",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-advisory-admin-automation",
    "rank": 73,
    "title": "Prática de consultoria recupera 12 horas faturáveis por semana",
    "company": "Empresa anônima · Consultoria e serviços profissionais",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Finanças & operações",
    "sector": "Consultoria e serviços profissionais",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 88,
    "result": "Aproximadamente 12 horas por semana recuperadas",
    "result_context": "Tempo liberado foi redirecionado para trabalho faturável",
    "time": "1 semana de ajuste · Uso semanal",
    "source_type": "Relato no Reddit",
    "problem": "Cerca de 15 tarefas administrativas de 8 minutos por dia. Notas, faturas e pipeline eram atualizados manualmente. Hora faturável avaliada em US$ 275",
    "summary": "Empresa anônima · Consultoria e serviços profissionais aplicou Agente de IA, Gmail, Google Calendar, CRM, Transcrição de reuniões para enfrentar um gargalo em consultoria e serviços profissionais. O resultado divulgado foi Aproximadamente 12 horas por semana recuperadas. Tempo liberado foi redirecionado para trabalho faturável.",
    "content": "Cerca de 15 tarefas administrativas de 8 minutos por dia. Notas, faturas e pipeline eram atualizados manualmente. Hora faturável avaliada em US$ 275",
    "flow": [
      "Encerrar a chamada e obter transcrição",
      "Gerar nota estruturada no CRM",
      "Preparar ou emitir fatura",
      "Atualizar estágio e próximos passos",
      "Na segunda-feira, consolidar pipeline",
      "Enviar resumo para dois sócios"
    ],
    "outcomes": [
      "Aproximadamente 12 horas por semana recuperadas",
      "Tempo liberado foi redirecionado para trabalho faturável",
      "Uma semana de ajuste para estabilizar"
    ],
    "controls": [
      "Processo parte da transcrição da reunião",
      "Estados do CRM são explícitos",
      "Resumo compartilhado mantém revisão dos sócios"
    ],
    "tools": [
      {
        "name": "Agente de IA",
        "short": "AD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Gmail",
        "short": "GM",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Google Calendar",
        "short": "GC",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "CRM",
        "short": "CR",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Transcrição de reuniões",
        "short": "TD",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/AiForSmallBusiness/comments/1shfgj3/i_was_burning_3_hours_a_day_on_admin_before_i/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/AiForSmallBusiness/comments/1shfgj3/i_was_burning_3_hours_a_day_on_admin_before_i/"
      }
    ],
    "missing": "Empresa e ferramentas específicas não identificadas",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Consultoria e serviços profissionais aplicou Agente de IA, Gmail, Google Calendar, CRM, Transcrição de reuniões para enfrentar um gargalo em consultoria e serviços profissionais. O resultado divulgado foi Aproximadamente 12 horas por semana recuperadas. Tempo liberado foi redirecionado para trabalho faturável.",
      "context": "Cerca de 15 tarefas administrativas de 8 minutos por dia. Notas, faturas e pipeline eram atualizados manualmente. Hora faturável avaliada em US$ 275",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Encerrar a chamada e obter transcrição",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar nota estruturada no CRM",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Preparar ou emitir fatura",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Atualizar estágio e próximos passos",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Na segunda-feira, consolidar pipeline",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Enviar resumo para dois sócios",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Cerca de 15 tarefas administrativas de 8 minutos por dia. Notas, faturas e pipeline eram atualizados manualmente. Hora faturável avaliada em US$ 275",
        "orchestration": "Encerrar a chamada e obter transcrição Gerar nota estruturada no CRM Preparar ou emitir fatura Atualizar estágio e próximos passos Na segunda-feira, consolidar pipeline Enviar resumo para dois sócios",
        "human": "Processo parte da transcrição da reunião Estados do CRM são explícitos Resumo compartilhado mantém revisão dos sócios",
        "output": "Aproximadamente 12 horas por semana recuperadas. Tempo liberado foi redirecionado para trabalho faturável."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Aproximadamente 12 horas por semana recuperadas",
          "change": "Tempo liberado foi redirecionado para trabalho faturável",
          "period": "1 semana de ajuste · Uso semanal",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Aproximadamente 12 horas por semana recuperadas",
          "change": "Conforme relato público",
          "period": "1 semana de ajuste · Uso semanal",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Tempo liberado foi redirecionado para trabalho faturável",
          "change": "Conforme relato público",
          "period": "1 semana de ajuste · Uso semanal",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Uma semana de ajuste para estabilizar",
          "change": "Conforme relato público",
          "period": "1 semana de ajuste · Uso semanal",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Processo parte da transcrição da reunião",
        "Estados do CRM são explícitos",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa e ferramentas específicas não identificadas",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-construction-drawing-review",
    "rank": 74,
    "title": "Revisão de projetos de construção cai de meio dia para 30 minutos",
    "company": "Empresa anônima · Construção",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Produção especializada",
    "sector": "Construção",
    "impact": "Economia de tempo",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 81,
    "result": "Primeira revisão caiu de meio dia para cerca de 30 minutos",
    "result_context": "Conflitos passaram a ser encontrados antes da execução em campo",
    "time": "Não informado · Uso em pacotes de desenho",
    "source_type": "Relato no Reddit",
    "problem": "Comparar arquitetura, estrutura, MEP, especificações e códigos levava meio dia. Conflitos eram descobertos tarde, inclusive em campo",
    "summary": "Empresa anônima · Construção aplicou InspectMind AI, PDFs e desenhos técnicos para enfrentar um gargalo em construção. O resultado divulgado foi Primeira revisão caiu de meio dia para cerca de 30 minutos. Conflitos passaram a ser encontrados antes da execução em campo.",
    "content": "Comparar arquitetura, estrutura, MEP, especificações e códigos levava meio dia. Conflitos eram descobertos tarde, inclusive em campo",
    "flow": [
      "Carregar conjuntos de desenho e especificações",
      "Indexar disciplinas",
      "Cruzar referências entre arquitetura, estrutura e MEP",
      "Comparar com regras e códigos",
      "Priorizar conflitos",
      "Especialista confirma e encaminha correções"
    ],
    "outcomes": [
      "Primeira revisão caiu de meio dia para cerca de 30 minutos",
      "Conflitos passaram a ser encontrados antes da execução em campo"
    ],
    "controls": [
      "IA atua como triagem, não aprovação final",
      "Lista priorizada preserva decisão do especialista",
      "Documentos originais permanecem como referência"
    ],
    "tools": [
      {
        "name": "InspectMind AI",
        "short": "IA",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "PDFs e desenhos técnicos",
        "short": "PE",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/ConstructionTech/comments/1oetmnq/has_anyone_here_worked_with_aidriven_workflow/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/ConstructionTech/comments/1oetmnq/has_anyone_here_worked_with_aidriven_workflow/"
      }
    ],
    "missing": "Empresa, volume, tempo de implantação e taxa de acerto não informados",
    "research": {
      "status": "Experimento documentado",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Construção aplicou InspectMind AI, PDFs e desenhos técnicos para enfrentar um gargalo em construção. O resultado divulgado foi Primeira revisão caiu de meio dia para cerca de 30 minutos. Conflitos passaram a ser encontrados antes da execução em campo.",
      "context": "Comparar arquitetura, estrutura, MEP, especificações e códigos levava meio dia. Conflitos eram descobertos tarde, inclusive em campo",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Carregar conjuntos de desenho e especificações",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Indexar disciplinas",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Cruzar referências entre arquitetura, estrutura e MEP",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Comparar com regras e códigos",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Priorizar conflitos",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Especialista confirma e encaminha correções",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Comparar arquitetura, estrutura, MEP, especificações e códigos levava meio dia. Conflitos eram descobertos tarde, inclusive em campo",
        "orchestration": "Carregar conjuntos de desenho e especificações Indexar disciplinas Cruzar referências entre arquitetura, estrutura e MEP Comparar com regras e códigos Priorizar conflitos Especialista confirma e encaminha correções",
        "human": "IA atua como triagem, não aprovação final Lista priorizada preserva decisão do especialista Documentos originais permanecem como referência",
        "output": "Primeira revisão caiu de meio dia para cerca de 30 minutos. Conflitos passaram a ser encontrados antes da execução em campo."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Primeira revisão caiu de meio dia para cerca de 30 minutos",
          "change": "Conflitos passaram a ser encontrados antes da execução em campo",
          "period": "Não informado · Uso em pacotes de desenho",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Primeira revisão caiu de meio dia para cerca de 30 minutos",
          "change": "Conforme relato público",
          "period": "Não informado · Uso em pacotes de desenho",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Conflitos passaram a ser encontrados antes da execução em campo",
          "change": "Conforme relato público",
          "period": "Não informado · Uso em pacotes de desenho",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "IA atua como triagem, não aprovação final",
        "Lista priorizada preserva decisão do especialista",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa, volume, tempo de implantação e taxa de acerto não informados",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-small-saas-support-gpt",
    "rank": 75,
    "title": "SaaS com três pessoas reduz resposta de quatro horas para 18 minutos",
    "company": "Empresa anônima · SaaS",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Pesquisa & conhecimento",
    "sector": "SaaS",
    "impact": "Relacionamento",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 92,
    "result": "Resposta caiu de 3-4 horas para 18 minutos",
    "result_context": "Rascunho passou de cerca de 10 minutos para 30 segundos",
    "time": "Não informado · 6 meses",
    "source_type": "Relato no Reddit",
    "problem": "Equipe de suporte de três pessoas. Cerca de 400 tickets por mês. Resposta média de 3-4 horas. Rascunho de cada resposta levava aproximadamente 10 minutos",
    "summary": "Empresa anônima · SaaS aplicou Custom GPT, Documentação, Base de 500 tickets anonimizados, Help desk não identificado para enfrentar um gargalo em saas. O resultado divulgado foi Resposta caiu de 3-4 horas para 18 minutos. Rascunho passou de cerca de 10 minutos para 30 segundos.",
    "content": "Equipe de suporte de três pessoas. Cerca de 400 tickets por mês. Resposta média de 3-4 horas. Rascunho de cada resposta levava aproximadamente 10 minutos",
    "flow": [
      "Receber ticket",
      "Recuperar FAQ, política e exemplos similares",
      "Gerar rascunho em template padronizado",
      "Agente humano confere fatos e tom",
      "Editar quando necessário",
      "Enviar e usar casos aprovados para manter a base"
    ],
    "outcomes": [
      "Resposta caiu de 3-4 horas para 18 minutos",
      "Rascunho passou de cerca de 10 minutos para 30 segundos",
      "CSAT subiu de 7,2 para 8,9"
    ],
    "controls": [
      "Tickets anonimizados",
      "Políticas e templates limitam a resposta",
      "Humano envia todas as mensagens"
    ],
    "tools": [
      {
        "name": "Custom GPT",
        "short": "CG",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Documentação",
        "short": "DO",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Base de 500 tickets anonimizados",
        "short": "BD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Help desk não identificado",
        "short": "HD",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/CustomerSuccess/comments/1pu2ua7/cut_our_support_response_time_from_4_hours_to_20/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/CustomerSuccess/comments/1pu2ua7/cut_our_support_response_time_from_4_hours_to_20/"
      }
    ],
    "missing": "Empresa e plataforma de tickets não divulgadas",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · SaaS aplicou Custom GPT, Documentação, Base de 500 tickets anonimizados, Help desk não identificado para enfrentar um gargalo em saas. O resultado divulgado foi Resposta caiu de 3-4 horas para 18 minutos. Rascunho passou de cerca de 10 minutos para 30 segundos.",
      "context": "Equipe de suporte de três pessoas. Cerca de 400 tickets por mês. Resposta média de 3-4 horas. Rascunho de cada resposta levava aproximadamente 10 minutos",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Receber ticket",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Recuperar FAQ, política e exemplos similares",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar rascunho em template padronizado",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Agente humano confere fatos e tom",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Editar quando necessário",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Enviar e usar casos aprovados para manter a base",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Equipe de suporte de três pessoas. Cerca de 400 tickets por mês. Resposta média de 3-4 horas. Rascunho de cada resposta levava aproximadamente 10 minutos",
        "orchestration": "Receber ticket Recuperar FAQ, política e exemplos similares Gerar rascunho em template padronizado Agente humano confere fatos e tom Editar quando necessário Enviar e usar casos aprovados para manter a base",
        "human": "Tickets anonimizados Políticas e templates limitam a resposta Humano envia todas as mensagens",
        "output": "Resposta caiu de 3-4 horas para 18 minutos. Rascunho passou de cerca de 10 minutos para 30 segundos."
      },
      "metrics": [
        {
          "metric": "Relacionamento",
          "before": "Base não divulgada",
          "after": "Resposta caiu de 3-4 horas para 18 minutos",
          "change": "Rascunho passou de cerca de 10 minutos para 30 segundos",
          "period": "Não informado · 6 meses",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Resposta caiu de 3-4 horas para 18 minutos",
          "change": "Conforme relato público",
          "period": "Não informado · 6 meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Rascunho passou de cerca de 10 minutos para 30 segundos",
          "change": "Conforme relato público",
          "period": "Não informado · 6 meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "CSAT subiu de 7,2 para 8,9",
          "change": "Conforme relato público",
          "period": "Não informado · 6 meses",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Tickets anonimizados",
        "Políticas e templates limitam a resposta",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa e plataforma de tickets não divulgadas",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-construction-staffing-linkedin",
    "rank": 76,
    "title": "Empresa de staffing aborda vagas de construção na primeira hora",
    "company": "Empresa anônima · Recrutamento e construção",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Produção especializada",
    "sector": "Recrutamento e construção",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 90,
    "result": "Horas de pesquisa noturna foram eliminadas",
    "result_context": "CRM fica abastecido antes do início do expediente",
    "time": "Algumas semanas · Execução noturna e horária",
    "source_type": "Relato no Reddit",
    "problem": "Equipe pesquisava vagas e decisores manualmente à noite. Oportunidades esfriavam antes do primeiro contato",
    "summary": "Empresa anônima · Recrutamento e construção aplicou n8n, LinkedIn, Apollo, OpenAI GPT-5, CRM para enfrentar um gargalo em recrutamento e construção. O resultado divulgado foi Horas de pesquisa noturna foram eliminadas. CRM fica abastecido antes do início do expediente.",
    "content": "Equipe pesquisava vagas e decisores manualmente à noite. Oportunidades esfriavam antes do primeiro contato",
    "flow": [
      "Buscar novas vagas de construção a cada hora",
      "Filtrar por cargo, local e perfil do cliente",
      "Identificar decisor",
      "Enriquecer contato no Apollo",
      "Pesquisar empresa e contexto com GPT-5",
      "Criar registro e rascunho de abordagem no CRM"
    ],
    "outcomes": [
      "Horas de pesquisa noturna foram eliminadas",
      "CRM fica abastecido antes do início do expediente",
      "Abordagem pode ocorrer na primeira hora após a vaga"
    ],
    "controls": [
      "Filtros antes do enriquecimento",
      "Pesquisa e mensagem registradas no CRM",
      "Separação entre coleta, enriquecimento e outreach"
    ],
    "tools": [
      {
        "name": "n8n",
        "short": "N8",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "LinkedIn",
        "short": "LI",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Apollo",
        "short": "AP",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "OpenAI GPT-5",
        "short": "OG",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "CRM",
        "short": "CR",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/n8n/comments/1ocnoyj/ive_had_multiple_clients_hire_me_to_build_this/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/n8n/comments/1ocnoyj/ive_had_multiple_clients_hire_me_to_build_this/"
      }
    ],
    "missing": "Cliente do Texas não identificado Não há número de contratações publicado",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Recrutamento e construção aplicou n8n, LinkedIn, Apollo, OpenAI GPT-5, CRM para enfrentar um gargalo em recrutamento e construção. O resultado divulgado foi Horas de pesquisa noturna foram eliminadas. CRM fica abastecido antes do início do expediente.",
      "context": "Equipe pesquisava vagas e decisores manualmente à noite. Oportunidades esfriavam antes do primeiro contato",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Buscar novas vagas de construção a cada hora",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Filtrar por cargo, local e perfil do cliente",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Identificar decisor",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Enriquecer contato no Apollo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Pesquisar empresa e contexto com GPT-5",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Criar registro e rascunho de abordagem no CRM",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Equipe pesquisava vagas e decisores manualmente à noite. Oportunidades esfriavam antes do primeiro contato",
        "orchestration": "Buscar novas vagas de construção a cada hora Filtrar por cargo, local e perfil do cliente Identificar decisor Enriquecer contato no Apollo Pesquisar empresa e contexto com GPT-5 Criar registro e rascunho de abordagem no CRM",
        "human": "Filtros antes do enriquecimento Pesquisa e mensagem registradas no CRM Separação entre coleta, enriquecimento e outreach",
        "output": "Horas de pesquisa noturna foram eliminadas. CRM fica abastecido antes do início do expediente."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Horas de pesquisa noturna foram eliminadas",
          "change": "CRM fica abastecido antes do início do expediente",
          "period": "Algumas semanas · Execução noturna e horária",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Horas de pesquisa noturna foram eliminadas",
          "change": "Conforme relato público",
          "period": "Algumas semanas · Execução noturna e horária",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "CRM fica abastecido antes do início do expediente",
          "change": "Conforme relato público",
          "period": "Algumas semanas · Execução noturna e horária",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Abordagem pode ocorrer na primeira hora após a vaga",
          "change": "Conforme relato público",
          "period": "Algumas semanas · Execução noturna e horária",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Filtros antes do enriquecimento",
        "Pesquisa e mensagem registradas no CRM",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Cliente do Texas não identificado Não há número de contratações publicado",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-meeting-prep-client-onboarding",
    "rank": 77,
    "title": "Fluxo encadeia preparação de reunião, CRM e onboarding",
    "company": "Empresa anônima · Agência e serviços B2B",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Marketing & conteúdo",
    "sector": "Agência e serviços B2B",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 84,
    "result": "Horas de administração por ciclo foram eliminadas",
    "result_context": "Handoff entre vendas, engenharia e onboarding ficou contínuo",
    "time": "Algumas semanas · Uso recorrente em reuniões e novos clientes",
    "source_type": "Relato no Reddit",
    "problem": "Horas de pesquisa, preparação, notas e e-mails após cada reunião. CRM e engenharia dependiam de atualizações manuais",
    "summary": "Empresa anônima · Agência e serviços B2B aplicou n8n, Airtable, Calendly, Bot de reunião, CRM, LLM, E-mail para enfrentar um gargalo em agência e serviços b2b. O resultado divulgado foi Horas de administração por ciclo foram eliminadas. Handoff entre vendas, engenharia e onboarding ficou contínuo.",
    "content": "Horas de pesquisa, preparação, notas e e-mails após cada reunião. CRM e engenharia dependiam de atualizações manuais",
    "flow": [
      "Reserva de reunião dispara pesquisa do prospect",
      "Gerar briefing e salvar no Airtable",
      "Bot grava/transcreve a chamada",
      "IA resume decisões e ações",
      "Atualizar CRM e avisar engenharia",
      "Enviar e-mail e formulário de onboarding",
      "Acionar próximos workflows com as respostas"
    ],
    "outcomes": [
      "Horas de administração por ciclo foram eliminadas",
      "Handoff entre vendas, engenharia e onboarding ficou contínuo"
    ],
    "controls": [
      "Dados intermediários registrados no Airtable e CRM",
      "Subfluxos isolam falhas",
      "Eventos de agenda e formulário servem como gatilhos verificáveis"
    ],
    "tools": [
      {
        "name": "n8n",
        "short": "N8",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Airtable",
        "short": "AI",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Calendly",
        "short": "CA",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Bot de reunião",
        "short": "BD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "CRM",
        "short": "CR",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "LLM",
        "short": "LL",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "E-mail",
        "short": "EM",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/n8n/comments/1owddod/i_automated_my_entire_meeting_prep_and_client/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/n8n/comments/1owddod/i_automated_my_entire_meeting_prep_and_client/"
      }
    ],
    "missing": "Empresa, economia exata e janela de observação não informadas",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Agência e serviços B2B aplicou n8n, Airtable, Calendly, Bot de reunião, CRM, LLM, E-mail para enfrentar um gargalo em agência e serviços b2b. O resultado divulgado foi Horas de administração por ciclo foram eliminadas. Handoff entre vendas, engenharia e onboarding ficou contínuo.",
      "context": "Horas de pesquisa, preparação, notas e e-mails após cada reunião. CRM e engenharia dependiam de atualizações manuais",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Reserva de reunião dispara pesquisa do prospect",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar briefing e salvar no Airtable",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Bot grava/transcreve a chamada",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "IA resume decisões e ações",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Atualizar CRM e avisar engenharia",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Enviar e-mail e formulário de onboarding",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Acionar próximos workflows com as respostas",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Horas de pesquisa, preparação, notas e e-mails após cada reunião. CRM e engenharia dependiam de atualizações manuais",
        "orchestration": "Reserva de reunião dispara pesquisa do prospect Gerar briefing e salvar no Airtable Bot grava/transcreve a chamada IA resume decisões e ações Atualizar CRM e avisar engenharia Enviar e-mail e formulário de onboarding Acionar próximos workflows com as respostas",
        "human": "Dados intermediários registrados no Airtable e CRM Subfluxos isolam falhas Eventos de agenda e formulário servem como gatilhos verificáveis",
        "output": "Horas de administração por ciclo foram eliminadas. Handoff entre vendas, engenharia e onboarding ficou contínuo."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Horas de administração por ciclo foram eliminadas",
          "change": "Handoff entre vendas, engenharia e onboarding ficou contínuo",
          "period": "Algumas semanas · Uso recorrente em reuniões e novos clientes",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Horas de administração por ciclo foram eliminadas",
          "change": "Conforme relato público",
          "period": "Algumas semanas · Uso recorrente em reuniões e novos clientes",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Handoff entre vendas, engenharia e onboarding ficou contínuo",
          "change": "Conforme relato público",
          "period": "Algumas semanas · Uso recorrente em reuniões e novos clientes",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Dados intermediários registrados no Airtable e CRM",
        "Subfluxos isolam falhas",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa, economia exata e janela de observação não informadas",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-boutique-law-firm-leadgen",
    "rank": 78,
    "title": "Automação de prospecção jurídica é vendida por US$ 1,8 mil com código e vídeo",
    "company": "Empresa anônima · Jurídico",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Pesquisa & conhecimento",
    "sector": "Jurídico",
    "impact": "Relacionamento",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 82,
    "result": "Projeto entregue e vendido por US$ 1,8 mil",
    "result_context": "Pipeline de prospecção passou a operar no ambiente do cliente",
    "time": "Não informado · Primeiro projeto comercial entregue",
    "source_type": "Relato no Reddit",
    "problem": "Escritório boutique precisava localizar e qualificar outros advogados e firmas. Pesquisa, planilha, personalização e tracking eram manuais",
    "summary": "Empresa anônima · Jurídico aplicou n8n, Diretório de advogados do Texas, LLM, Google Sheets, E-mail para enfrentar um gargalo em jurídico. O resultado divulgado foi Projeto entregue e vendido por US$ 1,8 mil. Pipeline de prospecção passou a operar no ambiente do cliente.",
    "content": "Escritório boutique precisava localizar e qualificar outros advogados e firmas. Pesquisa, planilha, personalização e tracking eram manuais",
    "flow": [
      "Coletar nomes no diretório jurídico",
      "Pesquisar firma e área de atuação",
      "Qualificar advogado e remover incompatíveis",
      "Salvar dados estruturados",
      "Gerar e-mail personalizado",
      "Enviar e acompanhar respostas"
    ],
    "outcomes": [
      "Projeto entregue e vendido por US$ 1,8 mil",
      "Pipeline de prospecção passou a operar no ambiente do cliente"
    ],
    "controls": [
      "Workflows separados por etapa",
      "Cliente é proprietário do ambiente",
      "Planilha preserva trilha dos contatos"
    ],
    "tools": [
      {
        "name": "n8n",
        "short": "N8",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Diretório de advogados do Texas",
        "short": "DD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "LLM",
        "short": "LL",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Google Sheets",
        "short": "GS",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "E-mail",
        "short": "EM",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/n8n/comments/1nl62gp/how_i_built_sold_my_first_1800_ai_automation_to_a/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/n8n/comments/1nl62gp/how_i_built_sold_my_first_1800_ai_automation_to_a/"
      }
    ],
    "missing": "Escritório não identificado Receita e conversão do pipeline não foram publicadas",
    "research": {
      "status": "Experimento documentado",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Jurídico aplicou n8n, Diretório de advogados do Texas, LLM, Google Sheets, E-mail para enfrentar um gargalo em jurídico. O resultado divulgado foi Projeto entregue e vendido por US$ 1,8 mil. Pipeline de prospecção passou a operar no ambiente do cliente.",
      "context": "Escritório boutique precisava localizar e qualificar outros advogados e firmas. Pesquisa, planilha, personalização e tracking eram manuais",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Coletar nomes no diretório jurídico",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Pesquisar firma e área de atuação",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Qualificar advogado e remover incompatíveis",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Salvar dados estruturados",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Gerar e-mail personalizado",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Enviar e acompanhar respostas",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Escritório boutique precisava localizar e qualificar outros advogados e firmas. Pesquisa, planilha, personalização e tracking eram manuais",
        "orchestration": "Coletar nomes no diretório jurídico Pesquisar firma e área de atuação Qualificar advogado e remover incompatíveis Salvar dados estruturados Gerar e-mail personalizado Enviar e acompanhar respostas",
        "human": "Workflows separados por etapa Cliente é proprietário do ambiente Planilha preserva trilha dos contatos",
        "output": "Projeto entregue e vendido por US$ 1,8 mil. Pipeline de prospecção passou a operar no ambiente do cliente."
      },
      "metrics": [
        {
          "metric": "Relacionamento",
          "before": "Base não divulgada",
          "after": "Projeto entregue e vendido por US$ 1,8 mil",
          "change": "Pipeline de prospecção passou a operar no ambiente do cliente",
          "period": "Não informado · Primeiro projeto comercial entregue",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Projeto entregue e vendido por US$ 1,8 mil",
          "change": "Conforme relato público",
          "period": "Não informado · Primeiro projeto comercial entregue",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Pipeline de prospecção passou a operar no ambiente do cliente",
          "change": "Conforme relato público",
          "period": "Não informado · Primeiro projeto comercial entregue",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Workflows separados por etapa",
        "Cliente é proprietário do ambiente",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Escritório não identificado Receita e conversão do pipeline não foram publicadas",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-bookstore-whatsapp-commerce",
    "rank": 79,
    "title": "Livraria opera catálogo, pedido e comprovante pelo WhatsApp",
    "company": "Empresa anônima · Varejo e livros",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Produção especializada",
    "sector": "Varejo e livros",
    "impact": "Relacionamento",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 82,
    "result": "Atendimento instantâneo 24/7",
    "result_context": "Primeiro projeto vendido por US$ 500",
    "time": "Não informado · Primeiro projeto pago, US$ 500",
    "source_type": "Relato no Reddit",
    "problem": "Proprietário solo gastava horas por dia respondendo no WhatsApp. Clientes enviavam texto, áudio, capas e comprovantes",
    "summary": "Empresa anônima · Varejo e livros aplicou n8n, Supabase, OpenAI, LangChain, WhatsApp, Vector search para enfrentar um gargalo em varejo e livros. O resultado divulgado foi Atendimento instantâneo 24/7. Primeiro projeto vendido por US$ 500.",
    "content": "Proprietário solo gastava horas por dia respondendo no WhatsApp. Clientes enviavam texto, áudio, capas e comprovantes",
    "flow": [
      "Receber texto, áudio ou imagem",
      "Transcrever ou interpretar imagem",
      "Classificar intenção",
      "Pesquisar catálogo por vetor e busca textual",
      "Responder disponibilidade e preço",
      "Criar pedido",
      "Ler comprovante e encaminhar confirmação"
    ],
    "outcomes": [
      "Atendimento instantâneo 24/7",
      "Primeiro projeto vendido por US$ 500",
      "Redução das horas diárias gastas pelo dono em perguntas repetitivas"
    ],
    "controls": [
      "Roteamento por intenção",
      "Busca híbrida reduz dependência de geração livre",
      "Pedido e pagamento seguem agentes/etapas separados"
    ],
    "tools": [
      {
        "name": "n8n",
        "short": "N8",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Supabase",
        "short": "SU",
        "tone": "#eaf2ff",
        "logo": null
      },
      {
        "name": "OpenAI",
        "short": "OP",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "LangChain",
        "short": "LA",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "WhatsApp",
        "short": "WH",
        "tone": "#fff0ef",
        "logo": null
      },
      {
        "name": "Vector search",
        "short": "VS",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/n8nforbeginners/comments/1rq444g/i_made_500_on_my_first_n8n_paid_project_building/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/n8nforbeginners/comments/1rq444g/i_made_500_on_my_first_n8n_paid_project_building/"
      }
    ],
    "missing": "Livraria não identificada Horas e conversão não foram quantificadas",
    "research": {
      "status": "Experimento documentado",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Varejo e livros aplicou n8n, Supabase, OpenAI, LangChain, WhatsApp, Vector search para enfrentar um gargalo em varejo e livros. O resultado divulgado foi Atendimento instantâneo 24/7. Primeiro projeto vendido por US$ 500.",
      "context": "Proprietário solo gastava horas por dia respondendo no WhatsApp. Clientes enviavam texto, áudio, capas e comprovantes",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Receber texto, áudio ou imagem",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Transcrever ou interpretar imagem",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Classificar intenção",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Pesquisar catálogo por vetor e busca textual",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Responder disponibilidade e preço",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Criar pedido",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Ler comprovante e encaminhar confirmação",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Proprietário solo gastava horas por dia respondendo no WhatsApp. Clientes enviavam texto, áudio, capas e comprovantes",
        "orchestration": "Receber texto, áudio ou imagem Transcrever ou interpretar imagem Classificar intenção Pesquisar catálogo por vetor e busca textual Responder disponibilidade e preço Criar pedido Ler comprovante e encaminhar confirmação",
        "human": "Roteamento por intenção Busca híbrida reduz dependência de geração livre Pedido e pagamento seguem agentes/etapas separados",
        "output": "Atendimento instantâneo 24/7. Primeiro projeto vendido por US$ 500."
      },
      "metrics": [
        {
          "metric": "Relacionamento",
          "before": "Base não divulgada",
          "after": "Atendimento instantâneo 24/7",
          "change": "Primeiro projeto vendido por US$ 500",
          "period": "Não informado · Primeiro projeto pago, US$ 500",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Atendimento instantâneo 24/7",
          "change": "Conforme relato público",
          "period": "Não informado · Primeiro projeto pago, US$ 500",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Primeiro projeto vendido por US$ 500",
          "change": "Conforme relato público",
          "period": "Não informado · Primeiro projeto pago, US$ 500",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Redução das horas diárias gastas pelo dono em perguntas repetitivas",
          "change": "Conforme relato público",
          "period": "Não informado · Primeiro projeto pago, US$ 500",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Roteamento por intenção",
        "Busca híbrida reduz dependência de geração livre",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Livraria não identificada Horas e conversão não foram quantificadas",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-client-onboarding-zapier",
    "rank": 80,
    "title": "Onboarding de clientes cai de três horas para 15 minutos sem automatizar a relação",
    "company": "Empresa anônima · Serviços profissionais",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Finanças & operações",
    "sector": "Serviços profissionais",
    "impact": "Relacionamento",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 82,
    "result": "Tempo administrativo caiu de 3 horas para 15 minutos",
    "result_context": "Checklist passou a ser executado sempre na mesma ordem",
    "time": "Não informado · Uso por novo cliente",
    "source_type": "Relato no Reddit",
    "problem": "Três horas criando workspace, tarefas, e-mails e links. Risco de esquecer uma etapa entre contrato e kickoff",
    "summary": "Empresa anônima · Serviços profissionais aplicou Zapier, Notion, Calendly, E-mail, Assinatura eletrônica para enfrentar um gargalo em serviços profissionais. O resultado divulgado foi Tempo administrativo caiu de 3 horas para 15 minutos. Checklist passou a ser executado sempre na mesma ordem.",
    "content": "Três horas criando workspace, tarefas, e-mails e links. Risco de esquecer uma etapa entre contrato e kickoff",
    "flow": [
      "Contrato assinado aciona o Zapier",
      "Criar workspace a partir de template no Notion",
      "Gerar tarefas e responsáveis",
      "Enviar sequência de boas-vindas",
      "Compartilhar links e agendar kickoff",
      "Manter a primeira apresentação sob responsabilidade humana"
    ],
    "outcomes": [
      "Tempo administrativo caiu de 3 horas para 15 minutos",
      "Checklist passou a ser executado sempre na mesma ordem"
    ],
    "controls": [
      "Contrato assinado é o gatilho",
      "Templates padronizados",
      "Primeiro contato relacional não é delegado à automação"
    ],
    "tools": [
      {
        "name": "Zapier",
        "short": "ZA",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Notion",
        "short": "NO",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Calendly",
        "short": "CA",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "E-mail",
        "short": "EM",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Assinatura eletrônica",
        "short": "AE",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/automation/comments/1uoz5la/automated_my_client_onboarding_from_3_hours_to_15/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/automation/comments/1uoz5la/automated_my_client_onboarding_from_3_hours_to_15/"
      }
    ],
    "missing": "Empresa, build e volume de clientes não informados",
    "research": {
      "status": "Experimento documentado",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Serviços profissionais aplicou Zapier, Notion, Calendly, E-mail, Assinatura eletrônica para enfrentar um gargalo em serviços profissionais. O resultado divulgado foi Tempo administrativo caiu de 3 horas para 15 minutos. Checklist passou a ser executado sempre na mesma ordem.",
      "context": "Três horas criando workspace, tarefas, e-mails e links. Risco de esquecer uma etapa entre contrato e kickoff",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Contrato assinado aciona o Zapier",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Criar workspace a partir de template no Notion",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar tarefas e responsáveis",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Enviar sequência de boas-vindas",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Compartilhar links e agendar kickoff",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Manter a primeira apresentação sob responsabilidade humana",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Três horas criando workspace, tarefas, e-mails e links. Risco de esquecer uma etapa entre contrato e kickoff",
        "orchestration": "Contrato assinado aciona o Zapier Criar workspace a partir de template no Notion Gerar tarefas e responsáveis Enviar sequência de boas-vindas Compartilhar links e agendar kickoff Manter a primeira apresentação sob responsabilidade humana",
        "human": "Contrato assinado é o gatilho Templates padronizados Primeiro contato relacional não é delegado à automação",
        "output": "Tempo administrativo caiu de 3 horas para 15 minutos. Checklist passou a ser executado sempre na mesma ordem."
      },
      "metrics": [
        {
          "metric": "Relacionamento",
          "before": "Base não divulgada",
          "after": "Tempo administrativo caiu de 3 horas para 15 minutos",
          "change": "Checklist passou a ser executado sempre na mesma ordem",
          "period": "Não informado · Uso por novo cliente",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Tempo administrativo caiu de 3 horas para 15 minutos",
          "change": "Conforme relato público",
          "period": "Não informado · Uso por novo cliente",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Checklist passou a ser executado sempre na mesma ordem",
          "change": "Conforme relato público",
          "period": "Não informado · Uso por novo cliente",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Contrato assinado é o gatilho",
        "Templates padronizados",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa, build e volume de clientes não informados",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-solo-ai-sales-process",
    "rank": 81,
    "title": "Operação comercial solo reduz trabalho por lead de dez horas para cinco minutos",
    "company": "Empresa anônima · Vendas B2B",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Atendimento & vendas",
    "sector": "Vendas B2B",
    "impact": "Economia de tempo",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 89,
    "result": "Mais de 30 horas semanais economizadas",
    "result_context": "Trabalho operacional por lead caiu de até 10 horas para cerca de 5 minutos",
    "time": "Não informado · Cerca de 250 leads por semana",
    "source_type": "Relato no Reddit",
    "problem": "Operação solo sem equipe comercial. Ciclo completo exigia até 10 horas de trabalho por lead",
    "summary": "Empresa anônima · Vendas B2B aplicou CRM, LLM, Ferramenta de prospecção, Transcrição de chamadas, E-mail para enfrentar um gargalo em vendas b2b. O resultado divulgado foi Mais de 30 horas semanais economizadas. Trabalho operacional por lead caiu de até 10 horas para cerca de 5 minutos.",
    "content": "Operação solo sem equipe comercial. Ciclo completo exigia até 10 horas de trabalho por lead",
    "flow": [
      "Gerar lista de aproximadamente 250 leads por semana",
      "Pesquisar e personalizar abordagem",
      "Enviar outreach e classificar respostas",
      "Realizar discovery humano",
      "Transcrever e extrair necessidades",
      "Gerar proposta em 10-15 minutos",
      "Disparar follow-ups e atualizar CRM"
    ],
    "outcomes": [
      "Mais de 30 horas semanais economizadas",
      "Trabalho operacional por lead caiu de até 10 horas para cerca de 5 minutos",
      "Propostas saem em menos de 2 horas após a conversa",
      "Volume de negócios foi mantido ou melhorado"
    ],
    "controls": [
      "Discovery e fechamento permanecem humanos",
      "Transcrição fundamenta a proposta",
      "CRM mantém estado de cada oportunidade"
    ],
    "tools": [
      {
        "name": "CRM",
        "short": "CR",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "LLM",
        "short": "LL",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Ferramenta de prospecção",
        "short": "FD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Transcrição de chamadas",
        "short": "TD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "E-mail",
        "short": "EM",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/CRM/comments/1udcui8/my_sales_process_is_80_automated_by_ai_it_saves/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/CRM/comments/1udcui8/my_sales_process_is_80_automated_by_ai_it_saves/"
      }
    ],
    "missing": "Empresa e ferramentas específicas não identificadas",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Vendas B2B aplicou CRM, LLM, Ferramenta de prospecção, Transcrição de chamadas, E-mail para enfrentar um gargalo em vendas b2b. O resultado divulgado foi Mais de 30 horas semanais economizadas. Trabalho operacional por lead caiu de até 10 horas para cerca de 5 minutos.",
      "context": "Operação solo sem equipe comercial. Ciclo completo exigia até 10 horas de trabalho por lead",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Gerar lista de aproximadamente 250 leads por semana",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Pesquisar e personalizar abordagem",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Enviar outreach e classificar respostas",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Realizar discovery humano",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Transcrever e extrair necessidades",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Gerar proposta em 10-15 minutos",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Disparar follow-ups e atualizar CRM",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Operação solo sem equipe comercial. Ciclo completo exigia até 10 horas de trabalho por lead",
        "orchestration": "Gerar lista de aproximadamente 250 leads por semana Pesquisar e personalizar abordagem Enviar outreach e classificar respostas Realizar discovery humano Transcrever e extrair necessidades Gerar proposta em 10-15 minutos Disparar follow-ups e atualizar CRM",
        "human": "Discovery e fechamento permanecem humanos Transcrição fundamenta a proposta CRM mantém estado de cada oportunidade",
        "output": "Mais de 30 horas semanais economizadas. Trabalho operacional por lead caiu de até 10 horas para cerca de 5 minutos."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Mais de 30 horas semanais economizadas",
          "change": "Trabalho operacional por lead caiu de até 10 horas para cerca de 5 minutos",
          "period": "Não informado · Cerca de 250 leads por semana",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Mais de 30 horas semanais economizadas",
          "change": "Conforme relato público",
          "period": "Não informado · Cerca de 250 leads por semana",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Trabalho operacional por lead caiu de até 10 horas para cerca de 5 minutos",
          "change": "Conforme relato público",
          "period": "Não informado · Cerca de 250 leads por semana",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Propostas saem em menos de 2 horas após a conversa",
          "change": "Conforme relato público",
          "period": "Não informado · Cerca de 250 leads por semana",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Volume de negócios foi mantido ou melhorado",
          "change": "Conforme relato público",
          "period": "Não informado · Cerca de 250 leads por semana",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Discovery e fechamento permanecem humanos",
        "Transcrição fundamenta a proposta",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa e ferramentas específicas não identificadas",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-small-business-invoice-processing",
    "rank": 82,
    "title": "Pequena empresa reduz processamento de faturas de dez para uma hora semanal",
    "company": "Empresa anônima · Financeiro",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Finanças & operações",
    "sector": "Financeiro",
    "impact": "Economia de tempo",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 87,
    "result": "Carga semanal caiu de 8-10 horas para cerca de 1 hora",
    "result_context": "Tempo por documento caiu de 5 minutos para aproximadamente 20 segundos",
    "time": "Não informado · Rotina semanal",
    "source_type": "Relato no Reddit",
    "problem": "Oito a dez horas por semana processando faturas. Cada documento levava cerca de 5 minutos",
    "summary": "Empresa anônima · Financeiro aplicou Stripe, Zapier, OCR, QuickBooks, OpenAI para enfrentar um gargalo em financeiro. O resultado divulgado foi Carga semanal caiu de 8-10 horas para cerca de 1 hora. Tempo por documento caiu de 5 minutos para aproximadamente 20 segundos.",
    "content": "Oito a dez horas por semana processando faturas. Cada documento levava cerca de 5 minutos",
    "flow": [
      "Receber ou localizar a fatura e vinculá-la ao registro que será processado",
      "Executar OCR para transformar o documento em texto e campos legíveis pelo fluxo",
      "Extrair fornecedor, valor, data e itens para uma estrutura padronizada",
      "Sugerir a categoria contábil e marcar casos de baixa confiança",
      "Criar o registro no QuickBooks com os campos estruturados e a categoria aprovada",
      "Enviar documentos incompletos ou classificações incertas para revisão humana"
    ],
    "outcomes": [
      "Carga semanal caiu de 8-10 horas para cerca de 1 hora",
      "Tempo por documento caiu de 5 minutos para aproximadamente 20 segundos",
      "Categorização correta relatada em 90% dos casos"
    ],
    "controls": [
      "Revisão das categorias de baixa confiança",
      "Campos estruturados antes do lançamento",
      "QuickBooks permanece como sistema de registro"
    ],
    "tools": [
      {
        "name": "Stripe",
        "short": "ST",
        "tone": "#eef7e8",
        "logo": null
      },
      {
        "name": "Zapier",
        "short": "ZA",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "OCR",
        "short": "OC",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "QuickBooks",
        "short": "QU",
        "tone": "#eef7e8",
        "logo": null
      },
      {
        "name": "OpenAI",
        "short": "OP",
        "tone": "#e8f7f2",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/Accounttech/comments/1rv8m8x/how_i_automated_invoice_processing_for_a_small/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/Accounttech/comments/1rv8m8x/how_i_automated_invoice_processing_for_a_small/"
      }
    ],
    "missing": "Empresa, volume e período de implantação não informados",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Financeiro aplicou Stripe, Zapier, OCR, QuickBooks, OpenAI para enfrentar um gargalo em financeiro. O resultado divulgado foi Carga semanal caiu de 8-10 horas para cerca de 1 hora. Tempo por documento caiu de 5 minutos para aproximadamente 20 segundos.",
      "context": "Oito a dez horas por semana processando faturas. Cada documento levava cerca de 5 minutos",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Receber ou localizar a fatura e vinculá-la ao registro que será processado",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Executar OCR para transformar o documento em texto e campos legíveis pelo fluxo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Extrair fornecedor, valor, data e itens para uma estrutura padronizada",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Sugerir a categoria contábil e marcar casos de baixa confiança",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Criar o registro no QuickBooks com os campos estruturados e a categoria aprovada",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Enviar documentos incompletos ou classificações incertas para revisão humana",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Oito a dez horas por semana processando faturas. Cada documento levava cerca de 5 minutos",
        "orchestration": "Receber ou localizar a fatura e vinculá-la ao registro que será processado Executar OCR para transformar o documento em texto e campos legíveis pelo fluxo Extrair fornecedor, valor, data e itens para uma estrutura padronizada Sugerir a categoria contábil e marcar casos de baixa confiança Criar o registro no QuickBooks com os campos estruturados e a categoria aprovada Enviar documentos incompletos ou classificações incertas para revisão humana",
        "human": "Revisão das categorias de baixa confiança Campos estruturados antes do lançamento QuickBooks permanece como sistema de registro",
        "output": "Carga semanal caiu de 8-10 horas para cerca de 1 hora. Tempo por documento caiu de 5 minutos para aproximadamente 20 segundos."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Carga semanal caiu de 8-10 horas para cerca de 1 hora",
          "change": "Tempo por documento caiu de 5 minutos para aproximadamente 20 segundos",
          "period": "Não informado · Rotina semanal",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Carga semanal caiu de 8-10 horas para cerca de 1 hora",
          "change": "Conforme relato público",
          "period": "Não informado · Rotina semanal",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Tempo por documento caiu de 5 minutos para aproximadamente 20 segundos",
          "change": "Conforme relato público",
          "period": "Não informado · Rotina semanal",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Categorização correta relatada em 90% dos casos",
          "change": "Conforme relato público",
          "period": "Não informado · Rotina semanal",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Revisão das categorias de baixa confiança",
        "Campos estruturados antes do lançamento",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa, volume e período de implantação não informados",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-reddinbox-research",
    "rank": 83,
    "title": "Agência B2B substitui quatro horas de pesquisa manual por cliente",
    "company": "Empresa anônima · Pesquisa de mercado e marketing",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Marketing & conteúdo",
    "sector": "Pesquisa de mercado e marketing",
    "impact": "Relacionamento",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 82,
    "result": "Substituiu 3-4 horas de pesquisa manual por cliente",
    "result_context": "Ferramenta escolhida custava US$ 39/mês",
    "time": "Seis testes de quatro semanas ao longo de três meses · 3 meses e US$ 1.847 investidos em testes",
    "source_type": "Relato no Reddit",
    "problem": "Agência B2B gastava 3-4 horas por cliente pesquisando Reddit e Quora. Resumos genéricos e conteúdo sintético contaminavam a pesquisa",
    "summary": "Empresa anônima · Pesquisa de mercado e marketing aplicou Reddinbox, Reddit, Quora, Planilhas para enfrentar um gargalo em pesquisa de mercado e marketing. O resultado divulgado foi Substituiu 3-4 horas de pesquisa manual por cliente. Ferramenta escolhida custava US$ 39/mês.",
    "content": "Agência B2B gastava 3-4 horas por cliente pesquisando Reddit e Quora. Resumos genéricos e conteúdo sintético contaminavam a pesquisa",
    "flow": [
      "Definir pergunta e perfil de público",
      "Coletar discussões reais",
      "Filtrar bots e conteúdo gerado por IA",
      "Agrupar dores, linguagem e objeções",
      "Abrir fontes originais para conferir contexto",
      "Transformar achados em briefing"
    ],
    "outcomes": [
      "Substituiu 3-4 horas de pesquisa manual por cliente",
      "Ferramenta escolhida custava US$ 39/mês",
      "Cinco alternativas foram rejeitadas quando falharam no teste de fonte"
    ],
    "controls": [
      "Teste de quatro semanas por ferramenta",
      "Verificação no post original",
      "Filtro de IA e bots"
    ],
    "tools": [
      {
        "name": "Reddinbox",
        "short": "RE",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Reddit",
        "short": "RE",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Quora",
        "short": "QU",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Planilhas",
        "short": "PL",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/digital_marketing/comments/1rlgnar/i_spent_1847_to_test_6_ai_marketing_tools_and/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/digital_marketing/comments/1rlgnar/i_spent_1847_to_test_6_ai_marketing_tools_and/"
      }
    ],
    "missing": "Agência não identificada Tempo final por pesquisa não foi publicado",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Pesquisa de mercado e marketing aplicou Reddinbox, Reddit, Quora, Planilhas para enfrentar um gargalo em pesquisa de mercado e marketing. O resultado divulgado foi Substituiu 3-4 horas de pesquisa manual por cliente. Ferramenta escolhida custava US$ 39/mês.",
      "context": "Agência B2B gastava 3-4 horas por cliente pesquisando Reddit e Quora. Resumos genéricos e conteúdo sintético contaminavam a pesquisa",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Definir pergunta e perfil de público",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Coletar discussões reais",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Filtrar bots e conteúdo gerado por IA",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Agrupar dores, linguagem e objeções",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Abrir fontes originais para conferir contexto",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Transformar achados em briefing",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Agência B2B gastava 3-4 horas por cliente pesquisando Reddit e Quora. Resumos genéricos e conteúdo sintético contaminavam a pesquisa",
        "orchestration": "Definir pergunta e perfil de público Coletar discussões reais Filtrar bots e conteúdo gerado por IA Agrupar dores, linguagem e objeções Abrir fontes originais para conferir contexto Transformar achados em briefing",
        "human": "Teste de quatro semanas por ferramenta Verificação no post original Filtro de IA e bots",
        "output": "Substituiu 3-4 horas de pesquisa manual por cliente. Ferramenta escolhida custava US$ 39/mês."
      },
      "metrics": [
        {
          "metric": "Relacionamento",
          "before": "Base não divulgada",
          "after": "Substituiu 3-4 horas de pesquisa manual por cliente",
          "change": "Ferramenta escolhida custava US$ 39/mês",
          "period": "Seis testes de quatro semanas ao longo de três meses · 3 meses e US$ 1.847 investidos em testes",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Substituiu 3-4 horas de pesquisa manual por cliente",
          "change": "Conforme relato público",
          "period": "Seis testes de quatro semanas ao longo de três meses · 3 meses e US$ 1.847 investidos em testes",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Ferramenta escolhida custava US$ 39/mês",
          "change": "Conforme relato público",
          "period": "Seis testes de quatro semanas ao longo de três meses · 3 meses e US$ 1.847 investidos em testes",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Cinco alternativas foram rejeitadas quando falharam no teste de fonte",
          "change": "Conforme relato público",
          "period": "Seis testes de quatro semanas ao longo de três meses · 3 meses e US$ 1.847 investidos em testes",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Teste de quatro semanas por ferramenta",
        "Verificação no post original",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Agência não identificada Tempo final por pesquisa não foi publicado",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-google-ads-agent",
    "rank": 84,
    "title": "Agência transforma criação de campanha Google Ads de horas em minutos",
    "company": "Empresa anônima · Marketing de performance",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Marketing & conteúdo",
    "sector": "Marketing de performance",
    "impact": "Economia de tempo",
    "implementation_bucket": "4-6 meses",
    "evidence": "Case B",
    "score": 86,
    "result": "Criação caiu de horas para minutos",
    "result_context": "Sistema é usado diariamente",
    "time": "Infraestrutura desenvolvida e usada por 2 anos · 2 anos de uso em agência solo de seis dígitos",
    "source_type": "Relato no Reddit",
    "problem": "Pesquisa de página, público, palavras-chave e anúncios consumia horas. Erros de política e limite de caracteres exigiam retrabalho",
    "summary": "Empresa anônima · Marketing de performance aplicou Agente de IA customizado, Google Ads, Crawler, API de volume de palavras-chave para enfrentar um gargalo em marketing de performance. O resultado divulgado foi Criação caiu de horas para minutos. Sistema é usado diariamente.",
    "content": "Pesquisa de página, público, palavras-chave e anúncios consumia horas. Erros de política e limite de caracteres exigiam retrabalho",
    "flow": [
      "Receber URL da landing page",
      "Extrair oferta e sinais do produto",
      "Gerar segmentos de público",
      "Criar títulos e descrições",
      "Validar política e limite de caracteres",
      "Consultar volume de palavras-chave",
      "Apresentar campanha para aprovação humana"
    ],
    "outcomes": [
      "Criação caiu de horas para minutos",
      "Sistema é usado diariamente",
      "Agência manteve operação solo de faturamento médio de seis dígitos"
    ],
    "controls": [
      "Checagem de política e tamanho",
      "Humano participa de vários estágios",
      "Dados de volume são consultados antes da seleção"
    ],
    "tools": [
      {
        "name": "Agente de IA customizado",
        "short": "AD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Google Ads",
        "short": "GA",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Crawler",
        "short": "CR",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "API de volume de palavras-chave",
        "short": "AD",
        "tone": "#eaf2ff",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/marketing/comments/1ebp3xr/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/marketing/comments/1ebp3xr/"
      }
    ],
    "missing": "Agência, modelos e ganho financeiro isolado não divulgados",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Marketing de performance aplicou Agente de IA customizado, Google Ads, Crawler, API de volume de palavras-chave para enfrentar um gargalo em marketing de performance. O resultado divulgado foi Criação caiu de horas para minutos. Sistema é usado diariamente.",
      "context": "Pesquisa de página, público, palavras-chave e anúncios consumia horas. Erros de política e limite de caracteres exigiam retrabalho",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Receber URL da landing page",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Extrair oferta e sinais do produto",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar segmentos de público",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Criar títulos e descrições",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Validar política e limite de caracteres",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Consultar volume de palavras-chave",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Apresentar campanha para aprovação humana",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Pesquisa de página, público, palavras-chave e anúncios consumia horas. Erros de política e limite de caracteres exigiam retrabalho",
        "orchestration": "Receber URL da landing page Extrair oferta e sinais do produto Gerar segmentos de público Criar títulos e descrições Validar política e limite de caracteres Consultar volume de palavras-chave Apresentar campanha para aprovação humana",
        "human": "Checagem de política e tamanho Humano participa de vários estágios Dados de volume são consultados antes da seleção",
        "output": "Criação caiu de horas para minutos. Sistema é usado diariamente."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Criação caiu de horas para minutos",
          "change": "Sistema é usado diariamente",
          "period": "Infraestrutura desenvolvida e usada por 2 anos · 2 anos de uso em agência solo de seis dígitos",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Criação caiu de horas para minutos",
          "change": "Conforme relato público",
          "period": "Infraestrutura desenvolvida e usada por 2 anos · 2 anos de uso em agência solo de seis dígitos",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Sistema é usado diariamente",
          "change": "Conforme relato público",
          "period": "Infraestrutura desenvolvida e usada por 2 anos · 2 anos de uso em agência solo de seis dígitos",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Agência manteve operação solo de faturamento médio de seis dígitos",
          "change": "Conforme relato público",
          "period": "Infraestrutura desenvolvida e usada por 2 anos · 2 anos de uso em agência solo de seis dígitos",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Checagem de política e tamanho",
        "Humano participa de vários estágios",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Agência, modelos e ganho financeiro isolado não divulgados",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-freed-medical-scribe",
    "rank": 85,
    "title": "Clínica pequena recupera pelo menos 1,5 hora diária com escriba médico",
    "company": "Empresa anônima · Saúde",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Bem-estar & comunidade",
    "sector": "Saúde",
    "impact": "Redução de custo",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 82,
    "result": "Economia mínima de 1,5 hora por dia",
    "result_context": "Dezenas de horas recuperadas por mês",
    "time": "Adoção de ferramenta pronta; tempo não informado · Uso cotidiano em prática independente",
    "source_type": "Relato no Reddit",
    "problem": "Médico gastava no mínimo 1,5 hora por dia concluindo notas. Documentação avançava para depois do expediente",
    "summary": "Empresa anônima · Saúde aplicou Freed AI, EHR, Dotphrases para enfrentar um gargalo em saúde. O resultado divulgado foi Economia mínima de 1,5 hora por dia. Dezenas de horas recuperadas por mês.",
    "content": "Médico gastava no mínimo 1,5 hora por dia concluindo notas. Documentação avançava para depois do expediente",
    "flow": [
      "Capturar a conversa da consulta como matéria-prima para a documentação",
      "Gerar uma nota clínica estruturada com o Freed AI",
      "Médico faz uma leitura rápida e confere fatos antes de aceitar a nota",
      "Inserir dotphrases e correções necessárias para preservar o padrão clínico",
      "Assinar a versão revisada e salvar o documento no EHR"
    ],
    "outcomes": [
      "Economia mínima de 1,5 hora por dia",
      "Dezenas de horas recuperadas por mês",
      "Custo relatado de aproximadamente US$ 100"
    ],
    "controls": [
      "Revisão do médico antes da assinatura",
      "Dotphrases preservam conteúdo padronizado",
      "Decisão clínica não é delegada"
    ],
    "tools": [
      {
        "name": "Freed AI",
        "short": "FA",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "EHR",
        "short": "EH",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Dotphrases",
        "short": "DO",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/FamilyMedicine/comments/1uowrho/is_an_ai_medical_scribe_actually_worth_the_cost/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/FamilyMedicine/comments/1uowrho/is_an_ai_medical_scribe_actually_worth_the_cost/"
      }
    ],
    "missing": "Clínica e duração do uso não informadas Sem medição formal de qualidade",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Saúde aplicou Freed AI, EHR, Dotphrases para enfrentar um gargalo em saúde. O resultado divulgado foi Economia mínima de 1,5 hora por dia. Dezenas de horas recuperadas por mês.",
      "context": "Médico gastava no mínimo 1,5 hora por dia concluindo notas. Documentação avançava para depois do expediente",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Capturar a conversa da consulta como matéria-prima para a documentação",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar uma nota clínica estruturada com o Freed AI",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Médico faz uma leitura rápida e confere fatos antes de aceitar a nota",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Inserir dotphrases e correções necessárias para preservar o padrão clínico",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Assinar a versão revisada e salvar o documento no EHR",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Médico gastava no mínimo 1,5 hora por dia concluindo notas. Documentação avançava para depois do expediente",
        "orchestration": "Capturar a conversa da consulta como matéria-prima para a documentação Gerar uma nota clínica estruturada com o Freed AI Médico faz uma leitura rápida e confere fatos antes de aceitar a nota Inserir dotphrases e correções necessárias para preservar o padrão clínico Assinar a versão revisada e salvar o documento no EHR",
        "human": "Revisão do médico antes da assinatura Dotphrases preservam conteúdo padronizado Decisão clínica não é delegada",
        "output": "Economia mínima de 1,5 hora por dia. Dezenas de horas recuperadas por mês."
      },
      "metrics": [
        {
          "metric": "Redução de custo",
          "before": "Base não divulgada",
          "after": "Economia mínima de 1,5 hora por dia",
          "change": "Dezenas de horas recuperadas por mês",
          "period": "Adoção de ferramenta pronta; tempo não informado · Uso cotidiano em prática independente",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Economia mínima de 1,5 hora por dia",
          "change": "Conforme relato público",
          "period": "Adoção de ferramenta pronta; tempo não informado · Uso cotidiano em prática independente",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Dezenas de horas recuperadas por mês",
          "change": "Conforme relato público",
          "period": "Adoção de ferramenta pronta; tempo não informado · Uso cotidiano em prática independente",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Custo relatado de aproximadamente US$ 100",
          "change": "Conforme relato público",
          "period": "Adoção de ferramenta pronta; tempo não informado · Uso cotidiano em prática independente",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Revisão do médico antes da assinatura",
        "Dotphrases preservam conteúdo padronizado",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Clínica e duração do uso não informadas Sem medição formal de qualidade",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-construction-dispatch",
    "rank": 86,
    "title": "Empresa de construção reduz despacho de cinco horas para menos de 30 minutos",
    "company": "Empresa anônima · Construção",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Produção especializada",
    "sector": "Construção",
    "impact": "Economia de tempo",
    "implementation_bucket": "1-3 meses",
    "evidence": "Case B",
    "score": 87,
    "result": "Carga do despacho caiu de 4-5 horas para menos de 30 minutos por dia",
    "result_context": "Erros de entrada ficaram próximos de zero",
    "time": "Alguns meses de implantação · Uso diário após alguns meses",
    "source_type": "Relato no Reddit",
    "problem": "Despacho e redigitação consumiam 4-5 horas por dia. Erros surgiam ao copiar trabalho entre sistemas",
    "summary": "Empresa anônima · Construção aplicou Sistema de despacho, Aplicativo móvel, GPS, Sistema contábil, Arquivos de projeto, IA de recomendação para enfrentar um gargalo em construção. O resultado divulgado foi Carga do despacho caiu de 4-5 horas para menos de 30 minutos por dia. Erros de entrada ficaram próximos de zero.",
    "content": "Despacho e redigitação consumiam 4-5 horas por dia. Erros surgiam ao copiar trabalho entre sistemas",
    "flow": [
      "Importar serviço automaticamente",
      "Sugerir equipe por localização, disponibilidade e requisitos",
      "Despachante revisa a sugestão",
      "Equipe aceita pelo celular",
      "GPS atualiza status",
      "Conclusão alimenta contabilidade e pasta do projeto"
    ],
    "outcomes": [
      "Carga do despacho caiu de 4-5 horas para menos de 30 minutos por dia",
      "Erros de entrada ficaram próximos de zero"
    ],
    "controls": [
      "Despachante pode sobrescrever a sugestão",
      "Casos excepcionais permanecem humanos",
      "Status e aceite ficam registrados"
    ],
    "tools": [
      {
        "name": "Sistema de despacho",
        "short": "SD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Aplicativo móvel",
        "short": "AM",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "GPS",
        "short": "GP",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Sistema contábil",
        "short": "SC",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Arquivos de projeto",
        "short": "AD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "IA de recomendação",
        "short": "ID",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/ConstructionManagers/comments/1sgoi6d/automated_our_construction_dispatch_workflow_with/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/ConstructionManagers/comments/1sgoi6d/automated_our_construction_dispatch_workflow_with/"
      }
    ],
    "missing": "Empresa e fornecedores não identificados",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Construção aplicou Sistema de despacho, Aplicativo móvel, GPS, Sistema contábil, Arquivos de projeto, IA de recomendação para enfrentar um gargalo em construção. O resultado divulgado foi Carga do despacho caiu de 4-5 horas para menos de 30 minutos por dia. Erros de entrada ficaram próximos de zero.",
      "context": "Despacho e redigitação consumiam 4-5 horas por dia. Erros surgiam ao copiar trabalho entre sistemas",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Importar serviço automaticamente",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Sugerir equipe por localização, disponibilidade e requisitos",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Despachante revisa a sugestão",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Equipe aceita pelo celular",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "GPS atualiza status",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Conclusão alimenta contabilidade e pasta do projeto",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Despacho e redigitação consumiam 4-5 horas por dia. Erros surgiam ao copiar trabalho entre sistemas",
        "orchestration": "Importar serviço automaticamente Sugerir equipe por localização, disponibilidade e requisitos Despachante revisa a sugestão Equipe aceita pelo celular GPS atualiza status Conclusão alimenta contabilidade e pasta do projeto",
        "human": "Despachante pode sobrescrever a sugestão Casos excepcionais permanecem humanos Status e aceite ficam registrados",
        "output": "Carga do despacho caiu de 4-5 horas para menos de 30 minutos por dia. Erros de entrada ficaram próximos de zero."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Carga do despacho caiu de 4-5 horas para menos de 30 minutos por dia",
          "change": "Erros de entrada ficaram próximos de zero",
          "period": "Alguns meses de implantação · Uso diário após alguns meses",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Carga do despacho caiu de 4-5 horas para menos de 30 minutos por dia",
          "change": "Conforme relato público",
          "period": "Alguns meses de implantação · Uso diário após alguns meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Erros de entrada ficaram próximos de zero",
          "change": "Conforme relato público",
          "period": "Alguns meses de implantação · Uso diário após alguns meses",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Despachante pode sobrescrever a sugestão",
        "Casos excepcionais permanecem humanos",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa e fornecedores não identificados",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-contractor-lead-response",
    "rank": 87,
    "title": "Empreiteira de US$ 1 milhão responde leads em um minuto e fecha projetos maiores",
    "company": "Empresa anônima · Construção e serviços locais",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Produção especializada",
    "sector": "Construção e serviços locais",
    "impact": "Crescimento",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 85,
    "result": "Resposta caiu para aproximadamente 1 minuto",
    "result_context": "Após alguns meses, projetos de US$ 10 mil-40 mil começaram a fechar mensalmente",
    "time": "Não informado · Alguns meses",
    "source_type": "Relato no Reddit",
    "problem": "Empreiteira faturava aproximadamente US$ 1 milhão. Recebia dezenas de leads de Meta, muitos sem resposta. Demora reduzia a chance de agendamento",
    "summary": "Empresa anônima · Construção e serviços locais aplicou GoHighLevel, Meta, SMS, Agente de voz por IA, Calendário para enfrentar um gargalo em construção e serviços locais. O resultado divulgado foi Resposta caiu para aproximadamente 1 minuto. Após alguns meses, projetos de US$ 10 mil-40 mil começaram a fechar mensalmente.",
    "content": "Empreiteira faturava aproximadamente US$ 1 milhão. Recebia dezenas de leads de Meta, muitos sem resposta. Demora reduzia a chance de agendamento",
    "flow": [
      "Capturar lead de anúncio ou rede social",
      "Responder por SMS em cerca de um minuto",
      "Agente de voz liga quando apropriado",
      "Qualificar tipo, orçamento e prazo",
      "Agendar reunião",
      "Registrar oportunidade para a equipe fechar"
    ],
    "outcomes": [
      "Resposta caiu para aproximadamente 1 minuto",
      "Após alguns meses, projetos de US$ 10 mil-40 mil começaram a fechar mensalmente"
    ],
    "controls": [
      "Qualificação antes do agendamento",
      "Equipe humana assume venda e proposta",
      "Pipeline preserva histórico"
    ],
    "tools": [
      {
        "name": "GoHighLevel",
        "short": "GO",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Meta",
        "short": "ME",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "SMS",
        "short": "SM",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Agente de voz por IA",
        "short": "AD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Calendário",
        "short": "CA",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/gohighlevel/comments/1rqngbk/i_made_a_contractor_3040k_with_ai_and_simple/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/gohighlevel/comments/1rqngbk/i_made_a_contractor_3040k_with_ai_and_simple/"
      }
    ],
    "missing": "Empreiteira e número exato de contratos não divulgados Autor é implementador",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Construção e serviços locais aplicou GoHighLevel, Meta, SMS, Agente de voz por IA, Calendário para enfrentar um gargalo em construção e serviços locais. O resultado divulgado foi Resposta caiu para aproximadamente 1 minuto. Após alguns meses, projetos de US$ 10 mil-40 mil começaram a fechar mensalmente.",
      "context": "Empreiteira faturava aproximadamente US$ 1 milhão. Recebia dezenas de leads de Meta, muitos sem resposta. Demora reduzia a chance de agendamento",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Capturar lead de anúncio ou rede social",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Responder por SMS em cerca de um minuto",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Agente de voz liga quando apropriado",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Qualificar tipo, orçamento e prazo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Agendar reunião",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Registrar oportunidade para a equipe fechar",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Empreiteira faturava aproximadamente US$ 1 milhão. Recebia dezenas de leads de Meta, muitos sem resposta. Demora reduzia a chance de agendamento",
        "orchestration": "Capturar lead de anúncio ou rede social Responder por SMS em cerca de um minuto Agente de voz liga quando apropriado Qualificar tipo, orçamento e prazo Agendar reunião Registrar oportunidade para a equipe fechar",
        "human": "Qualificação antes do agendamento Equipe humana assume venda e proposta Pipeline preserva histórico",
        "output": "Resposta caiu para aproximadamente 1 minuto. Após alguns meses, projetos de US$ 10 mil-40 mil começaram a fechar mensalmente."
      },
      "metrics": [
        {
          "metric": "Crescimento",
          "before": "Base não divulgada",
          "after": "Resposta caiu para aproximadamente 1 minuto",
          "change": "Após alguns meses, projetos de US$ 10 mil-40 mil começaram a fechar mensalmente",
          "period": "Não informado · Alguns meses",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Resposta caiu para aproximadamente 1 minuto",
          "change": "Conforme relato público",
          "period": "Não informado · Alguns meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Após alguns meses, projetos de US$ 10 mil-40 mil começaram a fechar mensalmente",
          "change": "Conforme relato público",
          "period": "Não informado · Alguns meses",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Qualificação antes do agendamento",
        "Equipe humana assume venda e proposta",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empreiteira e número exato de contratos não divulgados Autor é implementador",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-property-management-whatsapp",
    "rank": 88,
    "title": "Gestora de apartamentos centraliza atendimento estudantil e operação no WhatsApp",
    "company": "Empresa anônima · Imobiliário e gestão de propriedades",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Atendimento & vendas",
    "sector": "Imobiliário e gestão de propriedades",
    "impact": "Crescimento",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 80,
    "result": "Atendimento repetitivo passou a ser respondido automaticamente",
    "result_context": "Proprietário ganhou visão consolidada de ocupação, receita e saldos",
    "time": "Não informado · Projeto entregue por US$ 850",
    "source_type": "Relato no Reddit",
    "problem": "Pequena empresa geria apartamentos estudantis. Perguntas repetidas, documentos, saldos e manutenção eram tratados manualmente no WhatsApp",
    "summary": "Empresa anônima · Imobiliário e gestão de propriedades aplicou n8n, Airtable, WhatsApp Business API, Google Drive, LLM para enfrentar um gargalo em imobiliário e gestão de propriedades. O resultado divulgado foi Atendimento repetitivo passou a ser respondido automaticamente. Proprietário ganhou visão consolidada de ocupação, receita e saldos.",
    "content": "Pequena empresa geria apartamentos estudantis. Perguntas repetidas, documentos, saldos e manutenção eram tratados manualmente no WhatsApp",
    "flow": [
      "Receber mensagem do estudante",
      "Classificar dúvida, documento, saldo ou manutenção",
      "Consultar Airtable e arquivos do Drive",
      "Responder ou gerar PDF quando aplicável",
      "Criar solicitação de manutenção",
      "Atualizar painel de ocupação, receita e saldos do proprietário",
      "Registrar cada interação"
    ],
    "outcomes": [
      "Atendimento repetitivo passou a ser respondido automaticamente",
      "Proprietário ganhou visão consolidada de ocupação, receita e saldos",
      "Projeto entregue por US$ 850"
    ],
    "controls": [
      "Logs de conversas e ações",
      "Dados estruturados no Airtable",
      "Rotas separadas por intenção"
    ],
    "tools": [
      {
        "name": "n8n",
        "short": "N8",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Airtable",
        "short": "AI",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "WhatsApp Business API",
        "short": "WB",
        "tone": "#fff0ef",
        "logo": null
      },
      {
        "name": "Google Drive",
        "short": "GD",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "LLM",
        "short": "LL",
        "tone": "#e8f7f2",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/n8n/comments/1rn8z38/850_from_a_whatsapp_automation_system_i_built/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/n8n/comments/1rn8z38/850_from_a_whatsapp_automation_system_i_built/"
      }
    ],
    "missing": "Cliente, horas poupadas e período não informados Nota sustentada mais pela completude técnica do que por métrica financeira",
    "research": {
      "status": "Experimento documentado",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Imobiliário e gestão de propriedades aplicou n8n, Airtable, WhatsApp Business API, Google Drive, LLM para enfrentar um gargalo em imobiliário e gestão de propriedades. O resultado divulgado foi Atendimento repetitivo passou a ser respondido automaticamente. Proprietário ganhou visão consolidada de ocupação, receita e saldos.",
      "context": "Pequena empresa geria apartamentos estudantis. Perguntas repetidas, documentos, saldos e manutenção eram tratados manualmente no WhatsApp",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Receber mensagem do estudante",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Classificar dúvida, documento, saldo ou manutenção",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Consultar Airtable e arquivos do Drive",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Responder ou gerar PDF quando aplicável",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Criar solicitação de manutenção",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Atualizar painel de ocupação, receita e saldos do proprietário",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Registrar cada interação",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Pequena empresa geria apartamentos estudantis. Perguntas repetidas, documentos, saldos e manutenção eram tratados manualmente no WhatsApp",
        "orchestration": "Receber mensagem do estudante Classificar dúvida, documento, saldo ou manutenção Consultar Airtable e arquivos do Drive Responder ou gerar PDF quando aplicável Criar solicitação de manutenção Atualizar painel de ocupação, receita e saldos do proprietário Registrar cada interação",
        "human": "Logs de conversas e ações Dados estruturados no Airtable Rotas separadas por intenção",
        "output": "Atendimento repetitivo passou a ser respondido automaticamente. Proprietário ganhou visão consolidada de ocupação, receita e saldos."
      },
      "metrics": [
        {
          "metric": "Crescimento",
          "before": "Base não divulgada",
          "after": "Atendimento repetitivo passou a ser respondido automaticamente",
          "change": "Proprietário ganhou visão consolidada de ocupação, receita e saldos",
          "period": "Não informado · Projeto entregue por US$ 850",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Atendimento repetitivo passou a ser respondido automaticamente",
          "change": "Conforme relato público",
          "period": "Não informado · Projeto entregue por US$ 850",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Proprietário ganhou visão consolidada de ocupação, receita e saldos",
          "change": "Conforme relato público",
          "period": "Não informado · Projeto entregue por US$ 850",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Projeto entregue por US$ 850",
          "change": "Conforme relato público",
          "period": "Não informado · Projeto entregue por US$ 850",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Logs de conversas e ações",
        "Dados estruturados no Airtable",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Cliente, horas poupadas e período não informados Nota sustentada mais pela completude técnica do que por métrica financeira",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-automotive-leadgen-make",
    "rank": 89,
    "title": "Empresa automotiva reduz 80% do trabalho manual e recupera o investimento em um mês",
    "company": "Empresa anônima · Automotivo e geração de leads",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Atendimento & vendas",
    "sector": "Automotivo e geração de leads",
    "impact": "Crescimento",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 84,
    "result": "80% menos trabalho manual",
    "result_context": "Resposta 80% mais rápida",
    "time": "Não informado · Retorno relatado no primeiro mês",
    "source_type": "Relato no Reddit",
    "problem": "Leads de Facebook, entrada de dados, follow-up e relatórios eram manuais. Informações estavam espalhadas. Equipe de vendas gastava tempo administrativo",
    "summary": "Empresa anônima · Automotivo e geração de leads aplicou Make, Meta, CRM, E-mail e mensageria não identificados para enfrentar um gargalo em automotivo e geração de leads. O resultado divulgado foi 80% menos trabalho manual. Resposta 80% mais rápida.",
    "content": "Leads de Facebook, entrada de dados, follow-up e relatórios eram manuais. Informações estavam espalhadas. Equipe de vendas gastava tempo administrativo",
    "flow": [
      "Capturar os leads recebidos pelos anúncios da Meta assim que entram no fluxo",
      "Validar os dados mínimos e criar um registro único no CRM",
      "Atribuir cada oportunidade ao vendedor responsável conforme a regra da operação",
      "Disparar o primeiro follow-up pelo canal de mensageria configurado",
      "Atualizar o status no CRM conforme resposta, contato e avanço comercial",
      "Consolidar os registros em relatórios que mostrem volume, resposta e gargalos"
    ],
    "outcomes": [
      "80% menos trabalho manual",
      "Resposta 80% mais rápida",
      "Maior conversão relatada",
      "Investimento recuperado em um mês",
      "Autor afirma que o cliente gerou pouco menos de US$ 1 milhão no mês"
    ],
    "controls": [
      "CRM como registro central",
      "Atribuição explícita de responsável",
      "Relatórios automáticos expõem gargalos"
    ],
    "tools": [
      {
        "name": "Make",
        "short": "MA",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Meta",
        "short": "ME",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "CRM",
        "short": "CR",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "E-mail e mensageria não identificados",
        "short": "EM",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/n8n/comments/1ncjqju/has_anyone_actually_automated_a_real_business/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/n8n/comments/1ncjqju/has_anyone_actually_automated_a_real_business/"
      }
    ],
    "missing": "Empresa, prazo de build e números de conversão não informados Atribuição da receita à automação não foi isolada",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Automotivo e geração de leads aplicou Make, Meta, CRM, E-mail e mensageria não identificados para enfrentar um gargalo em automotivo e geração de leads. O resultado divulgado foi 80% menos trabalho manual. Resposta 80% mais rápida.",
      "context": "Leads de Facebook, entrada de dados, follow-up e relatórios eram manuais. Informações estavam espalhadas. Equipe de vendas gastava tempo administrativo",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Capturar os leads recebidos pelos anúncios da Meta assim que entram no fluxo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Validar os dados mínimos e criar um registro único no CRM",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Atribuir cada oportunidade ao vendedor responsável conforme a regra da operação",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Disparar o primeiro follow-up pelo canal de mensageria configurado",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Atualizar o status no CRM conforme resposta, contato e avanço comercial",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Consolidar os registros em relatórios que mostrem volume, resposta e gargalos",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Leads de Facebook, entrada de dados, follow-up e relatórios eram manuais. Informações estavam espalhadas. Equipe de vendas gastava tempo administrativo",
        "orchestration": "Capturar os leads recebidos pelos anúncios da Meta assim que entram no fluxo Validar os dados mínimos e criar um registro único no CRM Atribuir cada oportunidade ao vendedor responsável conforme a regra da operação Disparar o primeiro follow-up pelo canal de mensageria configurado Atualizar o status no CRM conforme resposta, contato e avanço comercial Consolidar os registros em relatórios que mostrem volume, resposta e gargalos",
        "human": "CRM como registro central Atribuição explícita de responsável Relatórios automáticos expõem gargalos",
        "output": "80% menos trabalho manual. Resposta 80% mais rápida."
      },
      "metrics": [
        {
          "metric": "Crescimento",
          "before": "Base não divulgada",
          "after": "80% menos trabalho manual",
          "change": "Resposta 80% mais rápida",
          "period": "Não informado · Retorno relatado no primeiro mês",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "80% menos trabalho manual",
          "change": "Conforme relato público",
          "period": "Não informado · Retorno relatado no primeiro mês",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Resposta 80% mais rápida",
          "change": "Conforme relato público",
          "period": "Não informado · Retorno relatado no primeiro mês",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Maior conversão relatada",
          "change": "Conforme relato público",
          "period": "Não informado · Retorno relatado no primeiro mês",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Investimento recuperado em um mês",
          "change": "Conforme relato público",
          "period": "Não informado · Retorno relatado no primeiro mês",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Autor afirma que o cliente gerou pouco menos de US$ 1 milhão no mês",
          "change": "Conforme relato público",
          "period": "Não informado · Retorno relatado no primeiro mês",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "CRM como registro central",
        "Atribuição explícita de responsável",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa, prazo de build e números de conversão não informados Atribuição da receita à automação não foi isolada",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-shopify-backorder-self-service",
    "rank": 90,
    "title": "Loja Shopify transforma backorders em autosserviço e economiza centenas de horas",
    "company": "Empresa anônima · E-commerce e dropshipping",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Atendimento & vendas",
    "sector": "E-commerce e dropshipping",
    "impact": "Relacionamento",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 80,
    "result": "Economia declarada de centenas de horas por mês no fluxo-base",
    "result_context": "Clientes passaram a consultar pedidos sem intervenção",
    "time": "Não informado · Agente de IA estava no ar havia 1 semana; fluxo-base já era usado",
    "source_type": "Relato no Reddit",
    "problem": "Loja enviava milhares de produtos por mês via fornecedores. Backorders eram descobertos em e-mails de confirmação. Clientes dependiam da equipe para consultar novas datas",
    "summary": "Empresa anônima · E-commerce e dropshipping aplicou Shopify, E-mail, Google Sheets, Replit, Agente de IA, API customizada para enfrentar um gargalo em e-commerce e dropshipping. O resultado divulgado foi Economia declarada de centenas de horas por mês no fluxo-base. Clientes passaram a consultar pedidos sem intervenção.",
    "content": "Loja enviava milhares de produtos por mês via fornecedores. Backorders eram descobertos em e-mails de confirmação. Clientes dependiam da equipe para consultar novas datas",
    "flow": [
      "Ler confirmação do fornecedor",
      "Detectar backorder e data estimada",
      "Atualizar planilha por pedido",
      "App Replit embutido permite busca pelo cliente",
      "App consulta a planilha e retorna o status",
      "Agente do site chama a mesma API quando recebe a pergunta"
    ],
    "outcomes": [
      "Economia declarada de centenas de horas por mês no fluxo-base",
      "Clientes passaram a consultar pedidos sem intervenção",
      "IA ampliou o mesmo dado para atendimento conversacional"
    ],
    "controls": [
      "Data vem do e-mail do fornecedor, não é inventada pelo modelo",
      "Planilha funciona como fonte central",
      "App e agente usam a mesma API"
    ],
    "tools": [
      {
        "name": "Shopify",
        "short": "SH",
        "tone": "#eef7e8",
        "logo": null
      },
      {
        "name": "E-mail",
        "short": "EM",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Google Sheets",
        "short": "GS",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Replit",
        "short": "RE",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Agente de IA",
        "short": "AD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "API customizada",
        "short": "AC",
        "tone": "#eaf2ff",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/n8n/comments/1ncjqju/has_anyone_actually_automated_a_real_business/",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/n8n/comments/1ncjqju/has_anyone_actually_automated_a_real_business/"
      }
    ],
    "missing": "Loja e tempo de desenvolvimento não informados O resultado específico do agente ainda não estava maduro",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · E-commerce e dropshipping aplicou Shopify, E-mail, Google Sheets, Replit, Agente de IA, API customizada para enfrentar um gargalo em e-commerce e dropshipping. O resultado divulgado foi Economia declarada de centenas de horas por mês no fluxo-base. Clientes passaram a consultar pedidos sem intervenção.",
      "context": "Loja enviava milhares de produtos por mês via fornecedores. Backorders eram descobertos em e-mails de confirmação. Clientes dependiam da equipe para consultar novas datas",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Ler confirmação do fornecedor",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Detectar backorder e data estimada",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Atualizar planilha por pedido",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "App Replit embutido permite busca pelo cliente",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "App consulta a planilha e retorna o status",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Agente do site chama a mesma API quando recebe a pergunta",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Loja enviava milhares de produtos por mês via fornecedores. Backorders eram descobertos em e-mails de confirmação. Clientes dependiam da equipe para consultar novas datas",
        "orchestration": "Ler confirmação do fornecedor Detectar backorder e data estimada Atualizar planilha por pedido App Replit embutido permite busca pelo cliente App consulta a planilha e retorna o status Agente do site chama a mesma API quando recebe a pergunta",
        "human": "Data vem do e-mail do fornecedor, não é inventada pelo modelo Planilha funciona como fonte central App e agente usam a mesma API",
        "output": "Economia declarada de centenas de horas por mês no fluxo-base. Clientes passaram a consultar pedidos sem intervenção."
      },
      "metrics": [
        {
          "metric": "Relacionamento",
          "before": "Base não divulgada",
          "after": "Economia declarada de centenas de horas por mês no fluxo-base",
          "change": "Clientes passaram a consultar pedidos sem intervenção",
          "period": "Não informado · Agente de IA estava no ar havia 1 semana; fluxo-base já era usado",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Economia declarada de centenas de horas por mês no fluxo-base",
          "change": "Conforme relato público",
          "period": "Não informado · Agente de IA estava no ar havia 1 semana; fluxo-base já era usado",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Clientes passaram a consultar pedidos sem intervenção",
          "change": "Conforme relato público",
          "period": "Não informado · Agente de IA estava no ar havia 1 semana; fluxo-base já era usado",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "IA ampliou o mesmo dado para atendimento conversacional",
          "change": "Conforme relato público",
          "period": "Não informado · Agente de IA estava no ar havia 1 semana; fluxo-base já era usado",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Data vem do e-mail do fornecedor, não é inventada pelo modelo",
        "Planilha funciona como fonte central",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Loja e tempo de desenvolvimento não informados O resultado específico do agente ainda não estava maduro",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-seo-agency-50-clients",
    "rank": 91,
    "title": "Agência processa SEO de mais de 50 clientes com um pipeline multiagente",
    "company": "Empresa anônima · Agência de marketing",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Marketing & conteúdo",
    "sector": "Agência de marketing",
    "impact": "Relacionamento",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 91,
    "result": "Carga caiu de mais de 16 horas por dia para aproximadamente 4 horas",
    "result_context": "Mais de 50 clientes processados em paralelo",
    "time": "2 semanas · Ciclo semanal para mais de 50 clientes",
    "source_type": "Relato no Reddit",
    "problem": "Mais de 50 clientes. Dois profissionais em tempo integral consumidos por SEO operacional. Mais de 16 horas humanas por dia em palavras-chave, backlinks, conteúdo e publicação",
    "summary": "Empresa anônima · Agência de marketing aplicou n8n, WordPress, Slack, Agentes de IA, E-mail para enfrentar um gargalo em agência de marketing. O resultado divulgado foi Carga caiu de mais de 16 horas por dia para aproximadamente 4 horas. Mais de 50 clientes processados em paralelo.",
    "content": "Mais de 50 clientes. Dois profissionais em tempo integral consumidos por SEO operacional. Mais de 16 horas humanas por dia em palavras-chave, backlinks, conteúdo e publicação",
    "flow": [
      "Executar pipeline independente para cada cliente",
      "Quatro agentes pesquisam tendências, concorrentes, intenção e backlinks em paralelo",
      "Gerar briefing e preparar conteúdo",
      "Formatar e publicar no WordPress",
      "Notificar no Slack com o link",
      "Montar e enviar relatório semanal por cliente",
      "Isolar falhas para que um cliente não interrompa os demais"
    ],
    "outcomes": [
      "Carga caiu de mais de 16 horas por dia para aproximadamente 4 horas",
      "Mais de 50 clientes processados em paralelo",
      "Custo recorrente descrito como próximo de zero",
      "Alternativa SaaS estimada em US$ 3,5 mil-5 mil por mês"
    ],
    "controls": [
      "Pipeline isolado por cliente",
      "Falha de um cliente não bloqueia os outros 49",
      "Notificação após publicação",
      "Relatório semanal cria trilha de entrega"
    ],
    "tools": [
      {
        "name": "n8n",
        "short": "N8",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "WordPress",
        "short": "WO",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Slack",
        "short": "SL",
        "tone": "#fff0ef",
        "logo": null
      },
      {
        "name": "Agentes de IA",
        "short": "AD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "E-mail",
        "short": "EM",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "Imagem do case com a arquitetura multiagente de SEO para mais de 50 clientes",
    "media_kind": "imagem",
    "source_url": "https://i.redd.it/dacqrxpmolwg1.jpeg",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://i.redd.it/dacqrxpmolwg1.jpeg"
      }
    ],
    "missing": "Agência não identificada O post defende autopublicação sem aprovação, exigindo adaptação em marcas sensíveis",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Agência de marketing aplicou n8n, WordPress, Slack, Agentes de IA, E-mail para enfrentar um gargalo em agência de marketing. O resultado divulgado foi Carga caiu de mais de 16 horas por dia para aproximadamente 4 horas. Mais de 50 clientes processados em paralelo.",
      "context": "Mais de 50 clientes. Dois profissionais em tempo integral consumidos por SEO operacional. Mais de 16 horas humanas por dia em palavras-chave, backlinks, conteúdo e publicação",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Executar pipeline independente para cada cliente",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Quatro agentes pesquisam tendências, concorrentes, intenção e backlinks em paralelo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar briefing e preparar conteúdo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Formatar e publicar no WordPress",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Notificar no Slack com o link",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Montar e enviar relatório semanal por cliente",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Isolar falhas para que um cliente não interrompa os demais",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Mais de 50 clientes. Dois profissionais em tempo integral consumidos por SEO operacional. Mais de 16 horas humanas por dia em palavras-chave, backlinks, conteúdo e publicação",
        "orchestration": "Executar pipeline independente para cada cliente Quatro agentes pesquisam tendências, concorrentes, intenção e backlinks em paralelo Gerar briefing e preparar conteúdo Formatar e publicar no WordPress Notificar no Slack com o link Montar e enviar relatório semanal por cliente Isolar falhas para que um cliente não interrompa os demais",
        "human": "Pipeline isolado por cliente Falha de um cliente não bloqueia os outros 49 Notificação após publicação Relatório semanal cria trilha de entrega",
        "output": "Carga caiu de mais de 16 horas por dia para aproximadamente 4 horas. Mais de 50 clientes processados em paralelo."
      },
      "metrics": [
        {
          "metric": "Relacionamento",
          "before": "Base não divulgada",
          "after": "Carga caiu de mais de 16 horas por dia para aproximadamente 4 horas",
          "change": "Mais de 50 clientes processados em paralelo",
          "period": "2 semanas · Ciclo semanal para mais de 50 clientes",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Carga caiu de mais de 16 horas por dia para aproximadamente 4 horas",
          "change": "Conforme relato público",
          "period": "2 semanas · Ciclo semanal para mais de 50 clientes",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Mais de 50 clientes processados em paralelo",
          "change": "Conforme relato público",
          "period": "2 semanas · Ciclo semanal para mais de 50 clientes",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Custo recorrente descrito como próximo de zero",
          "change": "Conforme relato público",
          "period": "2 semanas · Ciclo semanal para mais de 50 clientes",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Alternativa SaaS estimada em US$ 3,5 mil-5 mil por mês",
          "change": "Conforme relato público",
          "period": "2 semanas · Ciclo semanal para mais de 50 clientes",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Pipeline isolado por cliente",
        "Falha de um cliente não bloqueia os outros 49",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Agência não identificada O post defende autopublicação sem aprovação, exigindo adaptação em marcas sensíveis",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-simple-leadgen-40-calls",
    "rank": 92,
    "title": "Automação simples gera mais de 40 reuniões comerciais por mês durante oito meses",
    "company": "Empresa anônima · Vendas B2B",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Atendimento & vendas",
    "sector": "Vendas B2B",
    "impact": "Crescimento",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 92,
    "result": "Mais de 40 reuniões comerciais marcadas por mês",
    "result_context": "Resultado mantido por 8 meses consecutivos",
    "time": "5 dias · 8 meses",
    "source_type": "Relato no Reddit",
    "problem": "Prospecção dependia de pesquisa e personalização manual. O cliente precisava de um fluxo confiável, não de um dashboard complexo",
    "summary": "Empresa anônima · Vendas B2B aplicou Script agendado, LLM, Google Sheets, Fontes de leads não identificadas para enfrentar um gargalo em vendas b2b. O resultado divulgado foi Mais de 40 reuniões comerciais marcadas por mês. Resultado mantido por 8 meses consecutivos.",
    "content": "Prospecção dependia de pesquisa e personalização manual. O cliente precisava de um fluxo confiável, não de um dashboard complexo",
    "flow": [
      "Executar o workflow toda manhã em um horário previsível para a equipe",
      "Localizar novos leads nas fontes definidas para a prospecção",
      "Coletar sinais mínimos de contexto antes de personalizar a abordagem",
      "Gerar um e-mail personalizado por lead",
      "Salvar lead, contexto e rascunho em uma planilha compartilhada",
      "Responsável revisa o texto, corrige quando necessário e só então envia"
    ],
    "outcomes": [
      "Mais de 40 reuniões comerciais marcadas por mês",
      "Resultado mantido por 8 meses consecutivos",
      "Build concluído em 5 dias",
      "Cliente não solicitou mudanças após estabilização"
    ],
    "controls": [
      "Saída em planilha antes do envio",
      "Um único objetivo por workflow",
      "Arquitetura simples reduz deriva e manutenção"
    ],
    "tools": [
      {
        "name": "Script agendado",
        "short": "SA",
        "tone": "#eaf2ff",
        "logo": null
      },
      {
        "name": "LLM",
        "short": "LL",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Google Sheets",
        "short": "GS",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Fontes de leads não identificadas",
        "short": "FD",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/AI_Agents/comments/1s5qz40/ive_built_30_automations_the_ones_making_clients",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/AI_Agents/comments/1s5qz40/ive_built_30_automations_the_ones_making_clients"
      }
    ],
    "missing": "Cliente e volume de leads não identificados Autor oferece serviços de automação",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Vendas B2B aplicou Script agendado, LLM, Google Sheets, Fontes de leads não identificadas para enfrentar um gargalo em vendas b2b. O resultado divulgado foi Mais de 40 reuniões comerciais marcadas por mês. Resultado mantido por 8 meses consecutivos.",
      "context": "Prospecção dependia de pesquisa e personalização manual. O cliente precisava de um fluxo confiável, não de um dashboard complexo",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Executar o workflow toda manhã em um horário previsível para a equipe",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Localizar novos leads nas fontes definidas para a prospecção",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Coletar sinais mínimos de contexto antes de personalizar a abordagem",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar um e-mail personalizado por lead",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Salvar lead, contexto e rascunho em uma planilha compartilhada",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Responsável revisa o texto, corrige quando necessário e só então envia",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Prospecção dependia de pesquisa e personalização manual. O cliente precisava de um fluxo confiável, não de um dashboard complexo",
        "orchestration": "Executar o workflow toda manhã em um horário previsível para a equipe Localizar novos leads nas fontes definidas para a prospecção Coletar sinais mínimos de contexto antes de personalizar a abordagem Gerar um e-mail personalizado por lead Salvar lead, contexto e rascunho em uma planilha compartilhada Responsável revisa o texto, corrige quando necessário e só então envia",
        "human": "Saída em planilha antes do envio Um único objetivo por workflow Arquitetura simples reduz deriva e manutenção",
        "output": "Mais de 40 reuniões comerciais marcadas por mês. Resultado mantido por 8 meses consecutivos."
      },
      "metrics": [
        {
          "metric": "Crescimento",
          "before": "Base não divulgada",
          "after": "Mais de 40 reuniões comerciais marcadas por mês",
          "change": "Resultado mantido por 8 meses consecutivos",
          "period": "5 dias · 8 meses",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Mais de 40 reuniões comerciais marcadas por mês",
          "change": "Conforme relato público",
          "period": "5 dias · 8 meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Resultado mantido por 8 meses consecutivos",
          "change": "Conforme relato público",
          "period": "5 dias · 8 meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Build concluído em 5 dias",
          "change": "Conforme relato público",
          "period": "5 dias · 8 meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Cliente não solicitou mudanças após estabilização",
          "change": "Conforme relato público",
          "period": "5 dias · 8 meses",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Saída em planilha antes do envio",
        "Um único objetivo por workflow",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Cliente e volume de leads não identificados Autor oferece serviços de automação",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-zapier-to-n8n-migration",
    "rank": 93,
    "title": "Pequena operação migra três fluxos de Zapier para n8n e economiza US$ 800/ano",
    "company": "Empresa anônima · Operações e vendas",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Atendimento & vendas",
    "sector": "Operações e vendas",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 90,
    "result": "Economia aproximada de US$ 800 por ano",
    "result_context": "Três fluxos migrados em um dia longo",
    "time": "24 horas em um sábado · 3 semanas antes do primeiro incidente documentado",
    "source_type": "Relato no Reddit",
    "problem": "Plano Zapier Team custava US$ 69/mês. Créditos de IA do plano anterior eram insuficientes. Lead intake consumia cerca de 150 tarefas mensais",
    "summary": "Empresa anônima · Operações e vendas aplicou n8n, Zapier, DigitalOcean, Docker, Slack, Google Sheets, Telegram, Clearbit, LLM para enfrentar um gargalo em operações e vendas. O resultado divulgado foi Economia aproximada de US$ 800 por ano. Três fluxos migrados em um dia longo.",
    "content": "Plano Zapier Team custava US$ 69/mês. Créditos de IA do plano anterior eram insuficientes. Lead intake consumia cerca de 150 tarefas mensais",
    "flow": [
      "Classificar lead de formulário como quente, morno ou frio e rotear",
      "Consolidar três RSS e gerar digest diário de cinco linhas",
      "Enriquecer leads disparados por planilha",
      "Gerar uma linha personalizada e gravar de volta",
      "Hospedar n8n em droplet de US$ 5",
      "Atualizar imagem Docker e configurar reinício automático"
    ],
    "outcomes": [
      "Economia aproximada de US$ 800 por ano",
      "Três fluxos migrados em um dia longo",
      "Manutenção preventiva passou a levar cerca de 5 minutos quinzenais"
    ],
    "controls": [
      "Docker com restart unless-stopped",
      "Atualização periódica da imagem",
      "Slack/Sheets mantêm a decisão de lead visível",
      "Incidente de versão foi documentado e virou rotina preventiva"
    ],
    "tools": [
      {
        "name": "n8n",
        "short": "N8",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Zapier",
        "short": "ZA",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "DigitalOcean",
        "short": "DI",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Docker",
        "short": "DO",
        "tone": "#eaf2ff",
        "logo": null
      },
      {
        "name": "Slack",
        "short": "SL",
        "tone": "#fff0ef",
        "logo": null
      },
      {
        "name": "Google Sheets",
        "short": "GS",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Telegram",
        "short": "TE",
        "tone": "#fff0ef",
        "logo": null
      },
      {
        "name": "Clearbit",
        "short": "CL",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "LLM",
        "short": "LL",
        "tone": "#e8f7f2",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/n8n/comments/1t9pcag/spent_24_hours_rebuilding_my_zapier_stack_on",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/n8n/comments/1t9pcag/spent_24_hours_rebuilding_my_zapier_stack_on"
      }
    ],
    "missing": "Negócio não identificado Economia considera principalmente custo de licença",
    "research": {
      "status": "Piloto em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Operações e vendas aplicou n8n, Zapier, DigitalOcean, Docker, Slack, Google Sheets, Telegram, Clearbit, LLM para enfrentar um gargalo em operações e vendas. O resultado divulgado foi Economia aproximada de US$ 800 por ano. Três fluxos migrados em um dia longo.",
      "context": "Plano Zapier Team custava US$ 69/mês. Créditos de IA do plano anterior eram insuficientes. Lead intake consumia cerca de 150 tarefas mensais",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Classificar lead de formulário como quente, morno ou frio e rotear",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Consolidar três RSS e gerar digest diário de cinco linhas",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Enriquecer leads disparados por planilha",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar uma linha personalizada e gravar de volta",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Hospedar n8n em droplet de US$ 5",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Atualizar imagem Docker e configurar reinício automático",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Plano Zapier Team custava US$ 69/mês. Créditos de IA do plano anterior eram insuficientes. Lead intake consumia cerca de 150 tarefas mensais",
        "orchestration": "Classificar lead de formulário como quente, morno ou frio e rotear Consolidar três RSS e gerar digest diário de cinco linhas Enriquecer leads disparados por planilha Gerar uma linha personalizada e gravar de volta Hospedar n8n em droplet de US$ 5 Atualizar imagem Docker e configurar reinício automático",
        "human": "Docker com restart unless-stopped Atualização periódica da imagem Slack/Sheets mantêm a decisão de lead visível Incidente de versão foi documentado e virou rotina preventiva",
        "output": "Economia aproximada de US$ 800 por ano. Três fluxos migrados em um dia longo."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Economia aproximada de US$ 800 por ano",
          "change": "Três fluxos migrados em um dia longo",
          "period": "24 horas em um sábado · 3 semanas antes do primeiro incidente documentado",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Economia aproximada de US$ 800 por ano",
          "change": "Conforme relato público",
          "period": "24 horas em um sábado · 3 semanas antes do primeiro incidente documentado",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Três fluxos migrados em um dia longo",
          "change": "Conforme relato público",
          "period": "24 horas em um sábado · 3 semanas antes do primeiro incidente documentado",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Manutenção preventiva passou a levar cerca de 5 minutos quinzenais",
          "change": "Conforme relato público",
          "period": "24 horas em um sábado · 3 semanas antes do primeiro incidente documentado",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Docker com restart unless-stopped",
        "Atualização periódica da imagem",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Negócio não identificado Economia considera principalmente custo de licença",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-retail-zendesk-slack-support",
    "rank": 94,
    "title": "Varejista economiza 30 minutos por dia e evita US$ 8 mil em erros de resolução",
    "company": "Empresa anônima · Varejo e suporte",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Produção especializada",
    "sector": "Varejo e suporte",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 86,
    "result": "Aproximadamente 30 minutos economizados por dia",
    "result_context": "US$ 8 mil em erros de resolução evitados no último mês, segundo o autor",
    "time": "2-3 dias de observação antes de construir · 5 meses de experiência do implementador; resultado do último mês",
    "source_type": "Relato no Reddit",
    "problem": "Equipe vivia no Zendesk e em um canal de Slack. Um sistema anterior foi abandonado em três dias porque exigia outra interface. Chats desorganizados eram convertidos manualmente em tickets",
    "summary": "Empresa anônima · Varejo e suporte aplicou Zendesk, Slack, LLM, CRM para enfrentar um gargalo em varejo e suporte. O resultado divulgado foi Aproximadamente 30 minutos economizados por dia. US$ 8 mil em erros de resolução evitados no último mês, segundo o autor.",
    "content": "Equipe vivia no Zendesk e em um canal de Slack. Um sistema anterior foi abandonado em três dias porque exigia outra interface. Chats desorganizados eram convertidos manualmente em tickets",
    "flow": [
      "Receber consulta no canal já usado",
      "IA analisa e estrutura a solicitação",
      "Gerar rascunho de resposta",
      "Publicar no Slack para aprovação por emoji",
      "Converter conversa no template exato do ticket",
      "Registrar no CRM sem novo login"
    ],
    "outcomes": [
      "Aproximadamente 30 minutos economizados por dia",
      "US$ 8 mil em erros de resolução evitados no último mês, segundo o autor",
      "Adoção aumentou ao preservar os canais existentes"
    ],
    "controls": [
      "Aprovação por emoji no Slack",
      "Mesmos templates do CRM",
      "Observação do processo antes de escrever código",
      "Nenhuma nova interface obrigatória"
    ],
    "tools": [
      {
        "name": "Zendesk",
        "short": "ZE",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Slack",
        "short": "SL",
        "tone": "#fff0ef",
        "logo": null
      },
      {
        "name": "LLM",
        "short": "LL",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "CRM",
        "short": "CR",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/AiAutomations/comments/1qg3rpf/5_months_selling_ai_customer_support_automations",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/AiAutomations/comments/1qg3rpf/5_months_selling_ai_customer_support_automations"
      }
    ],
    "missing": "Varejista não identificado Método de cálculo dos erros evitados não foi publicado",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Varejo e suporte aplicou Zendesk, Slack, LLM, CRM para enfrentar um gargalo em varejo e suporte. O resultado divulgado foi Aproximadamente 30 minutos economizados por dia. US$ 8 mil em erros de resolução evitados no último mês, segundo o autor.",
      "context": "Equipe vivia no Zendesk e em um canal de Slack. Um sistema anterior foi abandonado em três dias porque exigia outra interface. Chats desorganizados eram convertidos manualmente em tickets",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Receber consulta no canal já usado",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "IA analisa e estrutura a solicitação",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar rascunho de resposta",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Publicar no Slack para aprovação por emoji",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Converter conversa no template exato do ticket",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Registrar no CRM sem novo login",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Equipe vivia no Zendesk e em um canal de Slack. Um sistema anterior foi abandonado em três dias porque exigia outra interface. Chats desorganizados eram convertidos manualmente em tickets",
        "orchestration": "Receber consulta no canal já usado IA analisa e estrutura a solicitação Gerar rascunho de resposta Publicar no Slack para aprovação por emoji Converter conversa no template exato do ticket Registrar no CRM sem novo login",
        "human": "Aprovação por emoji no Slack Mesmos templates do CRM Observação do processo antes de escrever código Nenhuma nova interface obrigatória",
        "output": "Aproximadamente 30 minutos economizados por dia. US$ 8 mil em erros de resolução evitados no último mês, segundo o autor."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Aproximadamente 30 minutos economizados por dia",
          "change": "US$ 8 mil em erros de resolução evitados no último mês, segundo o autor",
          "period": "2-3 dias de observação antes de construir · 5 meses de experiência do implementador; resultado do último mês",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Aproximadamente 30 minutos economizados por dia",
          "change": "Conforme relato público",
          "period": "2-3 dias de observação antes de construir · 5 meses de experiência do implementador; resultado do último mês",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "US$ 8 mil em erros de resolução evitados no último mês, segundo o autor",
          "change": "Conforme relato público",
          "period": "2-3 dias de observação antes de construir · 5 meses de experiência do implementador; resultado do último mês",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Adoção aumentou ao preservar os canais existentes",
          "change": "Conforme relato público",
          "period": "2-3 dias de observação antes de construir · 5 meses de experiência do implementador; resultado do último mês",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Aprovação por emoji no Slack",
        "Mesmos templates do CRM",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Varejista não identificado Método de cálculo dos erros evitados não foi publicado",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-marketing-lead-qualification",
    "rank": 95,
    "title": "Marketing eleva conversão de leads de 12% para 31% com qualificação por IA",
    "company": "Empresa anônima · Marketing e vendas",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Marketing & conteúdo",
    "sector": "Marketing e vendas",
    "impact": "Crescimento",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 84,
    "result": "Conversão relatada subiu de 12% para 31%",
    "result_context": "Equipe recebeu leads mais qualificados com contexto pronto",
    "time": "Experimentação ao longo de 8 meses · 8 meses",
    "source_type": "Relato no Reddit",
    "problem": "Leads eram avaliados e atribuídos sem contexto consolidado. Conversão era de aproximadamente 12%",
    "summary": "Empresa anônima · Marketing e vendas aplicou LLM, CRM, Fontes de dados de leads não identificadas para enfrentar um gargalo em marketing e vendas. O resultado divulgado foi Conversão relatada subiu de 12% para 31%. Equipe recebeu leads mais qualificados com contexto pronto.",
    "content": "Leads eram avaliados e atribuídos sem contexto consolidado. Conversão era de aproximadamente 12%",
    "flow": [
      "Receber o lead inbound e criar um identificador para acompanhar a oportunidade",
      "Coletar o contexto disponível nas fontes de dados conectadas ao fluxo",
      "Pontuar fit e intenção conforme os critérios comerciais definidos",
      "Gerar notas que expliquem os sinais usados na classificação",
      "Atribuir a oportunidade ao vendedor adequado dentro do CRM",
      "Vendedor revisa o contexto, confirma a prioridade e realiza o contato"
    ],
    "outcomes": [
      "Conversão relatada subiu de 12% para 31%",
      "Equipe recebeu leads mais qualificados com contexto pronto"
    ],
    "controls": [
      "IA atua nos bastidores",
      "Notas de contexto acompanham a classificação",
      "Contato final permanece humano"
    ],
    "tools": [
      {
        "name": "LLM",
        "short": "LL",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "CRM",
        "short": "CR",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Fontes de dados de leads não identificadas",
        "short": "FD",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/digital_marketing/comments/1lfbqyq/what_parts_of_your_marketing_tasks_are_you",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/digital_marketing/comments/1lfbqyq/what_parts_of_your_marketing_tasks_are_you"
      }
    ],
    "missing": "Empresa, volume, stack e tempo específico de build não informados",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Marketing e vendas aplicou LLM, CRM, Fontes de dados de leads não identificadas para enfrentar um gargalo em marketing e vendas. O resultado divulgado foi Conversão relatada subiu de 12% para 31%. Equipe recebeu leads mais qualificados com contexto pronto.",
      "context": "Leads eram avaliados e atribuídos sem contexto consolidado. Conversão era de aproximadamente 12%",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Receber o lead inbound e criar um identificador para acompanhar a oportunidade",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Coletar o contexto disponível nas fontes de dados conectadas ao fluxo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Pontuar fit e intenção conforme os critérios comerciais definidos",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar notas que expliquem os sinais usados na classificação",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Atribuir a oportunidade ao vendedor adequado dentro do CRM",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Vendedor revisa o contexto, confirma a prioridade e realiza o contato",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Leads eram avaliados e atribuídos sem contexto consolidado. Conversão era de aproximadamente 12%",
        "orchestration": "Receber o lead inbound e criar um identificador para acompanhar a oportunidade Coletar o contexto disponível nas fontes de dados conectadas ao fluxo Pontuar fit e intenção conforme os critérios comerciais definidos Gerar notas que expliquem os sinais usados na classificação Atribuir a oportunidade ao vendedor adequado dentro do CRM Vendedor revisa o contexto, confirma a prioridade e realiza o contato",
        "human": "IA atua nos bastidores Notas de contexto acompanham a classificação Contato final permanece humano",
        "output": "Conversão relatada subiu de 12% para 31%. Equipe recebeu leads mais qualificados com contexto pronto."
      },
      "metrics": [
        {
          "metric": "Crescimento",
          "before": "Base não divulgada",
          "after": "Conversão relatada subiu de 12% para 31%",
          "change": "Equipe recebeu leads mais qualificados com contexto pronto",
          "period": "Experimentação ao longo de 8 meses · 8 meses",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Conversão relatada subiu de 12% para 31%",
          "change": "Conforme relato público",
          "period": "Experimentação ao longo de 8 meses · 8 meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Equipe recebeu leads mais qualificados com contexto pronto",
          "change": "Conforme relato público",
          "period": "Experimentação ao longo de 8 meses · 8 meses",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "IA atua nos bastidores",
        "Notas de contexto acompanham a classificação",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa, volume, stack e tempo específico de build não informados",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-marketing-content-research",
    "rank": 96,
    "title": "Planejamento de conteúdo cai de oito horas para 45 minutos por semana",
    "company": "Empresa anônima · Marketing de conteúdo",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Marketing & conteúdo",
    "sector": "Marketing de conteúdo",
    "impact": "Economia de tempo",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 83,
    "result": "Planejamento caiu de 8 horas para 45 minutos por semana",
    "result_context": "Mais de 50 ideias geradas semanalmente",
    "time": "Experimentação ao longo de 8 meses · Rotina semanal durante período de 8 meses",
    "source_type": "Relato no Reddit",
    "problem": "Planejamento de conteúdo consumia cerca de 8 horas semanais. Pesquisa de concorrentes e tendências era manual",
    "summary": "Empresa anônima · Marketing de conteúdo aplicou Scraper, LLM, Fontes de tendências não identificadas para enfrentar um gargalo em marketing de conteúdo. O resultado divulgado foi Planejamento caiu de 8 horas para 45 minutos por semana. Mais de 50 ideias geradas semanalmente.",
    "content": "Planejamento de conteúdo consumia cerca de 8 horas semanais. Pesquisa de concorrentes e tendências era manual",
    "flow": [
      "Coletar conteúdo de concorrentes",
      "Capturar tópicos em tendência",
      "Remover duplicados",
      "Agrupar sinais por tema",
      "Gerar mais de 50 ideias por semana",
      "Editor seleciona e desenvolve as melhores"
    ],
    "outcomes": [
      "Planejamento caiu de 8 horas para 45 minutos por semana",
      "Mais de 50 ideias geradas semanalmente"
    ],
    "controls": [
      "IA usada para pesquisa e análise, não publicação automática",
      "Seleção editorial humana",
      "Autor abandonou automação de postagem por falta de contexto cultural"
    ],
    "tools": [
      {
        "name": "Scraper",
        "short": "SC",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "LLM",
        "short": "LL",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Fontes de tendências não identificadas",
        "short": "FD",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/digital_marketing/comments/1lfbqyq/what_parts_of_your_marketing_tasks_are_you",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/digital_marketing/comments/1lfbqyq/what_parts_of_your_marketing_tasks_are_you"
      }
    ],
    "missing": "Empresa, fontes e taxa de uso das ideias não informadas",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Marketing de conteúdo aplicou Scraper, LLM, Fontes de tendências não identificadas para enfrentar um gargalo em marketing de conteúdo. O resultado divulgado foi Planejamento caiu de 8 horas para 45 minutos por semana. Mais de 50 ideias geradas semanalmente.",
      "context": "Planejamento de conteúdo consumia cerca de 8 horas semanais. Pesquisa de concorrentes e tendências era manual",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Coletar conteúdo de concorrentes",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Capturar tópicos em tendência",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Remover duplicados",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Agrupar sinais por tema",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Gerar mais de 50 ideias por semana",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Editor seleciona e desenvolve as melhores",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Planejamento de conteúdo consumia cerca de 8 horas semanais. Pesquisa de concorrentes e tendências era manual",
        "orchestration": "Coletar conteúdo de concorrentes Capturar tópicos em tendência Remover duplicados Agrupar sinais por tema Gerar mais de 50 ideias por semana Editor seleciona e desenvolve as melhores",
        "human": "IA usada para pesquisa e análise, não publicação automática Seleção editorial humana Autor abandonou automação de postagem por falta de contexto cultural",
        "output": "Planejamento caiu de 8 horas para 45 minutos por semana. Mais de 50 ideias geradas semanalmente."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Planejamento caiu de 8 horas para 45 minutos por semana",
          "change": "Mais de 50 ideias geradas semanalmente",
          "period": "Experimentação ao longo de 8 meses · Rotina semanal durante período de 8 meses",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Planejamento caiu de 8 horas para 45 minutos por semana",
          "change": "Conforme relato público",
          "period": "Experimentação ao longo de 8 meses · Rotina semanal durante período de 8 meses",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Mais de 50 ideias geradas semanalmente",
          "change": "Conforme relato público",
          "period": "Experimentação ao longo de 8 meses · Rotina semanal durante período de 8 meses",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "IA usada para pesquisa e análise, não publicação automática",
        "Seleção editorial humana",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa, fontes e taxa de uso das ideias não informadas",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-marketing-campaign-analysis",
    "rank": 97,
    "title": "Análise automatizada de campanhas melhora ROAS em 180% em três meses",
    "company": "Empresa anônima · Marketing de performance",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Marketing & conteúdo",
    "sector": "Marketing de performance",
    "impact": "Crescimento",
    "implementation_bucket": "Não divulgado",
    "evidence": "Case B",
    "score": 85,
    "result": "ROAS melhorou 180% em três meses",
    "result_context": "Relatórios diários passaram a incluir ações, não apenas dados",
    "time": "Experimentação ao longo de 8 meses · 3 meses para a métrica de ROAS",
    "source_type": "Relato no Reddit",
    "problem": "Relatórios eram data dumps sem ação clara. Anúncios ruins e orçamento exigiam inspeção manual",
    "summary": "Empresa anônima · Marketing de performance aplicou Plataformas de anúncios, LLM, Automação de relatórios, Regras de mídia para enfrentar um gargalo em marketing de performance. O resultado divulgado foi ROAS melhorou 180% em três meses. Relatórios diários passaram a incluir ações, não apenas dados.",
    "content": "Relatórios eram data dumps sem ação clara. Anúncios ruins e orçamento exigiam inspeção manual",
    "flow": [
      "Coletar métricas diariamente",
      "Calcular desempenho por anúncio",
      "Gerar síntese acionável",
      "Aplicar regra de pausa aos piores anúncios",
      "Realocar orçamento dentro de limites",
      "Apresentar decisões para acompanhamento"
    ],
    "outcomes": [
      "ROAS melhorou 180% em três meses",
      "Relatórios diários passaram a incluir ações, não apenas dados"
    ],
    "controls": [
      "Regras de pausa e orçamento delimitam a IA",
      "Cálculo de métricas antecede o resumo",
      "Autor manteve supervisão humana em atividades externas"
    ],
    "tools": [
      {
        "name": "Plataformas de anúncios",
        "short": "PD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "LLM",
        "short": "LL",
        "tone": "#e8f7f2",
        "logo": null
      },
      {
        "name": "Automação de relatórios",
        "short": "AD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Regras de mídia",
        "short": "RD",
        "tone": "#eff3f4",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/digital_marketing/comments/1lfbqyq/what_parts_of_your_marketing_tasks_are_you",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/digital_marketing/comments/1lfbqyq/what_parts_of_your_marketing_tasks_are_you"
      }
    ],
    "missing": "Empresa, investimento e plataforma de mídia não informados",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Marketing de performance aplicou Plataformas de anúncios, LLM, Automação de relatórios, Regras de mídia para enfrentar um gargalo em marketing de performance. O resultado divulgado foi ROAS melhorou 180% em três meses. Relatórios diários passaram a incluir ações, não apenas dados.",
      "context": "Relatórios eram data dumps sem ação clara. Anúncios ruins e orçamento exigiam inspeção manual",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Coletar métricas diariamente",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Calcular desempenho por anúncio",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar síntese acionável",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Aplicar regra de pausa aos piores anúncios",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Realocar orçamento dentro de limites",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Apresentar decisões para acompanhamento",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Relatórios eram data dumps sem ação clara. Anúncios ruins e orçamento exigiam inspeção manual",
        "orchestration": "Coletar métricas diariamente Calcular desempenho por anúncio Gerar síntese acionável Aplicar regra de pausa aos piores anúncios Realocar orçamento dentro de limites Apresentar decisões para acompanhamento",
        "human": "Regras de pausa e orçamento delimitam a IA Cálculo de métricas antecede o resumo Autor manteve supervisão humana em atividades externas",
        "output": "ROAS melhorou 180% em três meses. Relatórios diários passaram a incluir ações, não apenas dados."
      },
      "metrics": [
        {
          "metric": "Crescimento",
          "before": "Base não divulgada",
          "after": "ROAS melhorou 180% em três meses",
          "change": "Relatórios diários passaram a incluir ações, não apenas dados",
          "period": "Experimentação ao longo de 8 meses · 3 meses para a métrica de ROAS",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "ROAS melhorou 180% em três meses",
          "change": "Conforme relato público",
          "period": "Experimentação ao longo de 8 meses · 3 meses para a métrica de ROAS",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Relatórios diários passaram a incluir ações, não apenas dados",
          "change": "Conforme relato público",
          "period": "Experimentação ao longo de 8 meses · 3 meses para a métrica de ROAS",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Regras de pausa e orçamento delimitam a IA",
        "Cálculo de métricas antecede o resumo",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Empresa, investimento e plataforma de mídia não informados",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-professional-services-intake-cohort",
    "rank": 98,
    "title": "Firmas de serviços economizam até sete horas semanais por administrador no intake",
    "company": "Empresa anônima · Serviços profissionais",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Finanças & operações",
    "sector": "Serviços profissionais",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 82,
    "result": "Economia típica de 4-7 horas por semana por administrador",
    "result_context": "Fluxo-base leva aproximadamente 6 horas para construir",
    "time": "Cerca de 6 horas · Padrão observado em mais de 30 firmas ao longo de 2 anos",
    "source_type": "Relato no Reddit",
    "problem": "Novo lead passava por quatro ou cinco pessoas. Dados eram copiados entre planilha, CRM, calendário e documento",
    "summary": "Empresa anônima · Serviços profissionais aplicou Zapier, Formulário, CRM, Calendário, Template de contrato, LLM opcional para enfrentar um gargalo em serviços profissionais. O resultado divulgado foi Economia típica de 4-7 horas por semana por administrador. Fluxo-base leva aproximadamente 6 horas para construir.",
    "content": "Novo lead passava por quatro ou cinco pessoas. Dados eram copiados entre planilha, CRM, calendário e documento",
    "flow": [
      "Receber o intake estruturado com os dados necessários para iniciar o atendimento",
      "Validar campos obrigatórios e criar um contato único no sistema central",
      "Disponibilizar a agenda adequada para o lead escolher o próximo passo",
      "Atualizar o CRM com intake, responsável e status do processo",
      "Preencher o template de contrato com os campos aprovados",
      "Enviar a confirmação e registrar a conclusão do ciclo de onboarding"
    ],
    "outcomes": [
      "Economia típica de 4-7 horas por semana por administrador",
      "Fluxo-base leva aproximadamente 6 horas para construir",
      "Menos passagens manuais entre quatro ou cinco pessoas"
    ],
    "controls": [
      "Mapeamento do processo antes da automação",
      "CRM como fonte central",
      "LLM opcional e restrito a limpeza/classificação"
    ],
    "tools": [
      {
        "name": "Zapier",
        "short": "ZA",
        "tone": "#f0edff",
        "logo": null
      },
      {
        "name": "Formulário",
        "short": "FO",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "CRM",
        "short": "CR",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Calendário",
        "short": "CA",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Template de contrato",
        "short": "TD",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "LLM opcional",
        "short": "LO",
        "tone": "#e8f7f2",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/AI_Agents/comments/1t3coaw/after_building_automation_for_30_professional",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/AI_Agents/comments/1t3coaw/after_building_automation_for_30_professional"
      }
    ],
    "missing": "Resultado é faixa agregada, não uma única empresa Firmas e amostra detalhada não identificadas",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Serviços profissionais aplicou Zapier, Formulário, CRM, Calendário, Template de contrato, LLM opcional para enfrentar um gargalo em serviços profissionais. O resultado divulgado foi Economia típica de 4-7 horas por semana por administrador. Fluxo-base leva aproximadamente 6 horas para construir.",
      "context": "Novo lead passava por quatro ou cinco pessoas. Dados eram copiados entre planilha, CRM, calendário e documento",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Receber o intake estruturado com os dados necessários para iniciar o atendimento",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Validar campos obrigatórios e criar um contato único no sistema central",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Disponibilizar a agenda adequada para o lead escolher o próximo passo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Atualizar o CRM com intake, responsável e status do processo",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Preencher o template de contrato com os campos aprovados",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Enviar a confirmação e registrar a conclusão do ciclo de onboarding",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Novo lead passava por quatro ou cinco pessoas. Dados eram copiados entre planilha, CRM, calendário e documento",
        "orchestration": "Receber o intake estruturado com os dados necessários para iniciar o atendimento Validar campos obrigatórios e criar um contato único no sistema central Disponibilizar a agenda adequada para o lead escolher o próximo passo Atualizar o CRM com intake, responsável e status do processo Preencher o template de contrato com os campos aprovados Enviar a confirmação e registrar a conclusão do ciclo de onboarding",
        "human": "Mapeamento do processo antes da automação CRM como fonte central LLM opcional e restrito a limpeza/classificação",
        "output": "Economia típica de 4-7 horas por semana por administrador. Fluxo-base leva aproximadamente 6 horas para construir."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Economia típica de 4-7 horas por semana por administrador",
          "change": "Fluxo-base leva aproximadamente 6 horas para construir",
          "period": "Cerca de 6 horas · Padrão observado em mais de 30 firmas ao longo de 2 anos",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Economia típica de 4-7 horas por semana por administrador",
          "change": "Conforme relato público",
          "period": "Cerca de 6 horas · Padrão observado em mais de 30 firmas ao longo de 2 anos",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Fluxo-base leva aproximadamente 6 horas para construir",
          "change": "Conforme relato público",
          "period": "Cerca de 6 horas · Padrão observado em mais de 30 firmas ao longo de 2 anos",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Menos passagens manuais entre quatro ou cinco pessoas",
          "change": "Conforme relato público",
          "period": "Cerca de 6 horas · Padrão observado em mais de 30 firmas ao longo de 2 anos",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Mapeamento do processo antes da automação",
        "CRM como fonte central",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Resultado é faixa agregada, não uma única empresa Firmas e amostra detalhada não identificadas",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  },
  {
    "id": "reddit-professional-services-doc-generation-cohort",
    "rank": 99,
    "title": "Firmas automatizam propostas e economizam duas a três horas por documento",
    "company": "Empresa anônima · Serviços profissionais",
    "eyebrow": "Novo case pesquisado no Reddit",
    "category": "Finanças & operações",
    "sector": "Serviços profissionais",
    "impact": "Economia de tempo",
    "implementation_bucket": "Até 1 mês",
    "evidence": "Case B",
    "score": 82,
    "result": "Economia típica de 2-3 horas por proposta",
    "result_context": "Em 20 propostas mensais, potencial de 40-60 horas recuperadas",
    "time": "Menos de 1 dia para o fluxo típico · Padrão observado em mais de 30 firmas ao longo de 2 anos",
    "source_type": "Relato no Reddit",
    "problem": "Pessoas seniores editavam Word manualmente. Dois ou três profissionais podiam tocar a mesma proposta. Uma firma típica produzia até 20 propostas por mês",
    "summary": "Empresa anônima · Serviços profissionais aplicou CRM, Script de aproximadamente 30 linhas, Google Drive, Word, LLM opcional para enfrentar um gargalo em serviços profissionais. O resultado divulgado foi Economia típica de 2-3 horas por proposta. Em 20 propostas mensais, potencial de 40-60 horas recuperadas.",
    "content": "Pessoas seniores editavam Word manualmente. Dois ou três profissionais podiam tocar a mesma proposta. Uma firma típica produzia até 20 propostas por mês",
    "flow": [
      "Abrir o registro aprovado no CRM",
      "Recuperar nome, escopo, preço e datas",
      "Preencher template",
      "Gerar rascunho formatado no Drive ou Word",
      "Responsável revisa cláusulas e linguagem",
      "Emitir a versão final"
    ],
    "outcomes": [
      "Economia típica de 2-3 horas por proposta",
      "Em 20 propostas mensais, potencial de 40-60 horas recuperadas",
      "Menos toque de profissionais seniores em preenchimento mecânico"
    ],
    "controls": [
      "Dados vêm do CRM",
      "Template limita estrutura",
      "Revisão humana antes da emissão",
      "LLM é opcional e não decide termos comerciais"
    ],
    "tools": [
      {
        "name": "CRM",
        "short": "CR",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "Script de aproximadamente 30 linhas",
        "short": "SD",
        "tone": "#eaf2ff",
        "logo": null
      },
      {
        "name": "Google Drive",
        "short": "GD",
        "tone": "#edf4ff",
        "logo": null
      },
      {
        "name": "Word",
        "short": "WO",
        "tone": "#eff3f4",
        "logo": null
      },
      {
        "name": "LLM opcional",
        "short": "LO",
        "tone": "#e8f7f2",
        "logo": null
      }
    ],
    "image_path": null,
    "image_alt": "",
    "media_kind": null,
    "source_url": "https://www.reddit.com/r/AI_Agents/comments/1t3coaw/after_building_automation_for_30_professional",
    "sources": [
      {
        "label": "Relato original no Reddit",
        "url": "https://www.reddit.com/r/AI_Agents/comments/1t3coaw/after_building_automation_for_30_professional"
      }
    ],
    "missing": "Resultado é faixa agregada, não uma única empresa Firmas não identificadas",
    "research": {
      "status": "Em produção",
      "readTime": 5,
      "executiveSummary": "Empresa anônima · Serviços profissionais aplicou CRM, Script de aproximadamente 30 linhas, Google Drive, Word, LLM opcional para enfrentar um gargalo em serviços profissionais. O resultado divulgado foi Economia típica de 2-3 horas por proposta. Em 20 propostas mensais, potencial de 40-60 horas recuperadas.",
      "context": "Pessoas seniores editavam Word manualmente. Dois ou três profissionais podiam tocar a mesma proposta. Uma firma típica produzia até 20 propostas por mês",
      "sourceRelationship": "A fonte principal é relato no reddit. O material público inclui 1 fonte para identificação, demonstração ou verificação.",
      "implementation": [
        {
          "title": "Preparar o fluxo",
          "detail": "Abrir o registro aprovado no CRM",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Recuperar nome, escopo, preço e datas",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Preencher template",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Configurar a automação",
          "detail": "Gerar rascunho formatado no Drive ou Word",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Testar e revisar",
          "detail": "Responsável revisa cláusulas e linguagem",
          "support": "Declarado pelo responsável"
        },
        {
          "title": "Colocar em operação",
          "detail": "Emitir a versão final",
          "support": "Declarado pelo responsável"
        }
      ],
      "architecture": {
        "input": "Pessoas seniores editavam Word manualmente. Dois ou três profissionais podiam tocar a mesma proposta. Uma firma típica produzia até 20 propostas por mês",
        "orchestration": "Abrir o registro aprovado no CRM Recuperar nome, escopo, preço e datas Preencher template Gerar rascunho formatado no Drive ou Word Responsável revisa cláusulas e linguagem Emitir a versão final",
        "human": "Dados vêm do CRM Template limita estrutura Revisão humana antes da emissão LLM é opcional e não decide termos comerciais",
        "output": "Economia típica de 2-3 horas por proposta. Em 20 propostas mensais, potencial de 40-60 horas recuperadas."
      },
      "metrics": [
        {
          "metric": "Economia de tempo",
          "before": "Base não divulgada",
          "after": "Economia típica de 2-3 horas por proposta",
          "change": "Em 20 propostas mensais, potencial de 40-60 horas recuperadas",
          "period": "Menos de 1 dia para o fluxo típico · Padrão observado em mais de 30 firmas ao longo de 2 anos",
          "basis": "Resultado divulgado em relato no reddit"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Economia típica de 2-3 horas por proposta",
          "change": "Conforme relato público",
          "period": "Menos de 1 dia para o fluxo típico · Padrão observado em mais de 30 firmas ao longo de 2 anos",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Em 20 propostas mensais, potencial de 40-60 horas recuperadas",
          "change": "Conforme relato público",
          "period": "Menos de 1 dia para o fluxo típico · Padrão observado em mais de 30 firmas ao longo de 2 anos",
          "basis": "Fonte principal do case"
        },
        {
          "metric": "Indicador complementar",
          "before": "Base não divulgada",
          "after": "Menos toque de profissionais seniores em preenchimento mecânico",
          "change": "Conforme relato público",
          "period": "Menos de 1 dia para o fluxo típico · Padrão observado em mais de 30 firmas ao longo de 2 anos",
          "basis": "Fonte principal do case"
        }
      ],
      "lessons": [
        "Dados vêm do CRM",
        "Template limita estrutura",
        "Começar por um processo repetitivo com entrada e saída observáveis.",
        "Registrar a intervenção humana e as exceções antes de ampliar o uso.",
        "Medir tempo, custo e qualidade na mesma janela de comparação."
      ],
      "risks": [
        "Resultado é faixa agregada, não uma única empresa Firmas não identificadas",
        "O relato público não equivale a uma auditoria independente.",
        "Ferramentas e modelos podem ter mudado desde a data da publicação."
      ],
      "editorialVerdict": "O material permite entender o caso e localizar suas fontes, mas ainda precisa das provas listadas na seção de lacunas para atingir o padrão mais alto de evidência."
    }
  }
];
