# VestQuiz - Guia de Instalação e Execução

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** (versão 18 ou superior) - [Download](https://nodejs.org/)
- **pnpm** (gerenciador de pacotes) - [Instalação](https://pnpm.io/installation)
- **Chave de API do Google Gemini** - [Obter chave](https://aistudio.google.com/app/apikeys)

## 🚀 Instalação

### 1. Extrair o arquivo .zip

```bash
unzip vestquiz.zip
cd vestquiz
```

### 2. Instalar dependências

```bash
pnpm install
```

### 3. Configurar a chave de API do Gemini

Crie um arquivo `.env.local` na raiz do projeto:

```bash
echo "VITE_GEMINI_API_KEY=sua_chave_de_api_aqui" > .env.local
```

**Importante:** Substitua `sua_chave_de_api_aqui` pela sua chave de API do Google Gemini.

## ▶️ Executar o projeto

### Modo de desenvolvimento

```bash
pnpm dev
```

O aplicativo estará disponível em `http://localhost:5173`

### Build para produção

```bash
pnpm build
```

### Visualizar a build de produção

```bash
pnpm preview
```

## 📁 Estrutura do Projeto

```
vestquiz/
├── client/                    # Código do frontend
│   ├── src/
│   │   ├── pages/
│   │   │   └── Home.tsx      # Página principal do VestQuiz
│   │   ├── components/       # Componentes reutilizáveis
│   │   ├── App.tsx           # Componente raiz
│   │   ├── main.tsx          # Entrada da aplicação
│   │   └── index.css         # Estilos globais
│   ├── public/               # Arquivos estáticos
│   └── index.html            # HTML principal
├── package.json              # Dependências do projeto
├── vite.config.ts            # Configuração do Vite
└── tsconfig.json             # Configuração do TypeScript
```

## 🎯 Como usar o VestQuiz

1. **Clique em "Gerar Pergunta"** - O sistema irá gerar uma pergunta de múltipla escolha sobre vestibulinho
2. **Selecione uma alternativa** - Clique em uma das cinco opções (A, B, C, D ou E)
3. **Clique em "Verificar Resposta"** - A IA analisará sua resposta e fornecerá uma explicação
4. **Veja o resultado** - Você receberá feedback indicando se acertou ou errou, com uma explicação detalhada
5. **Próxima pergunta** - Clique em "Próxima Pergunta" para gerar uma nova questão

## 🔧 Tecnologias Utilizadas

- **React 19** - Biblioteca de UI
- **TypeScript** - Linguagem de programação
- **Tailwind CSS 4** - Framework de estilos
- **Vite** - Bundler e dev server
- **Lucide React** - Ícones
- **Google Gemini 2.5 Flash** - Modelo de IA para geração e verificação de perguntas

## 🐛 Troubleshooting

### Erro: "VITE_GEMINI_API_KEY is not set"

**Solução:** Certifique-se de que o arquivo `.env.local` foi criado corretamente e contém sua chave de API do Gemini.

### Erro: "Erro ao gerar pergunta"

**Solução:** 
- Verifique sua conexão com a internet
- Confirme se sua chave de API do Gemini é válida
- Verifique se você tem saldo/créditos na sua conta do Google Cloud

### Aplicação não inicia

**Solução:**
- Limpe o cache: `rm -rf node_modules && pnpm install`
- Verifique se você está usando Node.js 18 ou superior: `node --version`

## 📝 Notas Importantes

- A chave de API do Gemini será exposta no código do frontend, pois este é um aplicativo frontend-only
- Para uso em produção, considere implementar um backend que intermedie as chamadas à API
- O aplicativo não armazena dados - cada pergunta é gerada dinamicamente

## 📧 Suporte

Para mais informações sobre o Google Gemini API, visite: https://ai.google.dev/

## 📄 Licença

Este projeto é fornecido como está, sem garantias.
