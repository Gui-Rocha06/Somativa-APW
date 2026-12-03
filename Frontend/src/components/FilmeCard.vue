<script setup>
import { computed } from 'vue'
import Icone from './Icone.vue'
import PosterImagem from './PosterImagem.vue'
import AvaliacaoEstrelas from './AvaliacaoEstrelas.vue'
import { useFavoritosStore } from '../stores/favoritos.js'
import { useFilmesStore } from '../stores/filmes.js'
import { formatarDuracao } from '../utils/filmes.js'

const props = defineProps({
  filme: { type: Object, required: true },
  variante: { type: String, default: 'carrossel' }, // 'carrossel' | 'grade'
  selo: { type: String, default: '' },
})

const favoritos = useFavoritosStore()
const filmesStore = useFilmesStore()

const favoritado = computed(() => favoritos.estaFavoritado(props.filme.id))
const processando = computed(() => favoritos.estaProcessando(props.filme.id))
const duracaoFormatada = computed(() => formatarDuracao(props.filme.duracao))
const metadados = computed(() =>
  [props.filme.anoLancamento, duracaoFormatada.value].filter(Boolean).join(' • '),
)
const rotuloFavorito = computed(() =>
  favoritado.value ? `Remover "${props.filme.nome}" da Minha Lista` : `Adicionar "${props.filme.nome}" à Minha Lista`,
)

function abrirDetalhes(reproduzir = false) {
  filmesStore.abrirDetalhes(props.filme, { reproduzir })
}
</script>

<template>
  <article class="card" :class="[`card--${variante}`, { 'card--favoritado': favoritado }]">
    <div class="card__poster">
      <PosterImagem :src="filme.imagem" :alt="filme.nome" />

      <button class="card__abrir" :aria-label="`Ver detalhes de ${filme.nome}`" @click="abrirDetalhes()" />

      <span v-if="selo" class="card__selo">{{ selo }}</span>
      <span v-if="favoritado" class="card__marcador" aria-hidden="true">
        <Icone nome="coracao" :tamanho="14" />
      </span>

      <div class="card__overlay">
        <h3 class="card__overlay-titulo">{{ filme.nome }}</h3>
        <AvaliacaoEstrelas :nota="filme.nota" :tamanho="13" />
        <p class="card__overlay-meta">{{ metadados }}</p>
        <div class="card__overlay-acoes">
          <button class="card__acao card__acao--play" :aria-label="`Assistir ${filme.nome}`" @click="abrirDetalhes(true)">
            <Icone nome="play" :tamanho="16" />
          </button>
          <button
            class="card__acao"
            :class="{ 'card__acao--ativo': favoritado }"
            :aria-label="rotuloFavorito"
            :aria-pressed="favoritado"
            :disabled="processando"
            @click="favoritos.alternar(filme)"
          >
            <span v-if="processando" class="carregando-icone" />
            <Icone v-else :nome="favoritado ? 'check' : 'mais'" :tamanho="18" />
          </button>
        </div>
      </div>
    </div>

    <div class="card__info">
      <h3 class="card__titulo" :title="filme.nome">{{ filme.nome }}</h3>
      <p class="card__meta">
        <span>{{ filme.anoLancamento }}</span>
        <span class="card__genero">{{ filme.genero }}</span>
      </p>

      <template v-if="variante === 'grade'">
        <p class="card__sinopse">{{ filme.sinopse }}</p>
        <button
          class="btn card__favoritar"
          :class="favoritado ? 'btn-vidro ativo' : 'btn-primario'"
          :aria-pressed="favoritado"
          :disabled="processando"
          @click="favoritos.alternar(filme)"
        >
          <span v-if="processando" class="carregando-icone" />
          <Icone v-else :nome="favoritado ? 'check' : 'coracao'" :tamanho="18" />
          {{ favoritado ? 'Na Minha Lista' : 'Favoritar' }}
        </button>
      </template>
    </div>
  </article>
</template>

<style scoped>
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.card__poster {
  position: relative;
  aspect-ratio: 2 / 3;
  border-radius: var(--raio);
  overflow: hidden;
  background: var(--cor-superficie);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35);
  transform: translateZ(0);
  transition:
    transform 0.45s var(--transicao),
    box-shadow 0.45s var(--transicao);
}

