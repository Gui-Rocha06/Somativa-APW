<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Icone from './Icone.vue'
import LogoViceFlix from './LogoViceFlix.vue'
import { useAuthStore } from '../stores/auth.js'
import { useFavoritosStore } from '../stores/favoritos.js'
import { useFilmesStore } from '../stores/filmes.js'
import { useNotificacoesStore } from '../stores/notificacoes.js'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const favoritos = useFavoritosStore()
const filmesStore = useFilmesStore()
const notificacoes = useNotificacoesStore()

const linksNavegacao = [
  { id: 'inicio', rotulo: 'Início', destino: { name: 'filmes' } },
  { id: 'filmes', rotulo: 'Filmes', destino: { name: 'filmes', hash: '#catalogo-completo' } },
  { id: 'series', rotulo: 'Séries', emBreve: true },
  { id: 'em-alta', rotulo: 'Em Alta', destino: { name: 'filmes', hash: '#em-alta' } },
  { id: 'minha-lista', rotulo: 'Minha Lista', destino: { name: 'favoritos' } },
]

const rolouPagina = ref(false)
const menuMobileAberto = ref(false)
const menuPerfilAberto = ref(false)
const buscaAberta = ref(false)
const campoBusca = ref(null)
const areaPerfil = ref(null)

const linkAtivo = computed(() => {
  if (route.name === 'favoritos') return 'minha-lista'
  if (route.hash === '#catalogo-completo') return 'filmes'
  if (route.hash === '#em-alta') return 'em-alta'
  return 'inicio'
})

const termoBusca = computed({
  get: () => filmesStore.termoBusca,
  set: (valor) => {
    filmesStore.termoBusca = valor
    if (valor && route.name !== 'filmes') router.push({ name: 'filmes' })
  },
})

