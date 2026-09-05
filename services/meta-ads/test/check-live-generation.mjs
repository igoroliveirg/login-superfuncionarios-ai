// Retired operator shortcut: it bypassed the user's BYOK path.
// Fail closed for old runbooks and shell history.
console.error('Teste antigo desativado. Valide pelo Estúdio autenticado, com a chave própria conectada em Minha OpenAI e consentimento de cobrança. Nenhuma chamada foi feita.');
process.exitCode=1;
