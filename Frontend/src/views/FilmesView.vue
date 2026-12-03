<script setup>
import { computed, onMounted, ref } from 'vue'
import HeroBanner from '../components/HeroBanner.vue'
import CarrosselFilmes from '../components/CarrosselFilmes.vue'
import FilmeCard from '../components/FilmeCard.vue'
import Icone from '../components/Icone.vue'
import { useAuthStore } from '../stores/auth.js'
import { useFilmesStore } from '../stores/filmes.js'

const auth = useAuthStore()
const filmesStore = useFilmesStore()

const generoSelecionado = ref('Todos')

const generosDisponiveis = computed(() => [
  'Todos',
  ...new Set(filmesStore.filmes.map((filme) => filme.genero).sort((a, b) => a.localeCompare(b))),
])

const filmesDoGenero = computed(() =>
  generoSelecionado.value === 'Todos'
    ? filmesStore.filmes
    : filmesStore.filmes.filter((filme) => filme.genero === generoSelecionado.value),
)

const buscando = computed(() => filmesStore.termoBusca.trim().length > 0)

const avisoCatalogoLocal = computed(() => {
  if (filmesStore.origem !== 'local' || auth.modoDemo) return ''
  return filmesStore.motivoFallback === 'vazio'
    ? 'A API respondeu, mas ainda não há filmes no banco. Rode "python manage.py popular_filmes" no backend.'
    : 'Não conseguimos falar com a API agora, então você está vendo o catálogo local.'
})

onMounted(() => filmesStore.carregar())
</script>

<template>
  <!-- Estado de carregamento inicial -->
  <div v-if="filmesStore.carregando && !filmesStore.filmes.length" class="esqueleto" aria-busy="true">
    <div class="esqueleto__hero" />
    <div class="container esqueleto__linha">
      <div v-for="indice in 6" :key="indice" class="esqueleto__card" />
    </div>
    <span class="visualmente-oculto">Carregando catálogo...</span>
  </div>

  <!-- Resultados da busca em tempo real -->
  <section v-else-if="buscando" class="busca-resultados container" aria-live="polite">
    <header class="secao-cabecalho">
      <p class="secao-cabecalho__sobretitulo">Busca</p>
      <h1 class="secao-cabecalho__titulo">
        Resultados para “<span class="texto-degrade">{{ filmesStore.termoBusca }}</span>”
      </h1>
      <p class="secao-cabecalho__descricao">
        {{ filmesStore.filmesFiltrados.length }}
        {{ filmesStore.filmesFiltrados.length === 1 ? 'filme encontrado' : 'filmes encontrados' }}
      </p>
    </header>

    <div v-if="filmesStore.filmesFiltrados.length" class="grade-filmes">
      <FilmeCard v-for="filme in filmesStore.filmesFiltrados" :key="filme.id" :filme="filme" variante="grade" />
    </div>
    <div v-else class="vazio">
      <Icone nome="busca" :tamanho="40" />
      <h2>Nenhum filme com esse nome</h2>
      <p>Tente outro título ou limpe a busca para ver o catálogo completo.</p>
      <button class="btn btn-vidro" @click="filmesStore.termoBusca = ''">Limpar busca</button>
    </div>
  </section>

  <!-- Página inicial do catálogo -->
  <template v-else>
    <HeroBanner :destaques="filmesStore.destaques" />

    <div v-if="avisoCatalogoLocal" class="container">
      <div class="alerta alerta-info aviso-local" role="status">
        <Icone nome="info" :tamanho="18" />
        <span>{{ avisoCatalogoLocal }}</span>
        <button class="btn btn-vidro aviso-local__botao" :disabled="filmesStore.carregando" @click="filmesStore.carregar({ forcar: true })">
          Tentar novamente
        </button>
      </div>
    </div>

    <div class="secoes">
      <CarrosselFilmes
        v-for="secao in filmesStore.secoes"
        :id="secao.id"
        :key="secao.id"
        :titulo="secao.titulo"
        :subtitulo="secao.subtitulo"
        :filmes="secao.filmes"
        :selo="secao.selo"
      />
    </div>

    <section id="catalogo-completo" class="catalogo container" aria-labelledby="titulo-catalogo">
      <header class="secao-cabecalho">
        <p class="secao-cabecalho__sobretitulo">Todos os filmes</p>
        <h2 id="titulo-catalogo" class="secao-cabecalho__titulo">Catálogo completo</h2>
      </header>

      <div class="filtros" role="group" aria-label="Filtrar por gênero">
        <button
          v-for="genero in generosDisponiveis"
          :key="genero"
          class="filtro"
          :class="{ 'filtro--ativo': genero === generoSelecionado }"
          :aria-pressed="genero === generoSelecionado"
          @click="generoSelecionado = genero"
        >
          {{ genero }}
        </button>
      </div>

      <TransitionGroup tag="div" name="grade" class="grade-filmes">
        <FilmeCard v-for="filme in filmesDoGenero" :key="filme.id" :filme="filme" variante="grade" />
      </TransitionGroup>
    </section>
  </template>
