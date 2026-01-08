# Telemedicina - TODO

## Estrutura Base

- [x] Configurar esquema do banco de dados (pacientes, consultas, TCLE, blog, disponibilidade)
- [x] Implementar design system elegante com tema claro/escuro
- [x] Criar estrutura de navegação e layout

## Sistema de Agendamento

- [x] Formulário de dados do paciente (nome, email, telefone, CPF)
- [x] Seleção de data e horário disponível
- [x] Integração com calendário de disponibilidade do médico
- [x] Validação de horários já ocupados

## TCLE (Termo de Consentimento)

- [x] Formulário de TCLE com texto completo
- [x] Sistema de assinatura digital do paciente
- [x] Upload e armazenamento seguro do TCLE assinado
- [x] Visualização do TCLE pelo médico

## Painel Administrativo (Médico)

- [x] Dashboard com visão geral das consultas
- [x] Lista de consultas agendadas com filtros
- [x] Visualização detalhada de cada paciente
- [x] Gestão de disponibilidade de horários
- [x] Visualização de documentos e TCLEs

## Sistema de Blog

- [x] Criação de artigos médicos
- [x] Edição de artigos existentes
- [x] Publicação/despublicação de artigos
- [x] Listagem pública de artigos
- [x] Página individual de artigo

## Calendário e Disponibilidade

- [x] Calendário visual para o médico
- [x] Configuração de horários disponíveis
- [x] Visualização de horários ocupados
- [x] Bloqueio de datas/horários específicos

## Videochamada

- [x] Geração de link único para cada consulta (Jitsi Meet)
- [x] Integração com sala virtual (Jitsi Meet)
- [x] Botão de acesso direto à videochamada

## Notificações e Alertas

- [x] Envio de confirmação via WhatsApp com link da consulta
- [x] Alerta ao médico quando novo paciente agenda
- [ ] Lembrete automático no dia da consulta (futuro)

## Upload de Documentos

- [x] Upload de exames pelo paciente
- [x] Upload de documentos médicos
- [x] Armazenamento seguro no S3
- [x] Visualização de documentos pelo médico

## Segurança

- [x] Autenticação do médico (admin)
- [x] Proteção de dados sensíveis
- [x] Armazenamento seguro de documentos no S3

## Novas Funcionalidades (Solicitadas)

- [x] Seção de Perguntas Frequentes (FAQ) na página inicial
- [x] Sistema de avaliações para pacientes deixarem feedback
- [x] Lembretes automáticos por email antes das consultas
- [x] Personalizar site com nome Dr. Nathan L. G. Leão

## Refatoração de Autenticação (Novo Fluxo)

- [x] Atualizar schema para adicionar tabela de senhas de pacientes
- [x] Refatorar agendamento para criar conta automaticamente com email
- [x] Gerar senhas aleatórias para pacientes
- [x] Implementar página de login do paciente
- [x] Criar página de atendimento do paciente com consultas
- [x] Criar página de arquivos/documentos do paciente
- [ ] Implementar envio de senha via WhatsApp
- [ ] Testar fluxo completo de agendamento até acesso


## Otimizações Solicitadas (Sprint 2)
- [x] Remover campos de CPF e endereço do formulário de agendamento
- [x] Remover obrigatoriedade de login pelo Manus OAuth
- [x] Simplificar fluxo de autenticação para pacientes
- [x] Otimizar todas as páginas para mobile
- [x] Testar responsividade em diferentes tamanhos de tela
- [ ] Fazer commit de todas as alterações


## Envio de Email (Nova Solicitação)
- [ ] Configurar serviço de envio de email (SMTP ou API)
- [ ] Implementar função de envio de email com credenciais e detalhes da consulta
- [ ] Integrar envio automático no fluxo de agendamento
- [ ] Testar envio de email


