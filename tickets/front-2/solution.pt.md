# Solução: Decidir pelo plano, e tipar zero separado de nulo

**Causa.** O `verdictFor` em `client/src/pages/CheckIn/access.ts` escolhe as regras com `facts.visitsLeft ? packVerdict(...) : duesVerdict(...)`. `null` quer dizer "sem limite" e `0` quer dizer "nenhuma sobrando", mas os dois são falsos, então o pacote do Luis é julgado pelas regras de mensalidade. Pacote não tem vencimento, então essas regras não acham atraso nenhum e respondem **Allowed**. O TypeScript não pegou porque o `Facts.visitsLeft` vem do tipo `Member` compartilhado de `client/src/types.ts`, onde ele é `any`.

## Passo a passo

1. **Reproduza.** Procure o Luis Herrera em **Check-in**: verde, com um botão **Check in** que falha.
2. **Ache a resposta.** O `CheckInPage.tsx` mostra `verdictFor(facts, today)`, de `access.ts`.
3. **Leia o ramo.** `facts.visitsLeft ?` é falso tanto para `0` quanto para `null`.
4. **Decida pelo tipo do plano** em `access.ts`:

   ```ts
   return facts.plan.kind === 'pack' ? packVerdict(facts, today) : duesVerdict(facts, today);
   ```

   O `packVerdict` já deixa entrar quem veio hoje e barra o pacote sem nada.
5. **Aperte o tipo** em `client/src/pages/CheckIn/types.ts`:

   ```ts
   /** The visits left in a pack. Null is a plan with no limit, which is not the same as zero. */
   visitsLeft: number | null;
   ```

   e tire de lá o import do tipo `Member` compartilhado.

A referência também acrescenta um teste de regressão, `client/src/pages/CheckIn/accessZeroVisits.test.ts`: zero visitas é barrado e `null` não, quem já entrou hoje pode voltar, e a tela mostra Denied para o Luis tanto pela busca quanto pela leitura da etiqueta.

Depois rode `npm test`, teste a tela de novo e mova o card para **In QA**.
