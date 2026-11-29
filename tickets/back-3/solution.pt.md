# Solução: Uma função chamada get não grava

**Causa.** O `getPlan(memberId)` em `server/src/services/plans.js` lê o plano do aluno e, quando esse plano está arquivado, também roda `update members set plan_id = <primeiro plano mensal à venda>` e devolve o plano novo. O `loadProfile` chama essa função toda vez que uma ficha é aberta.

## Passo a passo

1. **Reproduza.** Os três `curl` do card: Founders Monthly, depois uma leitura da ficha, depois Monthly Unlimited.
2. **Siga a ficha.** `GET /api/members/:id` → `loadProfile` (`services/members.js`) → `getPlan(row.id)`.
3. **Leia o `getPlan`.** O bloco `if (plan && plan.archived_at)` atualiza o aluno.
4. **Faça dele uma leitura:**

   ```js
   /** The plan a member has, on sale or not. */
   export async function getPlan(memberId) {
     const knex = getKnex();
     return knex('plans').join('members', 'members.plan_id', 'plans.id').where('members.id', memberId).first('plans.*');
   }
   ```

5. **Responda ao Tom.** Os alunos trocados assim estão no Monthly Unlimited com pagamentos de um plano arquivado antes. No seu workspace, `npm run db:reset` devolve a rede de exemplo; em produção o reparo seria um passo à parte, revisado.

A referência também acrescenta um teste de regressão, `server/src/services/getPlanReadOnly.test.js`: o `getPlan` devolve um plano arquivado, não mexe nos alunos nem nos planos, e a ficha aberta duas vezes continua dizendo Founders Monthly a 2900.

Depois rode `npm test`, abra a ficha de novo e mova o card para **In QA**.
