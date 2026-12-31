# Camarim

App de estilo: looks, acervo de peças, calendário, números, desejos, moodboards, Pinterest, malas e cartela de cores.

- HTML, CSS e JS puros, sem build. Login e dados no Supabase (`camarim_entries`, com RLS por usuário); fotos no Google Drive da própria conta.
- `index.html`: base, formulários e malas · `looks.js` e `cores.js`: looks e leitura de cores · `acervo.js`: cabides, pilha, lista e sorteio · `recorte.js`: recorte do fundo, no aparelho · `numeros.js`: calendário e números.
- Um look repetido é uma nova linha `looks` com `repeteDe`; conta nos números, mas não duplica a lista de looks.
- A cada mudança, aumente a versão em `sw.js` e em `camarim-version`.

## Provador

A aba Provador usa quatro vistas (frente, lateral direita, costas e lateral esquerda) em sprites de 418 × 820 px, com a mesma pose. As peças iniciais são independentes; a prévia e as miniaturas ficam em `assets/provador/`. O catálogo está em `provador-catalogo.js`. Para uma nova peça, adicione a miniatura isolada e as quatro camadas alinhadas ao corpo (preferencialmente transparentes); cadastre uma entrada com `id`, `slot`, `name`, `thumb` e `views` (`{src, clip?}`) no catálogo. Não altera os registros de acervo ou looks; futuras peças do acervo poderão ser vinculadas a esse catálogo.
