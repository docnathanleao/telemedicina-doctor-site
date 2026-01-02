# Guia de Hospedagem e Configuração do Banco de Dados

Este guia detalha os passos necessários para hospedar o seu site de telemedicina e configurar o banco de dados MySQL para produção.

## Pré-requisitos

Antes de começar, você precisará de:

- **Um servidor ou ambiente de hospedagem:** Pode ser um VPS (Virtual Private Server) em provedores como DigitalOcean, AWS, Google Cloud, ou uma plataforma de hospedagem de aplicações Node.js.
- **Um provedor de banco de dados MySQL:** Você pode instalar o MySQL no seu próprio servidor ou usar um serviço de banco de dados gerenciado (ex: Amazon RDS, DigitalOcean Managed Databases).
- **Node.js e pnpm instalados** no seu ambiente de desenvolvimento/servidor.
- **Acesso ao terminal/linha de comando** do seu servidor.

---

## Passo 1: Configurando o Banco de Dados MySQL

O projeto utiliza o Drizzle ORM para interagir com o banco de dados. O schema completo está disponível no arquivo `schema.sql`.

### 1.1. Crie o Banco de Dados e o Usuário

Acesse o seu servidor MySQL e execute os seguintes comandos. Substitua `telemedicina`, `seu_usuario` e `sua_senha_segura` pelos valores desejados.

```sql
CREATE DATABASE telemedicina CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'seu_usuario'@'localhost' IDENTIFIED BY 'sua_senha_segura';
GRANT ALL PRIVILEGES ON telemedicina.* TO 'seu_usuario'@'localhost';
FLUSH PRIVILEGES;
```

### 1.2. Importe o Schema do Banco de Dados

Use o arquivo `schema.sql` gerado para criar todas as tabelas necessárias. Execute o comando abaixo no terminal do seu servidor, substituindo os placeholders.

```bash
mysql -u seu_usuario -p telemedicina < /caminho/para/o/projeto/schema.sql
```

Você será solicitado a inserir a senha do usuário do banco de dados.

---

## Passo 2: Configurando o Backend (Servidor)

O backend é uma aplicação Node.js/Express que serve a API para o frontend.

### 2.1. Clone o Repositório

Se ainda não o fez, clone o repositório para o seu servidor:

```bash
git clone https://github.com/docnathanleao/telemedicina-doctor-site.git
cd telemedicina-doctor-site
```

### 2.2. Instale as Dependências

```bash
pnpm install
```

### 2.3. Configure as Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto, copiando o `.env.example`. Preencha com suas próprias credenciais. Veja a seção **Variáveis de Ambiente** abaixo para mais detalhes.

```bash
cp .env.example .env
nano .env  # ou use seu editor de texto preferido
```

### 2.4. Build e Inicie o Servidor

Para produção, você deve compilar o projeto e iniciar o servidor otimizado.

```bash
# Compilar o frontend e o backend
pnpm build

# Iniciar o servidor em modo de produção
pnpm start
```

O servidor estará rodando na porta especificada na sua variável `PORT` (padrão: 3000). É recomendado usar um gerenciador de processos como o **PM2** para manter a aplicação rodando em segundo plano e reiniciá-la automaticamente em caso de falhas.

```bash
# Instalar PM2 globalmente
npm install -g pm2

# Iniciar a aplicação com PM2
pm2 start dist/index.js --name telemedicina-api
```

---

## Passo 3: Configurando o Frontend (Cliente)

O frontend é servido estaticamente pelo backend. O comando `pnpm build` já cuida de compilar os arquivos do React/Vite e colocá-los na pasta `dist/client`, que o servidor Express irá servir.

Se você preferir hospedar o frontend separadamente em uma plataforma como **Vercel** ou **Netlify**, você pode:

1.  Fazer o deploy do diretório `client` do seu repositório.
2.  Configurar o **Comando de Build** para: `cd .. && pnpm install && pnpm build` (ajuste conforme a estrutura da plataforma).
3.  Configurar o **Diretório de Publicação** para: `client/dist`.
4.  Adicionar a variável de ambiente `VITE_API_URL` apontando para a URL do seu backend (ex: `https://api.seusite.com`).

---

## Passo 4: Variáveis de Ambiente (`.env`)

Este arquivo é crucial para a segurança e configuração da sua aplicação. **Nunca o exponha publicamente.**

```ini
# Configuração do Banco de Dados
# Substitua com os dados do seu banco de dados MySQL
DATABASE_URL=mysql://seu_usuario:sua_senha_segura@localhost:3306/telemedicina

# Configuração do Servidor
PORT=3000
NODE_ENV=production

# Configuração do OAuth (Login com Manus)
# Obtenha estas credenciais no painel do Manus
OAUTH_CLIENT_ID=seu_client_id_aqui
OAUTH_CLIENT_SECRET=seu_client_secret_aqui
OAUTH_REDIRECT_URI=https://seusite.com/api/auth/callback

# Configuração do AWS S3 (para upload de arquivos)
# Crie um bucket no S3 e um usuário IAM com as permissões necessárias
AWS_ACCESS_KEY_ID=sua_aws_access_key
AWS_SECRET_ACCESS_KEY=sua_aws_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=seu-bucket-name

# Segredo para JWT (JSON Web Token)
# Gere uma string aleatória e segura (ex: openssl rand -hex 32)
JWT_SECRET=seu_segredo_jwt_aleatorio_e_seguro_aqui

# Integrações (Opcional)
WHATSAPP_API_KEY=sua_chave_api_whatsapp
EMAIL_SERVICE_API_KEY=sua_chave_api_servico_email
```

---

## Considerações Finais

- **Segurança:** Configure um firewall no seu servidor (ex: UFW) e use HTTPS para todas as comunicações. Um proxy reverso como o Nginx pode ser usado para gerenciar certificados SSL (com Let's Encrypt) e direcionar o tráfego para a sua aplicação Node.js.
- **Domínio:** Aponte o seu domínio para o endereço de IP do seu servidor (ou para a plataforma de hospedagem do frontend).
- **Manutenção:** Monitore os logs da sua aplicação com `pm2 logs telemedicina-api` e realize backups regulares do seu banco de dados.

Com estes passos, sua aplicação de telemedicina estará online e pronta para uso.
