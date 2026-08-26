# Imersão IA — Plataforma de membros

Plataforma responsiva conectada ao Supabase, sem dependências de frontend.

## Executar

```sh
python3 -m http.server 4174
```

Acesse `http://localhost:4174`.

Magic links solicitados em `localhost:4174` ou `127.0.0.1:4174` retornam ao mesmo ambiente local. Esses endereços também precisam estar na allowlist de redirects do GoTrue/Supabase.

## Recursos

- Login sem senha por magic link, sem criação pública de contas.
- Catálogo Builders com 8 cursos, 20 módulos e 91 unidades.
- 67 aulas em vídeo, 16 leituras, 7 atividades de fixação e 1 guia.
- Capítulos navegáveis, materiais complementares, 68 transcrições pesquisáveis e 67 faixas de legenda sincronizadas no Bunny.
- Progresso, posição de vídeo, notas, favoritos e perfil persistentes.
- Busca global, casos, metas e evolução.
- RLS: cada aluno altera somente os próprios dados.

## Banco

As migrações versionadas estão em `supabase/migrations/`. A allowlist, o magic link e a persistência do catálogo Builders são adicionados por `20260825210000_member_magic_access.sql`.

O procedimento de produção está documentado em `docs/production-member-access.md`. Dados de participantes nunca entram no Git.

## Atualizar o catálogo

O importador é reexecutável e preserva os IDs das aulas já existentes:

```sh
node scripts/import-builders-export.mjs "/Users/igor/Downloads/export-cursos-builders (1).zip"
```

## Sincronizar legendas com Bunny Stream

Faça primeiro uma conferência sem alterar a conta:

```sh
node scripts/upload-bunny-captions.mjs
```

Para enviar as legendas, forneça a chave somente no processo e confirme com `--apply`:

```sh
BUNNY_STREAM_API_KEY="..." node scripts/upload-bunny-captions.mjs --apply
```

### Fonte indisponível

A URL original do vídeo **Goal — o modo objetivo** retorna HTTP 404. Até que o MP4 seja recuperado, o importador publica essa unidade como leitura editorial completa, preservando conteúdo, recursos e transcrição sem exibir um player quebrado.
