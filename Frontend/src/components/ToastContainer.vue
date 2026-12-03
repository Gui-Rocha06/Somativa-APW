<script setup>
import Icone from './Icone.vue'
import { useNotificacoesStore } from '../stores/notificacoes.js'

const notificacoes = useNotificacoesStore()

const iconePorTipo = { sucesso: 'check', erro: 'alerta', info: 'info' }
</script>

<template>
  <div class="toasts" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <div
        v-for="mensagem in notificacoes.mensagens"
        :key="mensagem.id"
        class="toast"
        :class="`toast--${mensagem.tipo}`"
        :role="mensagem.tipo === 'erro' ? 'alert' : 'status'"
      >
        <Icone :nome="iconePorTipo[mensagem.tipo]" :tamanho="18" />
        <span>{{ mensagem.texto }}</span>
        <button class="toast__fechar" aria-label="Fechar aviso" @click="notificacoes.fechar(mensagem.id)">
          <Icone nome="fechar" :tamanho="16" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  z-index: 200;
  right: 16px;
  bottom: 16px;
  display: grid;
  gap: 10px;
  width: min(380px, calc(100vw - 32px));
}

.toast {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 12px 12px 12px 14px;
  border-radius: var(--raio);
  background: var(--cor-superficie);
  border: 1px solid var(--cor-borda);
  box-shadow: var(--sombra-card);
  font-size: 0.9rem;
  font-weight: 500;
  line-height: 1.35;
}

.toast--sucesso {
  border-left: 4px solid var(--cor-acao);
}
.toast--sucesso > svg {
  color: var(--cor-acao);
}

.toast--info {
  border-left: 4px solid var(--cor-destaque);
}
.toast--info > svg {
  color: var(--cor-destaque);
}

.toast--erro {
  border-left: 4px solid var(--cor-erro);
}
.toast--erro > svg {
  color: var(--cor-erro);
}

.toast__fechar {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  color: var(--cor-texto-secundario);
}

.toast__fechar:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.35s var(--transicao);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

@media (max-width: 600px) {
  .toasts {
    left: 16px;
    right: 16px;
    width: auto;
  }
}
</style>
