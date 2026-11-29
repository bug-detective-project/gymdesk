# Solução: Contar à lista antiga o que a ficha nova mudou

**Causa.** O aluno mora em dois lugares da store. A lista de Members lê `state.members` (Redux clássico, `client/src/redux/reducers/members.js`); a ficha lê `state.memberProfile` (uma fatia do Redux Toolkit, `client/src/store/memberProfileSlice.ts`). Os thunks da ficha atualizam só a fatia deles, então a lista fica com o aluno como foi carregado.

## Passo a passo

1. **Reproduza.** Troque o Marcus Bell para Annual Unlimited na ficha e volte para Members pelo menu: o plano antigo.
2. **Ache o que a lista lê.** O `MembersPage.tsx` usa `useSelector((state) => state.members)`; a lista é carregada uma vez pelo `fetchMembers`.
3. **Ache como a lista pode mudar.** O reducer trata `MEMBER_CHANGED`, que troca um aluno em `list`. O `recordPayment` despacha essa ação; é por isso que o Billing funciona.
4. **Despache a ação a partir da ficha** em `memberProfileSlice.ts`, dentro do `change`:

   ```ts
   import { memberChanged } from '../redux/actions/memberActions';

   const answer = await request<Changed>(path(input), { method, body });
   dispatch(memberChanged(answer.member));
   ```

   Todo thunk feito pelo `change` (plano, congelamento, cancelamento, contato) agora atualiza as duas partes da store.

A referência também acrescenta um teste de regressão, `client/src/store/profileFollowsList.test.ts`: um plano novo, um congelamento e um cancelamento chegam à lista na store, e a tela Members mostra o plano novo sem perguntar de novo ao servidor.

Depois rode `npm test`, teste as telas de novo e mova o card para **In QA**.
