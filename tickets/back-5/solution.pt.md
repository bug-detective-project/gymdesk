# Solução: Pedir à versão nova o que a antiga fazia por padrão

**Causa.** No validate.js 0.11.1, `presence: true` recusava valores vazios. A versão 0.12.0 mudou isso: o `presence` agora só recusa um valor ausente, a não ser que a opção `allowEmpty: false` seja passada. O `server/src/validators.js` pede cada campo obrigatório com `presence: { message: ... }` e sem `allowEmpty`, então depois da atualização para a 0.13.1 um texto vazio, ou só com espaços, passa.

## Passo a passo

1. **Reproduza.** Os dois `curl` do card respondem `201`.
2. **Leia a biblioteca.** Em `node_modules/validate.js/validate.js`, o validador `presence`: `options.allowEmpty !== false ? !v.isDefined(value) : v.isEmpty(value)`. Sem a opção, só `undefined` e `null` falham.
3. **Ache as restrições.** `server/src/validators.js`: `NAME` (nome, sobrenome, e-mail), `planConstraints` (nome, descrição), `paymentConstraints` (forma de pagamento), `freezeConstraints` (de, até).
4. **Peça valores não vazios** em cada texto obrigatório:

   ```js
   firstName: {
     presence: { allowEmpty: false, message: '^Enter the first name' },
     // ...
   },
   ```

   A mensagem continua a mesma, então um campo ausente e um vazio aparecem iguais no formulário.

A referência também acrescenta um teste de regressão, `server/src/validatorsBlank.test.js`: `''` e `'   '` são recusados nos nomes de um aluno e de um contato e no nome e na descrição de um plano, e a API recusa o aluno novo, o contato e o plano do card.

Depois rode `npm test`, teste os formulários de novo e mova o card para **In QA**.
