# Code review: GD-204, uma junção que multiplica

Uma junção responde "para cada linha daqui, todas as linhas correspondentes de lá". Contar depois dela conta os pares. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que o bug aconteceu

- Em algum momento o relatório precisou de algo dos pagamentos, e a junção ficou depois que a necessidade foi embora.
- O `count(*)` depois da junção conta pares visita-pagamento, e conta linhas de check-in, não visitas.
- O comentário "counts every check-in" parecia descrever a regra. Descrevia o bug. O `catch` do bloco por hora, algumas linhas abaixo, esconde erros no mesmo arquivo: nenhum dos dois ajudou alguém a ver isso.

## Por que o conserto de referência está certo

- Ele conta exatamente a definição que a tela mostra: alunos distintos por dia.
- Tirar a junção tira a multiplicação na origem, em vez de compensar depois.
- Os dias, o total e o CSV saem da mesma contagem, então não podem discordar.

## Compare com o seu conserto

- Você manteve a junção e acrescentou `distinct`? Funciona, e a próxima pessoa que acrescentar uma coluna a essa consulta traz o bug de volta. Uma junção que a consulta não usa é risco sem benefício.
- Você dividiu pelo número de pagamentos? Os números ficam certos para o Luis e continuam errados para quem entrou duas vezes.
- Você consertou o total e deixou as barras por dia? O card pede que os três concordem.
- Você contou `distinct (member_id, loc_id, day)` no total? Então quem foi a duas academias conta duas vezes no total; a tela diz uma.
