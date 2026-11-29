# Code review: GD-203, o efeito colateral atrás de um nome simpático

O `getPlan` parecia uma consulta e se comportava como uma migração. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que o bug aconteceu

- Alguém decidiu que "um aluno não deveria estar num plano que não vendemos" e pôs essa regra onde o plano era lido, para ela rodar "em todo lugar".
- A regra está errada para o negócio (os fundadores mantêm o plano de propósito), e o lugar está errado para qualquer regra: uma leitura que grava roda toda vez que alguém olha.
- A lista usa outra consulta, então a primeira olhada na lista estava certa, e o bug parecia vir do nada.

## Por que o conserto de referência está certo

- O `getPlan` faz o que o nome diz, e nada mais. Chamar duas vezes, ou cem, não muda nada.
- Plano arquivado continua um estado normal do aluno. Trocar de plano continua sendo trabalho do `POST /api/members/:id/plan`, com a cotação e o pagamento.
- O teste de regressão confere o banco antes e depois, não só a resposta: é assim que se pega uma leitura que grava.

## Compare com o seu conserto

- Você fez a tela da ficha mostrar o plano da lista? A tela parece certa e o banco continua mudando a cada visita.
- Você pulou o update só para os planos "Founders"? O próximo plano arquivado com alunos tem o mesmo problema.
- Você manteve o update mas passou a chamar o `getPlan` menos vezes? Menos alunos são trocados, e a função continua mentindo sobre o que faz.
- Você renomeou a função? Melhor do que mentir, e a gravação continua não pertencendo à leitura da ficha.
