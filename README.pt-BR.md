# Advocacia / Angular

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

Sistema para escritório de advocacia em Angular 19 + Tailwind: site público (áreas de atuação, equipe, contato) e área do advogado com dashboard (processos ativos, prazos a vencer, audiências, honorários), processos (andamentos/timeline), prazos, audiências, clientes e financeiro. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Processos com andamentos (timeline)
- Prazos e audiências da semana
- Clientes e honorários
- Dashboard: processos por área, prazos
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Áreas: Atuação pública
- Processos: Andamentos e prazos
- Audiências: Agenda da semana
- Dashboard: Prazos e honorários

## Stack

- Angular 19
- TypeScript
- Tailwind CSS v4
- Transloco
- ApexCharts
- RxJS

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `advogado@escritorio.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/app/
├── components/  app, layout, legal, ui
├── core/  guards, services
├── data/
├── lib/
├── pages/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/legal-react
- Vue 3: https://github.com/danilo62x/legal-vue3
- Laravel 11: https://github.com/danilo62x/legal-laravel
- HTML estático: https://github.com/danilo62x/legal-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
