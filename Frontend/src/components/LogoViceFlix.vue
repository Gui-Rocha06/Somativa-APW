<script setup>
// Logotipo tipográfico: "VICE" vazado com contorno branco e "Flix" cursivo em degradê neon.
defineProps({
  tamanho: { type: String, default: 'medio' }, // 'pequeno' | 'medio' | 'grande'
  comSol: { type: Boolean, default: true },
})
</script>

<template>
  <span class="logo" :class="`logo--${tamanho}`" role="img" aria-label="ViceFlix">
    <span v-if="comSol" class="logo__sol" aria-hidden="true" />
    <span class="logo__vice" aria-hidden="true">VICE</span>
    <span class="logo__flix" aria-hidden="true">Flix</span>
  </span>
</template>

<style scoped>
.logo {
  --tamanho-fonte: 1.6rem;
  position: relative;
  display: inline-flex;
  align-items: flex-start;
  padding-bottom: calc(var(--tamanho-fonte) * 0.42);
  padding-right: calc(var(--tamanho-fonte) * 0.2);
  line-height: 1;
  user-select: none;
}

.logo--pequeno {
  --tamanho-fonte: 1.25rem;
}

.logo--grande {
  --tamanho-fonte: clamp(2.6rem, 8vw, 4rem);
}

/* Sol retrô listrado atrás do texto */
.logo__sol {
  position: absolute;
  left: 50%;
  top: calc(var(--tamanho-fonte) * -0.32);
  width: calc(var(--tamanho-fonte) * 1.5);
  aspect-ratio: 1;
  transform: translateX(-50%);
  border-radius: 50%;
  background: linear-gradient(180deg, #ffd180 0%, #ffb773 35%, #e8729b 75%, #9e6bb5 100%);
  -webkit-mask-image: linear-gradient(180deg, #000 0 52%, transparent 52% 57%, #000 57% 66%, transparent 66% 71%, #000 71% 80%, transparent 80% 85%, #000 85%);
  mask-image: linear-gradient(180deg, #000 0 52%, transparent 52% 57%, #000 57% 66%, transparent 66% 71%, #000 71% 80%, transparent 80% 85%, #000 85%);
  opacity: 0.85;
  filter: drop-shadow(0 0 10px rgba(240, 98, 146, 0.55));
}

.logo__vice {
  position: relative;
  font-family: 'Montserrat', sans-serif;
  font-weight: 900;
  font-size: var(--tamanho-fonte);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: rgba(18, 11, 36, 0.55);
  -webkit-text-stroke: 2px #ffffff;
  paint-order: stroke fill;
}

.logo--pequeno .logo__vice,
.logo--medio .logo__vice {
  -webkit-text-stroke-width: 1.5px;
}

.logo__flix {
  position: absolute;
  right: 0;
  bottom: calc(var(--tamanho-fonte) * -0.08);
  font-family: var(--fonte-cursiva);
  font-size: calc(var(--tamanho-fonte) * 0.82);
  line-height: 1;
  background: linear-gradient(90deg, #e8729b, #ffd180);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  transform: rotate(-6deg);
  filter: drop-shadow(0 0 6px rgba(240, 98, 146, 0.75)) drop-shadow(0 0 14px rgba(255, 183, 115, 0.35));
}
</style>
