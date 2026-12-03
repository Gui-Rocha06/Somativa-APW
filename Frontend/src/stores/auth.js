import { defineStore } from 'pinia'
import { authService } from '../services/authService.js'
import { sessao } from '../services/sessao.js'
import { useFavoritosStore } from './favoritos.js'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    usuario: sessao.obterUsuario(),
    accessToken: sessao.obterAccessToken(),
    modoDemo: sessao.estaEmModoDemo(),
  }),

  getters: {
    estaAutenticado: (state) => Boolean(state.accessToken) || state.modoDemo,
    nomeExibicao: (state) => state.usuario?.nome || state.usuario?.username || 'Visitante',
    iniciais() {
      return this.nomeExibicao
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((parte) => parte[0].toUpperCase())
        .join('')
    },
  },

  actions: {
    async login(identificador, senha) {
      const resposta = await authService.login({ identificador, senha })
      sessao.salvarLogin(resposta)
      this.usuario = resposta.user
      this.accessToken = resposta.access
      this.modoDemo = false
    },

    async cadastrar(dadosCadastro) {
      return authService.cadastrar(dadosCadastro)
    },

    /** Permite navegar pela interface quando a API Django está offline. */
    entrarModoDemo() {
      const usuarioDemo = { nome: 'Visitante', username: 'visitante' }
      sessao.salvarModoDemo(usuarioDemo)
      this.usuario = usuarioDemo
      this.accessToken = null
      this.modoDemo = true
    },

    /** Limpa só a sessão local; os favoritos continuam salvos no banco. */
    logout() {
      sessao.limpar()
      this.usuario = null
      this.accessToken = null
      this.modoDemo = false
      useFavoritosStore().$reset()
    },
  },
})
