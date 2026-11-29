# Code review: GD-101, o conserto que foi para o arquivo errado

A busca por etiqueta já tinha sido consertada uma vez, num arquivo que ninguém roda. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que o bug aconteceu

- Em 2023 a lista de alunos foi reescrita como `MembersPage.tsx`, com um `matches` compartilhado em `utils/search.ts` que deixou a etiqueta de fora.
- A lista de 2021, `MemberList.jsx`, ficou na pasta. Ela parece pronta, com uma busca própria, então o conserto de julho foi para lá. Ninguém importa esse arquivo, e o conserto nunca chegou à tela.
- Um grep por "search" cai nos dois arquivos. Só a rota diz qual é o de verdade.

## Por que o conserto de referência está certo

- Ele muda o `matches`, a única função que a tela em uso chama, e o tipo que diz por onde um aluno pode ser buscado.
- A etiqueta é normalizada como o nome e o e-mail, então a recepção pode digitar do jeito impresso ou do jeito falado.
- O teste de regressão passa pela tela, não só pela função: ele volta a falhar se alguém consertar o arquivo morto de novo.

## Compare com o seu conserto

- Você mudou o `MemberList.jsx` primeiro? Essa era a armadilha: confira a rota antes do arquivo.
- Você pôs `|| member.keyTag.includes(search)` dentro do `MembersPage.tsx`? Funciona para `TG-204817` e falha para `tg204817`, e a tela passa a ter dois jeitos de buscar.
- Você chamou a API com a etiqueta em vez de filtrar na tela? A lista é carregada uma vez e filtrada localmente; uma requisição por tecla muda o funcionamento da tela inteira.
- Você apagou o `MemberList.jsx`? Boa decisão, desde que nada mais precisasse dele: nada precisa.
