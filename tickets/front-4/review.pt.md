# Code review: GD-104, um aluno, duas cópias

Uma migração para o Redux Toolkit que para no meio deixa o mesmo dado em dois lugares. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que o bug aconteceu

- A lista de alunos foi escrita em 2021 com Redux clássico: `state.members.list` (um objeto por id, apesar do nome) e `state.members.ids` para a ordem.
- As ações novas da ficha vieram em 2025 como uma fatia do Toolkit, com a sua própria cópia do aluno.
- Nada liga as duas cópias, a não ser que alguém despache o `MEMBER_CHANGED` clássico. O Billing despacha; a ficha, não.

## Por que o conserto de referência está certo

- Ele usa a porta que o reducer antigo já tem: o `MEMBER_CHANGED` troca exatamente um aluno, com o que o servidor respondeu.
- Uma linha no `change` cobre todas as ações da ficha, as de hoje e a próxima.
- Nenhuma requisição nova: a lista continua a carregada no começo, mantida em dia, como o card pede.

## Compare com o seu conserto

- Você chamou `fetchMembers()` depois de cada mudança? A lista fica certa, custa uma requisição, e ainda recarrega os planos (essa função faz mais do que o nome diz).
- Você fez a lista ler a fatia da ficha? A lista mostra 80 alunos e a fatia conhece um.
- Você gravou o aluno em `state.members` a partir de um reducer da fatia? Funciona, e a fatia passa a conhecer o formato de um reducer que não é dela.
- Você levou a lista inteira para o Toolkit? É a direção certa um dia, e é uma mudança muito maior do que este ticket.
