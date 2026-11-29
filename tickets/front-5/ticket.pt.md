# GD-105: Levar o módulo de planos da store para o Redux Toolkit

| Campo | Valor |
| --- | --- |
| Projeto | GymDesk (GD) |
| Tipo | História |
| Status | To Do |
| Prioridade | Baixa |
| Relator | Tom Brennan (Dono da rede) |
| Trilha | Front-end |
| Versão afetada | 1.0 |
| Componente | Client (store, planos) |
| Rótulos | `refactor`, `redux`, `plans` |
| Sprint | GD Sprint 14 |
| Criado em | 1 dez. 2026 16:00 |

## Descrição

Há dois anos a gente decidiu que a store do GymDesk vai para o Redux Toolkit, um módulo de cada vez. O check-in e as partes novas da ficha já são fatias. Os planos ainda estão escritos do jeito clássico: constantes de tipo de ação, thunks com `.then`, um reducer com `switch` e seletores feitos à mão, espalhados em quatro arquivos dentro de `client/src/redux/`.

As telas que usam os planos (a tela Plans, a troca de plano na ficha, o filtro da lista de Members) funcionam bem e precisam continuar funcionando exatamente como hoje. Não é para mudar as telas: a tela Plans continua uma classe ligada com `connect`. Só o módulo da store muda.

## O que fazer

- Escrever o módulo de planos como uma fatia do Redux Toolkit em `client/src/store/plansSlice.ts`: a fatia chamada `plans`, feita com `createSlice`, com o mesmo carregar, salvar, arquivar e restaurar de planos, e os mesmos seletores.
- Apontar a store e os arquivos que usam os planos para a fatia. As linhas que importam o módulo podem mudar; nada mais nas telas deveria precisar mudar.
- Apagar os arquivos clássicos: `client/src/redux/constants/planTypes.js`, `client/src/redux/actions/planActions.js`, `client/src/redux/reducers/plans.js` e `client/src/redux/selectors/plans.js`.

## Critérios de aceite

- [ ] `client/src/store/plansSlice.ts` existe e cria a fatia `plans` com `createSlice`.
- [ ] Os quatro arquivos clássicos dos planos não existem mais.
- [ ] `client/src/pages/Plans/PlansPage.jsx` continua um componente de classe ligado com `connect`.
- [ ] A tela Plans se comporta como antes: lista os planos à venda e os arquivados, cria e edita um plano (e mostra a recusa do servidor embaixo do campo), arquiva depois de perguntar e restaura.
- [ ] Os testes do projeto continuam passando (`npm test`).

## Ambiente

- GymDesk 1.0

## Atividade

**Carmen Ellis** · 1 dez. 2026 16:20
> Por mim tudo bem, desde que eu não perceba. Eu uso a tela Plans toda semana.
