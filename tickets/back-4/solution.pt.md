# Solução: Contar alunos por dia, sem os pagamentos

**Causa.** Em `server/src/services/attendance.js`, as visitas de cada dia saem de `visits` com uma junção à esquerda com os `payments` pagos no período, contadas com `count(*)`. Uma junção multiplica linhas: a visita de um aluno com dois pagamentos no período vira duas linhas. O `count(*)` também conta cada linha de check-in, então quem voltou depois do almoço, ou treinou em duas academias, conta duas vezes no dia e no total. A consulta das unidades é separada e conta `distinct (member_id, day)`, por isso a tabela parecia certa.

## Passo a passo

1. **Reproduza.** Dois pacotes e um check-in para o Luis: hoje sobe 2.
2. **Ache as consultas.** `GET /api/reports/attendance` → `attendance()` em `services/attendance.js`: `perDay` para as barras e o total, `perLocation` para a tabela.
3. **Leia o `perDay`.** A junção não traz nada que o relatório use; o `count(*)` conta linhas, não visitas.
4. **Conte alunos por dia, sem a junção:**

   ```js
   // a visit is one member on one day: coming back, or a second gym, is still one
   const perDay = await inPeriod(knex('visits')).groupBy('day').select('day').countDistinct({ visits: 'member_id' });
   ```

   O total é a soma dos dias, então conta uma vez o aluno que foi a duas academias; o CSV escreve esse total.

A referência também acrescenta um teste de regressão, `server/src/services/attendanceOnce.test.js`: dois pagamentos no período, três check-ins num dia e duas academias num dia são, cada um, uma visita, e o CSV concorda.

Depois rode `npm test`, olhe **Reports** de novo e mova o card para **In QA**.
