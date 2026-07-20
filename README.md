# Conhecer Melhor Alguém

Arquitetura inicial de uma experiência mobile-first para conhecer pessoas por meio de uma conversa guiada. O fluxo público apresenta uma pergunta por vez, valida respostas, salva cada mudança no dispositivo e permite retomar uma sessão interrompida.

## Stack

React 19, TypeScript, Vite, Tailwind CSS, React Router, React Hook Form, Zod, Supabase (preparado), Vitest e React Testing Library.

## Requisitos

- Node.js 20.19+ ou 22.12+
- npm 10+

## Instalação e execução

```bash
npm install
cp .env.example .env
npm run dev
```

A demonstração fica em `http://localhost:5173/form/demo`. As variáveis do Supabase são opcionais nesta etapa:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Sem elas, o cliente remoto não é criado e a demonstração segue funcionando com dados mockados e persistência local.

## Configuração do Supabase

1. No painel do projeto, abra **Project Settings > API**.
2. Copie `.env.example` para `.env` e informe a URL do projeto e a chave pública `publishable`/`anon`. Nunca coloque a chave `service_role` em uma variável `VITE_*`.
3. Abra o **SQL Editor** do Supabase e execute, em ordem, as migrações da pasta `supabase/migrations`.
4. Reinicie `npm run dev` depois de alterar o `.env`.

A migração cria e popula o formulário `demo`, ativa RLS e disponibiliza apenas a leitura de formulários publicados. Respostas e nomes não possuem leitura pública. O envio anônimo acontece pela função transacional `submit_form_response`, que valida o formulário, as perguntas e os valores antes de gravar a resposta.

Quando as variáveis estão presentes, `formRepository` tenta carregar o formulário remoto e usa o mock se o projeto ainda estiver indisponível. `responseRepository` envia a resposta pela função RPC; se a chamada falhar, a conclusão continua salva no `localStorage` para evitar perda de dados.

Cada sessão recebe um `submissionId` UUID persistido localmente. A migração `20260719180000_response_idempotency.sql` cria uma restrição única para esse identificador e faz a RPC retornar a resposta já existente em tentativas repetidas. Assim, atualizar a página ou tentar sincronizar novamente não cria respostas duplicadas.

## Comandos

```bash
npm run dev          # servidor local
npm run test         # testes em execução única
npm run test:watch   # testes durante o desenvolvimento
npm run type-check   # validação estrita do TypeScript
npm run lint         # ESLint
npm run format       # Prettier
npm run build        # type-check e build de produção
```

## Estrutura principal

```text
src/
├── app/                         # roteador e raiz da aplicação
├── components/ui/               # componentes visuais reutilizáveis
├── features/form/
│   ├── components/              # telas, navegação e tipos de pergunta
│   ├── data/demoForm.ts          # formulário mockado
│   ├── hooks/useFormSession.ts   # orquestração da sessão
│   ├── pages/PublicFormPage.tsx  # rota pública
│   ├── schemas/                  # regras Zod por tipo de pergunta
│   └── types/                    # domínio do formulário
├── lib/supabase.ts               # cliente opcional do Supabase
├── services/                     # persistência e repositórios
└── tests/                        # testes de armazenamento e fluxo
```

## Salvamento local

`localProgressStorage.ts` é a única camada que acessa `localStorage`. Cada formulário usa a chave `know-someone:form-progress:{formId}`. O registro inclui versão, nome opcional, índice atual, respostas, datas e estado de conclusão.

O carregamento valida o conteúdo com Zod e retorna `null` para JSON inválido, versão desconhecida, formato incompatível ou indisponibilidade do armazenamento. Registros da versão 1 são migrados em memória para a versão 2, que inclui o identificador da submissão e o estado `pending`, `synced` ou `failed`. Uma sessão encontrada não é alterada até a pessoa escolher continuar ou recomeçar. Ao concluir, o estado final permanece salvo até ser removido explicitamente.

## Decisões técnicas

- `useFormSession` concentra navegação, respostas, validação, recuperação e conclusão sem estado global.
- Cada tipo de pergunta tem seu próprio componente e usa uma interface de domínio comum.
- `localStorage` é a fonte durável durante o preenchimento; o repositório de respostas é uma fronteira preparada para sincronização posterior.
- O cliente Supabase é opcional para não bloquear o modo de demonstração.
- A interface usa elementos nativos, foco visível, mensagens acessíveis e controles com áreas confortáveis para toque.

## Limitações atuais

- O formulário vem de dados mockados e existe apenas na rota `demo`.
- Não há fila offline automática; o reenvio é acionado pela tela de conclusão.
- Não há autenticação, administração, analytics, e-mail ou pagamentos.
- O progresso é específico do navegador/dispositivo e não é criptografado.

## Próximos passos sugeridos

1. Automatizar novas tentativas com backoff quando a conexão retornar.
2. Gerar tipos TypeScript diretamente a partir do schema remoto.
3. Incluir testes E2E em tamanhos mobile e testes de integração contra um Supabase local.
4. Exibir uma área administrativa protegida para leitura das respostas.
5. Preparar variáveis e proteção de ambientes Preview/Production na Vercel.
