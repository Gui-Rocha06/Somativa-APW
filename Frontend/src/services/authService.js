import api from './api.js'

export const authService = {
  /** POST /api/cadastro/ */
  async cadastrar({ nome, email, senha, confirmacaoSenha }) {
    const { data } = await api.post('cadastro/', {
      nome,
      email,
      password: senha,
      confirmacao_senha: confirmacaoSenha,
    })
    return data
  },

  /** POST /api/login/ — aceita nome de usuário ou e-mail no mesmo campo. */
  async login({ identificador, senha }) {
    const { data } = await api.post('login/', {
      username: identificador,
      password: senha,
    })
    return data // { access, refresh, user }
  },
}
