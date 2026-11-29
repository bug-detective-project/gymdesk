# Solução: Consertar a busca que a tela usa

**Causa.** Existem duas listas de alunos. `client/src/pages/Members/MemberList.jsx` é a lista de 2021: nenhuma rota a renderiza e nenhum arquivo a importa. A busca dela olha a etiqueta, e foi lá que o conserto de julho entrou. A rota `/members` renderiza o `MembersPage.tsx`, que filtra com o `matches` de `client/src/utils/search.ts`, e o `matches` só olha o nome e o e-mail.

## Passo a passo

1. **Reproduza.** Em **Members**, digite `TG-204817`: a lista esvazia. Digite `marcus`: o Marcus Bell aparece.
2. **Ache a tela em uso.** Em `client/src/App.jsx`, `<Route path="/members" element={<MembersPage />} />`. Procure `MemberList` no código: só o próprio arquivo cita esse nome.
3. **Siga o filtro.** O `MembersPage.tsx` mantém o aluno quando `matches(member, search)` é verdadeiro.
4. **Olhe a etiqueta também** em `client/src/utils/search.ts`:

   ```ts
   interface Searchable {
     firstName?: string;
     lastName?: string;
     email?: string;
     keyTag?: string;
   }

   const places = [`${member.firstName ?? ''}${member.lastName ?? ''}`, member.email ?? '', member.keyTag ?? ''].map(fold);
   ```

   O `fold` tira as maiúsculas e o traço, então `TG-204817`, `tg204817` e `204817` batem.

A referência também acrescenta um teste de regressão, `client/src/utils/searchKeyTag.test.ts`: a etiqueta, parte dela e a etiqueta sem o traço acham o Marcus Bell, e a tela Members mostra só ele depois de digitada a etiqueta.

Depois rode `npm test`, teste a tela de novo e mova o card para **In QA**.
