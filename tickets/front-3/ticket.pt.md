# GD-103: O contador de presentes sobe só um quando dois alunos entram juntos

| Campo | Valor |
| --- | --- |
| Projeto | GymDesk (GD) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Média |
| Relator | Nadia Brooks (Líder da recepção) |
| Trilha | Front-end |
| Versão afetada | 1.0 |
| Componente | Client (check-in) |
| Rótulos | `check-in`, `turnstile` |
| Sprint | GD Sprint 14 |
| Criado em | 2 dez. 2026 18:40 |

## Descrição

O quadro **In the gym now** da tela Check-in é como a gente sabe quando Denver LoDo está enchendo. Às 18h o contador dizia 31, e eu contei mais de 40 pessoas no salão.

Fiquei olhando um tempo. Quando os alunos entram um de cada vez, ele sobe um por vez. Quando um casal ou um grupo passa as etiquetas uma logo depois da outra, ele sobe um para todos eles. A lista dos últimos movimentos, embaixo, tem todo mundo, então eles entraram. Só o contador fica para trás. Quando reabro a tela o número volta a ficar certo.

## Passos para reproduzir

1. Abra o GymDesk com **Denver LoDo** escolhida no topo e fique em **Check-in**. Anote o número de **In the gym now**.
2. O leitor de etiquetas digita como um teclado, muito rápido, e termina com Enter. Sem um leitor, abra o console do navegador na tela Check-in e cole:

   ```js
   const read = (tag) => [...tag, 'Enter'].forEach((key) => document.dispatchEvent(new KeyboardEvent('keydown', { key })));
   read('TG-204817');
   setTimeout(() => read('TG-561327'), 400);
   ```

   `TG-204817` é o Marcus Bell e `TG-561327` é a Simone Laurent, os dois liberados e ainda fora da academia. (Depois de um reset da rede de exemplo eles saem de novo; a tela **Members** mostra todas as etiquetas.)

## Resultado esperado

- Os dois alunos entraram, e **In the gym now** subiu **2**.

## Resultado obtido

- Os dois entraram (os dois aparecem nos últimos movimentos), e o contador subiu **1**.

## Critérios de aceite

- [ ] Toda etiqueta lida e liberada soma um em **In the gym now**, por mais próximas que as etiquetas cheguem.
- [ ] Três etiquetas seguidas somam três.
- [ ] Uma saída continua tirando um, e o botão **Check in** de um aluno procurado continua somando um.

## Ambiente

- GymDesk 1.0
- Os leitores de etiqueta das três academias (eles funcionam como um teclado)

## Atividade

**Carmen Ellis** · 3 dez. 2026 07:50
> Fort Collins diz o mesmo. Importa mais do que parece: a norma de incêndio permite no máximo 80 pessoas em Fort Collins.
