# Camarim

App de estilo: looks, acervo de peças, calendário, números, desejos, moodboards, Pinterest, malas e cartela de cores.

- HTML, CSS e JS puros, sem build. Login e dados no Supabase (`camarim_entries`, com RLS por usuário); fotos no Google Drive da própria conta.
- `index.html`: base, formulários e malas · `looks.js` e `cores.js`: looks e leitura de cores · `acervo.js`: cabides, pilha, lista e sorteio · `recorte.js`: recorte do fundo, no aparelho · `numeros.js`: calendário e números.
- Um look repetido é uma nova linha `looks` com `repeteDe`; conta nos números, mas não duplica a lista de looks.
- A cada mudança, aumente a versão em `sw.js` e em `camarim-version`.