async function navegar(link) {
  menuMobileAberto.value = false
  if (link.emBreve) {
    notificacoes.info('Séries chegam em breve ao ViceFlix. Fique de olho!')
    return
  }
  filmesStore.termoBusca = ''
  await router.push(link.destino)
  // Mesmo destino da rota atual: o Vue Router não rola sozinho, então rolamos manualmente.
  await nextTick()
  if (link.destino.hash) {
    document.querySelector(link.destino.hash)?.scrollIntoView({ behavior: 'smooth' })
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

async function abrirBusca() {
  buscaAberta.value = true
  await nextTick()
  campoBusca.value?.focus()
}

function fecharBusca() {
  if (!filmesStore.termoBusca) buscaAberta.value = false
}

function limparBusca() {
  filmesStore.termoBusca = ''
  campoBusca.value?.focus()
}

function sair() {
  menuPerfilAberto.value = false
  menuMobileAberto.value = false
  auth.logout()
  notificacoes.info('Você saiu da sua conta. Até a próxima sessão!')
  router.push({ name: 'login' })
}

function atualizarRolagem() {
  rolouPagina.value = window.scrollY > 24
}

function fecharMenuPerfilAoClicarFora(evento) {
  if (areaPerfil.value && !areaPerfil.value.contains(evento.target)) {
    menuPerfilAberto.value = false
  }
}

function fecharMenusComEsc(evento) {
  if (evento.key === 'Escape') {
    menuPerfilAberto.value = false
    menuMobileAberto.value = false
  }
}

watch(() => route.fullPath, () => {
  menuMobileAberto.value = false
  menuPerfilAberto.value = false
})

watch(menuMobileAberto, (aberto) => {
  document.body.style.overflow = aberto ? 'hidden' : ''
})

onMounted(() => {
  atualizarRolagem()
  window.addEventListener('scroll', atualizarRolagem, { passive: true })
  document.addEventListener('click', fecharMenuPerfilAoClicarFora)
  document.addEventListener('keydown', fecharMenusComEsc)
  if (!favoritos.carregado) favoritos.carregar()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', atualizarRolagem)
  document.removeEventListener('click', fecharMenuPerfilAoClicarFora)
  document.removeEventListener('keydown', fecharMenusComEsc)
  document.body.style.overflow = ''
})
</script>

<template>
  <header class="navbar" :class="{ 'navbar--rolada': rolouPagina || menuMobileAberto }">
    <div class="navbar__conteudo container">
      <button
        class="btn-icone navbar__hamburguer"
        :aria-expanded="menuMobileAberto"
        aria-controls="menu-mobile"
        :aria-label="menuMobileAberto ? 'Fechar menu' : 'Abrir menu'"
        @click="menuMobileAberto = !menuMobileAberto"
      >
        <Icone :nome="menuMobileAberto ? 'fechar' : 'menu'" :tamanho="24" />
      </button>

      <RouterLink :to="{ name: 'filmes' }" class="navbar__logo" aria-label="ViceFlix — página inicial" @click="filmesStore.termoBusca = ''">
        <LogoViceFlix />
      </RouterLink>

      <nav class="navbar__links" aria-label="Navegação principal">
        <button
          v-for="link in linksNavegacao"
          :key="link.id"
          class="navbar__link"
          :class="{ 'navbar__link--ativo': linkAtivo === link.id }"
          :aria-current="linkAtivo === link.id ? 'page' : undefined"
          @click="navegar(link)"
        >
          {{ link.rotulo }}
          <span v-if="link.id === 'minha-lista' && favoritos.total" class="navbar__contador">
            {{ favoritos.total }}
          </span>
        </button>
      </nav>

      <div class="navbar__acoes">
        <div class="busca" :class="{ 'busca--aberta': buscaAberta || termoBusca }">
          <button class="btn-icone busca__icone" aria-label="Buscar filmes" @click="abrirBusca">
            <Icone nome="busca" :tamanho="20" />
          </button>
          <label for="campo-busca" class="visualmente-oculto">Buscar filmes pelo nome</label>
          <input
            id="campo-busca"
            ref="campoBusca"
            v-model="termoBusca"
            class="busca__campo"
            type="search"
            placeholder="Buscar filmes..."
            autocomplete="off"
            @focus="buscaAberta = true"
            @blur="fecharBusca"
            @keydown.esc="limparBusca"
          />
          <button v-if="termoBusca" class="busca__limpar" aria-label="Limpar busca" @mousedown.prevent="limparBusca">
            <Icone nome="fechar" :tamanho="16" />
          </button>
        </div>

        <div ref="areaPerfil" class="perfil">
          <button
            class="perfil__avatar"
            :aria-expanded="menuPerfilAberto"
            aria-haspopup="menu"
            :aria-label="`Menu do perfil de ${auth.nomeExibicao}`"
            @click="menuPerfilAberto = !menuPerfilAberto"
          >
            {{ auth.iniciais || 'V' }}
          </button>

          <Transition name="menu">
            <div v-if="menuPerfilAberto" class="perfil__menu" role="menu">
              <div class="perfil__cabecalho">
                <strong>{{ auth.nomeExibicao }}</strong>
                <span>{{ auth.modoDemo ? 'Modo demonstração' : auth.usuario?.email }}</span>
              </div>
              <RouterLink :to="{ name: 'favoritos' }" class="perfil__item" role="menuitem">
                <Icone nome="coracao" :tamanho="18" /> Minha Lista
              </RouterLink>
              <button class="perfil__item perfil__item--sair" role="menuitem" @click="sair">
                <Icone nome="sair" :tamanho="18" /> Sair
              </button>
            </div>
          </Transition>
        </div>
      </div>
    </div>

    <Transition name="menu-mobile">
      <nav v-if="menuMobileAberto" id="menu-mobile" class="menu-mobile" aria-label="Navegação principal">
        <button
          v-for="link in linksNavegacao"
          :key="link.id"
          class="menu-mobile__link"
          :class="{ 'menu-mobile__link--ativo': linkAtivo === link.id }"
          @click="navegar(link)"
        >
          {{ link.rotulo }}
          <span v-if="link.emBreve" class="menu-mobile__selo">Em breve</span>
          <span v-if="link.id === 'minha-lista' && favoritos.total" class="navbar__contador">
            {{ favoritos.total }}
          </span>
        </button>
        <button class="menu-mobile__link menu-mobile__sair" @click="sair">
          <Icone nome="sair" :tamanho="20" /> Sair da conta
        </button>
      </nav>
    </Transition>
  </header>
</template>

<style scoped>
.navbar {
  position: fixed;
  inset: 0 0 auto;
  z-index: 100;
  height: var(--altura-navbar);
  background: linear-gradient(180deg, rgba(18, 11, 36, 0.85), rgba(18, 11, 36, 0));
  transition:
    background-color 0.35s var(--transicao),
    border-color 0.35s,
    backdrop-filter 0.35s;
  border-bottom: 1px solid transparent;
}

.navbar--rolada {
  background: var(--cor-vidro);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom-color: rgba(255, 255, 255, 0.06);
}

.navbar__conteudo {
  height: 100%;
  display: flex;
  align-items: center;
  gap: 24px;
}

.navbar__logo {
  display: flex;
  align-items: center;
  padding-top: 6px;
  flex-shrink: 0;
}

.navbar__hamburguer {
  display: none;
}

/* ---------- Links ---------- */
.navbar__links {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-inline: auto;
}

.navbar__link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--cor-texto-secundario);
  transition: color 0.2s;
}

.navbar__link::after {
  content: '';
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 2px;
  height: 3px;
  border-radius: 3px;
  background: var(--degrade-neon);
  box-shadow: 0 0 10px rgba(240, 98, 146, 0.8);
  transform: scaleX(0);
  transition: transform 0.35s var(--transicao);
}

.navbar__link:hover {
  color: #fff;
}

.navbar__link--ativo {
  color: #fff;
}

.navbar__link--ativo::after {
  transform: scaleX(1);
}

.navbar__contador {
  display: inline-grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 800;
  color: #1a0f2e;
  background: var(--cor-destaque);
}

