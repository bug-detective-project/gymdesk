# Code review: GD-202, consertar o código não conserta os dados

Um bug que gravou dados errados deixa esses dados para trás depois que o bug vai embora. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que o bug aconteceu

- Em 2021 o tipo do plano era digitado numa caixa de texto, e os três planos anuais daquela época foram digitados de três jeitos.
- Depois o formulário ganhou uma lista, e um comentário disse "kind always comes lowercase from the form". A API nunca garantiu isso, e as linhas antigas nunca foram limpas.
- Toda regra de preço pergunta `kind === 'annual'`. Para esses três planos a resposta é não, então eles são cobrados como mensais.

## Por que o conserto de referência está certo

- A migração repara exatamente as linhas que precisam, mantém o significado delas (`yearly` é `annual`) e roda uma vez, em todo banco, pelo `npm run db:migrate`.
- A restrição `CHECK` faz o próprio banco recusar uma quarta grafia, seja quem for que grave: a API, um script, alguém no `psql`.
- O `normalizeKind` mantém a API tolerante na porta (` Annual ` serve) e rígida por dentro (só três valores chegam à tabela).

## Compare com o seu conserto

- Você só normalizou no código (`kind.toLowerCase() === 'annual'` nos preços)? Os três planos voltam a funcionar e os dados continuam sujos; a próxima consulta que esquecer de normalizar quebra de novo.
- Você só rodou um `update` à mão no seu `psql`? O seu banco ficou certo; o dos outros, não. Uma migração é como um reparo chega a todo banco.
- Você acrescentou a restrição sem o reparo antes? A migração falha nas linhas que ela recusaria.
- Você recusou `Yearly` com 422 em vez de ler como anual? É uma escolha válida; o card aceita as duas. Só garanta que as linhas antigas foram reparadas, não recusadas.
- Você esqueceu o seed? O `npm run db:reset` pararia na sua restrição.
