import { defineStore } from 'pinia'

let proximoId = 1

/** Toasts de sucesso / erro / informação exibidos no canto da tela. */
export const useNotificacoesStore = defineStore('notificacoes', {
  state: () => ({
    mensagens: [],
  }),

  actions: {
    mostrar(texto, tipo = 'sucesso', duracaoMs = 3200) {
      const id = proximoId++
      this.mensagens.push({ id, texto, tipo })
      setTimeout(() => this.fechar(id), duracaoMs)
    },
    sucesso(texto) {
      this.mostrar(texto, 'sucesso')
    },
    erro(texto) {
      this.mostrar(texto, 'erro', 4500)
    },
    info(texto) {
      this.mostrar(texto, 'info')
    },
    fechar(id) {
      this.mensagens = this.mensagens.filter((mensagem) => mensagem.id !== id)
    },
  },
})
