import { defineStore } from 'pinia'
import { favoritosService } from '../services/favoritosService.js'
import { extrairMensagemErro } from '../services/api.js'
import { useAuthStore } from './auth.js'
import { useNotificacoesStore } from './notificacoes.js'

const CHAVE_FAVORITOS_DEMO = 'viceflix_favoritos_demo'

function lerFavoritosDemo() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_FAVORITOS_DEMO)) ?? []
  } catch {
    return []
  }
}

export const useFavoritosStore = defineStore('favoritos', {
  state: () => ({
    itens: [], // [{ id, filme, dataFavoritado }]
    carregando: false,
    carregado: false,
    filmesEmProcessamento: [],
  }),

  getters: {
    total: (state) => state.itens.length,
    favoritoDoFilme: (state) => (filmeId) =>
      state.itens.find((favorito) => favorito.filme.id === filmeId),
    estaFavoritado() {
      return (filmeId) => Boolean(this.favoritoDoFilme(filmeId))
    },
    estaProcessando: (state) => (filmeId) => state.filmesEmProcessamento.includes(filmeId),
  },

  actions: {
    async carregar() {
      const auth = useAuthStore()
      if (!auth.estaAutenticado) return

      if (auth.modoDemo) {
        this.itens = lerFavoritosDemo()
        this.carregado = true
        return
      }

      this.carregando = true
      try {
        this.itens = await favoritosService.listarFavoritos()
        this.carregado = true
      } catch (erro) {
        useNotificacoesStore().erro(extrairMensagemErro(erro, 'Não foi possível carregar seus favoritos.'))
      } finally {
        this.carregando = false
      }
    },

    async alternar(filme) {
      if (this.estaFavoritado(filme.id)) {
        await this.remover(filme)
      } else {
        await this.adicionar(filme)
      }
    },

    async adicionar(filme) {
      const auth = useAuthStore()
      const notificacoes = useNotificacoesStore()
      if (this.estaFavoritado(filme.id) || this.estaProcessando(filme.id)) return

      if (auth.modoDemo) {
        this.itens.unshift({ id: `demo-${filme.id}`, filme, dataFavoritado: new Date().toISOString() })
        this.salvarFavoritosDemo()
        notificacoes.sucesso(`"${filme.nome}" foi adicionado à sua lista.`)
        return
      }

      if (!filme.vemDaApi) {
        notificacoes.erro('Este filme é do catálogo offline. Rode "python manage.py popular_filmes" no backend para favoritá-lo.')
        return
      }

      this.filmesEmProcessamento.push(filme.id)
      try {
        const novoFavorito = await favoritosService.adicionarFavorito(filme.id)
        this.itens.unshift(novoFavorito)
        notificacoes.sucesso(`"${filme.nome}" foi adicionado à sua lista.`)
      } catch (erro) {
        notificacoes.erro(extrairMensagemErro(erro, 'Não foi possível favoritar o filme.'))
        if (erro.response?.status === 400) await this.carregar()
      } finally {
        this.filmesEmProcessamento = this.filmesEmProcessamento.filter((id) => id !== filme.id)
      }
    },

    async remover(filme) {
      const auth = useAuthStore()
      const notificacoes = useNotificacoesStore()
      const favorito = this.favoritoDoFilme(filme.id)
      if (!favorito || this.estaProcessando(filme.id)) return

      if (auth.modoDemo) {
        this.itens = this.itens.filter((item) => item.id !== favorito.id)
        this.salvarFavoritosDemo()
        notificacoes.info(`"${filme.nome}" foi removido da sua lista.`)
        return
      }

      this.filmesEmProcessamento.push(filme.id)
      try {
        await favoritosService.removerFavorito(favorito.id)
        this.itens = this.itens.filter((item) => item.id !== favorito.id)
        notificacoes.info(`"${filme.nome}" foi removido da sua lista.`)
      } catch (erro) {
        notificacoes.erro(extrairMensagemErro(erro, 'Não foi possível remover o favorito.'))
      } finally {
        this.filmesEmProcessamento = this.filmesEmProcessamento.filter((id) => id !== filme.id)
      }
    },

    salvarFavoritosDemo() {
      localStorage.setItem(CHAVE_FAVORITOS_DEMO, JSON.stringify(this.itens))
    },
  },
})
