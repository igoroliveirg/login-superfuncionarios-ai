const projectGuide = (intro,before,terms,steps,troubleshooting,proof) => ({intro,before,terms,steps,troubleshooting,proof});
const projectStep = (title,instruction,checkpoint,extra={}) => ({title,instruction,checkpoint,...extra});

window.MEMBER_PROJECTS = [{
  id:'software-do-zero', title:'Desenvolvimento com IA', eyebrow:'Da ideia para produção',
  description:'Configure sua estação, construa um software real com Codex ou Claude e publique uma primeira versão que qualquer pessoa possa acessar.',
  hero_path:'assets/images/projects/software-launch-hero.webp', duration:'4 a 6 horas', level:'Nenhuma experiência necessária',
  outcome:'Um software online, versionado e pronto para evoluir',
  stack:[
    {name:'Codex',image:'assets/images/resources/tools/official/codex.png',mission:'ambiente'},
    {name:'Claude',image:'assets/images/resources/tools/official/claude.svg',mission:'ambiente'},
    {name:'GitHub',image:'https://cdn.simpleicons.org/github/efb94f',mission:'github'},
    {name:'Cloudflare D1',image:'https://cdn.simpleicons.org/cloudflare/efb94f',mission:'dados'},
    {name:'Workers/Pages',image:'https://cdn.simpleicons.org/cloudflare/efb94f',mission:'deploy'}
  ],
  equivalences:{
    note:'O padrão ensinado é o caminho do kit na Cloudflare. Já usa ou prefere a alternativa? Escolha legítima: cada guia mostra o caminho equivalente no mesmo nível de detalhe.',
    pairs:[
      {scope:'Banco de dados',standard:'Cloudflare D1',alternative:'Supabase'},
      {scope:'Arquivos e imagens',standard:'Cloudflare R2',alternative:'Supabase Storage'},
      {scope:'Hospedagem e deploy',standard:'Workers/Pages',alternative:'Vercel'}
    ]
  },
  missions:[
    {id:'ambiente',title:'Prepare seu ambiente de construção',summary:'Instale Codex ou Claude, entre na sua conta e abra a pasta do primeiro software.',time:'40 min',outcome:'Codex ou Claude instalado, conectado e trabalhando em uma pasta sua.',actions:['Baixar uma das ferramentas','Instalar e entrar na conta','Criar e abrir a pasta do primeiro software'],
      guide:projectGuide(
        'Você não precisa saber programar. Vamos baixar uma ferramenta, instalar com segurança e abrir a primeira pasta juntos.',
        ['Um computador com macOS ou Windows','Acesso ao seu e-mail e à senha da conta escolhida','Cerca de 40 minutos sem interrupções'],
        [{term:'Codex ou Claude',meaning:'Ferramentas que leem seus arquivos, escrevem código e testam o resultado com você.'},{term:'Instalador',meaning:'O arquivo oficial que coloca um aplicativo no seu computador.'},{term:'Pasta do projeto',meaning:'O lugar onde todos os arquivos do seu software ficam juntos.'}],
        [
          projectStep('Escolha Codex ou Claude','As duas opções conseguem acompanhar este projeto inteiro. Escolha uma para começar. Você poderá trocar depois sem perder os arquivos da pasta.','Você escolheu uma ferramenta e abriu a página oficial dela.',{choices:[
            {name:'Codex',source:'OpenAI',image:'assets/images/resources/tools/official/codex.png',description:'Recomendado se você já usa uma conta ChatGPT. O Codex fica dentro do novo aplicativo ChatGPT para computador.',actions:[{label:'Baixar Codex',href:'https://chatgpt.com/download/'},{label:'Usar na nuvem',href:'https://chatgpt.com/codex'}]},
            {name:'Claude Code',source:'Anthropic',image:'assets/images/resources/tools/official/claude.svg',description:'Recomendado se você já usa Claude. A aba Code fica dentro do aplicativo Claude para computador.',actions:[{label:'Baixar Claude',href:'https://claude.com/download'},{label:'Usar na nuvem',href:'https://claude.ai/code'}]}
          ],warning:'Baixe somente pelos botões desta página. Eles levam aos endereços oficiais da OpenAI e da Anthropic.'}),
          projectStep('Baixe o instalador','Clique em Baixar Codex ou Baixar Claude acima. A página identifica seu sistema. Escolha macOS se usa um Mac ou Windows se usa um PC. Aguarde o arquivo terminar de baixar.','O arquivo baixado aparece na pasta Downloads do seu computador.',{cues:[{label:'No Mac',value:'O arquivo termina em .dmg.'},{label:'No Windows',value:'O arquivo termina em .exe ou .msix.'}],links:[{label:'Baixar Codex',href:'https://chatgpt.com/download/'},{label:'Baixar Claude',href:'https://claude.com/download'}]}),
          projectStep('Instale no computador','Abra a pasta Downloads e dê dois cliques no arquivo que acabou de baixar. Siga somente o caminho correspondente ao seu computador.','A área de desenvolvimento da ferramenta escolhida aparece no aplicativo.',{cues:[{label:'Mac',value:'Abra o arquivo .dmg. Arraste o aplicativo para Aplicativos. Depois abra pelo Launchpad.'},{label:'Windows',value:'Abra o instalador. Confirme Instalar. Ao terminar, escolha Abrir.'}],warning:'Se o sistema perguntar se você confia no aplicativo, confirme apenas se o arquivo veio de chatgpt.com ou claude.com.'}),
          projectStep('Entre na sua conta','Abra o aplicativo e entre na conta correspondente. Na opção da OpenAI, use sua conta ChatGPT e selecione Codex. Na opção da Anthropic, use sua conta Claude e selecione Code. Se o navegador abrir, conclua o login e volte ao aplicativo.','Seu nome ou avatar aparece e você vê a área de desenvolvimento, sem uma tela pedindo login.',{cues:[{label:'Codex',value:'Procure Codex no seletor superior do aplicativo ChatGPT.'},{label:'Claude',value:'Procure Code na navegação do aplicativo Claude.'}],warning:'Digite sua senha somente na tela oficial de login. Nunca cole senha em uma conversa ou arquivo.'}),
          projectStep('Crie a pasta do seu software','Abra Documentos no Finder do Mac ou no Explorador de Arquivos do Windows. Crie uma nova pasta e dê o nome primeiro-software. Não coloque nada dentro dela ainda.','A pasta primeiro-software está dentro de Documentos e aparece vazia.',{cues:[{label:'Mac',value:'Finder > Documentos > Arquivo > Nova Pasta.'},{label:'Windows',value:'Explorador de Arquivos > Documentos > Novo > Pasta.'}],bullets:['Use letras minúsculas e hífen, sem espaço e sem acento.','Guarde nessa pasta somente os arquivos deste projeto.']}),
          projectStep('Abra a pasta na ferramenta','No Codex ou Claude, escolha abrir uma pasta ou iniciar um projeto local. Selecione Documentos, clique uma vez em primeiro-software e confirme a abertura. Autorize o acesso quando o sistema perguntar.','O nome primeiro-software aparece no topo ou na lateral da ferramenta.',{cues:[{label:'Codex',value:'Escolha Open folder ou Abrir pasta na tela inicial.'},{label:'Claude',value:'Na aba Code, escolha uma sessão local e selecione a pasta.'}],command:'Antes de criar qualquer coisa, explique em linguagem simples o que você consegue fazer nesta pasta e confirme que ela está vazia.'}),
          projectStep('Confirme que a conexão funcionou','Envie a mensagem pronta acima e espere a resposta terminar. Leia somente a confirmação sobre a pasta. Você não precisa entender termos técnicos que aparecerem agora.','O Codex ou Claude menciona primeiro-software e confirma que a pasta está vazia.',{warning:'Se a ferramenta pedir acesso aos arquivos, permita somente a pasta primeiro-software.'}),
          projectStep('Crie seu primeiro arquivo','Copie a mensagem abaixo, cole na ferramenta e envie. Depois abra a pasta primeiro-software em Documentos para conferir o resultado.','O arquivo LEIA-ME.txt aparece dentro da pasta e contém exatamente a frase pedida.',{command:'Crie um arquivo chamado LEIA-ME.txt com a frase: Minha primeira estação de software está pronta.'})
        ],
        [{problem:'Não sei se meu computador é Mac ou Windows',solution:'No Mac, há um símbolo de maçã no canto superior esquerdo. No Windows, há um botão com quatro quadrados na barra inferior.'},{problem:'O download não começou',solution:'Volte ao cartão da ferramenta, clique novamente em Baixar e confira se o navegador bloqueou o download no canto superior direito.'},{problem:'A instalação foi bloqueada',solution:'Confirme que o endereço usado foi chatgpt.com ou claude.com. No Mac, abra Ajustes do Sistema > Privacidade e Segurança. No Windows, confira o nome do editor antes de autorizar.'},{problem:'O Codex ou Claude não mostra minha pasta',solution:'Escolha Abrir pasta novamente e selecione primeiro-software, não um arquivo dentro dela.'},{problem:'A conta não autoriza',solution:'Confirme que o navegador está na mesma conta que possui acesso à ferramenta escolhida e tente o login novamente.'}],
        ['Codex ou Claude está instalado e conectado','A pasta primeiro-software está aberta na ferramenta','A ferramenta confirmou que a pasta estava vazia','O arquivo LEIA-ME.txt existe dentro da pasta']
      ),
      resources:[{label:'Download oficial do Codex',href:'https://chatgpt.com/download/'},{label:'Ajuda oficial do aplicativo com Codex',href:'https://help.openai.com/en/articles/20001276'},{label:'Download oficial do Claude',href:'https://claude.com/download'},{label:'Guia oficial do Claude Code Desktop',href:'https://code.claude.com/docs/en/desktop'}]
    },
    {id:'github',title:'Crie sua base no GitHub',summary:'Use um repositório como memória, histórico e ponto de partida do deploy.',time:'30 min',outcome:'Conta protegida e primeiro repositório criado.',actions:['Criar e proteger a conta','Criar um repositório privado','Conectar o projeto'],
      guide:projectGuide(
        'Pense no GitHub como um cofre com histórico. Ele guarda cada versão e permite voltar atrás se algo der errado.',
        ['Acesso ao seu e-mail','Um celular para a verificação em duas etapas','A pasta primeiro-software criada'],
        [{term:'Repositório',meaning:'A pasta do projeto guardada no GitHub com o histórico de mudanças.'},{term:'Privado',meaning:'Somente você e pessoas autorizadas conseguem ver o projeto.'},{term:'README',meaning:'A página de apresentação do repositório.'}],
        [
          projectStep('Crie sua conta','Abra a página oficial abaixo, escolha Sign up, informe e-mail, senha e nome de usuário. Abra o e-mail recebido e confirme o endereço.','Você entra no GitHub e vê seu avatar no canto superior direito.',{links:[{label:'Criar conta no GitHub',href:'https://github.com/signup'}],cues:[{label:'Na primeira tela',value:'Digite seu e-mail e escolha Continue.'},{label:'No seu e-mail',value:'Abra a mensagem do GitHub e confirme o código recebido.'}]}),
          projectStep('Proteja o acesso','Abra a página de segurança abaixo, escolha Enable two-factor authentication e siga a configuração. Guarde os códigos de recuperação em um lugar seguro.','A página mostra a autenticação em dois fatores como ativa.',{links:[{label:'Abrir segurança da conta',href:'https://github.com/settings/security'}],cues:[{label:'Opção procurada',value:'Two-factor authentication.'},{label:'Resultado correto',value:'Two-factor authentication is on.'}],warning:'Não coloque códigos de recuperação no projeto.'}),
          projectStep('Crie o repositório','Abra o formulário abaixo, use primeiro-software como nome, marque Private e selecione Add a README file. Depois clique em Create repository.','A página primeiro-software aparece com o arquivo README.md.',{links:[{label:'Criar novo repositório',href:'https://github.com/new'}],cues:[{label:'Repository name',value:'Digite primeiro-software.'},{label:'Visibility',value:'Selecione Private antes de criar.'}]}),
          projectStep('Conecte o Codex ou Claude ao GitHub','No Codex ou Claude, autorize o GitHub. Se estiver no computador, peça para preparar a pasta e explicar cada ação.','O Codex ou Claude confirma o endereço do repositório e não aponta arquivos secretos.',{command:'Conecte esta pasta ao repositório primeiro-software. Antes de executar, explique o que será enviado e confirme que nenhum segredo será incluído.'}),
          projectStep('Confira o cofre','Atualize a página do repositório no GitHub e confira os arquivos.','README.md e, se você enviou a pasta, LEIA-ME.txt aparecem no GitHub.')
        ],
        [{problem:'O nome já existe',solution:'Use primeiro-software-ia ou outro nome curto com letras minúsculas e hífens.'},{problem:'O GitHub pede autorização novamente',solution:'Confirme a conta correta e autorize apenas este repositório.'}],
        ['E-mail confirmado','Autenticação em dois fatores ativa','Repositório privado criado','Arquivos visíveis no GitHub']
      ),
      resources:[{label:'Fonte oficial: começar no GitHub',href:'https://docs.github.com/en/get-started/onboarding/getting-started-with-your-github-account'},{label:'Fonte oficial: criar um repositório',href:'https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository'}]
    },
    {id:'escopo',title:'Defina um software pequeno e útil',summary:'Transforme uma necessidade real em uma primeira versão que cabe em uma tarde.',time:'35 min',outcome:'Brief com usuário, problema, telas e critério de pronto.',actions:['Escolher um problema real','Definir uma tarefa principal','Escrever o critério de pronto'],
      guide:projectGuide(
        'O primeiro software não precisa impressionar pelo tamanho. Ele precisa resolver uma tarefa real do começo ao fim.',
        ['Papel ou aplicativo de notas','Um problema que você conhece pessoalmente','Disposição para cortar ideias extras'],
        [{term:'Brief',meaning:'Um resumo do que será construído, para quem e por quê.'},{term:'Fluxo principal',meaning:'A tarefa mais importante que a pessoa precisa concluir.'},{term:'Primeira versão',meaning:'A menor versão que já resolve o problema e pode ser testada.'}],
        [
          projectStep('Escolha uma dor que você já viu','Liste três tarefas repetitivas que hoje dependem de planilha, mensagem ou memória. Escolha a mais frequente.','Você completa a frase: Toda semana, eu perco tempo quando preciso...'),
          projectStep('Escolha uma única pessoa','Defina quem usa o sistema primeiro. Use uma pessoa concreta, como a recepcionista da clínica.','Você tem um papel, uma rotina e uma dificuldade clara.'),
          projectStep('Defina o único resultado indispensável','Escreva a ação central usando um verbo, como registrar um pedido ou acompanhar um lead.','O resultado cabe em uma frase e não junta várias funções.'),
          projectStep('Crie seu brief com Codex ou Claude','Cole a mensagem abaixo e responda às perguntas que o Codex ou Claude fizer.','O brief contém pessoa, problema, tarefa, até três telas e critérios de pronto.',{command:'Quero criar meu primeiro software. A pessoa usuária é [quem]. O problema é [problema]. A tarefa principal é [tarefa]. Transforme isso em um brief de uma página, sem termos técnicos, com no máximo três telas e um critério de pronto verificável.'}),
          projectStep('Corte tudo que não prova a ideia','Marque como depois qualquer função que não seja necessária para completar o fluxo principal.','A primeira versão pode ser testada em uma tarde.')
        ],
        [{problem:'Minha ideia precisa de muitas telas',solution:'Escolha apenas o momento mais valioso e simule dados secundários.'},{problem:'Não sei qual problema escolher',solution:'Use algo que você já faz manualmente toda semana.'}],
        ['Pessoa usuária definida','Problema escrito em uma frase','Até três telas','Critério de pronto verificável']
      ),resources:[]
    },
    {id:'primeira-versao',title:'Construa a primeira versão com Codex ou Claude',summary:'Passe o brief, acompanhe as decisões e valide o software no navegador.',time:'70 min',outcome:'Interface funcional rodando localmente ou em preview.',actions:['Entregar o brief ao Codex ou Claude','Construir o fluxo principal','Testar no navegador'],
      guide:projectGuide(
        'Agora você vai dirigir a construção. Não precisa escrever código, mas precisa dizer o que espera ver e validar cada resultado.',
        ['Brief concluído','Pasta ou repositório aberto no Codex ou Claude','Uma hora para construir e revisar'],
        [{term:'Preview',meaning:'Uma versão temporária aberta no navegador para teste.'},{term:'Servidor local',meaning:'O processo que mostra o software apenas no seu computador.'},{term:'Bug',meaning:'Um comportamento diferente do esperado, como um botão que não funciona.'}],
        [
          projectStep('Peça um plano pequeno','Cole o brief e peça ao Codex ou Claude para inspecionar a pasta antes de mudar arquivos.','O plano tem até cinco partes e todas contribuem para o fluxo principal.',{command:'Leia este brief, inspecione a pasta e proponha um plano de no máximo cinco partes. Use a solução mais simples possível. Não implemente ainda. Explique o que vou conseguir testar ao final.'}),
          projectStep('Autorize a primeira construção','Revise o plano e peça a implementação completa com os testes disponíveis.','O Codex ou Claude informa que terminou e apresenta um endereço local ou preview.',{command:'Implemente o plano. Preserve a simplicidade, deixe a interface responsiva e execute os testes. Quando terminar, diga exatamente como abrir no navegador.'}),
          projectStep('Abra como uma pessoa usuária','Abra o endereço indicado e faça a tarefa principal do início ao fim.','A tela carrega, os textos são legíveis e a tarefa pode ser concluída.'),
          projectStep('Registre problemas com evidência','Tire uma captura de cada problema e envie com uma descrição objetiva.','O problema não aparece ao repetir a mesma ação.',{command:'Nesta captura, eu esperava [resultado], mas aconteceu [problema]. Encontre a causa, corrija e teste novamente sem mudar outras partes da interface.'}),
          projectStep('Faça o teste da pessoa distraída','Feche a página, abra novamente e tente usar sem lembrar das instruções. Confira também em uma janela estreita.','Você entende o que fazer e nada fica cortado na tela estreita.')
        ],
        [{problem:'O endereço local não abre',solution:'Peça para verificar se o servidor está rodando e reabrir sem trocar a porta silenciosamente.'},{problem:'A IA criou coisas além do brief',solution:'Peça para remover o que não participa do fluxo principal.'}],
        ['Página abre no navegador','Fluxo principal funciona','Tela estreita foi testada','Problemas visíveis foram corrigidos']
      ),resources:[{label:'Fonte oficial: casos de uso do Codex',href:'https://learn.chatgpt.com/codex/use-cases'},{label:'Fonte oficial: Claude Code',href:'https://claude.com/product/claude-code'}]
    },
    {id:'dados',title:'Adicione dados reais com Cloudflare D1',summary:'Crie o banco padrão do kit na sua conta Cloudflare, sem senha no código.',time:'60 min',outcome:'Software conectado a uma base de dados protegida.',actions:['Criar a conta Cloudflare','Criar somente os dados necessários','Conectar sem expor segredos'],
      guide:projectGuide(
        'O banco de dados será a memória do software. O que a pessoa cadastrar pode continuar existindo depois que a página fechar. O caminho padrão usa o D1, o banco da Cloudflare: a mesma conta serve depois para publicar o projeto.',
        ['Primeira versão funcionando','Conta de e-mail disponível','Lista dos dados que precisam ser guardados'],
        [{term:'Banco de dados',meaning:'O lugar organizado onde o software guarda informações.'},{term:'D1',meaning:'O banco de dados da Cloudflare. Ele vive na sua conta e conversa com o software sem senha escrita no código.'},{term:'Migração',meaning:'Um arquivo que descreve a estrutura do banco e pode ser aplicado de novo com segurança.'}],
        [
          projectStep('Crie sua conta na Cloudflare','Abra a página abaixo e crie sua conta gratuita com e-mail e senha. Confirme o e-mail que a Cloudflare enviar. O plano gratuito é suficiente para este projeto inteiro.','O painel da Cloudflare abre e mostra o menu lateral com a sua conta.',{links:[{label:'Criar conta na Cloudflare',href:'https://dash.cloudflare.com/sign-up'}],cues:[{label:'Plano',value:'Escolha o plano Free. Não é preciso cartão para este projeto.'},{label:'No seu e-mail',value:'Abra a mensagem da Cloudflare e confirme o endereço.'}],warning:'Guarde a senha em um gerenciador. Você não vai colar essa senha no código nem na conversa.'}),
          projectStep('Descreva o que precisa ser guardado','Diga ao Codex ou Claude quais informações o fluxo cria e peça o menor número de tabelas.','Você entende para que serve cada tabela e campo.',{command:'Meu fluxo principal precisa guardar [liste os dados]. Proponha a menor estrutura de banco possível usando o D1 da Cloudflare. Explique cada tabela e campo em linguagem simples e não crie nada ainda.'}),
          projectStep('Crie o banco com segurança','Aprove a proposta e peça a criação. O Codex ou Claude usa a ferramenta oficial da Cloudflare, chamada Wrangler, para criar o banco na sua conta e aplicar a estrutura por migrações. Se o navegador abrir pedindo autorização, conclua o login na sua conta e volte.','O banco primeiro-software aparece no painel da Cloudflare, dentro de Storage & Databases.',{cues:[{label:'Onde conferir',value:'No painel da Cloudflare, abra Storage & Databases e depois D1.'},{label:'Se pedir login',value:'Autorize o Wrangler na janela do navegador e volte à ferramenta.'}],command:'Crie o banco D1 chamado primeiro-software usando o Wrangler. Gere a estrutura como migração, aplique e explique cada comando antes de executar. Inclua regras para uma pessoa não ver dados de outra quando houver login.'}),
          projectStep('Conecte sem chave no código','No D1, o software se conecta por um vínculo declarado no arquivo de configuração do projeto, chamado binding. Não existe senha de banco para copiar: o acesso fica na sua conta Cloudflare, fora do código.','O software conecta e nenhuma senha de banco aparece nos arquivos do projeto.',{command:'Conecte o software ao banco D1 pelo binding no arquivo de configuração. Confirme que nenhum segredo ficou escrito no código e que a configuração pode ir para o GitHub sem expor nada.',warning:'Se alguma chave aparecer em um arquivo comum, peça para mover para variável de ambiente antes de continuar.'}),
          projectStep('Teste a memória','Crie um registro pela interface, atualize a página e confira a tabela no painel da Cloudflare.','O registro continua na tela e aparece na tabela do D1.')
        ],
        [{problem:'O software diz que não encontrou o banco',solution:'Confira se o binding no arquivo de configuração usa o mesmo nome do banco criado e reinicie o servidor local.'},{problem:'O registro não aparece',solution:'Verifique a mensagem de erro e as regras de acesso antes de desativar qualquer proteção.'},{problem:'O Wrangler pede login de novo',solution:'Conclua a autorização no navegador, na conta certa, e repita o comando. Nada é criado em dobro.'}],
        ['Conta Cloudflare ativa','Banco D1 criado com a estrutura mínima','Nenhuma senha de banco no código','Registro persiste após atualizar']
      ),
      equivalence:{
        question:'Já usa ou prefere Supabase?',
        intro:'Caminho equivalente, declarado sem letra miúda: o banco vira um projeto no Supabase em vez de um banco D1. O restante da missão continua igual.',
        steps:[
          'Crie um projeto no painel do Supabase com o nome primeiro-software, uma senha forte e a região mais próxima.',
          'Peça ao Codex ou Claude a mesma estrutura mínima e cole o SQL gerado em SQL Editor, New query, incluindo as regras que impedem uma pessoa de ver dados de outra.',
          'Conecte usando a URL e a chave pública do projeto em variáveis de ambiente fora do Git: aqui existe chave, então o arquivo com valores reais fica ignorado pelo GitHub.',
          'Para arquivos e imagens, o equivalente do Cloudflare R2 é o Supabase Storage.'
        ],
        links:[{label:'Abrir painel do Supabase',href:'https://supabase.com/dashboard/projects'},{label:'Fonte oficial: proteger dados no Supabase',href:'https://supabase.com/docs/guides/database/secure-data'}]
      },
      resources:[{label:'Fonte oficial: Cloudflare D1',href:'https://developers.cloudflare.com/d1/'},{label:'Fonte oficial: migrações no D1',href:'https://developers.cloudflare.com/d1/reference/migrations/'}]
    },
    {id:'versionamento',title:'Salve uma versão confiável',summary:'Revise as mudanças, teste o fluxo e envie uma versão limpa para o GitHub.',time:'35 min',outcome:'Código seguro no GitHub com histórico compreensível.',actions:['Revisar mudanças','Testar novamente','Salvar no GitHub'],
      guide:projectGuide(
        'Você vai criar um ponto seguro no histórico. Se algo piorar depois, esta versão continuará disponível.',
        ['Fluxo principal funcionando','Repositório conectado','Nenhuma senha em arquivos comuns'],
        [{term:'Diff',meaning:'A comparação que mostra o que foi alterado.'},{term:'Commit',meaning:'Um ponto nomeado no histórico do projeto.'},{term:'Push',meaning:'O envio dos commits para o GitHub.'}],
        [
          projectStep('Peça uma revisão antes de salvar','Solicite que o Codex ou Claude liste mudanças e procure segredos e arquivos indevidos.','A revisão explica o que mudou e não encontra segredos.',{command:'Revise todas as mudanças. Procure senhas, chaves, arquivos locais indevidos e regressões. Não faça commit ainda. Mostre um resumo em linguagem simples.'}),
          projectStep('Repita o teste principal','Abra o software e conclua o fluxo mais uma vez. Atualize a página para confirmar os dados.','O fluxo termina sem erro e o dado continua salvo.'),
          projectStep('Crie um ponto no histórico','Peça uma mensagem curta que descreva a entrega.','O Codex ou Claude mostra o identificador do commit e não há mudanças pendentes.',{command:'Crie um commit com as mudanças revisadas. Use uma mensagem curta em português que descreva o valor entregue. Depois mostre o identificador.'}),
          projectStep('Envie ao GitHub','Peça o push e atualize a página do repositório.','O commit mais recente no GitHub tem a mensagem aprovada.',{command:'Envie este commit para o GitHub na branch atual. Não force nem sobrescreva histórico.'})
        ],
        [{problem:'O GitHub recusou o envio',solution:'Verifique autenticação e sincronize mudanças remotas sem forçar o histórico.'},{problem:'Uma chave apareceu no diff',solution:'Não faça commit. Remova a chave e troque a credencial no serviço.'}],
        ['Diff revisado','Teste principal aprovado','Commit criado','Commit visível no GitHub']
      ),resources:[{label:'Fonte oficial: fundamentos de Git',href:'https://docs.github.com/en/get-started/learning-to-code/getting-started-with-git'}]
    },
    {id:'deploy',title:'Coloque o software em produção',summary:'Publique na Cloudflare com Workers ou Pages e uma URL gratuita em pages.dev.',time:'45 min',outcome:'URL pública em pages.dev funcionando com deploy reproduzível.',actions:['Conectar a conta Cloudflare','Preparar Workers ou Pages','Publicar e validar a URL'],
      guide:projectGuide(
        'Produção significa que o software deixou seu computador. O caminho padrão publica na Cloudflare, com uma URL gratuita terminada em pages.dev: você não precisa comprar domínio no primeiro dia. Se você fez o diagnóstico da Super IA, recebeu a Entrada do kit: ela é o caminho automatizado deste mesmo deploy. Este guia é o caminho manual.',
        ['Código no GitHub','Conta Cloudflare criada na missão de dados','Codex ou Claude aberto na pasta do projeto'],
        [{term:'Deploy',meaning:'O processo de colocar o software na internet.'},{term:'Produção',meaning:'A versão oficial que as pessoas realmente acessam.'},{term:'Preview',meaning:'A URL gratuita terminada em pages.dev que a Cloudflare gera para o seu projeto.'}],
        [
          projectStep('Conecte o Codex ou Claude à Cloudflare','Peça a conexão com a sua conta. A ferramenta usa o Wrangler, e o navegador abre uma tela de autorização da Cloudflare. Confirme na conta certa e volte ao aplicativo.','A ferramenta confirma a conta conectada sem pedir senha na conversa.',{command:'Conecte este projeto à minha conta Cloudflare com o Wrangler. Antes de executar, explique o que será autorizado. Não publique nada ainda.',warning:'Digite sua senha somente na tela oficial da Cloudflare que abrir no navegador.'}),
          projectStep('Prepare o projeto para Workers ou Pages','Peça a preparação para publicar. O padrão é um Worker com ativos estáticos ou o Pages: o Codex ou Claude escolhe o formato mais simples para o seu projeto e explica a escolha.','A ferramenta mostra a configuração criada e nenhum alerta obrigatório.',{command:'Prepare este projeto para publicar na Cloudflare, com Workers ou Pages, no formato mais simples possível. Mostre o que mudou e o que vou conseguir testar. Não publique ainda.'}),
          projectStep('Cadastre variáveis e segredos','Todo valor secreto entra como segredo do projeto, nunca no código. Peça a configuração e confira no painel da Cloudflare.','Cada variável aparece pelo nome no painel, com o valor oculto.',{cues:[{label:'Onde fica',value:'No painel: Workers & Pages, seu projeto, Settings, Variables and Secrets.'},{label:'Resultado certo',value:'Cada segredo aparece pelo nome, com o valor oculto.'}],command:'Configure as variáveis e os segredos que o projeto precisa em produção, sem expor nenhum valor na conversa. Diga onde confiro cada um no painel da Cloudflare.',warning:'Não compartilhe capturas que revelem valores secretos.'}),
          projectStep('Publique e acompanhe','Autorize a publicação. Ao final, a ferramenta mostra a URL do projeto, terminada em pages.dev ou workers.dev. Essa URL gratuita é a sua produção por enquanto: domínio próprio é acabamento para depois.','A publicação termina com sucesso e você recebe uma URL terminada em pages.dev ou workers.dev.',{command:'Publique o projeto na Cloudflare. Acompanhe o resultado e mostre a URL final. Se der erro, mostre somente as últimas linhas do log e a causa em linguagem simples.'}),
          projectStep('Teste fora do seu computador','Abra a URL em uma janela anônima ou no celular e faça o fluxo principal.','A URL abre em outro dispositivo e o fluxo completo funciona.')
        ],
        [{problem:'O deploy termina com erro',solution:'Copie as últimas linhas do log e peça ao Codex ou Claude a causa raiz antes de tentar de novo.'},{problem:'A página abre mas não salva dados',solution:'Confirme se o banco e os segredos de produção foram configurados e peça um novo deploy.'},{problem:'A autorização não conclui',solution:'Feche a janela, confirme que o navegador está na conta certa da Cloudflare e repita o comando.'}],
        ['Deploy concluído','URL pages.dev ou workers.dev abre','Fluxo funciona em outro dispositivo','Dados persistem em produção']
      ),
      equivalence:{
        question:'Já usa ou prefere a Vercel?',
        intro:'Caminho equivalente, declarado sem letra miúda: o mesmo repositório publica na Vercel em vez de Workers/Pages, e a URL gratuita termina em vercel.app.',
        steps:[
          'Abra a página de importação da Vercel, entre com o GitHub e importe o repositório primeiro-software.',
          'Mantenha a configuração detectada e cadastre as variáveis de ambiente em Settings, Environment Variables, marcadas para Production.',
          'Clique em Deploy, espere o sucesso e teste a URL terminada em vercel.app fora do seu computador.'
        ],
        links:[{label:'Importar projeto na Vercel',href:'https://vercel.com/new'},{label:'Abrir projetos na Vercel',href:'https://vercel.com/dashboard'}]
      },
      resources:[{label:'Fonte oficial: Cloudflare Workers',href:'https://developers.cloudflare.com/workers/'},{label:'Fonte oficial: Cloudflare Pages',href:'https://developers.cloudflare.com/pages/'}]
    },
    {id:'dominio',title:'Conecte um domínio, se fizer sentido',summary:'Dê um endereço próprio ao produto ou publique um blog no mesmo ecossistema.',time:'30 min',outcome:'Domínio verificado com HTTPS ou decisão de manter a URL gratuita.',optional:true,actions:['Escolher o endereço','Configurar o DNS','Confirmar HTTPS'],
      guide:projectGuide(
        'Um domínio próprio é opcional. A URL gratuita em pages.dev já prova que o software funciona.',
        ['Software publicado','Acesso ao painel do domínio','Decisão entre domínio e subdomínio'],
        [{term:'Domínio',meaning:'O endereço digitado pelas pessoas, como suaempresa.com.br.'},{term:'Subdomínio',meaning:'Uma divisão como app.suaempresa.com.br.'},{term:'DNS',meaning:'Os registros que apontam o endereço para o software.'}],
        [
          projectStep('Escolha o endereço certo','Use app ou portal se o site principal já existe. Use blog para um blog separado.','Você escreveu o endereço e sabe se ele já está sendo usado.'),
          projectStep('Adicione o domínio ao projeto','Abra o painel onde você publicou, selecione o projeto e adicione o endereço completo na área de domínios.','O painel informa quais registros precisam ser criados, ou conclui sozinho se o domínio já mora na mesma conta.',{links:[{label:'Abrir painel da Cloudflare',href:'https://dash.cloudflare.com/'},{label:'Abrir projetos na Vercel',href:'https://vercel.com/dashboard'}],cues:[{label:'Na Cloudflare',value:'Workers & Pages > seu projeto > Custom domains > Set up a custom domain.'},{label:'Na Vercel',value:'Projeto > Settings > Domains > Add.'}]}),
          projectStep('Copie os registros no provedor','No painel do domínio, crie exatamente os registros mostrados.','Host, tipo e valor são idênticos aos exibidos pelo painel do projeto.',{warning:'Não apague registros que você não reconhece. Eles podem controlar e-mail ou o site atual.'}),
          projectStep('Espere a verificação','Volte ao painel do projeto e atualize o estado. Não recrie registros repetidamente.','O domínio aparece como válido e o HTTPS está ativo.',{cues:[{label:'Na Cloudflare',value:'A tela de Custom domains mostra o domínio como Active.'},{label:'Na Vercel',value:'Use Refresh ao lado do domínio até ver Valid Configuration.'}]}),
          projectStep('Faça o teste final','Abra o endereço em uma janela anônima e repita o fluxo.','O endereço abre com HTTPS e não leva para uma página inesperada.')
        ],
        [{problem:'A verificação não conclui',solution:'Compare host, tipo e valor caractere por caractere.'},{problem:'O domínio abre outro site',solution:'Pare e confira se já existia um registro para o mesmo host.'}],
        ['Endereço escolhido conscientemente','Domínio válido','HTTPS ativo','Fluxo testado no endereço final']
      ),resources:[{label:'Fonte oficial: domínios no Cloudflare Pages',href:'https://developers.cloudflare.com/pages/configuration/custom-domains/'},{label:'Fonte oficial: adicionar domínio na Vercel',href:'https://vercel.com/docs/domains/working-with-domains/add-a-domain'}]
    }
  ]
}];

