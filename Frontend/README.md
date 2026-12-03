# ViceFlix — Frontend (Vue.js)

Frontend da plataforma de filmes **ViceFlix** (Situação de Aprendizagem MangeFlix), com identidade visual de pôr do sol neon. Consome a API REST em Django REST Framework do repositório de backend.

## Stack

- Vue 3 (Composition API, `<script setup>`) + Vite 5
- Vue Router 4 (rotas protegidas por login)
- Pinia (estado global: autenticação, filmes, favoritos e notificações)
- Axios (requisições HTTP com JWT e renovação automática do token)
- CSS puro com variáveis (sem framework de UI), fontes Montserrat e Pacifico

## Como executar

Pré-requisitos: Node.js 20 ou superior. Por padrão, o frontend usa a API pública `https://backend-somativa-production.up.railway.app/api/`.

```bash
npm install
cp .env.example .env   # ajuste VITE_API_URL=http://127.0.0.1:8000/api/ para usar o backend local
npm run dev
```

Acesse `http://localhost:5173`. Em produção, configure `VITE_API_URL` com a URL pública da API no ambiente de build do frontend; o domínio `.railway.internal` só é acessível entre serviços da Railway, não pelo navegador.

Para gerar a versão de produção: `npm run build` (saída em `dist/`).

### Backend

No repositório do backend:

```bash
pip install -r requirements.txt
python manage.py migrate
python manage.py popular_filmes   # cadastra o catálogo, incluindo os 7 filmes do JSON do ViceFlix
python manage.py runserver
```

## Telas

| Rota | Tela | Acesso |
| :--- | :--- | :--- |
| `/login` | `LoginView.vue` — usuário ou e-mail + senha, erros de validação e de credenciais | Pública |
| `/cadastro` | `CadastroView.vue` — nome, e-mail, senha e confirmação, com erros por campo vindos da API | Pública |
| `/catalogo` | `FilmesView.vue` — banner em destaque, carrosséis por tema, catálogo completo com filtro por gênero e busca em tempo real | Login |
| `/favoritos` | `FavoritosView.vue` — lista do usuário, remoção e mensagem quando está vazia | Login |

O logout fica no menu do avatar (e no menu hambúrguer no celular) e volta para a tela de login. Os favoritos continuam salvos no banco.

## Estrutura

```text
src/
├── components/
│   ├── Navbar.vue            # menu fixo com glassmorphism, busca, avatar e menu mobile
│   ├── FilmeCard.vue         # cartão do filme (pôster 2:3, hover neon, favoritar)
│   ├── CarrosselFilmes.vue   # linha horizontal com setas de navegação
│   ├── HeroBanner.vue        # filme em destaque com rotação automática
│   ├── FilmeModal.vue        # detalhes, trailer simulado, elenco e recomendações
│   ├── AuthLayout.vue        # layout compartilhado de login e cadastro
│   ├── LogoViceFlix.vue      # logotipo tipográfico em CSS
│   ├── PosterImagem.vue      # imagem com fallback quando o link externo falha
│   ├── AvaliacaoEstrelas.vue, AppFooter.vue, ToastContainer.vue, Icone.vue
├── views/                    # LoginView, CadastroView, FilmesView, FavoritosView
├── stores/                   # auth, filmes, favoritos, notificacoes (Pinia)
├── services/                 # api (axios + JWT), authService, filmesService, favoritosService, sessao
├── data/
│   ├── filmes.json               # catálogo base do ViceFlix (chaves: nome, imagem, duração, ano de lançamento, nota)
│   ├── filmesComplementares.json # 5 filmes extras para o modo offline (total de 12)
│   └── detalhesFilmes.js         # sinopse, gênero, elenco e classificação complementares
└── utils/filmes.js           # adaptador entre o formato da API e o do JSON
```

## Integração com a API

| Ação | Endpoint |
| :--- | :--- |
| Cadastro | `POST /api/cadastro/` com `nome`, `email`, `password`, `confirmacao_senha` |
| Login | `POST /api/login/` com `username` (aceita usuário ou e-mail) e `password` → `access`, `refresh`, `user` |
| Renovar token | `POST /api/token/refresh/` (automático quando a API responde 401) |
| Catálogo | `GET /api/filmes/` |
| Favoritos | `GET`/`POST /api/favoritos/` e `DELETE /api/favoritos/{id}/` com `Authorization: Bearer <token>` |

O frontend nunca envia o ID do usuário: a API identifica quem está logado pelo token JWT.

### Dois formatos de filme, uma interface

A API devolve `titulo`, `ano_lancamento`, `duracao`…; o JSON do ViceFlix usa `nome`, `ano de lançamento`, `duração`…. A função `normalizarFilme` (`src/utils/filmes.js`) aceita os dois formatos, então filmes novos cadastrados no Django Admin aparecem automaticamente no catálogo.

### Modo offline

- Se a API não responder (ou não tiver filmes), o catálogo usa os 12 filmes locais e mostra um aviso com o botão **Tentar novamente**.
- Se o login falhar por falta de conexão, a tela de login oferece **Explorar em modo demonstração**. Nesse modo os favoritos ficam só no `localStorage` do navegador. O modo serve para apresentar a interface sem o backend; a persistência no banco exige a API rodando.

## Responsividade e acessibilidade

- Layout fluido de 320px a telas grandes; menu hambúrguer abaixo de 860px.
- Em telas de toque, os botões dos cartões ficam sempre visíveis (sem depender de hover).
- Botões com `aria-label`, foco visível, modal fecha com `Esc` e respeito a `prefers-reduced-motion`.
