// Persistência da sessão no navegador (tokens JWT e dados básicos do usuário).
const CHAVE_ACCESS = 'viceflix_access'
const CHAVE_REFRESH = 'viceflix_refresh'
const CHAVE_USUARIO = 'viceflix_usuario'
const CHAVE_MODO_DEMO = 'viceflix_modo_demo'

export const sessao = {
  obterAccessToken: () => localStorage.getItem(CHAVE_ACCESS),
  obterRefreshToken: () => localStorage.getItem(CHAVE_REFRESH),

  obterUsuario() {
    try {
      return JSON.parse(localStorage.getItem(CHAVE_USUARIO))
    } catch {
      return null
    }
  },

  estaEmModoDemo: () => localStorage.getItem(CHAVE_MODO_DEMO) === 'true',

  salvarLogin({ access, refresh, user }) {
    localStorage.setItem(CHAVE_ACCESS, access)
    localStorage.setItem(CHAVE_REFRESH, refresh)
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(user))
    localStorage.removeItem(CHAVE_MODO_DEMO)
  },

  salvarModoDemo(usuario) {
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario))
    localStorage.setItem(CHAVE_MODO_DEMO, 'true')
  },

  atualizarAccessToken(access) {
    localStorage.setItem(CHAVE_ACCESS, access)
  },

  limpar() {
    ;[CHAVE_ACCESS, CHAVE_REFRESH, CHAVE_USUARIO, CHAVE_MODO_DEMO].forEach((chave) =>
      localStorage.removeItem(chave),
    )
  },
}
