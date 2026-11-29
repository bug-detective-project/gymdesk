# Code review: GD-206, na minha máquina funciona

A mesma consulta, dois bancos, duas ordens. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que o bug aconteceu

- "Ordenar por nome" ficou a cargo do banco, o que é razoável, sem dizer quais regras de comparação usar.
- Um banco tem uma ordenação padrão, escolhida quando ele é criado. A hospedagem criou a produção com `C`; o notebook do desenvolvedor tinha uma em inglês.
- `C` compara bytes. Em UTF-8, `Á` são dois bytes que vêm depois de toda letra ASCII, e minúscula vem depois de maiúscula: a lista pôs nomes de verdade no fim.

## Por que o conserto de referência está certo

- `COLLATE "en-US-x-icu"` torna a regra parte da consulta, e a resposta deixa de depender de um ambiente que ninguém olha.
- As ordenações ICU vêm com o PostgreSQL: nada para instalar, igual em todo servidor.
- O teste de regressão roda num banco criado com `C`, como a produção, e compara com o que uma pessoa espera. Num banco com ordenação em inglês ele passaria com o bug, e é exatamente por isso que o serviço do projeto é criado com `C`.

## Compare com o seu conserto

- Você ordenou em JavaScript depois da consulta? Funciona, e a ordem do banco e a da API passam a poder diferir para quem lê a tabela direto.
- Você usou `lower(last_name)`? As maiúsculas se resolvem, os acentos e as partículas continuam no fim.
- Você mudou como o banco é criado? A produção continuaria `C`: o conserto precisa morar no código.
- Você pôs `COLLATE` no `last_name` e esqueceu o `first_name`? Dois Ramírez ainda ficariam na ordem dos bytes.
