import { defineStore } from 'pinia'
import { filmesService } from '../services/filmesService.js'
import { generoCombina, normalizarTexto } from '../utils/filmes.js'

const ANO_MINIMO_LANCAMENTO = 2015

export const useFilmesStore = defineStore('filmes', {
  state: () => ({
    filmes: [],
    origem: null, // 'api' | 'local'
    motivoFallback: null, // 'offline' | 'vazio'
    carregando: false,
    termoBusca: '',
    filmeSelecionado: null,
    reproduzirAoAbrir: false,
  }),

  getters: {
    filmesFiltrados(state) {
      const termo = normalizarTexto(state.termoBusca)
      if (!termo) return state.filmes
      return state.filmes.filter((filme) => normalizarTexto(filme.nome).includes(termo))
    },

    /** Filmes em destaque no banner: os mais bem avaliados e mais recentes. */
    destaques(state) {
      return [...state.filmes]
        .filter((filme) => filme.imagem)
        .sort((a, b) => (b.nota ?? 0) - (a.nota ?? 0) || Number(b.anoLancamento) - Number(a.anoLancamento))
        .slice(0, 5)
    },

    secoes(state) {
      const porNota = [...state.filmes].sort((a, b) => (b.nota ?? 0) - (a.nota ?? 0))
      const recentes = [...state.filmes]
        .filter((filme) => Number(filme.anoLancamento) >= ANO_MINIMO_LANCAMENTO)
        .sort((a, b) => Number(b.anoLancamento) - Number(a.anoLancamento))

      return [
        { id: 'em-alta', titulo: 'Em Alta em Vice City', subtitulo: 'Catálogo principal', filmes: porNota },
        {
          id: 'acao',
          titulo: 'Ação e Adrenalina',
          filmes: state.filmes.filter((filme) => generoCombina(filme, /\b(acao|aventura|suspense)\b/)),
        },
        {
          id: 'animacoes',
          titulo: 'Animações & Fantasia',
          filmes: state.filmes.filter((filme) => generoCombina(filme, /\b(animacao|fantasia|ficcao)\b/)),
        },
        { id: 'lancamentos', titulo: 'Lançamentos 4K', filmes: recentes, selo: '4K' },
      ].filter((secao) => secao.filmes.length > 0)
    },

    recomendacoesPara: (state) => (filme) => {
      if (!filme) return []
      const mesmoGenero = state.filmes.filter(
        (outro) => outro.id !== filme.id && normalizarTexto(outro.genero) === normalizarTexto(filme.genero),
      )
      const outros = state.filmes.filter((outro) => outro.id !== filme.id && !mesmoGenero.includes(outro))
      return [...mesmoGenero, ...outros].slice(0, 6)
    },
  },

  actions: {
    async carregar({ forcar = false } = {}) {
      if (this.filmes.length && !forcar) return
      this.carregando = true
      try {
        const { filmes, origem, motivo } = await filmesService.listarFilmes()
        this.filmes = filmes
        this.origem = origem
        this.motivoFallback = motivo ?? null
      } finally {
        this.carregando = false
      }
    },

    abrirDetalhes(filme, { reproduzir = false } = {}) {
      this.filmeSelecionado = filme
      this.reproduzirAoAbrir = reproduzir
    },

    fecharDetalhes() {
      this.filmeSelecionado = null
      this.reproduzirAoAbrir = false
    },
  },
})
