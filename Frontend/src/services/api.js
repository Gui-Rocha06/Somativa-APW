import axios from 'axios'
import { sessao } from './sessao.js'

export const API_URL = import.meta.env.VITE_API_URL || 'https://backend-somativa-production.up.railway.app/api/'

const api = axios.create({
  baseURL: API_URL,
  timeout: 8000,
})

// Envia o token JWT em todas as requisições quando o usuário está logado.
api.interceptors.request.use((config) => {
  const accessToken = sessao.obterAccessToken()
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

let renovacaoEmAndamento = null

async function renovarAccessToken() {
  const refresh = sessao.obterRefreshToken()
  if (!refresh) throw new Error('Sem refresh token')
  const { data } = await axios.post(`${API_URL}token/refresh/`, { refresh })
  sessao.atualizarAccessToken(data.access)
  return data.access
}

// Se o access token expirar (401), tenta renová-lo uma vez; se falhar, encerra a sessão.
api.interceptors.response.use(
  (resposta) => resposta,
  async (erro) => {
    const requisicaoOriginal = erro.config
    const ehRotaPublica = /(login|cadastro|token)\/?$/.test(requisicaoOriginal?.url ?? '')

    if (erro.response?.status === 401 && !requisicaoOriginal._jaRenovou && !ehRotaPublica) {
      requisicaoOriginal._jaRenovou = true
      try {
        renovacaoEmAndamento ??= renovarAccessToken().finally(() => (renovacaoEmAndamento = null))
        const novoAccess = await renovacaoEmAndamento
        requisicaoOriginal.headers.Authorization = `Bearer ${novoAccess}`
        return api(requisicaoOriginal)
      } catch {
        sessao.limpar()
        window.dispatchEvent(new CustomEvent('viceflix:sessao-expirada'))
      }
    }
    return Promise.reject(erro)
  },
)

/** Mensagem amigável a partir de um erro do axios / DRF. */
export function extrairMensagemErro(erro, mensagemPadrao = 'Algo deu errado. Tente novamente.') {
  if (!erro.response) {
    return 'Não foi possível conectar ao servidor. Verifique se a API Django está rodando.'
  }
  const dados = erro.response.data
  if (typeof dados === 'string') return mensagemPadrao
  if (dados?.detail) return dados.detail

  const primeiroCampo = dados && Object.values(dados)[0]
  if (Array.isArray(primeiroCampo)) return primeiroCampo[0]
  if (typeof primeiroCampo === 'string') return primeiroCampo
  return mensagemPadrao
}

/** Erros por campo devolvidos pelo DRF: { email: ["..."] } -> { email: "..." } */
export function extrairErrosDeCampo(erro) {
  const dados = erro.response?.data
  if (!dados || typeof dados !== 'object') return {}
  return Object.fromEntries(
    Object.entries(dados).map(([campo, mensagens]) => [
      campo,
      Array.isArray(mensagens) ? mensagens.join(' ') : String(mensagens),
    ]),
  )
}

export default api
