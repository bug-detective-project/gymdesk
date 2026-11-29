# GD-104: A lista de alunos continua com o plano antigo depois de uma troca na ficha

| Campo | Valor |
| --- | --- |
| Projeto | GymDesk (GD) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Média |
| Relator | Carmen Ellis (Gerente de operações) |
| Trilha | Front-end |
| Versão afetada | 1.0 |
| Componente | Client (alunos, ficha) |
| Rótulos | `members`, `profile`, `state` |
| Sprint | GD Sprint 14 |
| Criado em | 2 dez. 2026 11:15 |

## Descrição

Ontem eu passei o Marcus Bell do Monthly Unlimited para o plano anual, na ficha dele. A ficha mostrou o plano novo e o pagamento na hora. Depois voltei para **Members** pelo menu, e a linha dele ainda dizia **Monthly Unlimited**, com o vencimento antigo. Quase cobrei dele de novo.

Se eu recarrego a página, a lista fica certa. O mesmo acontece com um congelamento que começa hoje: a ficha diz congelado, a lista ainda diz Active.

## Passos para reproduzir

1. Abra o GymDesk e vá em **Members**. A linha do Marcus Bell diz **Monthly Unlimited**.
2. Clique em **Marcus Bell** e depois em **Change plan**. Escolha **Annual Unlimited** e confirme com **Change plan**.
3. Clique em **Members** no menu da esquerda (sem recarregar a página).

Para ver que o servidor tem a mudança:

```sh
curl -s localhost:3001/api/members | grep -o '"firstName":"Marcus"[^}]*}[^}]*}'
```

## Resultado esperado

- A linha do Marcus Bell diz **Annual Unlimited**, com o próximo vencimento do plano anual.

## Resultado obtido

- A linha continua dizendo **Monthly Unlimited**, até a página ser recarregada.

## Critérios de aceite

- [ ] Depois de uma troca de plano, um congelamento ou um cancelamento na ficha, a lista de Members mostra a mudança sem recarregar.
- [ ] A lista não é buscada de novo no servidor para isso: ela é carregada uma vez e mantida em dia.
- [ ] A própria ficha continua mostrando a mudança na hora, como hoje.

## Ambiente

- GymDesk 1.0
- Qualquer navegador

## Atividade

**Nadia Brooks** · 2 dez. 2026 12:02
> Com pagamento também? Não, quando registro um pagamento no Billing a lista acompanha. É só o que a gente muda na ficha.
