# Solução: Contar a partir do estado atual, e ler com o retorno mais novo

**Causa.** Dois fechamentos (closures) guardam valores velhos. O `useScanner` registra o ouvinte do teclado uma vez, quando a tela carregou, e esse ouvinte chama para sempre o `onScan` daquela renderização. Esse `onScan` chama o `entered` da mesma renderização. No `usePresent`, o `entered` grava `loaded.now.present + 1`, em que `loaded` é o valor capturado quando a função foi criada. Então toda etiqueta grava "o contador de quando a tela carregou, mais um".

## Passo a passo

1. **Reproduza.** Leia duas etiquetas com o trecho de console do card: os dois alunos entram, o contador sobe um.
2. **Siga uma etiqueta.** O `CheckInPage.tsx` passa `(tag) => void onScan(tag)` para `useScanner(..., today !== null && now !== null)`. O `onScan` procura o aluno e chama `letIn`, que chama o `entered` do `usePresent`.
3. **Leia o `useScanner.ts`.** O efeito depende só de `enabled`: roda uma vez, e o ouvinte guarda o `onScan` daquela renderização.
4. **Leia o `usePresent.ts`.** O `move` monta o estado novo a partir de `loaded`, um valor da renderização em que foi criado.
5. **Conte a partir do estado atual** em `usePresent.ts`:

   ```ts
   const move = useCallback((present: number, checkins: number, who?: Who) => {
     setLoaded((value) => {
       if (value === null) {
         return value;
       }
       // ...o mesmo evento e as mesmas contagens de antes, montados a partir de `value`
     });
   }, []);
   ```

6. **Chame o retorno mais novo** em `useScanner.ts`: guarde o `onScan` numa ref, atualizada por um efeito, e chame `latestRef.current(tag)` no ouvinte. O ouvinte é acrescentado uma vez e nunca fica velho, e o `enabled` deixa de ser necessário (a tela ignora uma etiqueta que ainda não consegue responder).

A referência também acrescenta um teste de regressão, `client/src/pages/CheckIn/twoScans.test.tsx`: duas entradas seguidas somam dois, uma entrada e uma saída se anulam, o leitor chama o retorno mais novo depois de uma nova renderização, e a tela conta duas etiquetas lidas em seguida como dois.

Depois rode `npm test`, teste a tela de novo e mova o card para **In QA**.
