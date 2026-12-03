<script setup>
defineProps({
  nota: { type: Number, default: null }, // 1 a 5
  tamanho: { type: Number, default: 14 },
  mostrarValor: { type: Boolean, default: false },
})

const caminhoEstrela =
  'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9L12 2.5z'
</script>

<template>
  <span
    v-if="nota"
    class="estrelas"
    role="img"
    :aria-label="`Nota ${nota} de 5`"
  >
    <svg
      v-for="posicao in 5"
      :key="posicao"
      :width="tamanho"
      :height="tamanho"
      viewBox="0 0 24 24"
      aria-hidden="true"
      :class="{ cheia: posicao <= nota }"
    >
      <path :d="caminhoEstrela" />
    </svg>
    <span v-if="mostrarValor" class="estrelas__valor">{{ nota }}/5</span>
  </span>
  <span v-else class="estrelas estrelas--sem-nota">Sem nota</span>
</template>

<style scoped>
.estrelas {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

svg path {
  fill: rgba(184, 174, 208, 0.25);
}

svg.cheia path {
  fill: var(--cor-acao);
  filter: drop-shadow(0 0 3px rgba(240, 98, 146, 0.6));
}

.estrelas__valor {
  margin-left: 6px;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--cor-destaque);
}

.estrelas--sem-nota {
  font-size: 0.75rem;
  color: var(--cor-texto-secundario);
}
</style>