## Funcionalidade de Exclusão (Nova Solicitação)
- [ ] Adicionar endpoint de exclusão de consultas no backend
- [ ] Adicionar endpoint de exclusão de pacientes no backend
- [ ] Implementar botão de exclusão na página de consultas do admin
- [ ] Implementar botão de exclusão na página de pacientes do admin
- [ ] Adicionar confirmação de exclusão com modal
- [ ] Testar exclusão de consultas e pacientes


## Upload de Documentos pelo Paciente (Nova Solicitação)
- [x] Adicionar componente de upload na página de atendimento do paciente
- [x] Implementar endpoint de upload de arquivos no backend
- [x] Armazenar arquivos no S3 com segurança
- [x] Listar documentos carregados na página do paciente
- [x] Permitir download e visualização de documentos
- [x] Adicionar validação de tipo de arquivo (PDF, imagens, etc)
- [x] Implementar limite de tamanho de arquivo


## Melhorias de UX (Nova Solicitação)
- [x] Destacar visualmente apenas dias disponíveis no calendário
- [x] Reformatar página de confirmação com resumo claro da consulta
- [x] Incluir senha temporária na mensagem do WhatsApp
- [ ] Testar fluxo completo de agendamento


## Sistema de Feedback Pós-Consulta (Nova Solicitação)
- [x] Criar tabela de feedback no banco de dados (já existia)
- [x] Adicionar endpoints de feedback no backend (já existiam)
- [x] Criar interface de avaliação na página do paciente
- [x] Permitir avaliação apenas após consulta concluída
- [x] Implementar visualização de feedbacks no painel admin (já existia)
- [x] Adicionar notificação ao médico quando houver novo feedback (já existia)
- [ ] Testar fluxo completo de feedback


## Botões de Login no Header (Nova Solicitação)
- [x] Adicionar botão "Login Admin" no header para o médico
- [x] Adicionar botão "Login Paciente" no header em destaque
- [x] Garantir que ambos os botões sejam visíveis e responsivos
- [ ] Testar navegação para ambos os logins


## Remover Autenticação Forçada Manus (Bug Crítico)
- [x] Identificar onde está ocorrendo o redirecionamento automático para autenticação
- [x] Remover redirecionamento de páginas públicas (Home, Blog, Agendar, FAQ)
- [x] Garantir que apenas rotas /admin/* exijam autenticação Manus
- [ ] Testar navegação em mobile sem redirecionamentos indesejados


## Correção de Bugs de Login (Crítico)
- [ ] Investigar por que página de admin não está funcionando
- [ ] Corrigir autenticação do admin
- [ ] Investigar por que login de paciente rejeita credenciais corretas
- [ ] Corrigir validação de senha do paciente
- [ ] Testar fluxo completo de login admin
- [ ] Testar fluxo completo de login paciente


## Correção do Botão Admin no Header
- [x] Corrigir botão "Admin" para redirecionar para /admin/login ao invés de /admin/dashboard


## Ajuste de Layout do Header para Tablet
- [x] Melhorar responsividade do header em tablets (768px-1024px)
- [x] Ajustar espaçamento entre botões
- [x] Garantir que nome do médico não quebre em duas linhas


## Correções Críticas de Agendamento e Login
- [x] Investigar e corrigir problema de login do paciente (credenciais não funcionando) - corrigido uso incorreto de mutation
- [x] Investigar e corrigir problema de agendamento não sendo salvo - corrigido fluxo de email
- [x] Bloquear horários passados no calendário (não permitir agendamento retroativo)
- [x] Implementar validação para prevenir choque de horários (dois agendamentos no mesmo horário)
- [x] Validar no backend se horário já está ocupado antes de criar agendamento


## Seção Sobre o Médico
- [x] Criar seção "Sobre o Médico" na homepage
- [x] Adicionar foto profissional (placeholder inicialmente)
- [x] Incluir especialidade, CRM, formação e abordagem médica
- [x] Garantir responsividade mobile
