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

O carregamento valida o conteúdo com Zod e retorna `null` para JSON inválido, outra versão, formato incompatível ou indisponibilidade do armazenamento. Uma sessão encontrada não é alterada até a pessoa escolher continuar ou recomeçar. Ao concluir, o estado final permanece salvo até ser removido explicitamente.

## Decisões técnicas

- `useFormSession` concentra navegação, respostas, validação, recuperação e conclusão sem estado global.
- Cada tipo de pergunta tem seu próprio componente e usa uma interface de domínio comum.
- `localStorage` é a fonte durável durante o preenchimento; o repositório de respostas é uma fronteira preparada para sincronização posterior.
- O cliente Supabase é opcional para não bloquear o modo de demonstração.
- A interface usa elementos nativos, foco visível, mensagens acessíveis e controles com áreas confortáveis para toque.

## Limitações atuais

- O formulário vem de dados mockados e existe apenas na rota `demo`.
- O envio remoto é simulado e não há fila offline.
- Não há autenticação, administração, analytics, e-mail ou pagamentos.
- O progresso é específico do navegador/dispositivo e não é criptografado.

## Próximos passos sugeridos

1. Definir o schema de formulários e respostas no Supabase com políticas RLS.
2. Criar implementações Supabase dos repositórios existentes.
3. Adicionar sincronização oportunista com idempotência e status de envio.
4. Incluir testes E2E em tamanhos mobile e uma estratégia explícita de migração do progresso local.
5. Preparar a configuração de deploy e redirects SPA na Vercel.
