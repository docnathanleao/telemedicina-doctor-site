# Telemedicina - Dr. Nathan L. G. Leão

Sistema completo de telemedicina com agendamento de consultas, videochamadas, assinatura digital de TCLE, e gestão de pacientes.

## 🚀 Tecnologias Utilizadas

### Frontend

- **React 19** - Biblioteca para construção de interfaces
- **TypeScript** - Tipagem estática para JavaScript
- **Vite** - Build tool e servidor de desenvolvimento
- **TailwindCSS 4** - Framework CSS utilitário
- **Radix UI** - Componentes acessíveis e sem estilo
- **Wouter** - Roteamento leve para React
- **tRPC** - APIs type-safe end-to-end
- **React Hook Form** - Gerenciamento de formulários
- **Zod** - Validação de schemas

### Backend

- **Node.js** - Runtime JavaScript
- **Express** - Framework web minimalista
- **tRPC** - APIs type-safe
- **Drizzle ORM** - ORM TypeScript-first
- **MySQL** - Banco de dados relacional
- **AWS S3** - Armazenamento de arquivos

### Funcionalidades

- ✅ Agendamento de consultas online
- ✅ Sistema de disponibilidade do médico
- ✅ Assinatura digital de TCLE (Termo de Consentimento)
- ✅ Upload de documentos médicos
- ✅ Blog de artigos médicos
- ✅ Sistema de avaliações
- ✅ Dashboard administrativo completo
- ✅ Autenticação OAuth (Manus)
- ✅ Tema claro/escuro
- ✅ Design responsivo

---

## 📋 Pré-requisitos

- **Node.js** 22.x ou superior
- **pnpm** 10.x ou superior
- **MySQL** 8.0 ou superior
- **Conta AWS** (para S3)
- **Credenciais OAuth** (Manus)

---

## 🛠️ Instalação e Configuração

### 1. Clone o Repositório

```bash
git clone https://github.com/docnathanleao/telemedicina-doctor-site.git
cd telemedicina-doctor-site
```

### 2. Instale as Dependências

```bash
pnpm install
```

### 3. Configure o Banco de Dados

Crie um banco de dados MySQL e importe o schema:

```bash
mysql -u seu_usuario -p
```

```sql
CREATE DATABASE telemedicina CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'seu_usuario'@'localhost' IDENTIFIED BY 'sua_senha';
GRANT ALL PRIVILEGES ON telemedicina.* TO 'seu_usuario'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

Importe o schema:

```bash
mysql -u seu_usuario -p telemedicina < schema.sql
```

### 4. Configure as Variáveis de Ambiente

Copie o arquivo `.env.example` para `.env` e preencha com suas credenciais:

```bash
cp .env.example .env
```

Edite o arquivo `.env`:

```ini
DATABASE_URL=mysql://seu_usuario:sua_senha@localhost:3306/telemedicina
PORT=3000
NODE_ENV=development
OAUTH_CLIENT_ID=seu_client_id
OAUTH_CLIENT_SECRET=seu_client_secret
OAUTH_REDIRECT_URI=http://localhost:3000/api/auth/callback
AWS_ACCESS_KEY_ID=sua_aws_key
AWS_SECRET_ACCESS_KEY=sua_aws_secret
AWS_REGION=us-east-1
AWS_S3_BUCKET=seu-bucket
JWT_SECRET=seu_jwt_secret_aleatorio
```

### 5. Execute o Projeto

**Modo de Desenvolvimento:**

```bash
pnpm dev
```

O projeto estará disponível em `http://localhost:3000`.

**Modo de Produção:**

```bash
pnpm build
pnpm start
```

---

## 📁 Estrutura do Projeto

```
telemedicina-doctor-site/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/    # Componentes reutilizáveis
│   │   ├── pages/         # Páginas da aplicação
│   │   ├── hooks/         # Hooks customizados
│   │   ├── contexts/      # Contextos React
│   │   ├── lib/           # Utilitários e configurações
│   │   └── index.css      # Estilos globais
│   └── index.html
├── server/                # Backend Express
│   ├── _core/            # Configurações do servidor
│   ├── routers.ts        # Rotas tRPC
│   ├── db.ts             # Conexão com banco de dados
│   └── storage.ts        # Configuração S3
├── drizzle/              # Schema e migrações do banco
│   ├── schema.ts         # Definição das tabelas
│   └── *.sql             # Arquivos de migração
├── shared/               # Código compartilhado
│   ├── types.ts          # Tipos TypeScript
│   └── const.ts          # Constantes
├── schema.sql            # Schema completo do banco
├── GUIA_HOSPEDAGEM.md    # Guia de hospedagem
├── REVISAO_MOBILE.md     # Análise de responsividade
└── package.json
```

---

## 📱 Responsividade Mobile

O projeto foi desenvolvido com **mobile-first** em mente, utilizando TailwindCSS para garantir uma experiência consistente em todos os dispositivos. Para mais detalhes sobre a implementação de responsividade, consulte o arquivo `REVISAO_MOBILE.md`.

---

## 🚀 Deploy para Produção

Para instruções detalhadas sobre como hospedar o projeto em produção, configurar o banco de dados, e gerenciar variáveis de ambiente, consulte o arquivo `GUIA_HOSPEDAGEM.md`.

### Resumo Rápido

1. Configure um servidor VPS ou use uma plataforma de hospedagem
2. Configure o banco de dados MySQL
3. Configure as variáveis de ambiente
4. Execute `pnpm build` para compilar o projeto
5. Execute `pnpm start` para iniciar o servidor
6. Use PM2 para gerenciar o processo em produção

---

## 🧪 Testes

Execute os testes com:

```bash
pnpm test
```

---

## 📝 Scripts Disponíveis

- `pnpm dev` - Inicia o servidor de desenvolvimento
- `pnpm build` - Compila o projeto para produção
- `pnpm start` - Inicia o servidor em modo de produção
- `pnpm check` - Verifica erros de TypeScript
- `pnpm format` - Formata o código com Prettier
- `pnpm test` - Executa os testes
- `pnpm db:push` - Gera e aplica migrações do banco de dados

---

## 🔐 Segurança

- Todas as senhas são armazenadas com hash bcrypt
- Autenticação via OAuth (Manus)
- JWT para gerenciamento de sessões
- HTTPS obrigatório em produção
- Validação de entrada com Zod
- Proteção contra CSRF e XSS

---

## 📄 Licença

Este projeto está sob a licença MIT.

---

## 👨‍⚕️ Autor

**Dr. Nathan L. G. Leão**

Para dúvidas ou suporte, entre em contato através do site.
