# Solução: Reparar as linhas, depois fechar a porta

**Causa.** `plans.kind` é texto livre, e nada no caminho de entrada normaliza: o `checkPlan` (`server/src/routes/plans.js`) só confere que um tipo foi enviado, e o `savePlan` (`server/src/services/plans.js`) grava como veio. As regras de preço comparam com `'annual'`, então os três planos antigos, digitados `Annual`, `yearly` e `ANNUAL `, são cobrados como mensais. Consertar só o código deixaria essas três linhas erradas; consertar só as linhas deixaria a próxima entrar.

## Passo a passo

1. **Reproduza.** O `psql` do card mostra as três grafias; a cotação de renovação de um aluno do Founders Annual é de um mês.
2. **Leia o tipo do jeito que as pessoas digitam.** `server/src/services/kinds.js`:

   ```js
   export const KINDS = ['monthly', 'annual', 'pack'];
   const SYNONYMS = { yearly: 'annual' };

   export function normalizeKind(text) {
     if (typeof text !== 'string') {
       return null;
     }
     const folded = text.trim().toLowerCase();
     const kind = SYNONYMS[folded] ?? folded;
     return KINDS.includes(kind) ? kind : null;
   }
   ```

   Use no `checkPlan` (`null` → `fields.kind = 'Choose monthly, annual or visit pack'`), na verificação de que um plano com alunos mantém o tipo, e no `savePlan`.
3. **Repare as linhas e feche a coluna**, numa migração nova, `server/src/migrations/20261120120000_plan_kinds.js`:

   ```js
   export async function up(knex) {
     await knex.raw(`update plans set kind = lower(btrim(kind)) where kind <> lower(btrim(kind))`);
     await knex.raw(`update plans set kind = 'annual' where kind = 'yearly'`);
     await knex.raw(`alter table plans add constraint plans_kind_check check (kind in ('monthly', 'annual', 'pack'))`);
   }
   ```

   com um `down` que tira a restrição. O `npm run db:migrate` aplica nos dados que você tem.
4. **Conserte os dados de exemplo.** O `server/src/seed/plans.js` grava os três planos antigos como `annual`; sem isso, o `npm run db:reset` pararia na restrição nova.

A referência também acrescenta um teste de regressão, `server/src/planKindsRepair.test.js`: a migração repara as grafias e depois recusa outras, a rede de exemplo tem três tipos, a renovação de um anual antigo cobre um ano, a API lê `Yearly` como anual e recusa `weekly`, e o `normalizeKind` normaliza o que deve.

Depois rode `npm run db:migrate` e `npm test`, olhe **Plans** e **Billing** de novo e mova o card para **In QA**.
