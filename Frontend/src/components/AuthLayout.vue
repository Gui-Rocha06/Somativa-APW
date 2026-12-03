<script setup>
import logoViceFlix from '../assets/viceflix-logo.webp'

defineProps({
  titulo: { type: String, required: true },
  subtitulo: { type: String, default: '' },
})
</script>

<template>
  <div class="auth">
    <aside class="auth__vitrine" aria-hidden="true">
      <span class="auth__estrela auth__estrela--1" />
      <span class="auth__estrela auth__estrela--2" />
      <span class="auth__estrela auth__estrela--3" />
      <img :src="logoViceFlix" alt="" class="auth__logo" width="720" height="485" />
      <p class="auth__chamada">
        Filmes, neon e pôr do sol.<br />
        <span class="texto-degrade">Sua lista de favoritos te espera.</span>
      </p>
      <div class="auth__horizonte" />
    </aside>

    <main class="auth__painel">
      <div class="auth__cartao">
        <img :src="logoViceFlix" alt="ViceFlix" class="auth__logo-mobile" width="720" height="485" />
        <header class="auth__cabecalho">
          <h1>{{ titulo }}</h1>
          <p v-if="subtitulo">{{ subtitulo }}</p>
        </header>
        <slot />
      </div>
    </main>
  </div>
</template>

<style scoped>
.auth {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  min-height: 100vh;
  background: var(--cor-fundo);
}

/* ---------- Lado visual ---------- */
.auth__vitrine {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 48px;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 50% 110%, rgba(232, 114, 155, 0.45), transparent 60%),
    radial-gradient(ellipse at 50% 0%, rgba(100, 120, 201, 0.35), transparent 55%),
    linear-gradient(180deg, #120b24 0%, #1e1438 60%, #2a1544 100%);
}

.auth__logo {
  width: min(520px, 90%);
  height: auto;
  filter: drop-shadow(0 0 40px rgba(240, 98, 146, 0.35));
  animation: flutuar 6s ease-in-out infinite;
}

.auth__chamada {
  position: relative;
  z-index: 1;
  text-align: center;
  font-size: clamp(1.1rem, 1.8vw, 1.45rem);
  font-weight: 700;
  line-height: 1.4;
}

/* Grade retrô no horizonte */
.auth__horizonte {
  position: absolute;
  left: -20%;
  right: -20%;
  bottom: 0;
  height: 32%;
  background:
    repeating-linear-gradient(90deg, rgba(240, 98, 146, 0.35) 0 1px, transparent 1px 64px),
    repeating-linear-gradient(0deg, rgba(240, 98, 146, 0.35) 0 1px, transparent 1px 32px);
  transform: perspective(300px) rotateX(60deg);
  transform-origin: bottom;
  mask-image: linear-gradient(0deg, #000, transparent);
  -webkit-mask-image: linear-gradient(0deg, #000, transparent);
}

.auth__estrela {
  position: absolute;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--cor-destaque);
  box-shadow: 0 0 12px 2px rgba(255, 209, 128, 0.8);
  animation: brilho 2.6s ease-in-out infinite;
}
.auth__estrela--1 { top: 14%; left: 18%; }
.auth__estrela--2 { top: 22%; right: 16%; animation-delay: 0.8s; }
.auth__estrela--3 { top: 58%; left: 10%; animation-delay: 1.6s; }

/* ---------- Formulário ---------- */
.auth__painel {
  display: grid;
  place-items: center;
  padding: clamp(24px, 5vw, 64px);
}

.auth__cartao {
  width: min(440px, 100%);
  animation: surgir 0.6s var(--transicao) both;
}

.auth__logo-mobile {
  display: none;
  width: 220px;
  height: auto;
  margin: 0 auto 8px;
}

.auth__cabecalho {
  margin-bottom: 28px;
}

.auth__cabecalho h1 {
  font-size: clamp(1.7rem, 3vw, 2.2rem);
  font-weight: 900;
  letter-spacing: -0.02em;
}

.auth__cabecalho p {
  margin-top: 6px;
  color: var(--cor-texto-secundario);
}

@keyframes flutuar {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

@media (max-width: 900px) {
  .auth {
    grid-template-columns: 1fr;
    background:
      radial-gradient(ellipse at 50% 0%, rgba(158, 107, 181, 0.35), transparent 55%),
      var(--cor-fundo);
  }
  .auth__vitrine {
    display: none;
  }
  .auth__painel {
    align-items: start;
  }
  .auth__logo-mobile {
    display: block;
  }
  .auth__cabecalho {
    text-align: center;
  }
}
</style>
