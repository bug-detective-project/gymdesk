# GD-101: A busca de alunos não acha o aluno pela etiqueta

| Campo | Valor |
| --- | --- |
| Projeto | GymDesk (GD) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Média |
| Relator | Nadia Brooks (Líder da recepção) |
| Trilha | Front-end |
| Versão afetada | 1.0 |
| Componente | Client (lista de alunos) |
| Rótulos | `members`, `search` |
| Sprint | GD Sprint 14 |
| Criado em | 1 dez. 2026 08:20 |

## Descrição

Quando um aluno esquece o cartão em casa, ele diz o número impresso na etiqueta e a gente procura na tela **Members**. A caixa de busca até diz "Name, email or key tag". Ela acha pelo nome e pelo e-mail, mas pela etiqueta não acha ninguém: a lista simplesmente esvazia.

Isso já foi reportado e marcado como consertado no meio do ano. Na tela que a gente usa, não está consertado.

## Passos para reproduzir

1. Abra o GymDesk com **Denver LoDo** escolhida no topo e vá em **Members**.
2. Digite `TG-204817` (a etiqueta do Marcus Bell) na caixa de busca.

Ou peça a lista à API e procure a etiqueta:

```sh
curl -s localhost:3001/api/members | grep -o '"keyTag":"TG-204817"'
```

O servidor manda a etiqueta de cada aluno; a tela tem esse dado.

## Resultado esperado

- A lista mostra o **Marcus Bell**, e só ele.
- Parte da etiqueta também funciona: `204817` acha o aluno.

## Resultado obtido

- A lista fica vazia: "0 members".

## Critérios de aceite

- [ ] A busca de Members acha o aluno pela etiqueta inteira (`TG-204817`) e por parte dela (`204817`).
- [ ] A busca por nome e por e-mail continua funcionando, com acentos e apóstrofos ("angel" acha o Ángel Ramírez).
- [ ] A busca continua filtrando a lista junto com os filtros de situação e de plano.

## Ambiente

- GymDesk 1.0
- Qualquer navegador

## Atividade

**Carmen Ellis** · 1 dez. 2026 09:05
> Eu lembro desse. Alguém consertou a busca por etiqueta em julho e me mostrou funcionando. Não sei por que não está na nossa tela.
