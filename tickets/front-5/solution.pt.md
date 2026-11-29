# Solução: Uma fatia, a mesma interface

**Meta.** O módulo de planos da store é a última parte clássica de que as telas novas dependem: quatro arquivos em `client/src/redux/` que a tela Plans, a troca de plano e o filtro de Members importam. A refatoração mantém todos os nomes que eles usam e muda só o jeito como o módulo é escrito.

## Passo a passo

1. **Liste a interface.** O `planActions.js` exporta `loadPlans`, `savePlan`, `archivePlan`, `restorePlan`; o `selectors/plans.js` exporta `selectAllPlans`, `selectPlansOnSale`, `selectArchivedPlans`, `selectPlansStatus`, `selectPlansError`. O estado é `{ items, status, error }`.
2. **Escreva o `client/src/store/plansSlice.ts`.**
   - Um `createAsyncThunk` por requisição (`/api/plans?archived=1`, `POST /api/plans` ou `PUT /api/plans/:id`, `POST /api/plans/:id/archive` e `/restore`), cada um pegando o erro com `rejectWithValue(refusalOf(error))`. Isso mantém o contrato do `PlansPage.jsx`: um salvamento recusado devolve uma ação com `error` preenchido e a recusa no `payload`.
   - `createSlice({ name: 'plans', initialState, reducers: {}, extraReducers })`, em que o pending, o fulfilled e o rejected do `loadPlans` preenchem `status` e `error`, e as três mudanças fazem `put` do plano que o servidor respondeu por cima do que tem o mesmo id.
   - Os seletores: `selectAllPlans` lê `state.plans.items`; `selectPlansOnSale` e `selectArchivedPlans` são `createSelector` sobre ele.
3. **Ligue.** `plans: plansReducer` no `combineReducers` de `client/src/store/index.ts`; `plans` fora de `client/src/redux/reducers/index.js`.
4. **Mude os imports** de `PlansPage.jsx`, `ChangePlan.tsx`, `MembersPage.tsx`, `memberProfileSlice.ts` e `memberActions.js` para `store/plansSlice`. Nada mais neles muda; o `PlansPage.jsx` continua com a classe e o `connect`.
5. **Apague** `planTypes.js`, `planActions.js`, `reducers/plans.js` e `selectors/plans.js`.

A referência também acrescenta um teste de regressão, `client/src/store/plansSliceApi.test.ts`, escrito contra a fatia: carregar, um carregamento que falha, um salvamento que troca um plano, uma recusa, arquivar e restaurar.

Depois rode `npm test` (todos os testes da tela Plans precisam continuar passando), teste a tela e mova o card para **In QA**.
