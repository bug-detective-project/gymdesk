# Code review: GD-201, o conserto que parou na primeira cópia

A matrícula tinha sido consertada; a mesma regra morava em mais dois lugares. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que o bug aconteceu

- O preço do anual estava escrito três vezes, uma por rota que precisava dele.
- Quando a matrícula foi pega cobrando errado, o conserto levou ela para `priceLines` e `annualPriceCents`. A troca de plano e a renovação ficaram com as suas cópias, com o erro antigo: o desconto tirado de um mês só.
- Nada ligava as três, então nada falhava quando elas discordavam.

## Por que o conserto de referência está certo

- Ele tira as cópias em vez de corrigir cada uma. Há uma função que sabe quanto custa o anual, e três lugares que a chamam.
- O crédito pelos dias já pagos é uma linha à parte, somada por cima, então a troca de plano mantém a regra dela sem repetir o preço.
- O teste de regressão faz a mesma pergunta às três rotas e espera a mesma resposta: se uma quarta cópia aparecer um dia, o teste que compara já está lá.

## Compare com o seu conserto

- Você trocou as duas linhas `Math.round(...)` por `12 * ...`? Os valores ficam certos, e a regra continua escrita três vezes: foi assim que este bug voltou.
- Você consertou só a renovação, a que a Chloé pegou? A troca de plano do Marcus continua errada.
- Você mudou o `annualPriceCents`? Era o único lugar certo; a matrícula e os cartões dos planos quebrariam.
- Você procurou outros lugares que calculam preço de plano (o seed, o resumo do Billing)? Bom hábito: fechar a classe de um bug é procurar os irmãos dele.
