# GD-204: O relatório de frequência conta algumas visitas duas vezes

| Campo | Valor |
| --- | --- |
| Projeto | GymDesk (GD) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Média |
| Relator | Carmen Ellis (Gerente de operações) |
| Trilha | Back-end |
| Versão afetada | 1.0 |
| Componente | Server (relatórios) |
| Rótulos | `reports`, `attendance` |
| Sprint | GD Sprint 14 |
| Criado em | 3 dez. 2026 08:45 |

## Descrição

Toda segunda-feira eu mando ao Tom a frequência da semana, tirada de **Reports**. Uma visita é um aluno numa academia num dia, não importa quantas vezes ele passe pela catraca: é o que a própria tela diz embaixo de "Visits by day".

Esta semana conferi alguns alunos à mão, e o relatório conta alguns deles duas vezes no mesmo dia. O Luis Herrera comprou um pacote novo ontem, pagou o serviço de toalha no mesmo dia, entrou uma vez, e o relatório tem ele duas vezes. Os alunos que saem para almoçar e voltam também parecem contar em dobro.

A tabela **By location** parece certa. O total e as barras por dia, não.

## Passos para reproduzir

1. Venda dois pacotes ao Luis Herrera hoje no **Billing** (ou com o `curl` abaixo) e faça o check-in dele uma vez em **Check-in**.
2. Abra **Reports**, 7 dias, e olhe a barra de hoje antes e depois.

```sh
curl -s "localhost:3001/api/reports/attendance?days=7" | grep -o '"byDay":\[[^]]*\]'
curl -s -X POST localhost:3001/api/payments -H 'Content-Type: application/json' -d '{"memberId": <id do Luis>, "method": "card", "paidOn": "<hoje>"}'
# duas vezes, depois
curl -s -X POST localhost:3001/api/checkins -H 'Content-Type: application/json' -d '{"memberId": <id do Luis>, "locationId": 1}'
```

## Resultado esperado

- Hoje sobe **1**: o Luis entrou uma vez.

## Resultado obtido

- Hoje sobe **2**.

## Critérios de aceite

- [ ] Um aluno conta uma vez por dia numa academia, não importa o que pagou no período nem quantas vezes fez check-in.
- [ ] Um aluno que treinou em duas academias no mesmo dia conta nas duas academias e uma vez no total.
- [ ] O total, as barras por dia e o CSV do **Export** concordam entre si.

## Ambiente

- GymDesk 1.0

## Atividade

**Tom Brennan** · 3 dez. 2026 09:10
> Eu usei esses números para decidir o horário de Boulder. Vamos acertar antes de eu decidir qualquer outra coisa.
