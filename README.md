<div align="center">

# LabControl

### Plataforma Integrada de Gestão Laboratorial e ERP

**Uma plataforma modular para centralizar processos, documentos, operação e administração de laboratórios.**

[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![SQL](https://img.shields.io/badge/SQL-4479A1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

**Status:** Em desenvolvimento ativo · Dezembro de 2026

</div>

---

## Sobre o projeto

O **LabControl** é um projeto de software concebido para apoiar instituições educacionais, centros de pesquisa e organizações que precisam administrar laboratórios, equipamentos, documentos técnicos, equipes, qualidade e rotinas administrativas em um único ambiente.

A proposta é evoluir para uma plataforma **SaaS multi-institucional**, com separação lógica dos dados de cada organização, controle de acesso por papéis e módulos integrados. A arquitetura está sendo construída de forma incremental: primeiro a fundação web, a API, a autenticação e os fluxos essenciais de conta; depois, os domínios operacionais e administrativos.

> **Nota sobre o estágio do produto:** o LabControl ainda está em desenvolvimento. Este README diferencia recursos implementados e testados de módulos planejados. A presença de uma tela ou rota não significa que todo o fluxo de negócio correspondente esteja concluído.

## Arquitetura do projeto

A arquitetura do LabControl está documentada em duas perspectivas complementares:

1. **Arquitetura técnica e evolução do produto:** apresenta a divisão entre frontend e aplicações cliente, backend e domínio de negócio, dados, arquivos e operação. Também diferencia a base implementada dos componentes planejados.
2. **Ambiente local de desenvolvimento e testes:** apresenta a separação entre o PC principal, utilizado para desenvolver, e o notebook com Debian 13 XFCE, utilizado como infraestrutura local de testes sob demanda.

### 1. Arquitetura técnica e evolução do produto

A arquitetura está organizada em três áreas principais:

- **Frontend e aplicações cliente:** interface web e, futuramente, aplicativos mobile e desktop.
- **Backend e domínio de negócio:** API central, autenticação, regras de negócio e módulos do produto.
- **Dados, arquivos e operação:** banco relacional, armazenamento de arquivos, processamento assíncrono e infraestrutura.

<p align="center">
  <img
    src="docs/diagrama-arquitetura-atualizada-labcontrol.webp"
    alt="Arquitetura técnica atualizada do LabControl"
    width="100%"
  />
</p>

### 2. Ambiente local de desenvolvimento e testes

O PC principal com Windows é utilizado para escrever e modificar o código. O notebook com Debian 13 XFCE fornece infraestrutura independente para testar a comunicação entre máquinas, banco de dados, armazenamento e execução em Linux.

O notebook será ligado somente durante o desenvolvimento. Os serviços serão iniciados sob demanda e desligados ao final da sessão, sem exposição direta à internet. O acesso entre as máquinas será feito pela rede local, usando IP privado e SSH com chave.

<p align="center">
  <img src="docs/diagrama-ambiente-testes-labcontrol.webp" alt="Diagrama do ambiente local de desenvolvimento e testes do LabControl" width="100%" />
</p>

**Observação:** PostgreSQL, Docker Compose, Redis e MinIO fazem parte da infraestrutura prevista para os testes. Kafka está indicado como etapa futura; Kubernetes não será instalado inicialmente e só será avaliado se houver necessidade.

## Tecnologias utilizadas

### Implementadas ou em uso na base atual

| Tecnologia | Aplicação no LabControl |
|---|---|
| **Python** | Linguagem principal do backend. |
| **FastAPI** | Construção da API REST, rotas e dependências de autenticação. |
| **Pydantic** | Validação e serialização dos dados recebidos e retornados pela API. |
| **TypeScript** | Linguagem principal do frontend e dos Route Handlers. |
| **Next.js** | Aplicação web, App Router e camada intermediária de comunicação com a API. |
| **React** | Componentes, estados e interação da interface. |
| **Tailwind CSS** | Estilização da interface. |
| **PostgreSQL** | Banco de dados relacional. |
| **SQLAlchemy** | Mapeamento objeto-relacional entre Python e banco de dados. |
| **Alembic** | Controle de alterações do esquema por migrações versionadas. |
| **JWT** | Representação da sessão autenticada. |
| **Argon2id** | Hash de senhas. |
| **Pillow** | Validação, normalização, redimensionamento e conversão de imagens de perfil. |
| **python-multipart** | Recebimento de arquivos enviados como `multipart/form-data`. |

### Tecnologias previstas para etapas futuras

As ferramentas abaixo fazem parte da direção arquitetural, mas **não devem ser consideradas implementadas** apenas por aparecerem neste README ou no diagrama.

| Tecnologia | Uso planejado |
|---|---|
| **MinIO ou Amazon S3** | Armazenamento privado e durável de documentos e anexos. |
| **Redis** | Cache, dados temporários e limitação de requisições quando necessário. |
| **Apache Kafka (KRaft)** | Eventos e processamento assíncrono entre módulos. |
| **Docker Compose** | Padronização do ambiente local e dos serviços auxiliares. |
| **GitHub Actions** | Integração contínua e automação de testes e entregas. |
| **Prometheus e Grafana** | Métricas e painéis de observabilidade. |
| **OpenTelemetry e Loki** | Rastreamento e centralização de logs. |
| **Sentry** | Monitoramento de erros da aplicação. |
| **React Native + Expo** | Aplicativos para Android e iOS. |
| **Tauri + Rust** | Aplicativo desktop para Windows e macOS. |

## Funcionalidades implementadas

### Autenticação e sessão

- Integração do formulário de login com o backend FastAPI.
- Verificação de credenciais com hash Argon2id.
- Emissão e validação de tokens JWT.
- Consulta dos dados do usuário autenticado.
- Encerramento da sessão (logout).
- Proteção das chamadas da API por meio de rotas intermediárias do Next.js.

### Perfil do usuário

- Consulta de nome, e-mail, identificador, situação da conta e tipo de acesso.
- Upload e remoção da foto de perfil.
- Pré-visualização da imagem antes do envio.
- Exibição de iniciais quando o usuário não possui foto.
- Sincronização do avatar no cabeçalho após atualização.
- Edição do nome completo, com persistência no backend e atualização do cabeçalho.

### Processamento da foto de perfil

O backend aceita imagens JPEG, PNG e WebP, com limite de 5 MiB. O serviço processa a imagem, normaliza a orientação EXIF, redimensiona para até 512 × 512 pixels e converte o resultado para WebP. O arquivo é salvo com uma chave UUID, e a referência é mantida no campo `avatar_key` do usuário.

No estágio atual, os avatares são armazenados no ambiente local do backend. O uso de armazenamento privado e durável para documentos de clientes é uma etapa futura.

### Interface e navegação

A aplicação possui estrutura web com páginas de acesso e áreas internas, incluindo dashboard, documentos, revisões, aprovações, auditoria, arquivados e configurações. A navegação, o cabeçalho autenticado e a seleção de temas visuais também fazem parte da base desenvolvida.

**Atenção:** algumas áreas ainda são estruturas iniciais de interface. Gestão completa de usuários, permissões, documentos, auditoria de negócio e demais módulos operacionais ainda precisam de integração, regras e validação próprias.

## Integração entre frontend e backend

O frontend utiliza Route Handlers do Next.js como camada intermediária para operações de autenticação e perfil. Esses handlers recuperam o token de sessão no contexto do servidor e encaminham as chamadas autenticadas à API FastAPI.

| Operação | Rota do frontend | Operação correspondente na API |
|---|---|---|
| Consultar perfil | `GET /api/auth/me` | `GET /api/v1/auth/me` |
| Atualizar nome | `PATCH /api/auth/me` | `PATCH /api/v1/auth/me` |
| Consultar foto | `GET /api/auth/avatar` | `GET /api/v1/auth/me/avatar` |
| Enviar foto | `POST /api/auth/avatar` | `POST /api/v1/auth/me/avatar` |
| Remover foto | `DELETE /api/auth/avatar` | `DELETE /api/v1/auth/me/avatar` |

## Persistência e migrações

O PostgreSQL é utilizado como banco relacional. O SQLAlchemy faz o mapeamento entre as entidades Python e as tabelas, enquanto o Alembic registra alterações de estrutura por migrações.

Uma migração já aplicada adicionou o campo `avatar_key` à tabela de usuários, permitindo armazenar a referência ao arquivo de perfil sem guardar o binário da imagem diretamente na linha do usuário.

## Estrutura geral do repositório

```text
LabControl/
├── frontend/       # Aplicação web Next.js / React / TypeScript
├── backend/        # API Python / FastAPI
├── docs/
│   ├── diagrama-arquitetura-labcontrol.webp
│   └── diagrama-ambiente-testes-labcontrol.webp
└── README.md
```

A árvore acima representa a organização de alto nível. Os módulos internos continuam evoluindo conforme novas funcionalidades são implementadas.

## Verificações realizadas

| Verificação | Resultado registrado |
|---|---|
| `npx tsc --noEmit` | Executado sem erros após a correção da tela de configurações. |
| `poetry run python -m compileall app` | Executado sem erros após alterações no backend de perfil. |
| Upload e remoção de avatar | Testados na interface, incluindo atualização no cabeçalho. |
| Edição do nome | Testada funcionalmente; a alteração é persistida e refletida no cabeçalho. |
| Migração `avatar_key` | Aplicada no ambiente de desenvolvimento. |

Essas verificações não equivalem a uma suíte completa de testes automatizados, teste de carga, auditoria de segurança ou homologação de produção.

## Próximas etapas

A próxima entrega prevista é a **alteração de senha**, com validação da senha atual, validação da nova senha, geração de hash Argon2id e testes do comportamento da sessão.

Na sequência, a evolução planejada é:

1. Recuperação de senha, verificação de e-mail e MFA.
2. Organizações, isolamento multi-tenant e controle de acesso baseado em papéis (RBAC).
3. Cadastro e gestão de laboratórios, equipamentos e manutenção.
4. Gestão documental com versionamento, revisão, aprovação e arquivamento.
5. Qualidade, não conformidades, auditoria e rastreabilidade.
6. Módulos administrativos e ERP, incluindo clientes, contratos, orçamentos e financeiro.
7. Assinaturas SaaS, planos, limites por instituição e cobrança recorrente.
8. Armazenamento privado, notificações e processamento assíncrono quando necessário.
9. CI/CD, observabilidade, backups e preparação para produção.
10. Avaliação dos aplicativos mobile e desktop após a estabilização da API.

Infraestrutura como Kafka, Redis e Kubernetes será introduzida conforme requisitos reais de processamento, disponibilidade e escala, e não apenas por constar no desenho de arquitetura.

## Responsável pelo projeto

**Guilherme Arthur Muniz Turchiai**

- GitHub: [github.com/NewEraM](https://github.com/NewEraM)
- LinkedIn: [linkedin.com/in/guilherme-muniz-dev](https://www.linkedin.com/in/guilherme-muniz-dev/)
- Local: Itu - SP, Brasil


---

## Atualização de arquitetura e roteiro de evolução — dezembro de 2026

Esta seção complementa o conteúdo anterior do README e registra o estado técnico validado mais recente, bem como a sequência de trabalho definida para as próximas entregas. O conteúdo histórico acima foi preservado.

### Estado técnico consolidado

A fundação técnica do LabControl avançou além das etapas descritas em partes do planejamento inicial:

- **Backend:** API FastAPI organizada por módulos, com autenticação baseada em JWT e hash de senhas Argon2id.
- **Sessões:** controle de versão de sessão (`session_version`) para permitir invalidação de tokens após alterações de credenciais.
- **Persistência:** PostgreSQL 17, SQLAlchemy e Alembic; seis migrações aplicadas até `head`.
- **Multi-institucionalidade:** entidades de organizações, laboratórios, usuários e vínculos institucionais implementadas na base de dados.
- **RBAC:** 50 permissões, cinco papéis de sistema e 123 associações entre papéis e permissões; seed idempotente.
- **Perfil:** edição de nome e operações de avatar com validação e processamento de imagem.
- **Testes automatizados:** 73 testes aprovados com `pytest`.
- **Qualidade de migrações:** `alembic check` sem operações pendentes e validação de migrações em banco isolado.
- **Dependências:** `poetry check --lock` aprovado.
- **Versionamento:** commit `d25dbb8` enviado para `origin/master`; estado de trabalho registrado como sincronizado naquele ponto.

Esses resultados representam a base implementada e testada. Não significam que todos os módulos operacionais, fluxos completos de negócio ou a implantação em produção estejam concluídos.

### Ambiente de desenvolvimento e testes

O desenvolvimento permanece dividido entre duas máquinas:

1. **PC principal — Windows 11:** edição do código, uso do VS Code, Git e desenvolvimento da aplicação.
2. **Notebook — Debian 13 XFCE:** ambiente local independente para execução de serviços e testes em Linux, iniciado sob demanda.

A comunicação entre as máquinas ocorre pela rede local, com acesso SSH por chave e sem exposição pública do notebook. O PostgreSQL de testes é executado em ambiente controlado com Docker Compose. O notebook é a máquina de trabalho definida para a próxima etapa de configuração; o GitHub Actions executará os jobs em runners do GitHub, não no hardware do notebook.

### Próxima atividade — configurar CI do backend

A atividade imediata é implementar integração contínua (CI) para o backend:

1. Conferir no notebook o estado do repositório, a branch `master` e o último commit.
2. Criar o workflow `.github/workflows/backend-ci.yml`.
3. Configurar Python 3.12 e Poetry no runner do GitHub.
4. Instalar as dependências de forma reproduzível a partir do `poetry.lock`.
5. Executar `poetry check --lock` e a suíte `pytest`.
6. Fazer commit e push da configuração.
7. Verificar a execução no GitHub Actions e corrigir eventuais falhas.

**Situação:** planejado como próximo trabalho; o workflow ainda não deve ser considerado configurado ou validado.

### Sequência de evolução após a CI inicial

| Fase | Entrega | Escopo |
|---|---|---|
| 1 | CI do backend | Automatizar instalação e testes no GitHub Actions. |
| 2 | CI ampliada | Adicionar PostgreSQL de serviço, testes de migração em banco isolado e verificações do frontend, conforme os scripts existentes. |
| 3 | Segurança e conta | Completar alteração e recuperação de senha, verificação de e-mail e MFA conforme prioridade. |
| 4 | Domínio laboratorial | Evoluir cadastro e gestão de laboratórios, equipamentos, inventário e manutenção. |
| 5 | Documentos e qualidade | Implementar versionamento, revisão, aprovação, não conformidades, auditoria e rastreabilidade. |
| 6 | ERP e SaaS | Evoluir clientes, contratos, orçamentos, custos, financeiro, planos e cobrança. |
| 7 | Operação | Preparar backups, observabilidade, homologação, publicação automatizada (CD) e rollback. |
| 8 | Escala e clientes | Introduzir armazenamento privado, cache e mensageria conforme requisitos reais; avaliar apps mobile e desktop após estabilização da API. |

Redis, MinIO/S3, Kafka/KRaft, Kubernetes, observabilidade avançada, CD e aplicativos mobile/desktop permanecem decisões ou entregas futuras, salvo quando explicitamente identificados como já instalados e testados no ambiente.

### Diagramas

Os dois diagramas abaixo são mantidos em `docs/` e documentam perspectivas complementares: arquitetura técnica e ambiente local de desenvolvimento/testes.

- `docs/diagrama-arquitetura-labcontrol.webp`
- `docs/diagrama-ambiente-testes-labcontrol.webp`

### Responsável e links profissionais

**Guilherme Arthur Muniz Turchiai**

- GitHub: [github.com/NewEraM](https://github.com/NewEraM)
- LinkedIn: [linkedin.com/in/guilherme-muniz-dev](https://www.linkedin.com/in/guilherme-muniz-dev/)

## Status do projeto

**Em desenvolvimento.** A fundação web, a autenticação básica e os fluxos de perfil descritos acima estão implementados no ambiente de desenvolvimento. Os módulos SaaS multi-institucionais, operacionais, documentais, administrativos e de infraestrutura continuam no planejamento e serão entregues incrementalmente.

---

<div align="center">

Desenvolvido por **Guilherme Arthur Muniz Turchiai** · LabControl · 2026

</div>