/* Borda iluminada em degradê rosa/amarelo */
.card__poster::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 3;
  padding: 2px;
  border-radius: inherit;
  background: var(--degrade-neon);
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.35s var(--transicao);
}

.card--favoritado .card__poster::after {
  opacity: 0.55;
}

.card__abrir {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  border-radius: inherit;
}

.card__selo,
.card__marcador {
  position: absolute;
  top: 10px;
  z-index: 2;
}

.card__selo {
  left: 10px;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #1a0f2e;
  background: var(--cor-destaque);
}

.card__marcador {
  right: 10px;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  color: #fff;
  background: var(--cor-acao);
  box-shadow: 0 0 14px rgba(240, 98, 146, 0.8);
}

.card__marcador :deep(path) {
  fill: currentColor;
}

/* ---------- Overlay inferior exibido no hover ---------- */
.card__overlay {
  position: absolute;
  inset: auto 0 0;
  z-index: 2;
  display: grid;
  gap: 6px;
  padding: 48px 12px 12px;
  background: linear-gradient(180deg, transparent, rgba(18, 11, 36, 0.92) 45%);
  opacity: 0;
  transform: translateY(16px);
  transition:
    opacity 0.35s var(--transicao),
    transform 0.35s var(--transicao);
  pointer-events: none;
}

.card__overlay-titulo {
  font-size: 0.95rem;
  font-weight: 800;
  line-height: 1.2;
}

.card__overlay-meta {
  font-size: 0.75rem;
  color: var(--cor-texto-secundario);
}

.card__overlay-acoes {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.card__acao {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  color: #fff;
  border: 1.5px solid rgba(255, 255, 255, 0.55);
  background: rgba(18, 11, 36, 0.6);
  transition:
    transform 0.2s var(--transicao),
    background-color 0.2s,
    border-color 0.2s;
}

.card__acao:hover:not(:disabled) {
  transform: scale(1.1);
  border-color: var(--cor-destaque);
}

.card__acao--play {
  border: 0;
  color: #1a0f2e;
  background: var(--degrade-botao);
}

.card__acao--ativo {
  border-color: var(--cor-acao);
  background: var(--cor-acao);
}

/* ---------- Estados de hover (apenas dispositivos com mouse) ---------- */
@media (hover: hover) {
  .card:hover .card__poster,
  .card:focus-within .card__poster {
    transform: scale(1.05);
    box-shadow:
      0 0 24px rgba(240, 98, 146, 0.45),
      0 0 48px rgba(255, 209, 128, 0.18),
      0 18px 40px rgba(0, 0, 0, 0.5);
    z-index: 5;
  }

  .card:hover .card__poster::after,
  .card:focus-within .card__poster::after {
    opacity: 1;
  }

  .card:hover .card__overlay,
  .card:focus-within .card__overlay {
    opacity: 1;
    transform: none;
    pointer-events: auto;
  }

  .card:hover .card__marcador {
    opacity: 0;
  }
}

/* Em telas de toque o overlay fica sempre visível, de forma compacta */
@media (hover: none) {
  .card__overlay {
    opacity: 1;
    transform: none;
    pointer-events: auto;
    padding-top: 36px;
  }
  .card__overlay-titulo,
  .card__overlay-meta,
  .card__overlay :deep(.estrelas) {
    display: none;
  }
  .card__overlay-acoes {
    justify-content: flex-end;
  }
  .card__marcador {
    display: none;
  }
}

/* ---------- Informações abaixo do pôster ---------- */
.card__info {
  display: grid;
  gap: 4px;
  padding-inline: 2px;
}

.card__titulo {
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.78rem;
  color: var(--cor-texto-secundario);
}

.card__genero {
  padding: 1px 8px;
  border-radius: 999px;
  border: 1px solid rgba(255, 209, 128, 0.35);
  color: var(--cor-destaque);
  font-size: 0.7rem;
  font-weight: 600;
  white-space: nowrap;
}

.card--grade .card__titulo {
  font-size: 1rem;
  white-space: normal;
}

.card__sinopse {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-top: 4px;
  font-size: 0.82rem;
  line-height: 1.5;
  color: var(--cor-texto-secundario);
}

.card__favoritar {
  margin-top: 8px;
  min-height: 40px;
  font-size: 0.85rem;
}
</style>