const SOFTWARE_GUIDE_LOGOS={
  ambiente:[{name:'Codex',image:'assets/images/resources/tools/official/codex.png'},{name:'Claude',image:'assets/images/resources/tools/official/claude.svg'}],
  github:[{name:'GitHub',image:'https://cdn.simpleicons.org/github/efb94f'}],
  escopo:[],
  'primeira-versao':[{name:'Codex',image:'assets/images/resources/tools/official/codex.png'},{name:'Claude',image:'assets/images/resources/tools/official/claude.svg'}],
  dados:[{name:'Cloudflare',image:'https://cdn.simpleicons.org/cloudflare/efb94f'}],
  versionamento:[{name:'GitHub',image:'https://cdn.simpleicons.org/github/efb94f'}],
  deploy:[{name:'Cloudflare',image:'https://cdn.simpleicons.org/cloudflare/efb94f'}],
  dominio:[{name:'Cloudflare',image:'https://cdn.simpleicons.org/cloudflare/efb94f'},{name:'Vercel',image:'https://cdn.simpleicons.org/vercel/efb94f'}]
};

const SOFTWARE_GUIDE_IMAGES={
  ambiente:['ambiente-01-escolher-ferramenta','ambiente-02-baixar-instalador','ambiente-03-instalar-aplicativo','ambiente-04-entrar-na-conta','ambiente-05-criar-pasta','ambiente-06-abrir-pasta','ambiente-07-confirmar-conexao','ambiente-08-criar-primeiro-arquivo'],
  github:['github-01-criar-conta','github-02-ativar-2fa','github-03-criar-repositorio','github-04-conectar-projeto','github-05-conferir-arquivos'],
  escopo:['escopo-01-escolher-problema','escopo-02-definir-pessoa','escopo-03-definir-resultado','escopo-04-criar-brief','escopo-05-cortar-extras'],
  'primeira-versao':['primeira-versao-01-planejar','primeira-versao-02-construir','primeira-versao-03-testar-fluxo','primeira-versao-04-registrar-problema','primeira-versao-05-testar-mobile'],
  dados:['dados-01-criar-projeto','dados-02-definir-dados','dados-03-criar-estrutura','dados-04-proteger-chaves','dados-05-testar-persistencia'],
  versionamento:['versionamento-01-revisar','versionamento-02-retestar','versionamento-03-commit','versionamento-04-push'],
  deploy:['deploy-01-importar','deploy-02-revisar-configuracao','deploy-03-variaveis','deploy-04-publicar','deploy-05-testar-fora'],
  dominio:['dominio-01-escolher-endereco','dominio-02-adicionar','dominio-03-copiar-dns','dominio-04-verificar','dominio-05-testar']
};

