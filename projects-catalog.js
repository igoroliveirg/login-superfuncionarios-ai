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
    {name:'Supabase',image:'assets/images/resources/tools/official/supabase.svg',mission:'dados'},
    {name:'Vercel',image:'https://cdn.simpleicons.org/vercel/efb94f',mission:'deploy'}
  ],
  missions:[
    {id:'ambiente',title:'Prepare seu ambiente de construção',summary:'Escolha o caminho local ou na nuvem e abra seu primeiro projeto no Codex ou Claude.',time:'25 min',outcome:'Codex ou Claude pronto para trabalhar em uma pasta ou repositório seu.',actions:['Escolher entre computador e nuvem','Entrar no Codex ou Claude','Criar a pasta do primeiro software'],
      guide:projectGuide(
        'Você não precisa saber programar. Nesta missão, vamos apenas preparar a bancada onde a IA vai construir com você.',
        ['Uma conta com acesso ao Codex ou Claude','Seu computador ou uma conta no GitHub','Cerca de 25 minutos sem interrupções'],
        [{term:'Codex ou Claude',meaning:'Agentes de IA que leem arquivos, criam código e testam o que construíram.'},{term:'Pasta do projeto',meaning:'O lugar onde todos os arquivos do seu software ficam juntos.'},{term:'Cloud',meaning:'Um computador remoto na internet, usado sem instalar o projeto na sua máquina.'}],
        [
          projectStep('Escolha onde você quer trabalhar','Use o Codex ou Claude no computador para acompanhar os arquivos localmente. Use o ambiente remoto da ferramenta escolhida se prefere começar sem instalar um ambiente de desenvolvimento.','Você escolheu Codex ou Claude e decidiu entre computador e nuvem.',{bullets:['Trabalhar no computador é a opção mais visual para iniciantes.','O ambiente remoto é útil quando você quer trabalhar pelo navegador.']}),
          projectStep('Entre com sua conta','Abra o Codex ou Claude e escolha entrar com a conta correspondente. Conclua a autorização no navegador, se ela aparecer.','Seu nome ou avatar aparece e a tela deixa de pedir login.',{warning:'Nunca envie sua senha dentro de uma conversa ou arquivo.'}),
          projectStep('Crie uma casa para o software','Em Documentos, crie uma pasta chamada primeiro-software. No Cloud, você vai selecionar o repositório criado na próxima missão.','Você consegue abrir a pasta e ela está vazia.',{bullets:['Evite acentos e espaços no nome.','Guarde apenas arquivos deste projeto nela.']}),
          projectStep('Abra a pasta no Codex ou Claude','Na ferramenta escolhida, use Abrir pasta e selecione primeiro-software. Depois envie a mensagem abaixo.','O Codex ou Claude menciona a pasta e confirma que ainda não há um projeto nela.',{command:'Antes de criar qualquer coisa, explique em linguagem simples o que você consegue fazer nesta pasta e confirme que ela está vazia.'}),
          projectStep('Faça o teste de confiança','Peça uma ação pequena que possa ser conferida sem conhecimento técnico.','O arquivo LEIA-ME.txt aparece com a frase correta.',{command:'Crie um arquivo chamado LEIA-ME.txt com a frase: Minha primeira estação de software está pronta.'})
        ],
        [{problem:'O Codex ou Claude não mostra minha pasta',solution:'Use Abrir pasta novamente e selecione a pasta, não um arquivo dentro dela.'},{problem:'A conta não autoriza',solution:'Confirme que o navegador está na mesma conta que possui acesso à ferramenta escolhida.'}],
        ['A conta está conectada','A pasta primeiro-software está aberta','O arquivo LEIA-ME.txt existe']
      ),
      resources:[{label:'Fonte oficial: Codex no Windows',href:'https://learn.chatgpt.com/docs/windows/windows-app'},{label:'Fonte oficial: ambiente Codex Cloud',href:'https://learn.chatgpt.com/docs/environments/cloud-environment'},{label:'Fonte oficial: Claude Code',href:'https://claude.com/product/claude-code'}]
    },
    {id:'github',title:'Crie sua base no GitHub',summary:'Use um repositório como memória, histórico e ponto de partida do deploy.',time:'30 min',outcome:'Conta protegida e primeiro repositório criado.',actions:['Criar e proteger a conta','Criar um repositório privado','Conectar o projeto'],
      guide:projectGuide(
        'Pense no GitHub como um cofre com histórico. Ele guarda cada versão e permite voltar atrás se algo der errado.',
        ['Acesso ao seu e-mail','Um celular para a verificação em duas etapas','A pasta primeiro-software criada'],
        [{term:'Repositório',meaning:'A pasta do projeto guardada no GitHub com o histórico de mudanças.'},{term:'Privado',meaning:'Somente você e pessoas autorizadas conseguem ver o projeto.'},{term:'README',meaning:'A página de apresentação do repositório.'}],
        [
          projectStep('Crie sua conta','Acesse github.com, escolha Sign up, informe e-mail, senha e nome de usuário. Abra o e-mail recebido e confirme o endereço.','Você entra no GitHub e vê seu avatar no canto superior direito.'),
          projectStep('Proteja o acesso','Abra Settings, Password and authentication e ative Two-factor authentication. Guarde os códigos de recuperação.','A página mostra a autenticação em dois fatores como ativa.',{warning:'Não coloque códigos de recuperação no projeto.'}),
          projectStep('Crie o repositório','Clique no sinal de mais, escolha New repository, use primeiro-software, marque Private e selecione Add a README file. Clique em Create repository.','A página primeiro-software aparece com o arquivo README.md.'),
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
    {id:'dados',title:'Adicione dados reais com Supabase',summary:'Crie banco, autenticação e variáveis sem colocar segredos no código.',time:'60 min',outcome:'Software conectado a uma base de dados protegida.',actions:['Criar o projeto Supabase','Criar somente os dados necessários','Proteger chaves e acessos'],
      guide:projectGuide(
        'O Supabase será a memória do software. O que a pessoa cadastrar pode continuar existindo depois que a página fechar.',
        ['Primeira versão funcionando','Conta de e-mail disponível','Lista dos dados que precisam ser guardados'],
        [{term:'Banco de dados',meaning:'O lugar organizado onde o software guarda informações.'},{term:'Tabela',meaning:'Uma coleção de registros parecida com uma planilha.'},{term:'Variável de ambiente',meaning:'Uma configuração guardada fora do código, usada para chaves e endereços.'}],
        [
          projectStep('Crie o projeto no Supabase','Entre em supabase.com, escolha New project, dê um nome, gere uma senha forte e selecione uma região próxima.','O painel abre e mostra o projeto como ativo.',{warning:'Guarde a senha em um gerenciador. Não cole essa senha no código.'}),
          projectStep('Descreva o que precisa ser guardado','Diga ao Codex ou Claude quais informações o fluxo cria e peça o menor número de tabelas.','Você entende para que serve cada tabela e campo.',{command:'Meu fluxo principal precisa guardar [liste os dados]. Proponha a menor estrutura de banco possível no Supabase. Explique cada campo em linguagem simples e não crie nada ainda.'}),
          projectStep('Crie a estrutura com segurança','Aprove a proposta, peça o SQL e execute no SQL Editor do Supabase.','As tabelas aparecem no Table Editor e as regras de acesso estão ativas.',{command:'Gere o SQL para essa estrutura, incluindo regras que impeçam uma pessoa de ver dados de outra. Explique onde colar e o que devo ver depois.'}),
          projectStep('Conecte sem expor chaves','Copie a URL e a chave pública. Peça ao Codex ou Claude um arquivo local de variáveis que não será enviado ao GitHub.','O software conecta e o Git não lista o arquivo com valores reais.',{command:'Configure a conexão com Supabase usando variáveis de ambiente. Garanta que o arquivo com valores reais esteja ignorado pelo Git e crie um arquivo de exemplo sem segredos.'}),
          projectStep('Teste a memória','Crie um registro pela interface, atualize a página e confira o Table Editor.','O registro continua na tela e aparece no banco.')
        ],
        [{problem:'O software diz que faltam variáveis',solution:'Confirme os nomes e reinicie o servidor depois de salvar o arquivo.'},{problem:'O registro não aparece',solution:'Verifique o erro e as regras de acesso antes de desativar qualquer proteção.'}],
        ['Projeto Supabase ativo','Tabelas mínimas criadas','Regras de acesso ativas','Registro persiste após atualizar']
      ),resources:[{label:'Fonte oficial: proteger dados',href:'https://supabase.com/docs/guides/database/secure-data'},{label:'Fonte oficial: segredos e variáveis',href:'https://supabase.com/docs/guides/functions/secrets'}]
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
    {id:'deploy',title:'Coloque o software em produção',summary:'Conecte GitHub e Vercel, configure o ambiente e publique a versão principal.',time:'45 min',outcome:'URL pública funcionando com deploy automático.',actions:['Importar o repositório','Configurar variáveis','Validar a URL pública'],
      guide:projectGuide(
        'Produção significa que o software deixou seu computador. Qualquer pessoa autorizada poderá abrir uma URL e usar a versão publicada.',
        ['Código no GitHub','Conta na Vercel','Variáveis do Supabase identificadas'],
        [{term:'Deploy',meaning:'O processo de colocar o software na internet.'},{term:'Produção',meaning:'A versão oficial que as pessoas realmente acessam.'},{term:'Preview',meaning:'Uma URL temporária para revisar mudanças.'}],
        [
          projectStep('Importe o repositório','Entre em vercel.com, escolha Add New, Project, conecte o GitHub e importe primeiro-software.','A tela de configuração mostra o repositório e o botão Deploy.'),
          projectStep('Revise as configurações','Mantenha o framework detectado. Só altere comandos se o Codex ou Claude indicar um valor específico.','A Vercel reconhece o projeto e não mostra alerta obrigatório.'),
          projectStep('Cadastre as variáveis','Abra Environment Variables e adicione os mesmos nomes usados localmente.','Cada variável aparece pelo nome, com o valor oculto.',{warning:'Não compartilhe capturas que revelem valores secretos.'}),
          projectStep('Publique e acompanhe','Clique em Deploy e espere a conclusão. Se houver erro, copie apenas a mensagem do log.','A Vercel mostra sucesso e um botão para abrir o projeto.'),
          projectStep('Teste fora do seu computador','Abra a URL em uma janela anônima ou no celular e faça o fluxo principal.','A URL abre em outro dispositivo e o fluxo completo funciona.')
        ],
        [{problem:'O deploy termina com erro',solution:'Copie as últimas linhas do log e peça ao Codex ou Claude a causa raiz.'},{problem:'A página não salva dados',solution:'Confirme se as variáveis estão no ambiente Production e faça novo deploy.'}],
        ['Deploy concluído','URL pública abre','Fluxo funciona em outro dispositivo','Dados persistem em produção']
      ),resources:[{label:'Fonte oficial: deploy com Git',href:'https://vercel.com/docs/git'},{label:'Fonte oficial: variáveis de ambiente',href:'https://vercel.com/docs/environment-variables'}]
    },
    {id:'dominio',title:'Conecte um domínio, se fizer sentido',summary:'Dê um endereço próprio ao produto ou publique um blog no mesmo ecossistema.',time:'30 min',outcome:'Domínio verificado com HTTPS ou decisão de manter a URL gratuita.',optional:true,actions:['Escolher o endereço','Configurar o DNS','Confirmar HTTPS'],
      guide:projectGuide(
        'Um domínio próprio é opcional. A URL gratuita da Vercel já prova que o software funciona.',
        ['Software publicado','Acesso ao painel do domínio','Decisão entre domínio e subdomínio'],
        [{term:'Domínio',meaning:'O endereço digitado pelas pessoas, como suaempresa.com.br.'},{term:'Subdomínio',meaning:'Uma divisão como app.suaempresa.com.br.'},{term:'DNS',meaning:'Os registros que apontam o endereço para o software.'}],
        [
          projectStep('Escolha o endereço certo','Use app ou portal se o site principal já existe. Use blog para um blog separado.','Você escreveu o endereço e sabe se ele já está sendo usado.'),
          projectStep('Adicione o domínio na Vercel','Abra o projeto, Settings, Domains, digite o endereço completo e escolha Add.','A Vercel informa quais registros precisam ser criados.'),
          projectStep('Copie os registros no provedor','No painel do domínio, crie exatamente os registros mostrados.','Host, tipo e valor são idênticos aos exibidos pela Vercel.',{warning:'Não apague registros que você não reconhece. Eles podem controlar e-mail ou o site atual.'}),
          projectStep('Espere a verificação','Volte à Vercel e use Refresh. Não recrie registros repetidamente.','O domínio aparece como válido e o HTTPS está ativo.'),
          projectStep('Faça o teste final','Abra o endereço em uma janela anônima e repita o fluxo.','O endereço abre com HTTPS e não leva para uma página inesperada.')
        ],
        [{problem:'A verificação não conclui',solution:'Compare host, tipo e valor caractere por caractere.'},{problem:'O domínio abre outro site',solution:'Pare e confira se já existia um registro para o mesmo host.'}],
        ['Endereço escolhido conscientemente','Domínio válido','HTTPS ativo','Fluxo testado no endereço final']
      ),resources:[{label:'Fonte oficial: adicionar domínio',href:'https://vercel.com/docs/domains/working-with-domains/add-a-domain'}]
    }
  ]
}];
