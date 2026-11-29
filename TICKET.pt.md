# GD-201: Renovar o plano anual custa mais do que assinar

| Campo | Valor |
| --- | --- |
| Projeto | GymDesk (GD) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Alta |
| Relator | Carmen Ellis (Gerente de operações) |
| Trilha | Back-end |
| Versão afetada | 1.0 |
| Componente | Server (preços, cobrança) |
| Rótulos | `billing`, `annual-plan` |
| Sprint | GD Sprint 14 |
| Criado em | 1 dez. 2026 10:30 |

## Descrição

O nosso plano anual é doze meses do preço mensal com 15% de desconto: **US$ 499,80** no Annual Unlimited. É o que o cartão do plano diz e o que um aluno novo paga na matrícula.

A Chloé Martin veio renovar o dela e o Billing pediu **US$ 580,65**. Ela mostrou o cartaz na parede. Depois o Marcus Bell pediu para passar do mensal para o anual, e a cotação dele também veio mais alta do que deveria, mesmo com o crédito do dezembro que ele já tinha pago.

Quem se matricula hoje paga menos do que quem está com a gente há anos. A gente já consertou exatamente esse problema na matrícula, um tempo atrás.

## Passos para reproduzir

```sh
# o plano anual (id 2) na matrícula
curl -s "localhost:3001/api/members/quote?planId=2"
# Marcus Bell (pago até 31 de dezembro) passando para o anual
curl -s "localhost:3001/api/members/<id do Marcus>/plan-quote?planId=2"
# Chloé Martin renovando o anual
curl -s "localhost:3001/api/payments/renewal-quote?memberId=<id da Chloé>"
```

Os ids vêm de `curl -s localhost:3001/api/members`. Nas telas: **Add member** com o Annual Unlimited, **Change plan** na ficha do Marcus Bell, e **Record payment** da Chloé Martin no **Billing**.

## Resultado esperado

- Matrícula: **US$ 499,80** (12 × US$ 49,00 = US$ 588,00, menos 15% = US$ 88,20).
- Troca do Marcus em 3 de dezembro: **US$ 453,96** (US$ 499,80 menos um crédito de US$ 45,84 pelos dias de dezembro já pagos).
- Renovação da Chloé: **US$ 499,80**.

## Resultado obtido

- Matrícula: US$ 499,80. Marcus: US$ 534,81. Chloé: US$ 580,65.

## Critérios de aceite

- [ ] Matrícula, troca para o anual e renovação cobram doze meses com o desconto do plano: US$ 499,80 no Annual Unlimited.
- [ ] O crédito pelos dias já pagos não muda (US$ 45,84 para o Marcus em 3 de dezembro).
- [ ] A próxima mudança no preço do anual tem um lugar só para ser feita, para os três não poderem discordar de novo.

## Ambiente

- GymDesk 1.0
- `GYMDESK_TODAY=2026-12-03` para os valores acima

## Atividade

**Tom Brennan** · 1 dez. 2026 11:00
> Devolvam a diferença para quem renovou este ano. E, por favor, garantam que é a última vez.
