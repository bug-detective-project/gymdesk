# GD-203: Abrir a ficha de um fundador muda o aluno para um plano mais caro

| Campo | Valor |
| --- | --- |
| Projeto | GymDesk (GD) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Alta |
| Relator | Carmen Ellis (Gerente de operações) |
| Trilha | Back-end |
| Versão afetada | 1.0 |
| Componente | Server (alunos, planos) |
| Rótulos | `members`, `plans` |
| Sprint | GD Sprint 14 |
| Criado em | 2 dez. 2026 15:45 |

## Descrição

A Gloria Jensen é uma das nossas fundadoras: ela tem o **Founders Monthly**, US$ 29,00 por mês, um plano que paramos de vender em 2022 e que os fundadores mantêm para sempre. Hoje ela ligou porque a próxima cobrança dela diz **US$ 49,00**.

Procurei em **Members**: a linha dela dizia Founders Monthly. Abri a ficha para conferir, e lá estava **Monthly Unlimited**. Quando voltei para a lista, a linha também dizia Monthly Unlimited. Ninguém trocou o plano dela. Abrir a ficha trocou.

## Passos para reproduzir

1. Vá em **Members**, escolha **All locations** no topo e ache a **Gloria Jensen**: Founders Monthly.
2. Abra a ficha dela.
3. Volte para a lista.

Pela API:

```sh
curl -s localhost:3001/api/members | grep -o '"firstName":"Gloria"[^}]*}[^}]*}'
curl -s localhost:3001/api/members/<id da Gloria> > /dev/null
curl -s localhost:3001/api/members | grep -o '"firstName":"Gloria"[^}]*}[^}]*}'
```

O `npm run db:reset` devolve o plano dela.

## Resultado esperado

- A ficha e a lista dizem **Founders Monthly**, e o próximo pagamento é **US$ 29,00**, não importa quantas vezes a ficha seja aberta.

## Resultado obtido

- Na primeira vez que a ficha é aberta, ela vai para o **Monthly Unlimited** de vez, e o próximo pagamento passa a US$ 49,00.

## Critérios de aceite

- [ ] Abrir uma ficha, ou pedir a ficha à API, nunca muda o aluno nem o plano no banco.
- [ ] Um aluno de plano arquivado continua nele: a ficha mostra o plano, com o preço dele.
- [ ] Trocar o aluno de plano só acontece pelo **Change plan**, como hoje.

## Ambiente

- GymDesk 1.0

## Atividade

**Tom Brennan** · 2 dez. 2026 16:10
> Os fundadores são a razão de esta rede existir. Achem todos os que foram trocados e me digam quantos são.
