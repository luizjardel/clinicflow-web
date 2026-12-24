# ClinicFlow Web

Frontend do **ClinicFlow**, um sistema de gerenciamento de clínicas médicas desenvolvido com React e TypeScript.

A aplicação oferece interfaces para administração e recepção, permitindo gerenciar pacientes, médicos, especialidades e agendamentos por meio de uma interface intuitiva e responsiva.

## Demonstração

- **Aplicação:** https://clinicflow-web.devluizjardel.workers.dev
- **Backend:** https://clinicflow-api-3d61.onrender.com
- **Documentação da API:** https://clinicflow-api-3d61.onrender.com/swagger

## Tecnologias utilizadas

- **React 19** — construção da interface.
- **TypeScript 6** — tipagem estática.
- **Vite 8** — ambiente de desenvolvimento e build.
- **Tailwind CSS 4** — estilização.
- **React Router 7** — gerenciamento de rotas.
- **Axios** — comunicação com a API.
- **React Hook Form** — gerenciamento de formulários.
- **Zod** — validação de dados.
- **Lucide React** — biblioteca de ícones.
- **Recharts** — visualização de dados e gráficos.
- **ESLint** — análise estática e padronização do código.

## Funcionalidades

### Autenticação e acesso

- Login integrado à API.
- Autenticação baseada em JWT.
- Armazenamento do token durante a sessão.
- Identificação do perfil do usuário.
- Proteção de rotas conforme as permissões.
- Redirecionamento de usuários não autenticados ou sem permissão.
- Logout.

### Dashboard

- Visualização de indicadores do sistema.
- Resumo de pacientes, médicos e especialidades.
- Acompanhamento dos agendamentos do dia.

### Gerenciamento

- Cadastro e consulta de pacientes.
- Cadastro e consulta de médicos.
- Gerenciamento de especialidades.
- Gerenciamento de recepcionistas.
- Cadastro e consulta de agendamentos.
- Confirmação, cancelamento e conclusão de consultas.

### Agendamentos

- Seleção de pacientes e médicos.
- Consulta de disponibilidades dos médicos.
- Seleção de datas e horários disponíveis.
- Filtros por status.
- Busca por nome de paciente ou médico.
- Verificação de conflitos de horários na interface, com validação definitiva realizada pelo backend.

### Interface

- Alternância entre tema claro e escuro.
- Navegação adaptada aos perfis de administrador e recepcionista.
- Feedback de carregamento, sucesso e erro nas operações.

## Controle de acesso

A aplicação possui duas áreas protegidas:

| Perfil | Acesso |
|---|---|
| ADMIN | Dashboard, pacientes, médicos, especialidades, agendamentos e recepcionistas. |
| RECEPTIONIST | Dashboard, pacientes, médicos, especialidades e agendamentos. |

O componente `ProtectedRoute` verifica a existência do token e identifica o perfil do usuário para controlar a navegação.

A identificação do perfil no frontend é utilizada para direcionamento da interface. A autorização efetiva das operações é responsabilidade do backend, por meio do Spring Security.

## Configuração e execução local

### Pré-requisitos

- Node.js
- npm
- Backend do ClinicFlow em execução ou acesso à API publicada.

### 1. Clone o repositório

```bash
git clone URL_DO_REPOSITORIO
```

Entre na pasta do projeto:

```bash
cd clinicflow-web
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_API_URL=http://localhost:8080
```

Para utilizar a API publicada:

```env
VITE_API_URL=https://clinicflow-api-3d61.onrender.com
```

A variável `VITE_API_URL` define o endereço utilizado pelo Axios para realizar as requisições HTTP.

### 4. Execute a aplicação

```bash
npm run dev
```

A aplicação estará disponível no endereço informado pelo Vite, normalmente:

```text
http://localhost:5173
```

## Scripts disponíveis

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o ambiente de desenvolvimento. |
| `npm run build` | Verifica os tipos TypeScript e gera a versão de produção. |
| `npm run lint` | Executa a análise estática do código. |
| `npm run preview` | Executa uma prévia da versão de produção. |

## Build de produção

Para gerar os arquivos de produção:

```bash
npm run build
```

Os arquivos gerados ficam no diretório:

```text
dist/
```

## Integração com o backend

O frontend utiliza Axios para centralizar as requisições HTTP.

O serviço de API configura automaticamente o cabeçalho de autorização quando existe um token armazenado:

```http
Authorization: Bearer SEU_TOKEN
```

A autenticação é realizada pelo endpoint:

```http
POST /auth/login
```

As demais operações são realizadas por meio dos endpoints disponibilizados pelo backend Spring Boot.

Para consultar todos os endpoints, acesse a [documentação Swagger](https://clinicflow-api-3d61.onrender.com/swagger).

## Hospedagem

A aplicação está publicada utilizando **Cloudflare Workers**.

O frontend consome a API hospedada no Render, que utiliza PostgreSQL como banco de dados por meio do Neon.

## Melhorias futuras

- Aprimorar a experiência em dispositivos móveis.
- Implementar novas funcionalidades para os perfis de usuário.
- Melhorar a visualização de indicadores e relatórios.
- Expandir os recursos de gerenciamento de agendamentos.

## Autor

**Luiz Jardel**

Estudante de Análise e Desenvolvimento de Sistemas, com foco em desenvolvimento backend e engenharia de software.

- GitHub: https://github.com/luizjardel