/* ---------- Busca ---------- */
.navbar__acoes {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.busca {
  position: relative;
  display: flex;
  align-items: center;
  width: 42px;
  height: 42px;
  border-radius: 999px;
  border: 1px solid transparent;
  transition:
    width 0.45s var(--transicao),
    background-color 0.3s,
    border-color 0.3s,
    box-shadow 0.3s;
}

.busca--aberta {
  width: 260px;
  background: rgba(18, 11, 36, 0.75);
  border-color: rgba(255, 255, 255, 0.16);
}

.busca--aberta:focus-within {
  border-color: transparent;
  background:
    linear-gradient(rgba(18, 11, 36, 0.95), rgba(18, 11, 36, 0.95)) padding-box,
    var(--degrade-neon) border-box;
  box-shadow: 0 0 18px rgba(240, 98, 146, 0.35);
}

.busca__icone {
  position: absolute;
  left: 0;
  flex-shrink: 0;
}

.busca__campo {
  width: 100%;
  height: 100%;
  padding: 0 36px 0 42px;
  border: 0;
  outline: none;
  background: transparent;
  font-size: 0.9rem;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.25s;
}

.busca--aberta .busca__campo {
  opacity: 1;
  pointer-events: auto;
}

.busca__campo::-webkit-search-cancel-button {
  display: none;
}

.busca__campo::placeholder {
  color: rgba(184, 174, 208, 0.7);
}

.busca__limpar {
  position: absolute;
  right: 8px;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  color: var(--cor-texto-secundario);
}

.busca__limpar:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}

/* ---------- Perfil ---------- */
.perfil {
  position: relative;
}

.perfil__avatar {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  font-weight: 800;
  font-size: 0.9rem;
  color: #1a0f2e;
  background: var(--degrade-por-do-sol);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.08);
  transition:
    box-shadow 0.25s,
    transform 0.25s var(--transicao);
}

.perfil__avatar:hover,
.perfil__avatar[aria-expanded='true'] {
  box-shadow:
    0 0 0 2px var(--cor-destaque),
    0 0 18px rgba(240, 98, 146, 0.5);
}

.perfil__menu {
  position: absolute;
  right: 0;
  top: calc(100% + 12px);
  width: 240px;
  padding: 8px;
  border-radius: var(--raio);
  background: var(--cor-superficie);
  border: 1px solid var(--cor-borda);
  box-shadow: var(--sombra-card);
}

.perfil__cabecalho {
  display: grid;
  padding: 10px 12px 12px;
  margin-bottom: 6px;
  border-bottom: 1px solid var(--cor-borda);
}

.perfil__cabecalho span {
  font-size: 0.8rem;
  color: var(--cor-texto-secundario);
  overflow: hidden;
  text-overflow: ellipsis;
}

.perfil__item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border-radius: var(--raio-pequeno);
  font-size: 0.9rem;
  font-weight: 600;
  text-align: left;
  transition: background-color 0.2s;
}

.perfil__item:hover {
  background: rgba(255, 255, 255, 0.06);
}

.perfil__item--sair {
  color: var(--cor-acao);
}

.menu-enter-active,
.menu-leave-active {
  transition: all 0.25s var(--transicao);
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* ---------- Menu mobile ---------- */
.menu-mobile {
  position: fixed;
  top: var(--altura-navbar);
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px clamp(16px, 4vw, 56px) 32px;
  background: rgba(18, 11, 36, 0.97);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  overflow-y: auto;
}

.menu-mobile__link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 12px;
  border-radius: var(--raio);
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--cor-texto-secundario);
  text-align: left;
  border-left: 3px solid transparent;
}

.menu-mobile__link--ativo {
  color: #fff;
  border-image: var(--degrade-neon) 1;
  background: rgba(255, 255, 255, 0.04);
}

.menu-mobile__selo {
  font-size: 0.7rem;
  padding: 2px 8px;
  border-radius: 999px;
  color: #1a0f2e;
  background: var(--cor-destaque);
}

.menu-mobile__sair {
  margin-top: auto;
  color: var(--cor-acao);
  border-top: 1px solid var(--cor-borda);
  border-radius: 0;
  padding-top: 20px;
}

.menu-mobile-enter-active,
.menu-mobile-leave-active {
  transition: all 0.35s var(--transicao);
}

.menu-mobile-enter-from,
.menu-mobile-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}

/* ---------- Responsivo ---------- */
@media (max-width: 1024px) {
  .navbar__link {
    padding: 10px 10px;
    font-size: 0.86rem;
  }
  .navbar__link::after {
    left: 10px;
    right: 10px;
  }
  .busca--aberta {
    width: 200px;
  }
}

@media (max-width: 860px) {
  .navbar__hamburguer {
    display: inline-grid;
    margin-left: -8px;
  }
  .navbar__links {
    display: none;
  }
  .navbar__conteudo {
    gap: 8px;
  }
  .navbar__acoes {
    margin-left: auto;
  }
}

@media (max-width: 520px) {
  .navbar__logo :deep(.logo) {
    --tamanho-fonte: 1.3rem;
  }
  .busca--aberta {
    position: absolute;
    top: calc((var(--altura-navbar) - 42px) / 2);
    left: 12px;
    right: 64px;
    width: auto;
    z-index: 2;
  }
}
</style>
