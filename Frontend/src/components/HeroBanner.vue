<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Icone from './Icone.vue'
import PosterImagem from './PosterImagem.vue'
import AvaliacaoEstrelas from './AvaliacaoEstrelas.vue'
import { useFavoritosStore } from '../stores/favoritos.js'
import { useFilmesStore } from '../stores/filmes.js'
import { formatarDuracao } from '../utils/filmes.js'

const props = defineProps({
  destaques: { type: Array, required: true },
})

const INTERVALO_TROCA_MS = 8000

const favoritos = useFavoritosStore()
const filmesStore = useFilmesStore()

const indiceAtual = ref(0)
const pausado = ref(false)
let temporizador = null

const filmeAtual = computed(() => props.destaques[indiceAtual.value] ?? props.destaques[0])
const favoritado = computed(() => filmeAtual.value && favoritos.estaFavoritado(filmeAtual.value.id))
const processando = computed(() => filmeAtual.value && favoritos.estaProcessando(filmeAtual.value.id))

function irPara(indice) {
  indiceAtual.value = indice
  reiniciarTemporizador()
}

function avancar() {
  if (pausado.value || props.destaques.length < 2) return
  indiceAtual.value = (indiceAtual.value + 1) % props.destaques.length
}

function reiniciarTemporizador() {
  clearInterval(temporizador)
  temporizador = setInterval(avancar, INTERVALO_TROCA_MS)
}

watch(
  () => props.destaques.length,
  () => (indiceAtual.value = 0),
)

onMounted(reiniciarTemporizador)
onBeforeUnmount(() => clearInterval(temporizador))
</script>

<template>
  <section
    v-if="filmeAtual"
    class="hero"
    aria-roledescription="carrossel"
    aria-label="Filmes em destaque"
    @mouseenter="pausado = true"
    @mouseleave="pausado = false"
    @focusin="pausado = true"
    @focusout="pausado = false"
  >
    <Transition name="hero-fundo">
      <div :key="filmeAtual.id" class="hero__fundo" aria-hidden="true">
        <PosterImagem :src="filmeAtual.imagem" alt="" carregamento="eager" />
      </div>
    </Transition>
    <div class="hero__sobreposicao" aria-hidden="true" />

    <div class="hero__conteudo container">
      <Transition name="hero-texto" mode="out-in">
        <div :key="filmeAtual.id" class="hero__texto">
          <span class="hero__selo">Destaque da semana</span>
          <h1 class="hero__titulo">{{ filmeAtual.nome }}</h1>

          <div class="hero__meta">
            <span v-if="filmeAtual.anoLancamento">{{ filmeAtual.anoLancamento }}</span>
            <span v-if="filmeAtual.duracao">{{ formatarDuracao(filmeAtual.duracao) }}</span>
            <span v-if="filmeAtual.classificacao" class="hero__classificacao">{{ filmeAtual.classificacao }}</span>
            <span class="hero__genero">{{ filmeAtual.genero }}</span>
            <AvaliacaoEstrelas :nota="filmeAtual.nota" :tamanho="16" mostrar-valor />
          </div>

          <p class="hero__sinopse">{{ filmeAtual.sinopse }}</p>

          <div class="hero__acoes">
            <button class="btn btn-primario" @click="filmesStore.abrirDetalhes(filmeAtual, { reproduzir: true })">
              <Icone nome="play" :tamanho="18" /> Assistir Agora
            </button>
            <button
              class="btn btn-vidro"
              :class="{ ativo: favoritado }"
              :aria-pressed="favoritado"
              :disabled="processando"
              @click="favoritos.alternar(filmeAtual)"
            >
              <span v-if="processando" class="carregando-icone" />
              <Icone v-else :nome="favoritado ? 'check' : 'mais'" :tamanho="18" />
              {{ favoritado ? 'Na Minha Lista' : 'Minha Lista' }}
            </button>
            <button class="btn-icone hero__info" aria-label="Mais informações" @click="filmesStore.abrirDetalhes(filmeAtual)">
              <Icone nome="info" :tamanho="22" />
            </button>
          </div>
        </div>
      </Transition>

      <div class="hero__vitrine" aria-hidden="true">
        <span class="hero__sol" />
        <Transition name="hero-poster" mode="out-in">
          <div :key="filmeAtual.id" class="hero__poster">
            <PosterImagem :src="filmeAtual.imagem" :alt="filmeAtual.nome" carregamento="eager" />
          </div>
        </Transition>
      </div>
    </div>

    <div v-if="destaques.length > 1" class="hero__indicadores container">
      <button
        v-for="(filme, indice) in destaques"
        :key="filme.id"
        class="hero__indicador"
        :class="{ 'hero__indicador--ativo': indice === indiceAtual }"
        :aria-label="`Mostrar destaque ${indice + 1}: ${filme.nome}`"
        :aria-current="indice === indiceAtual"
        @click="irPara(indice)"
      />
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  min-height: clamp(560px, 88vh, 820px);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding-top: calc(var(--altura-navbar) + 24px);
  padding-bottom: clamp(32px, 6vh, 64px);
  overflow: hidden;
  isolation: isolate;
}

/* Imagem cinematográfica em tela cheia */
.hero__fundo {
  position: absolute;
  inset: 0;
  z-index: -2;
}

.hero__fundo :deep(img) {
  object-position: center 22%;
  filter: blur(3px) saturate(1.15);
  transform: scale(1.08);
}

