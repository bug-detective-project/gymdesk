# Solução: Dizer a ordenação na consulta

**Causa.** O `GET /api/members?sort=name` ordena com `ORDER BY m.last_name, m.first_name` (`server/src/routes/members.js`). Sem `COLLATE`, o PostgreSQL compara texto com a ordenação com que o banco foi criado. O servidor de produção, e o serviço do projeto, criam com `C`: uma comparação byte a byte em que `Á` (e toda letra com acento) vem depois do `z`, e `d` e `v` minúsculos depois do `Z` maiúsculo. O PostgreSQL do desenvolvedor tinha uma ordenação em inglês, então a mesma consulta parecia certa lá.

## Passo a passo

1. **Reproduza.** `curl -s "localhost:3001/api/members?sort=name"`: de la Cruz, van der Berg e Álvarez no fim.
2. **Pergunte ao banco.** `psql "$DATABASE_URL" -c 'select datcollate from pg_database where datname = current_database()'` responde `C`.
3. **Ache a consulta.** O `ORDER_BY.name` em `routes/members.js` monta o `ORDER BY`; o comentário em cima diz "the database sorts the names".
4. **Dê nome à ordenação:**

   ```js
   name: function (dir) {
     return 'm.last_name COLLATE "en-US-x-icu" ' + dir + ', m.first_name COLLATE "en-US-x-icu" ' + dir;
   },
   ```

   `en-US-x-icu` é uma ordenação ICU que vem com o PostgreSQL: a mesma ordem em qualquer servidor, não importa como ele foi criado. Conserte o comentário também.

A referência também acrescenta um teste de regressão, `server/src/routes/membersOrder.test.js`, rodado no banco do projeto (criado com `C`): os nomes conhecidos na ordem de uma lista telefônica, e todos os alunos de A a Z e de Z a A como uma pessoa ordenaria.

Depois rode `npm test`, olhe **Members** de novo e mova o card para **In QA**.
