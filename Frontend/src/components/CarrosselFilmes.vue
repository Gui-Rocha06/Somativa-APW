<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import FilmeCard from './FilmeCard.vue'
import Icone from './Icone.vue'

const props = defineProps({
  id: { type: String, required: true },
  titulo: { type: String, required: true },
  subtitulo: { type: String, default: '' },
  filmes: { type: Array, required: true },
  selo: { type: String, default: '' },
})

const trilho = ref(null)
const podeVoltar = ref(false)
const podeAvancar = ref(false)

function atualizarSetas() {
  const elemento = trilho.value
  if (!elemento) return
  podeVoltar.value = elemento.scrollLeft > 8
  podeAvancar.value = elemento.scrollLeft + elemento.clientWidth < elemento.scrollWidth - 8
}

function rolar(direcao) {
  const elemento = trilho.value
  elemento.scrollBy({ left: direcao * elemento.clientWidth * 0.85, behavior: 'smooth' })
}

let observadorTamanho
onMounted(() => {
  atualizarSetas()
  observadorTamanho = new ResizeObserver(atualizarSetas)
  observadorTamanho.observe(trilho.value)
})
onBeforeUnmount(() => observadorTamanho?.disconnect())

watch(
  () => props.filmes.length,
  () => nextTick(atualizarSetas),
)
</script>

<template>
  <section :id="id" class="carrossel" :aria-labelledby="`${id}-titulo`">
    <header class="carrossel__cabecalho container">
      <div>
        <p v-if="subtitulo" class="carrossel__subtitulo">{{ subtitulo }}</p>
        <h2 :id="`${id}-titulo`" class="carrossel__titulo">{{ titulo }}</h2>
      </div>
      <span class="carrossel__total">{{ filmes.length }} {{ filmes.length === 1 ? 'filme' : 'filmes' }}</span>
    </header>

    <div class="carrossel__area">
      <button
        v-show="podeVoltar"
        class="carrossel__seta carrossel__seta--esquerda"
        :aria-label="`Ver filmes anteriores em ${titulo}`"
        @click="rolar(-1)"
      >
        <Icone nome="esquerda" :tamanho="28" />
      </button>

      <ul ref="trilho" class="carrossel__trilho" @scroll.passive="atualizarSetas">
        <li v-for="filme in filmes" :key="filme.id" class="carrossel__item">
          <FilmeCard :filme="filme" :selo="selo" />
        </li>
      </ul>

      <button
        v-show="podeAvancar"
        class="carrossel__seta carrossel__seta--direita"
        :aria-label="`Ver mais filmes em ${titulo}`"
        @click="rolar(1)"
      >
        <Icone nome="direita" :tamanho="28" />
      </button>
    </div>
  </section>
</template>

<style scoped>
.carrossel {
  position: relative;
  padding-block: 12px;
  animation: surgir 0.6s var(--transicao) both;
}

.carrossel__cabecalho {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 4px;
}

.carrossel__subtitulo {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--cor-acao);
}

.carrossel__titulo {
  font-size: clamp(1.15rem, 2.4vw, 1.55rem);
  font-weight: 800;
  letter-spacing: -0.01em;
}

.carrossel__total {
  font-size: 0.8rem;
  color: var(--cor-texto-secundario);
  white-space: nowrap;
}

.carrossel__area {
  position: relative;
}

.carrossel__trilho {
  --colunas: 6;
  --espaco: 16px;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: calc((100% - (var(--colunas) - 1) * var(--espaco)) / var(--colunas));
  gap: var(--espaco);
  margin: 0;
  padding: 20px clamp(16px, 4vw, 56px) 24px;
  list-style: none;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: clamp(16px, 4vw, 56px);
  scrollbar-width: none;
}

.carrossel__trilho::-webkit-scrollbar {
  display: none;
}

.carrossel__item {
  scroll-snap-align: start;
  min-width: 0;
}

.carrossel__seta {
  position: absolute;
  top: 20px;
  bottom: 78px;
  z-index: 10;
  display: grid;
  place-items: center;
  width: clamp(40px, 4vw, 56px);
  color: #fff;
  opacity: 0;
  transition:
    opacity 0.3s var(--transicao),
    color 0.2s;
}

.carrossel__seta--esquerda {
  left: 0;
  background: linear-gradient(90deg, rgba(18, 11, 36, 0.95), transparent);
}

.carrossel__seta--direita {
  right: 0;
  background: linear-gradient(270deg, rgba(18, 11, 36, 0.95), transparent);
}

.carrossel__area:hover .carrossel__seta,
.carrossel__seta:focus-visible {
  opacity: 1;
}

.carrossel__seta:hover {
  color: var(--cor-destaque);
}

.carrossel__seta :deep(svg) {
  filter: drop-shadow(0 0 6px rgba(240, 98, 146, 0.8));
}

@media (max-width: 1280px) {
  .carrossel__trilho {
    --colunas: 5;
  }
}

@media (max-width: 1024px) {
  .carrossel__trilho {
    --colunas: 4;
  }
}

@media (max-width: 760px) {
  .carrossel__trilho {
    --colunas: 3;
    --espaco: 12px;
  }
}

@media (max-width: 520px) {
  .carrossel__trilho {
    --colunas: 2.3;
  }
}

@media (hover: none) {
  .carrossel__seta {
    display: none;
  }
}
</style>
