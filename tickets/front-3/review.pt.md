# Code review: GD-103, uma função lembra da renderização em que nasceu

Toda função que um componente React cria enxerga os valores daquela renderização, e só esses. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que o bug aconteceu

- O leitor é um teclado, então a tela escuta `keydown` no documento inteiro. Acrescentar um ouvinte a cada renderização perderia teclas entre tirar e pôr, então o hook registra uma vez.
- Registrado uma vez, o ouvinte guarda o primeiro `onScan` que recebeu, e por ele o primeiro `entered`.
- O `entered` calculava o próximo contador a partir de `loaded`, um valor capturado quando ele foi criado. Chamado de novo e de novo pelo mesmo fechamento velho, gravava o mesmo número de novo e de novo.
- Reabrir a tela busca o contador no servidor, por isso ele parecia certo "depois de um tempo".

## Por que o conserto de referência está certo

- `setLoaded((value) => ...)` pede ao React o estado como ele está agora. Não importa qual renderização criou o `move`: duas chamadas somam dois.
- A ref no `useScanner` é o jeito comum de manter um ouvinte só e ainda chamar o retorno mais novo: o ouvinte lê `latestRef.current` quando a etiqueta chega, não quando foi acrescentado.
- Cada metade sozinha ajuda; as duas juntas tiram os valores velhos do caminho por completo.

## Compare com o seu conserto

- Você pôs `onScan` nas dependências do efeito do `useScanner`? Ele registra o ouvinte de novo a cada renderização da tela, e uma etiqueta digitada durante uma renderização pode perder caracteres.
- Você só trocou o `move` pela atualização com função? O contador fica certo; o ouvinte continua chamando um `onScan` velho, com um `today` velho e unidades velhas.
- Você pediu o contador ao servidor depois de cada entrada? Fica certo, mais lento, e pinta por cima do contador enquanto um segundo aluno está entrando.
- Você tirou o `eslint-disable` e deixou o linter guiar? Bom instinto: aquele comentário escondia exatamente isso.
