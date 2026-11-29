# Code review: GD-105, mudar o lado de dentro, manter o de fora

Uma refatoração é julgada pelo que não muda. Aqui está a abordagem de referência, para você comparar com a sua.

## O que fazia este módulo valer a mudança

- Quatro arquivos para uma ideia: as constantes de tipo, os thunks, o reducer e os seletores tinham de ser mantidos juntos à mão.
- Os thunks devolviam um objeto `{ error: true, payload }` feito à mão, imitando o que o `createAsyncThunk` dá de graça.
- Os seletores precisavam de um cache escrito à mão para a tela não ver um array novo a cada renderização.

## Por que a refatoração de referência está certa

- A interface não mudou: os mesmos nomes de thunks e seletores, o mesmo formato de estado, o mesmo contrato do salvamento recusado. As telas só mudaram de onde importam.
- `createAsyncThunk` com `rejectWithValue` é o contrato de que a tela Plans já dependia, agora entregue pela biblioteca em vez de imitado.
- O `createSelector` substitui o cache feito à mão; o `put` continua uma função pequena, usada pelas três mudanças.
- Os testes do projeto não mudaram. Essa é a prova de que o comportamento é o mesmo.

## Compare com a sua refatoração

- Você reescreveu o `PlansPage.jsx` com hooks? Talvez uma boa ideia um dia, e não neste ticket: o card mantém a tela como classe com `connect`, e quanto mais você muda, mais precisa provar.
- Você renomeou um thunk ou um seletor? Todo arquivo que importa precisa acompanhar, e um nome que ninguém mais importa é fácil de esquecer.
- Você manteve os arquivos clássicos "por via das dúvidas"? Dois módulos para o mesmo estado é como o GD-104 aconteceu.
- Você mudou um teste para ele passar? Então o comportamento mudou: devolva o teste e descubra o que se moveu.
