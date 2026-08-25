# Produção da área de membros

## Estado preparado em 25/08/2026

- Aplicação: `https://login.superfuncionarios.ai` (Vercel).
- Auth e dados: `https://supabase.superfuncionarios.ai` (Supabase self-hosted).
- Fluxo: magic link sem criação pública de usuários (`create_user: false`).
- Fonte de acesso: participantes confirmados do evento `Imersão Super Funcionários - Agosto 2026`.
- Base atual: 34 vagas confirmadas, 24 e-mails distintos utilizáveis e 10 vagas sem e-mail.
- A lista com dados pessoais fica somente em `.secrets/confirmed-members.csv`, ignorada pelo Git e com modo `600`.

## Ordem de publicação

1. Publicar o frontend e verificar `https://login.superfuncionarios.ai/auth/magic-link`.
2. Configurar Resend SMTP e o template de magic link com `scripts/configure-production-auth.sh`.
3. Aplicar a migração, importar a allowlist e provisionar os usuários com `scripts/provision-production-members.sh`.
4. Solicitar um magic link para uma conta de teste autorizada e validar login, perfil, progresso, notas e favoritos.
5. Complementar os 10 participantes sem e-mail e repetir somente o provisionamento.

Os dois scripts exigem `CONFIRM_PRODUCTION=1` e criam backup antes das alterações.
