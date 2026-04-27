# Specs

Antes de implementar uma feature não trivial, crie um arquivo `.md` nesta pasta descrevendo o que deve ser feito.

## Formato

```md
# Spec: [Nome da Feature]

## Contexto / Estado Atual
O que existe hoje e por que isso precisa mudar.

## Requisitos
Lista numerada do que a feature deve fazer.

## Decisões Técnicas
Tabela de opções avaliadas (quando relevante) e a escolha final com justificativa.

## Arquitetura
- Novos arquivos e suas responsabilidades
- Interfaces/tipos principais
- Modificações em arquivos existentes

## Fluxo de Dados
Diagrama em texto mostrando como os dados percorrem os componentes.

## Plano de Implementação
Fases numeradas com passos concretos.

## Questões em Aberto
O que ainda não foi decidido ou está fora do escopo.
```

## Regras

- Referencie specs relacionadas quando houver dependência (ex: `specs/language-detection.md`)
- Inclua trechos de código TypeScript quando o contrato das interfaces importa
- Seções opcionais podem ser omitidas se não se aplicarem à feature