const SOFTWARE_GUIDE_DETAILS={
  ambiente:[
    {title:'Uma escolha, o mesmo caminho',caption:'Escolha pela conta que você já usa. Os arquivos do projeto funcionam nas duas ferramentas.',actions:[{label:'Compare',detail:'Veja em qual conta você já consegue entrar: ChatGPT para Codex ou Claude para Claude Code.'},{label:'Escolha',detail:'Abra somente uma opção agora. Não é necessário instalar as duas.'},{label:'Confirme',detail:'A página oficial precisa mostrar OpenAI ou Anthropic no endereço.'}]},
    {title:'Do site oficial para Downloads',caption:'O arquivo aparece primeiro no navegador e depois na pasta Downloads.',actions:[{label:'Abra',detail:'Use um dos botões oficiais desta etapa.'},{label:'Baixe',detail:'Escolha a versão indicada para macOS ou Windows.'},{label:'Espere',detail:'Aguarde o ícone de download do navegador indicar que terminou.'},{label:'Localize',detail:'Abra Downloads e encontre o arquivo mais recente.'}]},
    {title:'Do instalador para o aplicativo',caption:'No Mac o aplicativo vai para Aplicativos. No Windows ele aparece no menu Iniciar.',actions:[{label:'Abra Downloads',detail:'Dê dois cliques somente no arquivo que acabou de baixar.'},{label:'Instale',detail:'No Mac, arraste para Aplicativos. No Windows, confirme Instalar.'},{label:'Inicie',detail:'Abra pelo Launchpad ou pelo menu Iniciar, não pelo instalador novamente.'}]},
    {title:'Login concluído e área de código aberta',caption:'O sinal de sucesso é ver seu perfil e a área Codex ou Code sem novo pedido de senha.',actions:[{label:'Entrar',detail:'Use o mesmo e-mail da sua conta ChatGPT ou Claude.'},{label:'Autorizar',detail:'Se o navegador abrir, conclua ali e volte ao aplicativo.'},{label:'Selecionar',detail:'Abra Codex no ChatGPT ou Code no Claude.'},{label:'Verificar',detail:'Confira se seu nome ou avatar aparece.'}]},
    {title:'Uma pasta vazia e fácil de encontrar',caption:'A pasta primeiro-software será a casa de todos os arquivos desta jornada.',actions:[{label:'Abra Documentos',detail:'Use Finder no Mac ou Explorador de Arquivos no Windows.'},{label:'Crie a pasta',detail:'Escolha Nova Pasta e digite primeiro-software.'},{label:'Não adicione nada',detail:'Deixe a pasta vazia para a primeira verificação.'}]},
    {title:'A ferramenta olhando para a pasta certa',caption:'Antes de qualquer código, o nome primeiro-software precisa aparecer na área de trabalho.',actions:[{label:'Abrir pasta',detail:'Procure Open folder, Abrir pasta ou sessão local.'},{label:'Selecionar',detail:'Entre em Documentos e clique uma vez em primeiro-software.'},{label:'Confirmar',detail:'Escolha Abrir e permita acesso somente a essa pasta.'},{label:'Conferir',detail:'Leia o nome mostrado no topo ou na lateral.'}]},
    {title:'Pergunta, resposta e confirmação',caption:'A ferramenta deve mencionar o nome da pasta e dizer que ainda não há arquivos.',actions:[{label:'Copiar',detail:'Use o botão Copiar mensagem desta etapa.'},{label:'Colar',detail:'Clique na caixa de conversa e use Command+V ou Ctrl+V.'},{label:'Enviar',detail:'Pressione Enter uma vez e espere a resposta terminar.'},{label:'Ler',detail:'Procure primeiro-software e a confirmação de pasta vazia.'}]},
    {title:'Seu primeiro resultado visível',caption:'A conversa vira um arquivo real que você consegue abrir fora da ferramenta.',actions:[{label:'Enviar o pedido',detail:'Copie e envie a mensagem pronta sem alterar o nome do arquivo.'},{label:'Esperar',detail:'Aguarde a ferramenta confirmar que criou LEIA-ME.txt.'},{label:'Abrir a pasta',detail:'Volte a Documentos > primeiro-software.'},{label:'Conferir',detail:'Abra LEIA-ME.txt e leia a frase completa.'}]}
  ],
  github:[
    {title:'Conta criada e e-mail confirmado',caption:'Você termina dentro do GitHub, com seu avatar visível.',actions:[{label:'Abrir Sign up',detail:'Use o botão oficial desta etapa.'},{label:'Preencher',detail:'Informe e-mail, uma senha exclusiva e um nome de usuário disponível.'},{label:'Confirmar e-mail',detail:'Abra a mensagem do GitHub e copie o código solicitado.'},{label:'Voltar',detail:'Retorne ao GitHub e confirme que seu avatar aparece.'}]},
    {title:'Uma segunda chave para proteger a conta',caption:'A autenticação em dois fatores impede acesso apenas com a senha.',actions:[{label:'Abrir Security',detail:'Use o link direto e procure Two-factor authentication.'},{label:'Ativar',detail:'Escolha Enable e siga o método indicado na tela.'},{label:'Testar',detail:'Digite o código gerado para confirmar o método.'},{label:'Guardar',detail:'Salve os códigos de recuperação fora da pasta do projeto.'}]},
    {title:'O cofre privado do primeiro software',caption:'Nome, privacidade e README precisam estar corretos antes de criar.',actions:[{label:'Nomear',detail:'Digite primeiro-software em Repository name.'},{label:'Privar',detail:'Selecione Private em Visibility.'},{label:'Preparar',detail:'Marque Add a README file.'},{label:'Criar',detail:'Clique em Create repository e espere a nova página abrir.'}]},
    {title:'Da pasta local para o repositório',caption:'Codex ou Claude prepara a conexão e explica antes de enviar qualquer arquivo.',actions:[{label:'Copiar pedido',detail:'Use a mensagem pronta desta etapa.'},{label:'Revisar explicação',detail:'Confirme que a ferramenta citou primeiro-software e não encontrou segredos.'},{label:'Autorizar GitHub',detail:'Se uma janela abrir, escolha a conta e o repositório corretos.'},{label:'Enviar',detail:'Autorize somente depois da explicação.'}]},
    {title:'Arquivos visíveis no cofre',caption:'A página do repositório deve listar README.md e os arquivos enviados.',actions:[{label:'Atualizar',detail:'Volte à aba do GitHub e recarregue a página.'},{label:'Ler o nome',detail:'Confirme que está no repositório primeiro-software.'},{label:'Conferir arquivos',detail:'Procure README.md e LEIA-ME.txt.'},{label:'Abrir um arquivo',detail:'Clique nele para confirmar que o conteúdo está correto.'}]}
  ],
  escopo:[
    {title:'Da rotina para uma dor concreta',caption:'A melhor primeira ideia já acontece hoje e custa tempo toda semana.',actions:[{label:'Observar',detail:'Pense no que você repete em planilha, WhatsApp ou memória.'},{label:'Listar três',detail:'Escreva três tarefas, uma por linha, sem pensar em solução.'},{label:'Comparar',detail:'Marque qual acontece mais vezes ou causa mais erro.'},{label:'Completar a frase',detail:'Escreva: Toda semana, eu perco tempo quando preciso...'}]},
    {title:'Uma pessoa real no centro',caption:'Escolher uma única pessoa deixa cada decisão de tela muito mais simples.',actions:[{label:'Nomear o papel',detail:'Escreva quem faz a tarefa, como recepcionista ou vendedor.'},{label:'Descrever a rotina',detail:'Anote onde e quando a tarefa acontece.'},{label:'Registrar a dificuldade',detail:'Explique o que essa pessoa precisa lembrar, copiar ou conferir.'}]},
    {title:'Um verbo que define o produto',caption:'O primeiro software precisa completar uma tarefa principal do começo ao fim.',actions:[{label:'Escolher um verbo',detail:'Use registrar, acompanhar, agendar, aprovar ou outro verbo de ação.'},{label:'Adicionar o objeto',detail:'Complete com o que será registrado ou acompanhado.'},{label:'Cortar o “e”',detail:'Se a frase juntar duas ações, mantenha apenas a mais valiosa.'}]},
    {title:'Suas respostas viram um brief',caption:'Codex ou Claude organiza a ideia em pessoa, problema, telas e prova de funcionamento.',actions:[{label:'Preencher colchetes',detail:'Troque [quem], [problema] e [tarefa] pelas suas respostas.'},{label:'Enviar',detail:'Cole a mensagem pronta no Codex ou Claude.'},{label:'Responder',detail:'Se receber perguntas, responda com exemplos da rotina real.'},{label:'Salvar',detail:'Peça para gravar o brief em BRIEF.md dentro do projeto.'}]},
    {title:'A linha entre agora e depois',caption:'Tudo que não prova a tarefa principal entra em uma lista para uma versão futura.',actions:[{label:'Circular o essencial',detail:'Marque a tela e a ação que completam o fluxo principal.'},{label:'Mover extras',detail:'Crie uma lista chamada Depois e coloque relatórios, integrações e automações nela.'},{label:'Conferir o tamanho',detail:'O fluxo deve caber em até três telas e uma tarde de teste.'}]}
  ],
  'primeira-versao':[
    {title:'Um plano curto antes de alterar arquivos',caption:'A ferramenta inspeciona a pasta, propõe até cinco partes e para para sua revisão.',actions:[{label:'Abrir o projeto',detail:'Confirme que primeiro-software está aberto no Codex ou Claude.'},{label:'Anexar o brief',detail:'Mencione BRIEF.md ou cole o conteúdo na conversa.'},{label:'Enviar o pedido',detail:'Use a mensagem pronta e espere o plano completo.'},{label:'Revisar',detail:'Confira se cada parte ajuda o fluxo principal.'}]},
    {title:'Plano aprovado, construção iniciada',caption:'Você autoriza a implementação e espera testes e endereço para abrir.',actions:[{label:'Dizer o que muda',detail:'Se necessário, peça ajustes no plano antes de aprovar.'},{label:'Autorizar',detail:'Envie a mensagem pronta de implementação.'},{label:'Acompanhar',detail:'Não interrompa enquanto a ferramenta estiver trabalhando.'},{label:'Anotar o endereço',detail:'Procure uma URL como http://localhost:3000 ou um link de preview.'}]},
    {title:'A tarefa principal testada como usuário',caption:'O software só está pronto quando você consegue usar, não quando o código termina.',actions:[{label:'Abrir a URL',detail:'Clique no endereço informado ou copie para o navegador.'},{label:'Começar do zero',detail:'Entre pela primeira tela, sem atalhos.'},{label:'Concluir a tarefa',detail:'Faça exatamente o fluxo descrito no brief.'},{label:'Atualizar',detail:'Recarregue a página e observe se o resultado continua correto.'}]},
    {title:'Problema registrado com contexto',caption:'Uma captura mais expectativa e resultado real dá à ferramenta evidência suficiente para corrigir.',actions:[{label:'Repetir',detail:'Faça a ação novamente até confirmar o problema.'},{label:'Capturar',detail:'Inclua a tela inteira e o ponto onde algo saiu errado.'},{label:'Descrever',detail:'Preencha o que esperava e o que aconteceu.'},{label:'Retestar',detail:'Depois da correção, repita os mesmos cliques.'}]},
    {title:'Uso sem memória e em tela estreita',caption:'A interface precisa explicar o próximo passo sozinha e continuar utilizável no celular.',actions:[{label:'Fechar e reabrir',detail:'Volte como se tivesse esquecido as instruções.'},{label:'Tentar sem ajuda',detail:'Observe se títulos e botões indicam o que fazer.'},{label:'Estreitar a janela',detail:'Reduza o navegador até uma largura parecida com celular.'},{label:'Conferir',detail:'Nada pode cortar, sobrepor ou exigir arrastar para o lado.'}]}
  ],
  dados:[
    {title:'Uma conta nova na Cloudflare',caption:'E-mail confirmado e plano gratuito abrem o painel que guarda a memória do software.',actions:[{label:'Abrir a página',detail:'Use o botão oficial desta etapa para criar a conta.'},{label:'Preencher',detail:'Informe e-mail e uma senha exclusiva, guardada no gerenciador.'},{label:'Confirmar e-mail',detail:'Abra a mensagem da Cloudflare e confirme o endereço.'},{label:'Conferir',detail:'O painel abre com o menu lateral e a sua conta ativa.'}]},
    {title:'Do fluxo para os dados mínimos',caption:'Você descreve o que precisa guardar e Codex ou Claude propõe apenas as tabelas necessárias.',actions:[{label:'Listar informações',detail:'Anote cada dado criado no fluxo, como nome, data e status.'},{label:'Enviar o pedido',detail:'Preencha a mensagem pronta e envie no Codex ou Claude.'},{label:'Ler em português',detail:'Peça nova explicação para qualquer campo que não entenda.'},{label:'Aprovar o mínimo',detail:'Remova tabelas que não participam do fluxo principal.'}]},
    {title:'Banco criado por migração',caption:'A estrutura aprovada vira um banco D1 na sua conta, aplicada pelo Wrangler.',actions:[{label:'Aprovar a proposta',detail:'Confirme a estrutura mínima antes de criar qualquer coisa.'},{label:'Acompanhar os comandos',detail:'A ferramenta explica cada comando do Wrangler antes de executar.'},{label:'Autorizar se pedir',detail:'Conclua o login da Cloudflare na janela do navegador.'},{label:'Conferir',detail:'Abra Storage & Databases > D1 no painel e veja o banco criado.'}]},
    {title:'Conexão sem senha no código',caption:'O binding no arquivo de configuração liga o software ao banco sem chave copiada.',actions:[{label:'Pedir a conexão',detail:'Envie a mensagem pronta ao Codex ou Claude.'},{label:'Entender o binding',detail:'O nome do banco entra na configuração do projeto, sem senha junto.'},{label:'Revisar os arquivos',detail:'Confirme que nenhum segredo aparece nos arquivos do projeto.'},{label:'Confirmar o GitHub',detail:'A configuração pode ser enviada sem expor nada.'}]},
    {title:'Salvar, atualizar e reencontrar',caption:'O teste prova que o dado saiu da tela, entrou no banco e voltou depois da atualização.',actions:[{label:'Criar um registro',detail:'Use a interface e preencha um exemplo fácil de reconhecer.'},{label:'Atualizar a página',detail:'Recarregue o navegador depois da confirmação.'},{label:'Conferir na interface',detail:'O mesmo registro deve continuar visível.'},{label:'Conferir no banco',detail:'Abra a tabela do D1 no painel da Cloudflare e localize o registro.'}]}
  ],
  versionamento:[
    {title:'Revisão antes do ponto seguro',caption:'Codex ou Claude mostra o que mudou e procura arquivos que nunca devem ser enviados.',actions:[{label:'Parar mudanças',detail:'Não peça novas funções durante esta revisão.'},{label:'Enviar o pedido',detail:'Use a mensagem pronta de revisão.'},{label:'Ler o resumo',detail:'Confira arquivos alterados, testes e possíveis segredos.'},{label:'Corrigir alertas',detail:'Resolva qualquer segredo antes de continuar.'}]},
    {title:'O fluxo aprovado uma última vez',caption:'Você repete a tarefa principal antes de registrar esta versão como confiável.',actions:[{label:'Abrir localmente',detail:'Use o endereço do software.'},{label:'Executar',detail:'Complete o fluxo principal sem atalhos.'},{label:'Atualizar',detail:'Recarregue para confirmar a persistência.'},{label:'Registrar resultado',detail:'Anote qualquer falha antes de criar o commit.'}]},
    {title:'Uma versão nomeada no histórico',caption:'O commit registra exatamente o conjunto revisado e um identificador único.',actions:[{label:'Enviar o pedido',detail:'Use a mensagem pronta para criar o commit.'},{label:'Aprovar a mensagem',detail:'Ela deve explicar o valor entregue em poucas palavras.'},{label:'Criar',detail:'Autorize o commit depois de conferir o resumo.'},{label:'Guardar o identificador',detail:'Anote os primeiros caracteres exibidos pela ferramenta.'}]},
    {title:'Do histórico local para o GitHub',caption:'O push envia o commit sem apagar ou reescrever versões anteriores.',actions:[{label:'Enviar o pedido',detail:'Use a mensagem pronta sem adicionar force.'},{label:'Autorizar',detail:'Se o GitHub pedir login, confirme a conta correta.'},{label:'Atualizar o repositório',detail:'Recarregue a página no navegador.'},{label:'Comparar',detail:'A mensagem e o identificador devem corresponder ao commit criado.'}]}
  ],
  deploy:[
    {title:'Ferramenta autorizada na conta certa',caption:'O Wrangler abre o navegador, você aprova na Cloudflare e volta com a conta conectada.',actions:[{label:'Pedir a conexão',detail:'Envie a mensagem pronta e leia o que será autorizado.'},{label:'Aprovar no navegador',detail:'Conclua a autorização na tela oficial da Cloudflare.'},{label:'Voltar',detail:'Retorne ao Codex ou Claude e espere a confirmação.'},{label:'Conferir',detail:'A ferramenta cita a conta conectada sem pedir senha na conversa.'}]},
    {title:'Projeto pronto para Workers ou Pages',caption:'A ferramenta escolhe o formato mais simples e mostra a configuração antes de publicar.',actions:[{label:'Pedir a preparação',detail:'Envie a mensagem pronta desta etapa.'},{label:'Ler a escolha',detail:'Worker com ativos estáticos ou Pages: a ferramenta explica o porquê.'},{label:'Revisar mudanças',detail:'Confira o resumo do que foi criado ou alterado.'},{label:'Não publicar ainda',detail:'A publicação acontece só depois das variáveis.'}]},
    {title:'Segredos guardados no painel',caption:'Cada valor sensível vira um segredo do projeto, com o valor oculto na tela.',actions:[{label:'Pedir a configuração',detail:'Envie a mensagem pronta, sem colar valores na conversa.'},{label:'Abrir o painel',detail:'Workers & Pages > seu projeto > Settings > Variables and Secrets.'},{label:'Conferir os nomes',detail:'Cada segredo aparece pelo nome, com o valor oculto.'},{label:'Proteger capturas',detail:'Nunca fotografe uma tela com valores revelados.'}]},
    {title:'Publicação com URL de preview',caption:'O deploy termina com uma URL gratuita terminada em pages.dev ou workers.dev.',actions:[{label:'Autorizar',detail:'Confirme a publicação somente depois das variáveis.'},{label:'Acompanhar',detail:'Espere a ferramenta informar o resultado do deploy.'},{label:'Guardar a URL',detail:'Anote o endereço terminado em pages.dev ou workers.dev.'},{label:'Sem domínio hoje',detail:'Domínio próprio é acabamento opcional para depois.'}]},
    {title:'A prova fora do computador',caption:'Abrir em outro dispositivo confirma que a publicação não depende do servidor local.',actions:[{label:'Copiar a URL',detail:'Use o endereço terminado em pages.dev ou workers.dev.'},{label:'Abrir no celular',detail:'Envie o link para você ou use uma janela anônima.'},{label:'Executar o fluxo',detail:'Repita a tarefa principal até o final.'},{label:'Confirmar os dados',detail:'Atualize e confira se o resultado continua salvo.'}]}
  ],
  dominio:[
    {title:'Um endereço com função clara',caption:'app e portal indicam produto. blog indica conteúdo. A URL gratuita continua válida.',actions:[{label:'Decidir se precisa',detail:'Mantenha a URL gratuita em pages.dev se o software ainda está em teste.'},{label:'Escolher o prefixo',detail:'Use app, portal ou blog conforme o que a pessoa encontrará.'},{label:'Escrever completo',detail:'Anote o endereço, como app.suaempresa.com.br.'},{label:'Verificar uso',detail:'Abra o endereço antes para saber se já existe algo nele.'}]},
    {title:'Domínio adicionado ao projeto certo',caption:'O painel onde você publicou recebe o endereço e mostra a configuração de DNS necessária.',actions:[{label:'Abrir o projeto',detail:'Entre no painel do provedor de deploy e clique em primeiro-software.'},{label:'Abrir domínios',detail:'Na Cloudflare, Custom domains. Na Vercel, Settings > Domains.'},{label:'Adicionar',detail:'Digite o endereço completo e confirme.'},{label:'Manter a tela aberta',detail:'Você usará os registros mostrados no próximo passo.'}]},
    {title:'Registro copiado sem improviso',caption:'Tipo, host e valor devem ser idênticos no painel do projeto e no provedor do domínio.',actions:[{label:'Abrir o DNS',detail:'Entre no painel onde o domínio foi comprado ou gerenciado.'},{label:'Criar novo registro',detail:'Escolha exatamente o tipo informado pelo painel do projeto.'},{label:'Copiar host e valor',detail:'Cole cada campo sem adicionar o domínio duas vezes.'},{label:'Salvar sem apagar',detail:'Não remova registros existentes de site ou e-mail.'}]},
    {title:'DNS propagado e HTTPS emitido',caption:'A verificação pode levar algum tempo. Atualizar consulta o estado sem duplicar registros.',actions:[{label:'Voltar ao painel',detail:'Abra novamente a área de domínios do projeto.'},{label:'Atualizar o estado',detail:'Na Cloudflare, espere o status Active. Na Vercel, use Refresh.'},{label:'Esperar se necessário',detail:'Não recrie o registro enquanto os valores estiverem corretos.'},{label:'Confirmar',detail:'Procure o domínio como válido e o cadeado de HTTPS.'}]},
    {title:'Endereço final testado do lado de fora',caption:'O domínio precisa abrir a versão certa, com cadeado e fluxo completo.',actions:[{label:'Abrir janela anônima',detail:'Evite que sua sessão esconda problemas de acesso.'},{label:'Digitar o domínio',detail:'Use o endereço completo, começando por https://.'},{label:'Conferir a página',detail:'Veja se o software certo abriu e se o navegador mostra cadeado.'},{label:'Executar o fluxo',detail:'Repita a tarefa principal e confirme os dados.'}]}
  ]
};

