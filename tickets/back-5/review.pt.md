# Code review: GD-205, uma atualização que mudou um significado

A atualização não mudou nomes de função nem quebrou teste nenhum, e ainda assim mudou o que o código queria dizer. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que o bug aconteceu

- `presence: true` queria dizer "presente, e não vazio". Na 0.12.0 a biblioteca reduziu isso a "presente", e documentou a opção nova para o significado antigo.
- Ninguém leu o changelog entre a 0.11.1 e a 0.13.1. Os testes do projeto conferiam campos ausentes, que continuam sendo recusados, e não campos vazios.
- Nada quebrou: o servidor só passou a aceitar mais do que devia. Atualizações que mudam comportamento em silêncio são as perigosas.

## Por que o conserto de referência está certo

- Ele mantém a versão nova e diz exatamente o que o projeto quer, com a opção que a biblioteca documenta para isso.
- Todo texto obrigatório recebe a opção, não só o sobrenome do relato: o mesmo erro estava em todo lugar que usava `presence`.
- O teste de regressão cobre valores vazios e em branco em cada formulário, que era o caso que os testes antigos não viam.

## Compare com o seu conserto

- Você fixou o validate.js de volta na 0.11.1? O card descarta isso, e o projeto ficaria preso numa versão velha na próxima atualização também.
- Você acrescentou verificações com `.trim()` nas rotas? Funciona, e a regra passa a morar em dois lugares: as restrições dizem que o campo está certo, a rota diz que não.
- Você consertou só o `lastName`? A descrição do plano e o nome do contato continuam passando em branco.
- Você pôs `allowEmpty: false` em números e ids? Não faz mal, e não precisa: um texto vazio não é inteiro, então o `numericality` já recusa.
- Você leu o código da biblioteca para confirmar o changelog? Esse é o hábito de que este ticket trata.
