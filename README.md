# 🐾 Lynx Frontend

\<p align="center">   \<strong>Uma plataforma educacional conectando alunos, professores e instituições.\</strong>   \<br />   Tecnologia, colaboração e inovação a serviço da educação. \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white](https://img.shields.io/badge/Angular-21-DD0031?logo=angular\&logoColor=white)" alt="Angular 21" />   \<img src="[https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript\&logoColor=white)" alt="TypeScript 5.9" />   \<img src="[https://img.shields.io/badge/Angular_Material-21-757575?logo=materialdesign&logoColor=white](https://img.shields.io/badge/Angular_Material-21-757575?logo=materialdesign\&logoColor=white)" alt="Angular Material" />   \<img src="[https://img.shields.io/badge/RxJS-7.8-B7178C?logo=reactivex&logoColor=white](https://img.shields.io/badge/RxJS-7.8-B7178C?logo=reactivex\&logoColor=white)" alt="RxJS" />   \<img src="[https://img.shields.io/badge/SSR-Enabled-5C6BC0](https://img.shields.io/badge/SSR-Enabled-5C6BC0)" alt="SSR" />   \<img src="[https://img.shields.io/badge/Status-In_Development-orange](https://img.shields.io/badge/Status-In_Development-orange)" alt="Em desenvolvimento" /> \</p>

---

## 📖 Sobre o projeto

O **Lynx** é uma plataforma educacional desenvolvida para conectar alunos, professores e instituições de ensino em um ambiente digital integrado.

A aplicação centraliza recursos acadêmicos, gerenciamento de questões, avaliações e comunicação entre os diferentes perfis de usuários, buscando simplificar processos educacionais por meio da tecnologia.

Este repositório contém a aplicação frontend do Lynx, desenvolvida com Angular e integrada a uma API REST construída com Spring Boot.

## ✨ Funcionalidades

- **Autenticação:** login, cadastro e gerenciamento de sessão.
- **Controle de acesso:** interfaces adaptadas aos diferentes perfis e permissões.
- **Gestão acadêmica:** recursos para alunos, professores e gestores.
- **Banco de questões:** criação, edição, consulta e organização de questões.
- **Avaliações:** gerenciamento de atividades e processos avaliativos.
- **Notificações:** comunicação de eventos relevantes da plataforma.
- **Onboarding:** fluxo de configuração inicial dos usuários.
- **Inteligência Artificial:** integração com recursos de IA aplicados ao contexto educacional.

## 🛠️ Stack tecnológica

| Tecnologia       | Versão | Finalidade                    |
| ---------------- | ------ | ----------------------------- |
| Angular          | 21     | Framework frontend            |
| TypeScript       | 5.9    | Linguagem principal           |
| Angular Material | 21.1   | Componentes de interface      |
| Angular CDK      | 21.1   | Primitivos de interface       |
| RxJS             | 7.8    | Programação reativa           |
| Angular SSR      | 21     | Server-Side Rendering         |
| Express          | 5      | Servidor SSR                  |
| Vitest           | 4      | Testes                        |
| npm              | 11.6.2 | Gerenciamento de dependências |

## 🏗️ Arquitetura

O frontend utiliza a arquitetura standalone do Angular, priorizando modularidade, reutilização de componentes e separação de responsabilidades.

Principais conceitos adotados:

- Standalone Components.
- Lazy Loading de rotas.
- Angular Signals para gerenciamento de estado reativo.
- RxJS para operações assíncronas e fluxos de dados.
- Services para comunicação com a API.
- Guards e interceptors para autenticação e controle de acesso.
- Server-Side Rendering (SSR).

## 📁 Estrutura do projeto

```text
lynx-front/
├── public/
├── src/
│   ├── app/
│   │   ├── core/
│   │   ├── shared/
│   │   ├── features/
│   │   ├── layouts/
│   │   └── app.routes.ts
│   ├── assets/
│   ├── environments/
│   ├── styles.scss
│   └── main.ts
├── angular.json
├── package.json
├── tsconfig.json
└── README.md
```

*Estrutura ilustrativa. Os diretórios podem variar conforme a organização atual do projeto.*

## 🚀 Executando localmente

### Pré-requisitos

- Node.js compatível com Angular 21.
- npm 11.6.2.
- Backend Lynx configurado e disponível.

### 1. Clone o repositório

```bash
git clone <REPOSITORY_URL>
```

### 2. Acesse o diretório

```bash
cd lynx-front
```

### 3. Instale as dependências

```bash
npm install
```

### 4. Execute em desenvolvimento

```bash
npm start
```

A aplicação estará disponível em:

```text
http://localhost:4200
```

## 📦 Scripts disponíveis

| Comando                        | Descrição                                     |
| ------------------------------ | --------------------------------------------- |
| `npm start`                    | Inicia o servidor de desenvolvimento          |
| `npm run build`                | Gera o build de produção                      |
| `npm run watch`                | Compila continuamente em modo desenvolvimento |
| `npm test`                     | Executa os testes                             |
| `npm run serve:ssr:lynx_front` | Inicia o servidor SSR após o build            |

### Executando com SSR

Primeiro, gere o build:

```bash
npm run build
```

Depois, execute o servidor:

```bash
npm run serve:ssr:lynx_front
```

## 🔗 Integração com o Backend

O frontend se comunica com a API REST do Lynx, desenvolvida com Spring Boot.

A integração contempla:

- Autenticação e gerenciamento de sessão.
- Consumo de endpoints REST.
- Upload de arquivos.
- Gerenciamento de dados acadêmicos.
- Recebimento de notificações em tempo real via Server-Sent Events (SSE).

## 🔐 Autenticação e autorização

A plataforma possui diferentes perfis de acesso:

| Perfil        | Descrição     |
| ------------- | ------------- |
| `STUDENT`     | Aluno         |
| `TEACHER`     | Professor     |
| `HEADTEACHER` | Coordenador   |
| `PRINCIPAL`   | Diretor       |
| `ADMIN`       | Administrador |

O controle de acesso respeita as permissões definidas pela aplicação e pelo backend.

A autenticação utiliza cookies HttpOnly para gerenciamento dos tokens de acesso e renovação de sessão.

## 🗺️ Roadmap

- [x] Estrutura inicial do frontend.
- [x] Fluxo de autenticação.
- [x] Cadastro de usuários.
- [x] Controle de acesso por perfil.
- [x] Integração com notificações.
- [ ] Evolução do módulo de avaliações.
- [ ] Aprimoramento da experiência mobile.
- [ ] Otimização de performance e SSR.
- [ ] Ampliação dos recursos educacionais com IA.

## 👨‍💻 Desenvolvimento

O Lynx é desenvolvido com foco em boas práticas de engenharia de software, escalabilidade, organização arquitetural e evolução contínua.

---

\<p align="center">
&#x20; \<strong>🐾 Lynx\</strong>
&#x20; \<br />
&#x20; \<em>Tecnologia a serviço da educação.\</em>
\</p>
