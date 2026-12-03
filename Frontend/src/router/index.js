import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'

import LoginView from '../views/LoginView.vue'
import CadastroView from '../views/CadastroView.vue'
import FilmesView from '../views/FilmesView.vue'
import FavoritosView from '../views/FavoritosView.vue'

const routes = [
  { path: '/', redirect: { name: 'filmes' } },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { somenteVisitante: true, titulo: 'Entrar' },
  },
  {
    path: '/cadastro',
    name: 'cadastro',
    component: CadastroView,
    meta: { somenteVisitante: true, titulo: 'Criar conta' },
  },
  {
    path: '/catalogo',
    name: 'filmes',
    component: FilmesView,
    meta: { requerLogin: true, layoutCompleto: true, titulo: 'Catálogo' },
  },
  {
    path: '/favoritos',
    name: 'favoritos',
    component: FavoritosView,
    meta: { requerLogin: true, layoutCompleto: true, titulo: 'Minha Lista' },
  },
  { path: '/:caminho(.*)*', redirect: { name: 'filmes' } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(destino, _origem, posicaoSalva) {
    if (posicaoSalva) return posicaoSalva
    if (destino.hash) return { el: destino.hash, behavior: 'smooth' }
    return { top: 0 }
  },
})

// Protege as telas que exigem login e impede visitantes logados de voltar ao login.
router.beforeEach((destino) => {
  const auth = useAuthStore()

  if (destino.meta.requerLogin && !auth.estaAutenticado) {
    return { name: 'login', query: { redirecionar: destino.fullPath } }
  }
  if (destino.meta.somenteVisitante && auth.estaAutenticado) {
    return { name: 'filmes' }
  }
})

router.afterEach((destino) => {
  document.title = destino.meta.titulo ? `${destino.meta.titulo} · ViceFlix` : 'ViceFlix'
})

export default router
