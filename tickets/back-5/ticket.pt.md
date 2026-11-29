# GD-205: Desde a atualização do validate.js, nomes em branco são aceitos

| Campo | Valor |
| --- | --- |
| Projeto | GymDesk (GD) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Média |
| Relator | Carmen Ellis (Gerente de operações) |
| Trilha | Back-end |
| Versão afetada | 1.0 |
| Componente | Server (validação) |
| Rótulos | `validation`, `dependencies`, `upgrade` |
| Sprint | GD Sprint 14 |
| Criado em | 2 dez. 2026 09:30 |

## Descrição

No mês passado a gente atualizou o **validate.js**, a biblioteca com que o servidor confere todos os formulários, da **0.11.1** para a **0.13.1**. Os testes passaram e ninguém viu nada mudar.

Desde então, a recepção consegue salvar alunos com o sobrenome só de espaços, e eu achei um plano sem descrição nenhuma. Antes da atualização o formulário dizia "Enter the last name" e recusava. Um campo que nem vem continua sendo recusado; um campo que vem, mas vazio ou só com espaços, passa.

## Passos para reproduzir

```sh
curl -s -X POST localhost:3001/api/members -H 'Content-Type: application/json' \
  -d '{"firstName": "Jordan", "lastName": "   ", "email": "jordan.reyes@example.com", "homeLocationId": 1, "planId": 1, "method": "card"}'
curl -s -X POST localhost:3001/api/plans -H 'Content-Type: application/json' \
  -d '{"name": "Weekend Monthly", "kind": "monthly", "priceCents": 2900, "description": ""}'
```

Nas telas: **Add member** com espaços em **Last name**; **Edit contact** numa ficha com o **First name** apagado; **New plan** sem descrição.

## Resultado esperado

- `422`, com a mensagem no campo: "Enter the last name", "Enter a description: it is what the desk reads to the member".

## Resultado obtido

- `201`: o aluno e o plano são criados.

## O que mudou na biblioteca

Do changelog do validate.js, versão **0.12.0** (outubro de 2017), resumido: o validador `presence` deixou de recusar valores vazios por padrão. Um valor que está presente mas vazio (texto vazio, texto só com espaços, array ou objeto vazio) agora passa em `presence: true`. Para recusar valores vazios como antes, passe a opção `allowEmpty: false`: `presence: { allowEmpty: false }`.

O próprio código da biblioteca diz o mesmo: procure `allowEmpty` em `node_modules/validate.js/validate.js`.

## Critérios de aceite

- [ ] Todo texto obrigatório do servidor volta a ser recusado quando está vazio ou só com espaços: os nomes e o e-mail de um aluno e de um contato, o nome e a descrição de um plano, e os outros textos obrigatórios dos formulários.
- [ ] Um campo ausente continua recusado, com a mesma mensagem de um vazio.
- [ ] O validate.js continua na 0.13.1: o conserto está no jeito como o projeto usa a biblioteca, não em voltar para a versão antiga.

## Ambiente

- GymDesk 1.0
- validate.js 0.13.1 (atualizado da 0.11.1)

## Atividade

**Tom Brennan** · 2 dez. 2026 10:05
> Voltar para a versão antiga não é opção, a atualização teve motivo. Façam o nosso código funcionar com a nova.