/* Overlay pôr do sol + fade inferior para #120B24 */
.hero__sobreposicao {
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(180deg, rgba(18, 11, 36, 0.75) 0%, transparent 28%),
    linear-gradient(0deg, var(--cor-fundo) 0%, rgba(18, 11, 36, 0.6) 30%, transparent 60%),
    linear-gradient(90deg, rgba(18, 11, 36, 0.95) 0%, rgba(18, 11, 36, 0.7) 40%, rgba(18, 11, 36, 0.15) 75%),
    linear-gradient(135deg, rgba(100, 120, 201, 0.3) 0%, rgba(158, 107, 181, 0.25) 30%, rgba(232, 114, 155, 0.22) 65%, rgba(255, 210, 128, 0.2) 100%);
}

.hero__conteudo {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.7fr);
  align-items: center;
  gap: 40px;
}

.hero__texto {
  max-width: 640px;
}

.hero__selo {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 0.72rem;
  font-weight: 900;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #1a0f2e;
  background: var(--cor-destaque);
  box-shadow: 0 0 18px rgba(255, 209, 128, 0.45);
}

.hero__titulo {
  margin-top: 16px;
  font-size: clamp(2.2rem, 6vw, 4.4rem);
  font-weight: 900;
  line-height: 1.02;
  letter-spacing: -0.02em;
  text-shadow: 0 4px 30px rgba(0, 0, 0, 0.5);
}

.hero__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  margin-top: 18px;
  font-size: 0.95rem;
  font-weight: 600;
  color: #e7e0f5;
}

.hero__classificacao {
  display: inline-grid;
  place-items: center;
  min-width: 28px;
  height: 24px;
  padding: 0 6px;
  border-radius: 4px;
  border: 1.5px solid rgba(255, 255, 255, 0.6);
  font-size: 0.8rem;
  font-weight: 800;
}

.hero__genero {
  color: var(--cor-destaque);
}

.hero__sinopse {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-top: 16px;
  max-width: 56ch;
  font-size: clamp(0.95rem, 1.4vw, 1.08rem);
  line-height: 1.6;
  color: #ddd5ee;
}

.hero__acoes {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-top: 28px;
}

.hero__acoes .btn {
  min-height: 52px;
  padding-inline: 28px;
  font-size: 1rem;
}

.hero__info {
  width: 52px;
  height: 52px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(255, 255, 255, 0.06);
}

/* Pôster em destaque com sol retrô atrás */
.hero__vitrine {
  position: relative;
  display: grid;
  place-items: center;
}

.hero__sol {
  position: absolute;
  width: min(380px, 90%);
  aspect-ratio: 1;
  border-radius: 50%;
  background: linear-gradient(180deg, #ffd180 0%, #ffb773 30%, #e8729b 70%, #9e6bb5 100%);
  -webkit-mask-image: linear-gradient(180deg, #000 0 50%, transparent 50% 54%, #000 54% 62%, transparent 62% 66%, #000 66% 74%, transparent 74% 78%, #000 78% 86%, transparent 86% 90%, #000 90%);
  mask-image: linear-gradient(180deg, #000 0 50%, transparent 50% 54%, #000 54% 62%, transparent 62% 66%, #000 66% 74%, transparent 74% 78%, #000 78% 86%, transparent 86% 90%, #000 90%);
  opacity: 0.55;
  filter: blur(0.5px) drop-shadow(0 0 40px rgba(240, 98, 146, 0.6));
}

.hero__poster {
  position: relative;
  width: min(280px, 80%);
  aspect-ratio: 2 / 3;
  border-radius: var(--raio-grande);
  overflow: hidden;
  transform: rotate(3deg);
  box-shadow:
    0 0 0 2px rgba(255, 209, 128, 0.45),
    0 0 40px rgba(240, 98, 146, 0.45),
    0 30px 60px rgba(0, 0, 0, 0.6);
}

/* Indicadores */
.hero__indicadores {
  display: flex;
  gap: 8px;
  margin-top: 32px;
}

.hero__indicador {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.3);
  transition:
    width 0.4s var(--transicao),
    background-color 0.3s;
}

.hero__indicador--ativo {
  width: 32px;
  background: var(--degrade-neon);
  box-shadow: 0 0 10px rgba(240, 98, 146, 0.7);
}

/* Transições */
.hero-fundo-enter-active,
.hero-fundo-leave-active {
  transition: opacity 0.9s var(--transicao);
}
.hero-fundo-enter-from,
.hero-fundo-leave-to {
  opacity: 0;
}

.hero-texto-enter-active,
.hero-texto-leave-active,
.hero-poster-enter-active,
.hero-poster-leave-active {
  transition:
    opacity 0.45s var(--transicao),
    transform 0.45s var(--transicao);
}
.hero-texto-enter-from {
  opacity: 0;
  transform: translateY(20px);
}
.hero-texto-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
.hero-poster-enter-from {
  opacity: 0;
  transform: rotate(8deg) scale(0.92);
}
.hero-poster-leave-to {
  opacity: 0;
  transform: rotate(-2deg) scale(0.95);
}

/* Responsivo */
@media (max-width: 900px) {
  .hero__conteudo {
    grid-template-columns: 1fr;
  }
  .hero__vitrine {
    display: none;
  }
  .hero__fundo :deep(img) {
    filter: saturate(1.15);
    transform: none;
  }
  .hero__sobreposicao {
    background:
      linear-gradient(180deg, rgba(18, 11, 36, 0.75) 0%, transparent 25%),
      linear-gradient(0deg, var(--cor-fundo) 0%, rgba(18, 11, 36, 0.85) 45%, rgba(18, 11, 36, 0.2) 80%),
      linear-gradient(135deg, rgba(100, 120, 201, 0.3), rgba(232, 114, 155, 0.22) 65%, rgba(255, 210, 128, 0.2));
  }
}

@media (max-width: 520px) {
  .hero {
    min-height: 78vh;
  }
  .hero__acoes .btn {
    flex: 1;
    padding-inline: 16px;
  }
  .hero__info {
    display: none;
  }
}
</style>
