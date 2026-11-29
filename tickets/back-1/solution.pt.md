# Solução: Um preço só para o plano anual

**Causa.** O `server/src/services/pricing.js` calcula o preço do anual três vezes. O `firstPayment` (matrícula) usa o `priceLines`, que tira o desconto dos doze meses pelo `annualPriceCents`. O `changePlan` e o `renewal` montam cada um as suas linhas do anual e tiram o desconto de **um** mês: `-Math.round((price_cents * discount_percent) / 100)`, US$ 7,35 em vez de US$ 88,20.

## Passo a passo

1. **Reproduza.** Os três `curl` do card: 49980, 53481 e 58065.
2. **Siga as rotas.** `GET /api/members/quote` chama o `firstPayment`; `GET /api/members/:id/plan-quote` passa pelo `services/members.js` até o `changePlan`; `GET /api/payments/renewal-quote` chama o `renewal`. Os três estão em `pricing.js`.
3. **Compare.** O `firstPayment` chama `priceLines(plan)`. Os outros dois só chamam para planos que não são anuais.
4. **Use o `priceLines` nos dois:**

   ```js
   export function changePlan(member, currentPlan, newPlan, today) {
     const quote = firstPayment(newPlan, today);
     // ...a linha do crédito, como antes
   }

   export function renewal(member, plan) {
     const lines = priceLines(plan);
     // ...
   }
   ```

Agora o `annualPriceCents` é o único lugar que diz quanto custa o anual, e o cartão do plano (`annualCents`) também usa ele.

A referência também acrescenta um teste de regressão, `server/src/services/annualEverywhere.test.js`: as três funções dão as mesmas linhas e 49980, a troca do Marcus é 45396 com o crédito de 4584, as três cotações da API concordam, os pagamentos cobram esses valores, e o Billing pede 49980 à Chloé.

Depois rode `npm test`, confira as cotações de novo e mova o card para **In QA**.
