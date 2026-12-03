<script setup>
import { ref, watch } from 'vue'
import Icone from './Icone.vue'

// Pôster com carregamento preguiçoso e substituto estilizado se o link externo falhar.
const props = defineProps({
  src: { type: String, default: '' },
  alt: { type: String, required: true },
  carregamento: { type: String, default: 'lazy' },
})

const falhou = ref(!props.src)
const carregou = ref(false)

watch(
  () => props.src,
  (novoSrc) => {
    falhou.value = !novoSrc
    carregou.value = false
  },
)
</script>

<template>
  <div class="poster" :class="{ 'poster--carregado': carregou }">
    <img
      v-if="!falhou"
      :src="src"
      :alt="alt"
      :loading="carregamento"
      decoding="async"
      referrerpolicy="no-referrer"
      @load="carregou = true"
      @error="falhou = true"
    />
    <div v-else class="poster__substituto">
      <Icone nome="filme" :tamanho="32" />
      <span>{{ alt }}</span>
    </div>
  </div>
</template>

<style scoped>
.poster {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: linear-gradient(110deg, #1e1438 30%, #2c1f52 50%, #1e1438 70%);
  background-size: 200% 100%;
  animation: brilho-carregando 1.4s linear infinite;
}

.poster--carregado {
  animation: none;
  background: var(--cor-superficie);
}

img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.45s var(--transicao);
}

.poster--carregado img {
  opacity: 1;
}

.poster__substituto {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 10px;
  padding: 16px;
  text-align: center;
  font-weight: 800;
  font-size: 0.95rem;
  line-height: 1.25;
  color: #fff;
  background:
    radial-gradient(circle at 50% 38%, rgba(255, 209, 128, 0.55) 0 18%, transparent 19%),
    var(--degrade-por-do-sol);
}

.poster__substituto svg {
  opacity: 0.85;
}

@keyframes brilho-carregando {
  to {
    background-position: -200% 0;
  }
}
</style>