// Ticket 117-22: biblioteca de templates da aba Projetos. Fonte única:
// tasks 117 refs/templates-catalogo.md. Regras: nunca descrever o que um repo
// faz sem confirmação (quill e parrot entram sem resolve e ficam fora dos
// cards); stack só quando declarada em fonte local (aula ou kit); consistência
// D11 nos cards. O método comum de instalação é o padrão da aula Calendly.
const TEMPLATE_LIBRARY_ENTRIES=[
  {id:'cloudmeet',name:'CloudMeet',repo:'https://github.com/dennisklappe/CloudMeet',resolve:'Calendly próprio: página pública de agendamento de reuniões na sua infraestrutura.',stack:'SvelteKit + Tailwind CSS + Cloudflare Workers + D1 + KV',lesson:{label:'Workshop: Seu próprio Calendly',href:'#course/seu-proprio-calendly'}},
  {id:'twenty',name:'Twenty',repo:'https://github.com/twentyhq/twenty',resolve:'CRM completo para gerir contatos, empresas e oportunidades.'},
  {id:'affine',name:'AFFiNE',repo:'https://github.com/toeverything/AFFiNE',resolve:'Documentos e whiteboard no mesmo lugar, no espírito de Notion + Miro.'},
  {id:'member-area-template',name:'member-area-template',repo:'https://github.com/lucasgrow/member-area-template',resolve:'Área de membros com custo zero.',stack:'Cloudflare Workers/Pages + D1 + R2',kit:true},
  {id:'social-media-agent',name:'social-media-agent',repo:'https://github.com/lucasgrow/social-media-agent',resolve:'Agente de social media: camada de produção que gera posts com identidade de marca.',stack:'Agente de código (Codex ou Claude) + APIs de imagem',lesson:{label:'Curso: Agente de Social Media com IA',href:'#course/agente-social-media-ia'}},
  {id:'ads-library-scraper',name:'ads-library-scraper',repo:'https://github.com/lucasgrow/ads-library-scraper',resolve:'Scraping da biblioteca de anúncios do Meta.'},
  {id:'film-toolkit',name:'film-toolkit',repo:'https://github.com/lucasgrow/film-toolkit',resolve:'Produção de vídeos.'},
  {id:'quill',name:'quill',repo:'https://github.com/digimata/quill',resolve:'Gravador e transcritor de reuniões 100% local para macOS: um clique no menu grava seu microfone e o áudio do sistema em trilhas separadas e gera transcript etiquetado por falante, sem nada sair da máquina.',stack:'Swift nativo, macOS 15+, transcrição on-device'},
  {id:'parrot',name:'parrot',repo:'https://github.com/digimata/parrot',resolve:'Ditado local para macOS: segure a tecla fn, fale, solte, e o texto aparece no cursor em qualquer aplicativo, com transcrição on-device sem enviar áudio pra nuvem.',stack:'Swift nativo, macOS 14+ Apple Silicon, CoreML'},
  {id:'ditado-local-por-voz',name:'Ditado local por voz',repo:'https://forbuilders.ai/resources/ferramentas/ditado-local-por-voz',resolve:'Ditado por voz offline e gratuito para Mac, Windows e Linux (FluidVoice e Handy): aperte um atalho, fale, e o texto aparece onde o cursor está.',ready:true},
  {id:'openlinktree',name:'openlinktree',repo:'https://github.com/anajuway/openlinktree',resolve:'Linktree próprio.'},
  {id:'frontend-slides',name:'frontend-slides',repo:'https://github.com/zarazhangrui/frontend-slides',resolve:'Slides e apresentações.'}
];
// Ticket 117-24: prompt de instalação por card. Função pura e determinística
// (padrão do kitEntryFromSummary): sem LLM, sem rede, sem relógio. Gradação
// decidida: member-area (kit) aponta a Entrada do kit e ferramentas prontas
// (ready) não ganham prompt de repo; ambos retornam vazio. O texto dos gates
// humanos vive somente aqui.
function templateInstallPrompt(entry){
  if(!entry||!entry.name||!entry.repo||entry.kit||entry.ready)return '';
  return `# Instalação do template ${entry.name}

Você é o agente de código do aluno. Sua missão é instalar este template na
máquina dele e deixar tudo funcionando, conduzindo cada etapa em linguagem
simples. Os gates humanos abaixo são obrigatórios: você mostra, o aluno
aprova com um sim explícito, só então você continua.

## Template
- Nome: ${entry.name}
- Repositório: ${entry.repo}

## Como conduzir
1. Clone o repositório ${entry.repo} em uma pasta nova.
2. Leia o README e as instruções do próprio repositório antes de qualquer ação.
3. Apresente um plano curto em linguagem simples antes de editar qualquer arquivo.
4. Execute o plano por partes e mostre o resultado de cada parte.

## Gates humanos (obrigatórios)
- Antes de instalar qualquer dependência, mostre o plano de instalação e espere um sim explícito do aluno.
- Credencial só em tela oficial: o aluno digita senha e chave somente no site ou aplicativo oficial do serviço.
- Nunca cole segredo no chat nem em arquivo versionado. Se um segredo aparecer, pare e peça a troca da credencial.
- Confirmação humana imediatamente antes de qualquer deploy, publicação ou compra. Sem um sim explícito, nada sai da máquina do aluno.

## Regra de comunicação
Nunca faça pergunta técnica ao aluno: decida você e explique a decisão em
linguagem simples. Pergunta de negócio pode e deve ser feita quando a resposta
mudar o resultado.

## Fechamento honesto
Se o repositório exigir algo que o aluno não tem, como conta paga, sistema
operacional específico ou chave de API indisponível, pare e explique em
linguagem simples o que falta e quais são as opções.
`;
}
// Função pura: entradas sem descrição confirmada (sem resolve) ficam fora.
function templateLibraryCards(entries){
  return (Array.isArray(entries)?entries:[]).filter(entry=>entry&&entry.name&&entry.repo&&entry.resolve).map(entry=>({
    id:entry.id||'',
    name:entry.name,
    resolve:entry.resolve,
    repo:entry.repo,
    linkLabel:entry.repo.indexOf('https://github.com/')===0?'Abrir repositório':'Abrir recurso',
    stack:entry.stack||'Stack declarada no repositório',
    lessonLabel:entry.lesson?entry.lesson.label:(entry.ready?'Recurso pronto para usar':'Aula a produzir'),
    lessonHref:entry.lesson?entry.lesson.href:'',
    kit:Boolean(entry.kit),
    installPrompt:templateInstallPrompt(entry)
  }));
}
window.MEMBER_TEMPLATE_LIBRARY={
  method:'Método comum de instalação, o padrão da aula Calendly: template no GitHub + agente de código (Codex ou Claude) + credenciais guiadas.',
  kitNote:'Kit automatizado: quem completa o diagnóstico da Super IA recebe a Entrada do kit, que instala este template com as respostas prontas.',
  entries:TEMPLATE_LIBRARY_ENTRIES,
  cards:templateLibraryCards,
  installPromptFor:templateInstallPrompt
};

window.MEMBER_PROJECTS[0].missions.forEach((mission,missionIndex)=>{
  const details=SOFTWARE_GUIDE_DETAILS[mission.id]||[];
  mission.guide.steps.forEach((step,stepIndex)=>{
    const detail=details[stepIndex];
    if(!detail)return;
    step.walkthrough=detail.actions;
    step.visual={
      title:detail.title,
      caption:detail.caption,
      logos:SOFTWARE_GUIDE_LOGOS[mission.id]||[],
      image:`assets/images/projects/software-guide/${SOFTWARE_GUIDE_IMAGES[mission.id][stepIndex]}.webp`,
      accent:(missionIndex+stepIndex)%2?'cyan':'gold'
    };
  });
});
