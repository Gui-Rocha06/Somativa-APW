<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Navbar from './components/Navbar.vue'
import AppFooter from './components/AppFooter.vue'
import FilmeModal from './components/FilmeModal.vue'
import ToastContainer from './components/ToastContainer.vue'
import { useAuthStore } from './stores/auth.js'
import { useNotificacoesStore } from './stores/notificacoes.js'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const notificacoes = useNotificacoesStore()

// Disparado pelo interceptor do axios quando o token não pode ser renovado.
function tratarSessaoExpirada() {
  auth.logout()
  notificacoes.erro('Sua sessão expirou. Faça login novamente.')
  router.push({ name: 'login' })
}

onMounted(() => window.addEventListener('viceflix:sessao-expirada', tratarSessaoExpirada))
onBeforeUnmount(() => window.removeEventListener('viceflix:sessao-expirada', tratarSessaoExpirada))
</script>

<template>
  <template v-if="route.meta.layoutCompleto">
    <Navbar />
    <main class="conteudo-principal">
      <RouterView />
    </main>
    <AppFooter />
    <FilmeModal />
  </template>

  <RouterView v-else />

  <ToastContainer />
</template>

<style scoped>
.conteudo-principal {
  min-height: 100vh;
}
</style>
