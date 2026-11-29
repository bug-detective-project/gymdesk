# GD-102: A catraca mostra verde para um pacote sem visitas

| Campo | Valor |
| --- | --- |
| Projeto | GymDesk (GD) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Alta |
| Relator | Nadia Brooks (Líder da recepção) |
| Trilha | Front-end |
| Versão afetada | 1.0 |
| Componente | Client (check-in) |
| Rótulos | `check-in`, `packs` |
| Sprint | GD Sprint 14 |
| Criado em | 2 dez. 2026 07:10 |

## Descrição

O Luis Herrera usou a última visita do pacote de 10 na semana passada. Hoje de manhã ele passou a etiqueta e a tela respondeu **Allowed**, em verde, com um botão **Check in**. Eu apertei e veio uma caixa vermelha de erro dizendo que ele não tem visitas. Ele ficou parado na catraca o tempo todo, e não gostou nada.

Os alunos de plano mensal e anual parecem normais. Parece ser só com os pacotes, e só quando não sobra nada.

## Passos para reproduzir

1. Abra o GymDesk com **Denver LoDo** escolhida no topo. Fique em **Check-in**.
2. Digite `Luis` na busca e aperte **Look up**: aparece a resposta do **Luis Herrera**.

O que o servidor sabe dele:

```sh
curl -s "localhost:3001/api/checkins/lookup?q=luis" | grep -o '"visitsLeft":[0-9a-z]*'
```

A resposta é `"visitsLeft":0`.

## Resultado esperado

- Uma resposta vermelha: **Denied**, "10-Visit Pack · no visits left", com **Sell a new pack** e sem o botão **Check in**.

## Resultado obtido

- Uma resposta verde, **Allowed**, com um botão **Check in** que depois falha.

## Critérios de aceite

- [ ] Um pacote com zero visitas é barrado na tela, antes de alguém apertar um botão.
- [ ] Quem já entrou hoje continua podendo voltar, mesmo com zero visitas (a visita do dia já foi paga).
- [ ] Alunos de plano mensal e anual (que não têm contagem de visitas) e pacotes com visitas continuam com a mesma resposta de antes.

## Ambiente

- GymDesk 1.0
- Qualquer navegador

## Atividade

**Carmen Ellis** · 2 dez. 2026 08:30
> O servidor recusa, e está certo: ninguém entrou de graça. Mas a recepção não deveria descobrir por um erro.
