# GD-206: A lista de alunos põe alguns nomes no fim

| Campo | Valor |
| --- | --- |
| Projeto | GymDesk (GD) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Baixa |
| Relator | Nadia Brooks (Líder da recepção) |
| Trilha | Back-end |
| Versão afetada | 1.0 |
| Componente | Server (alunos) |
| Rótulos | `members`, `sorting`, `database` |
| Sprint | GD Sprint 14 |
| Criado em | 2 dez. 2026 13:20 |

## Descrição

A lista de **Members** está ordenada pelo sobrenome, mas não do jeito que alguém arquivaria nomes. A Inés Álvarez está na última página, depois da Hui Zhang. A Sofia de la Cruz e a Anna van der Berg também. E a Elena Ramos vem antes do Ángel Ramírez.

Perguntei ao desenvolvedor que mexeu na lista no ano passado. Ele abriu no computador dele e a ordem estava certa: Álvarez primeiro, de la Cruz com os Cs, van der Berg com os Vs. Ele disse que devia ser o nosso navegador. Cada um aqui usa um navegador diferente, e todos veem a mesma ordem errada.

## Passos para reproduzir

1. Vá em **Members** com **All locations** escolhida no topo. A lista está ordenada por **Member**, de A a Z.
2. Procure Álvarez, de la Cruz e van der Berg, e depois vá até a última página.

Pela API:

```sh
curl -s "localhost:3001/api/members?sort=name" | grep -o '"lastName":"[^"]*"' | tail -5
```

## Resultado esperado

- Os nomes na ordem de uma lista telefônica: Álvarez antes de Bell, de la Cruz entre os Cs e Ds, Ramírez antes de Ramos, van der Berg entre os Vs. De Z a A é a mesma ordem ao contrário.

## Resultado obtido

- `... Zhang, de la Cruz, van der Berg, Álvarez` no fim; Ramos antes de Ramírez.

## Critérios de aceite

- [ ] A lista de alunos é ordenada como uma pessoa arquiva nomes (acentos e partículas minúsculas no lugar certo), de A a Z e de Z a A.
- [ ] É igual em qualquer computador: no banco deste projeto (criado como o do servidor de produção) e num banco criado com outras configurações.
- [ ] A outra ordenação, pela última visita, não muda.

## Ambiente

- GymDesk 1.0
- PostgreSQL 17 como o serviço do projeto cria (`POSTGRES_INITDB_ARGS=--locale=C --encoding=UTF8`, como o servidor de produção)

## Atividade

**Carmen Ellis** · 2 dez. 2026 14:00
> O computador do desenvolvedor tinha um PostgreSQL instalado há anos com as configurações padrão do notebook dele. O nosso é o que a hospedagem criou.
