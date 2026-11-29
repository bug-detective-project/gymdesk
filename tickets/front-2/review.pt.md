# Code review: GD-102, zero é um número

"Sem limite" e "nada sobrando" estavam escritos do mesmo jeito: "falso". Aqui está a abordagem de referência, para você comparar com a sua.

## Por que o bug aconteceu

- A tela de check-in é de 2025 e bem tipada, menos um campo: o `visitsLeft` veio do tipo `Member` compartilhado de 2023, em que todo campo é opcional e este é `any`.
- Com `any`, `facts.visitsLeft ? ... : ...` compila. O JavaScript então trata `0` como `null`.
- O servidor tem a sua própria cópia das regras e recusou a entrada, por isso ninguém entrou de graça, e por isso o bug parecia um "erro do servidor".

## Por que o conserto de referência está certo

- As regras são escolhidas pelo que o plano é, `plan.kind`, que é o que o negócio quer dizer: pacote conta visitas, os outros planos não.
- `visitsLeft: number | null` diz no tipo que nulo e zero são coisas diferentes. Um próximo `if (!visitsLeft)` ainda é possível, mas o tipo agora diz a quem lê quais valores existem.
- O `packVerdict` mantém a regra de voltar no mesmo dia, então um day pass que entrou às 7 da manhã ainda volta ao meio-dia.

## Compare com o seu conserto

- Você escreveu `facts.visitsLeft !== null ? pack : dues`? Funciona hoje, e ainda decide por um contador em vez de pelo plano.
- Você transformou o zero em resposta vermelha dentro do `duesVerdict`? Então quem já entrou hoje com o pacote esgotado é barrado ao meio-dia.
- Você manteve o `any` e só consertou o ramo? O bug sumiu, e o que deixou ele entrar continua lá.
- Você mudou o servidor? Ele já estava certo.
