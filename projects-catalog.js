window.MEMBER_PROJECTS = [
  {
    id: 'software-do-zero',
    title: 'Desenvolvimento com IA',
    eyebrow: 'Da ideia para produção',
    description: 'Configure sua estação, construa um software real com Codex e publique uma primeira versão que qualquer pessoa possa acessar.',
    hero_path: 'assets/images/projects/software-launch-hero.webp',
    duration: '4 a 6 horas',
    level: 'Começa do zero',
    outcome: 'Um software online, versionado e pronto para evoluir',
    stack: [
      { name: 'Codex', image: 'assets/images/resources/tools/official/codex.png', href: 'https://learn.chatgpt.com/docs/windows/windows-app' },
      { name: 'GitHub', image: 'https://cdn.simpleicons.org/github/efb94f', href: 'https://docs.github.com/en/get-started/onboarding/getting-started-with-your-github-account' },
      { name: 'Supabase', image: 'assets/images/resources/tools/official/supabase.svg', href: 'https://supabase.com/docs/guides/getting-started' },
      { name: 'Vercel', image: 'https://cdn.simpleicons.org/vercel/efb94f', href: 'https://vercel.com/docs/git' }
    ],
    missions: [
      {
        id: 'ambiente',
        title: 'Prepare seu ambiente de construção',
        summary: 'Escolha o caminho local ou na nuvem e abra seu primeiro projeto no Codex.',
        time: '25 min',
        outcome: 'Codex pronto para trabalhar em uma pasta ou repositório seu.',
        actions: [
          'Instalar e entrar no Codex Desktop no seu computador',
          'Se não quiser instalar, conectar um repositório ao Codex Cloud',
          'Criar uma pasta exclusiva para o primeiro software'
        ],
        resources: [
          { label: 'Codex no Windows', href: 'https://learn.chatgpt.com/docs/windows/windows-app' },
          { label: 'Ambiente Codex Cloud', href: 'https://learn.chatgpt.com/docs/environments/cloud-environment' }
        ]
      },
      {
        id: 'github',
        title: 'Crie sua base no GitHub',
        summary: 'Use um repositório como memória, histórico e ponto de partida do deploy.',
        time: '30 min',
        outcome: 'Conta protegida e primeiro repositório criado.',
        actions: [
          'Criar ou revisar sua conta e ativar autenticação em dois fatores',
          'Criar um repositório privado com README',
          'Conectar o repositório ao projeto no Codex'
        ],
        resources: [
          { label: 'Começar no GitHub', href: 'https://docs.github.com/en/get-started/onboarding/getting-started-with-your-github-account' },
          { label: 'Criar um repositório', href: 'https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository' }
        ]
      },
      {
        id: 'escopo',
        title: 'Defina um software pequeno e útil',
        summary: 'Transforme uma necessidade real em uma primeira versão que cabe em uma tarde.',
        time: '35 min',
        outcome: 'Brief com usuário, problema, telas e critério de pronto.',
        actions: [
          'Escolher um problema que você conhece de perto',
          'Definir uma única pessoa usuária e uma tarefa principal',
          'Escrever o que precisa funcionar para considerar a versão pronta'
        ],
        resources: []
      },
      {
        id: 'primeira-versao',
        title: 'Construa a primeira versão com Codex',
        summary: 'Passe o brief, acompanhe as decisões e valide o software no navegador.',
        time: '70 min',
        outcome: 'Interface funcional rodando localmente ou em preview.',
        actions: [
          'Pedir ao Codex para inspecionar o contexto e propor um plano curto',
          'Implementar primeiro o fluxo principal, sem integrações extras',
          'Abrir no navegador e corrigir os problemas visíveis'
        ],
        resources: [
          { label: 'Casos de uso do Codex', href: 'https://developers.openai.com/codex/use-cases' }
        ]
      },
      {
        id: 'dados',
        title: 'Adicione dados reais com Supabase',
        summary: 'Crie banco, autenticação e variáveis de ambiente sem colocar segredos no código.',
        time: '60 min',
        outcome: 'Software conectado a uma base de dados protegida.',
        actions: [
          'Criar um projeto no Supabase',
          'Modelar somente as tabelas necessárias para o primeiro fluxo',
          'Configurar variáveis de ambiente e regras de acesso'
        ],
        resources: [
          { label: 'Começar no Supabase', href: 'https://supabase.com/docs/guides/getting-started' },
          { label: 'Supabase com React', href: 'https://supabase.com/docs/guides/getting-started/quickstarts/reactjs' }
        ]
      },
      {
        id: 'versionamento',
        title: 'Salve uma versão confiável',
        summary: 'Revise o diff, teste o fluxo e envie uma versão limpa para o GitHub.',
        time: '35 min',
        outcome: 'Código seguro no GitHub com histórico compreensível.',
        actions: [
          'Revisar arquivos alterados e confirmar que não há segredos',
          'Executar os testes e conferir o fluxo principal',
          'Criar commit, enviar a branch e revisar o pull request'
        ],
        resources: [
          { label: 'Fundamentos de Git', href: 'https://docs.github.com/en/get-started/learning-to-code/getting-started-with-git' }
        ]
      },
      {
        id: 'deploy',
        title: 'Coloque o software em produção',
        summary: 'Conecte GitHub e Vercel, configure o ambiente e publique a branch principal.',
        time: '45 min',
        outcome: 'URL pública funcionando com deploy automático.',
        actions: [
          'Importar o repositório na Vercel',
          'Adicionar as variáveis de ambiente necessárias',
          'Validar o preview e promover uma versão para produção'
        ],
        resources: [
          { label: 'Deploy com GitHub', href: 'https://vercel.com/docs/git/vercel-for-github' },
          { label: 'Deploys Git na Vercel', href: 'https://vercel.com/docs/git' }
        ]
      },
      {
        id: 'dominio',
        title: 'Conecte um domínio, se fizer sentido',
        summary: 'Dê um endereço próprio ao produto ou publique um blog no mesmo ecossistema.',
        time: '30 min',
        outcome: 'Domínio verificado com HTTPS ou decisão consciente de manter a URL gratuita.',
        optional: true,
        actions: [
          'Escolher entre domínio principal, subdomínio do produto ou subdomínio do blog',
          'Adicionar o domínio ao projeto e configurar o DNS indicado pela Vercel',
          'Confirmar HTTPS, redirecionamento e página pública final'
        ],
        resources: [
          { label: 'Configurar domínio na Vercel', href: 'https://vercel.com/docs/domains/set-up-custom-domain' }
        ]
      }
    ]
  }
];
