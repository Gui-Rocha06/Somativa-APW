import api from './api.js'
import filmesBase from '../data/filmes.json'
import filmesComplementares from '../data/filmesComplementares.json'
import { normalizarFilme } from '../utils/filmes.js'

/** Catálogo usado quando a API está offline: 7 filmes do JSON base + 5 complementares. */
export function obterCatalogoLocal() {
  return [...filmesBase, ...filmesComplementares].map(normalizarFilme)
}

export const filmesService = {
  /**
   * GET /api/filmes/
   * Retorna { filmes, origem } — origem 'api' ou 'local' (fallback quando a API
   * está offline ou ainda não tem filmes cadastrados).
   */
  async listarFilmes() {
    try {
      const { data } = await api.get('filmes/')
      const lista = Array.isArray(data) ? data : (data?.results ?? [])
      if (lista.length > 0) {
        return { filmes: lista.map(normalizarFilme), origem: 'api' }
      }
      return { filmes: obterCatalogoLocal(), origem: 'local', motivo: 'vazio' }
    } catch {
      return { filmes: obterCatalogoLocal(), origem: 'local', motivo: 'offline' }
    }
  },

  /** GET /api/filmes/{id}/ */
  async buscarFilme(id) {
    const { data } = await api.get(`filmes/${id}/`)
    return normalizarFilme(data)
  },
}
