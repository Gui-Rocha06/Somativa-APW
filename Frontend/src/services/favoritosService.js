import api from './api.js'
import { normalizarFilme } from '../utils/filmes.js'

/**
 * Endpoints protegidos por JWT. O backend identifica o usuário pelo token,
 * por isso nenhum ID de usuário é enviado daqui.
 */
export const favoritosService = {
  /** GET /api/favoritos/ -> [{ id, filme: {...}, created_at }] */
  async listarFavoritos() {
    const { data } = await api.get('favoritos/')
    const lista = Array.isArray(data) ? data : (data?.results ?? [])
    return lista.map((favorito) => ({
      id: favorito.id,
      filme: normalizarFilme(favorito.filme),
      dataFavoritado: favorito.created_at,
    }))
  },

  /** POST /api/favoritos/ */
  async adicionarFavorito(filmeId) {
    const { data } = await api.post('favoritos/', { filme: filmeId })
    return {
      id: data.id,
      filme: normalizarFilme(data.filme),
      dataFavoritado: data.created_at,
    }
  },

  /** DELETE /api/favoritos/{id}/ */
  async removerFavorito(favoritoId) {
    await api.delete(`favoritos/${favoritoId}/`)
  },
}