</template>

<style scoped>
.secoes {
  display: grid;
  gap: clamp(8px, 2vw, 20px);
  margin-top: -40px;
  position: relative;
  z-index: 1;
}

.aviso-local {
  align-items: center;
  margin: 8px 0 24px;
  position: relative;
  z-index: 2;
}

.aviso-local span {
  flex: 1;
}

.aviso-local__botao {
  min-height: 38px;
  padding-inline: 16px;
  font-size: 0.85rem;
}

/* ---------- Cabeçalho de seção ---------- */
.secao-cabecalho {
  margin-bottom: 24px;
}

.secao-cabecalho__sobretitulo {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--cor-acao);
}

.secao-cabecalho__titulo {
  font-size: clamp(1.5rem, 3vw, 2.1rem);
  font-weight: 900;
  letter-spacing: -0.01em;
}

.secao-cabecalho__descricao {
  margin-top: 4px;
  color: var(--cor-texto-secundario);
}

/* ---------- Catálogo completo ---------- */
.catalogo {
  margin-top: 48px;
}

.filtros {
  display: flex;
  gap: 8px;
  margin-bottom: 28px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none;
}

.filtros::-webkit-scrollbar {
  display: none;
}

.filtro {
  flex-shrink: 0;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid var(--cor-borda);
  background: rgba(30, 20, 56, 0.6);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--cor-texto-secundario);
  transition: all 0.25s var(--transicao);
}

.filtro:hover {
  color: #fff;
  border-color: rgba(255, 209, 128, 0.5);
}

.filtro--ativo {
  color: #1a0f2e;
  border-color: transparent;
  background: var(--degrade-botao);
  box-shadow: 0 0 16px rgba(240, 98, 146, 0.4);
}

.grade-filmes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 32px 20px;
}

.grade-move,
.grade-enter-active,
.grade-leave-active {
  transition: all 0.4s var(--transicao);
}

.grade-enter-from,
.grade-leave-to {
  opacity: 0;
  transform: scale(0.94);
}

.grade-leave-active {
  position: absolute;
  visibility: hidden;
}

/* ---------- Busca ---------- */
.busca-resultados {
  padding-top: calc(var(--altura-navbar) + 40px);
  min-height: 70vh;
}

.vazio {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding: 64px 16px;
  text-align: center;
  color: var(--cor-texto-secundario);
}

.vazio svg {
  color: var(--cor-acao);
}

.vazio h2 {
  color: #fff;
  font-size: 1.3rem;
}

.vazio .btn {
  margin-top: 8px;
}

/* ---------- Esqueleto de carregamento ---------- */
.esqueleto__hero {
  height: clamp(480px, 80vh, 720px);
  background: linear-gradient(135deg, rgba(100, 120, 201, 0.15), rgba(232, 114, 155, 0.12), rgba(18, 11, 36, 1));
  animation: brilho 1.6s ease-in-out infinite;
}

.esqueleto__linha {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
  margin-top: -60px;
}

.esqueleto__card {
  aspect-ratio: 2 / 3;
  border-radius: var(--raio);
  background: var(--cor-superficie);
  animation: brilho 1.6s ease-in-out infinite;
}

@media (max-width: 760px) {
  .secoes {
    margin-top: -16px;
  }
  .grade-filmes {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 24px 14px;
  }
  .esqueleto__linha {
    grid-template-columns: repeat(3, 1fr);
  }
  .esqueleto__card:nth-child(n + 4) {
    display: none;
  }
  .aviso-local {
    flex-wrap: wrap;
  }
}
</style>
