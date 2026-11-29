# GD-202: Os planos anuais antigos renovam como se fossem mensais

| Campo | Valor |
| --- | --- |
| Projeto | GymDesk (GD) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Alta |
| Relator | Carmen Ellis (Gerente de operações) |
| Trilha | Back-end |
| Versão afetada | 1.0 |
| Componente | Server (planos, cobrança), banco de dados |
| Rótulos | `plans`, `billing`, `data` |
| Sprint | GD Sprint 14 |
| Criado em | 1 dez. 2026 14:10 |

## Descrição

Ainda temos alunos em três planos anuais que não vendemos mais: **Founders Annual**, **Corporate Annual** e **Family Annual**. Quando um deles vem renovar, o Billing pede **um mês** e anda a data de pago até em um mês, como se o plano fosse mensal. Os cartões deles no fim de **Plans** também mostram um preço por mês em vez do preço do ano.

Olhei os planos no banco. Esses três foram digitados à mão anos atrás, antes de o formulário ter uma lista para escolher:

| Plano | O que `kind` guarda | O que quer dizer |
| --- | --- | --- |
| Founders Annual | `Annual` | anual |
| Corporate Annual | `yearly` | anual |
| Family Annual | `ANNUAL ` (com um espaço no fim) | anual |

Os outros planos dizem `monthly`, `annual` ou `pack`, e funcionam. Nada impede que um plano novo seja gravado amanhã com uma quarta grafia.

## Passos para reproduzir

```sh
psql "$DATABASE_URL" -c "select name, '[' || kind || ']' as kind from plans order by id"
curl -s "localhost:3001/api/payments/renewal-quote?memberId=<um aluno do Founders Annual>"
```

Os alunos de cada plano estão em `curl -s localhost:3001/api/members`. Nas telas: os cartões arquivados no fim de **Plans**, e **Record payment** de um deles no **Billing**.

## Resultado esperado

- Todo plano é `monthly`, `annual` ou `pack`, e a renovação dos três planos antigos paga doze meses com o desconto deles.

## Resultado obtido

- Os três planos antigos continuam com as grafias acima, e a renovação deles é de um mês.

## Critérios de aceite

- [ ] Os planos que já estão no banco são reparados: depois do `npm run db:migrate`, todo plano é `monthly`, `annual` ou `pack`, sem perder nada (`yearly` é `annual`).
- [ ] Um plano não pode mais ser gravado com outro tipo: o que o formulário mandar ou é lido como um dos três (`Yearly` → `annual`) ou é recusado com uma mensagem no campo.
- [ ] A renovação de um aluno de cada plano antigo paga mais um ano.
- [ ] O `npm run db:reset` continua funcionando e traz a rede de exemplo com os três tipos.

## Ambiente

- GymDesk 1.0
- PostgreSQL 17

## Atividade

**Tom Brennan** · 1 dez. 2026 15:00
> Consertem o código para não acontecer de novo, e consertem os registros que já temos. Um sem o outro é meio conserto.
