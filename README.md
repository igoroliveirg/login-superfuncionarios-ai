# Imersão IA — Plataforma de membros

Plataforma responsiva conectada ao Supabase, sem dependências de frontend.

## Executar

```sh
python3 -m http.server 4173
```

Acesse `http://localhost:4173`. A conta de demonstração está disponível pelo botão da tela de login.

## Recursos

- Login real, renovação de sessão e recuperação de senha.
- Catálogo com 6 trilhas, 12 módulos e 24 aulas.
- Progresso, posição de vídeo, notas, favoritos e perfil persistentes.
- Busca global, casos, metas e evolução.
- RLS: cada aluno altera somente os próprios dados.

## Banco

A migração versionada está em `supabase/migrations/20260825020000_members_platform.sql`.

## Conteúdo pendente

As aulas têm conteúdo em leitura e aceitam `video_url`. Para exibir os vídeos oficiais, preencha esse campo nas aulas correspondentes.
