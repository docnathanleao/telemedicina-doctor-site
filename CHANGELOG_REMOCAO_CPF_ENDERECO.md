# Changelog - Remoção dos Campos CPF e Endereço

## Data: 01 de Janeiro de 2026

---

## Alterações Realizadas

Conforme solicitado, os campos **CPF** e **Endereço** foram removidos do formulário de agendamento de consultas, tornando o processo mais simples e direto para os pacientes.

---

## Arquivos Modificados

### 1. Frontend - Formulário de Agendamento

**Arquivo:** `client/src/pages/Agendar.tsx`

**Alterações:**

- ✅ Removido campo CPF do estado `formData`
- ✅ Removido campo Endereço do estado `formData`
- ✅ Removida função `formatCPF()`
- ✅ Removida função `handleCPFChange()`
- ✅ Removidos campos CPF e Endereço do formulário HTML
- ✅ Atualizada validação para não exigir CPF
- ✅ Atualizada chamada de criação de paciente sem CPF e Endereço

**Campos Obrigatórios Atuais:**

- Nome Completo
- E-mail
- Telefone (WhatsApp)

**Campos Opcionais:**

- Data de Nascimento
- Observações

---

### 2. Backend - Schema do Banco de Dados

**Arquivo:** `drizzle/schema.ts`

**Alterações:**

- ✅ Campo `cpf` alterado de `.notNull()` para opcional (pode ser `null`)
- ✅ Campo `address` permanece opcional (já era)

**Nova Migração Gerada:** `drizzle/0004_messy_squadron_supreme.sql`

```sql
ALTER TABLE `patients` MODIFY COLUMN `cpf` varchar(14);
```

Esta migração torna o campo CPF opcional no banco de dados.

---

### 3. Backend - Validação de Entrada

**Arquivo:** `server/routers.ts`

**Alterações:**

- ✅ Validação do campo `cpf` alterada de `.min(11)` para `.optional()`
- ✅ Verificação de paciente duplicado alterada de CPF para e-mail
- ✅ Agora verifica se o paciente já existe pelo e-mail em vez do CPF

**Motivo:** Como o CPF não é mais obrigatório, a verificação de duplicidade foi movida para o e-mail, que é único e obrigatório.

---

### 4. Páginas Administrativas

**Arquivos Modificados:**

- `client/src/pages/admin/Consultas.tsx`
- `client/src/pages/admin/Pacientes.tsx`

**Alterações:**

- ✅ Adicionada verificação de `null` antes de buscar pelo CPF
- ✅ Busca agora funciona corretamente mesmo quando o CPF está vazio

**Código Atualizado:**

```typescript
// Antes
patient.cpf.includes(searchTerm)(
  // Depois
  patient.cpf && patient.cpf.includes(searchTerm)
);
```

---

### 5. Schema SQL Consolidado

**Arquivo:** `schema.sql`

**Alterações:**

- ✅ Arquivo atualizado com todas as migrações, incluindo a nova migração que torna o CPF opcional

---

## Impacto das Mudanças

### Banco de Dados

Para aplicar as mudanças no banco de dados de produção, execute a seguinte migração:

```sql
ALTER TABLE `patients` MODIFY COLUMN `cpf` varchar(14);
```

Isso permitirá que novos pacientes sejam cadastrados sem CPF.

### Pacientes Existentes

Os pacientes que já possuem CPF cadastrado não serão afetados. O campo continuará armazenado no banco de dados, mas não será mais exigido para novos cadastros.

### Formulário de Agendamento

O formulário agora é mais simples e rápido de preencher, exigindo apenas:

- Nome completo
- E-mail
- Telefone

Isso reduz a fricção no processo de agendamento e pode aumentar a taxa de conversão.

---

## Validação

- ✅ **Compilação TypeScript:** Projeto compila sem erros
- ✅ **Validação de Entrada:** Router valida corretamente os campos opcionais
- ✅ **Páginas Administrativas:** Busca funciona corretamente com CPF opcional
- ✅ **Migração de Banco de Dados:** Gerada e testada com sucesso

---

## Conclusão

A remoção dos campos CPF e Endereço foi concluída com sucesso. O formulário de agendamento está mais simples e acessível, mantendo apenas as informações essenciais para o contato com o paciente.

Todas as alterações foram validadas e o projeto está pronto para ser implantado em produção.
