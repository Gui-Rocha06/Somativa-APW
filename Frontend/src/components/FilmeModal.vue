<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import Icone from './Icone.vue'
import PosterImagem from './PosterImagem.vue'
import AvaliacaoEstrelas from './AvaliacaoEstrelas.vue'
import { useFavoritosStore } from '../stores/favoritos.js'
import { useFilmesStore } from '../stores/filmes.js'
import { formatarDuracao } from '../utils/filmes.js'

const DURACAO_TRAILER_SEGUNDOS = 150

const filmesStore = useFilmesStore()
const favoritos = useFavoritosStore()

const botaoFechar = ref(null)
const areaPlayer = ref(null)
const corpoModal = ref(null)
const reproduzindo = ref(false)
const segundosAssistidos = ref(0)
let temporizadorPlayer = null
let elementoFocadoAntes = null

const filme = computed(() => filmesStore.filmeSelecionado)
const favoritado = computed(() => filme.value && favoritos.estaFavoritado(filme.value.id))
const processando = computed(() => filme.value && favoritos.estaProcessando(filme.value.id))
const recomendacoes = computed(() => filmesStore.recomendacoesPara(filme.value))
const progresso = computed(() => (segundosAssistidos.value / DURACAO_TRAILER_SEGUNDOS) * 100)
const posicaoProgresso = computed(() => `${progresso.value}%`)
const terminou = computed(() => segundosAssistidos.value >= DURACAO_TRAILER_SEGUNDOS)

function formatarTempo(totalSegundos) {
  const minutos = Math.floor(totalSegundos / 60)
  const segundos = Math.floor(totalSegundos % 60)
  return `${minutos}:${String(segundos).padStart(2, '0')}`
}

function iniciar() {
  if (terminou.value) segundosAssistidos.value = 0
  reproduzindo.value = true
  clearInterval(temporizadorPlayer)
  temporizadorPlayer = setInterval(() => {
    segundosAssistidos.value = Math.min(DURACAO_TRAILER_SEGUNDOS, segundosAssistidos.value + 0.25)
    if (terminou.value) pausar()
  }, 250)
}

function pausar() {
  reproduzindo.value = false
  clearInterval(temporizadorPlayer)
}

function alternarReproducao() {
  reproduzindo.value ? pausar() : iniciar()
}

function buscarPosicao(evento) {
  const barra = evento.currentTarget.getBoundingClientRect()
  const proporcao = Math.min(1, Math.max(0, (evento.clientX - barra.left) / barra.width))
  segundosAssistidos.value = proporcao * DURACAO_TRAILER_SEGUNDOS
}

function buscarComTeclado(evento) {
  const passo = evento.key === 'ArrowRight' ? 5 : evento.key === 'ArrowLeft' ? -5 : 0
  if (!passo) return
  evento.preventDefault()
  segundosAssistidos.value = Math.min(DURACAO_TRAILER_SEGUNDOS, Math.max(0, segundosAssistidos.value + passo))
}

function alternarTelaCheia() {
  if (document.fullscreenElement) {
    document.exitFullscreen()
  } else {
    areaPlayer.value?.requestFullscreen?.()
  }
}

function fechar() {
  pausar()
  filmesStore.fecharDetalhes()
}

function abrirRecomendacao(outroFilme) {
  filmesStore.abrirDetalhes(outroFilme)
}

function tratarTeclado(evento) {
  if (evento.key === 'Escape') fechar()
}

watch(filme, async (novoFilme, filmeAnterior) => {
  pausar()
  segundosAssistidos.value = 0

  if (novoFilme && !filmeAnterior) {
    elementoFocadoAntes = document.activeElement
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', tratarTeclado)
  }
  if (!novoFilme) {
    document.body.style.overflow = ''
    document.removeEventListener('keydown', tratarTeclado)
    elementoFocadoAntes?.focus?.()
    return
  }

  await nextTick()
  corpoModal.value?.scrollTo({ top: 0 })
  botaoFechar.value?.focus()
  if (filmesStore.reproduzirAoAbrir) iniciar()
})

onBeforeUnmount(() => {
  pausar()
  document.body.style.overflow = ''
  document.removeEventListener('keydown', tratarTeclado)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="filme" class="modal" @click.self="fechar">
        <div
          ref="corpoModal"
          class="modal__janela"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-titulo"
        >
          <button ref="botaoFechar" class="modal__fechar" aria-label="Fechar detalhes" @click="fechar">
            <Icone nome="fechar" :tamanho="22" />
          </button>

          <!-- Player / trailer simulado -->
          <div ref="areaPlayer" class="player" :class="{ 'player--reproduzindo': reproduzindo }">
            <div class="player__imagem">
              <PosterImagem :src="filme.imagem" :alt="filme.nome" carregamento="eager" />
            </div>
            <div class="player__sobreposicao" />

            <button
              class="player__play-central"
              :aria-label="reproduzindo ? 'Pausar trailer' : 'Reproduzir trailer'"
              @click="alternarReproducao"
            >
              <Icone :nome="reproduzindo ? 'pause' : 'play'" :tamanho="34" />
            </button>

            <p v-if="!reproduzindo" class="player__legenda">
              {{ terminou ? 'Trailer finalizado — assistir novamente?' : segundosAssistidos ? 'Pausado' : 'Trailer oficial' }}
            </p>

            <div class="player__controles">
              <button
                class="player__botao"
                :aria-label="reproduzindo ? 'Pausar' : 'Reproduzir'"
                @click="alternarReproducao"
              >
                <Icone :nome="reproduzindo ? 'pause' : 'play'" :tamanho="20" />
              </button>
              <span class="player__tempo">{{ formatarTempo(segundosAssistidos) }}</span>
              <div
                class="player__barra"
                role="slider"
                tabindex="0"
                aria-label="Progresso do trailer"
                aria-valuemin="0"
                :aria-valuemax="DURACAO_TRAILER_SEGUNDOS"
                :aria-valuenow="Math.round(segundosAssistidos)"
                :aria-valuetext="formatarTempo(segundosAssistidos)"
                @click="buscarPosicao"
                @keydown="buscarComTeclado"
              >
                <div class="player__progresso" :style="{ width: `${progresso}%` }" />
              </div>
              <span class="player__tempo">{{ formatarTempo(DURACAO_TRAILER_SEGUNDOS) }}</span>
              <span class="player__botao player__botao--decorativo" aria-hidden="true">
                <Icone nome="volume" :tamanho="20" />
              </span>
              <button class="player__botao" aria-label="Tela cheia" @click="alternarTelaCheia">
                <Icone nome="telaCheia" :tamanho="20" />
              </button>
            </div>
          </div>

          <!-- Informações -->
          <div class="modal__corpo">
            <div class="modal__principal">
              <h2 id="modal-titulo" class="modal__titulo">{{ filme.nome }}</h2>

              <div class="modal__meta">
                <span v-if="filme.anoLancamento">{{ filme.anoLancamento }}</span>
                <span v-if="filme.duracao">{{ formatarDuracao(filme.duracao) }}</span>
                <span v-if="filme.classificacao" class="modal__classificacao">{{ filme.classificacao }}</span>
                <span class="modal__selo">HD</span>
                <AvaliacaoEstrelas :nota="filme.nota" :tamanho="16" mostrar-valor />
              </div>

              <p class="modal__sinopse">{{ filme.sinopse }}</p>

              <div class="modal__acoes">
                <button class="btn btn-primario" @click="iniciar">
                  <Icone nome="play" :tamanho="18" /> {{ segundosAssistidos && !terminou ? 'Continuar' : 'Assistir' }}
                </button>
                <button
                  class="btn btn-vidro"
                  :class="{ ativo: favoritado }"
                  :aria-pressed="favoritado"
                  :disabled="processando"
                  @click="favoritos.alternar(filme)"
                >
                  <span v-if="processando" class="carregando-icone" />
                  <Icone v-else :nome="favoritado ? 'check' : 'mais'" :tamanho="18" />
                  {{ favoritado ? 'Na Minha Lista' : 'Minha Lista' }}
                </button>
              </div>
            </div>

            <dl class="modal__ficha">
              <div>
                <dt>Gênero</dt>
                <dd>{{ filme.genero }}</dd>
              </div>
              <div>
                <dt>Elenco</dt>
                <dd>{{ filme.elenco.length ? filme.elenco.join(', ') : 'Não informado' }}</dd>
              </div>
              <div>
                <dt>Lançamento</dt>
                <dd>{{ filme.anoLancamento || 'Não informado' }}</dd>
              </div>
              <div>
                <dt>Duração</dt>
                <dd>{{ filme.duracao || 'Não informada' }}</dd>
              </div>
            </dl>
          </div>

          <section v-if="recomendacoes.length" class="modal__recomendacoes" aria-labelledby="titulo-recomendacoes">
            <h3 id="titulo-recomendacoes">Títulos semelhantes</h3>
            <ul>
              <li v-for="recomendado in recomendacoes" :key="recomendado.id">
                <button class="recomendado" @click="abrirRecomendacao(recomendado)">
                  <div class="recomendado__poster">
                    <PosterImagem :src="recomendado.imagem" :alt="recomendado.nome" />
                    <span v-if="favoritos.estaFavoritado(recomendado.id)" class="recomendado__favorito">
                      <Icone nome="check" :tamanho="12" />
                    </span>
                  </div>
                  <span class="recomendado__nome">{{ recomendado.nome }}</span>
                  <span class="recomendado__meta">{{ recomendado.anoLancamento }} • {{ recomendado.genero }}</span>
                </button>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  z-index: 150;
  display: grid;
  place-items: start center;
  padding: clamp(0px, 4vh, 48px) clamp(0px, 3vw, 32px);
  background: rgba(8, 4, 18, 0.78);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  overflow-y: auto;
}

.modal__janela {
  position: relative;
  width: min(960px, 100%);
  border-radius: var(--raio-grande);
  background: var(--cor-superficie);
  border: 1px solid rgba(232, 114, 155, 0.35);
  box-shadow:
    0 0 0 1px rgba(255, 209, 128, 0.08),
    0 0 50px rgba(240, 98, 146, 0.22),
    0 40px 80px rgba(0, 0, 0, 0.6);
  overflow: hidden;
}

.modal__fechar {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 5;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: rgba(18, 11, 36, 0.75);
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition:
    transform 0.25s var(--transicao),
    border-color 0.2s;
}

.modal__fechar:hover {
  transform: rotate(90deg);
  border-color: var(--cor-acao);
}

/* ---------- Player ---------- */
.player {
  position: relative;
  aspect-ratio: 16 / 9;
  max-height: 60vh;
  width: 100%;
  overflow: hidden;
  background: #000;
}

.player__imagem {
  position: absolute;
  inset: 0;
}

.player__imagem :deep(img) {
  object-position: center 25%;
  filter: blur(2px) brightness(0.75);
  transform: scale(1.06);
  transition:
    transform 8s linear,
    filter 0.6s;
}

.player--reproduzindo .player__imagem :deep(img) {
  filter: brightness(0.95);
  transform: scale(1.2);
}

.player__sobreposicao {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(0deg, var(--cor-superficie) 0%, rgba(30, 20, 56, 0.2) 35%, transparent 60%),
    linear-gradient(135deg, rgba(100, 120, 201, 0.25), rgba(232, 114, 155, 0.18) 65%, rgba(255, 210, 128, 0.18));
}

.player__play-central {
  position: absolute;
  left: 50%;
  top: 46%;
  display: grid;
  place-items: center;
  width: 82px;
  height: 82px;
  border-radius: 50%;
  color: #1a0f2e;
  background: var(--degrade-botao);
  box-shadow: 0 0 40px rgba(240, 98, 146, 0.6);
  transform: translate(-50%, -50%);
  transition:
    transform 0.3s var(--transicao),
    opacity 0.3s;
}

.player__play-central:hover {
  transform: translate(-50%, -50%) scale(1.08);
}

.player--reproduzindo .player__play-central {
  opacity: 0;
}

.player--reproduzindo:hover .player__play-central {
  opacity: 1;
}

.player__legenda {
  position: absolute;
  left: 50%;
  top: calc(46% + 56px);
  transform: translateX(-50%);
  font-size: 0.85rem;
  font-weight: 600;
  color: #fff;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.7);
  white-space: nowrap;
}

.player__controles {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
}

.player__botao {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  color: #fff;
}

.player__botao:hover {
  background: rgba(255, 255, 255, 0.12);
}

.player__botao--decorativo:hover {
  background: none;
}

.player__tempo {
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
  color: #e7e0f5;
}

.player__barra {
  position: relative;
  flex: 1;
  height: 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.2);
  cursor: pointer;
  transition: height 0.2s;
}

.player__barra:hover,
.player__barra:focus-visible {
  height: 9px;
}

.player__progresso {
  height: 100%;
  border-radius: inherit;
  background: var(--cor-acao);
  box-shadow: 0 0 12px rgba(240, 98, 146, 0.8);
  transition: width 0.25s linear;
}

.player__progresso::after {
  content: '';
  position: absolute;
  top: 50%;
  left: v-bind(posicaoProgresso);
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 10px var(--cor-acao);
  transform: translate(-50%, -50%);
  transition: left 0.25s linear;
}

/* ---------- Corpo ---------- */
.modal__corpo {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 32px;
  padding: 8px clamp(20px, 4vw, 40px) 28px;
}

.modal__titulo {
  font-size: clamp(1.6rem, 3.6vw, 2.4rem);
  font-weight: 900;
  line-height: 1.1;
}

.modal__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  margin-top: 12px;
  font-size: 0.9rem;
  font-weight: 600;
  color: #e7e0f5;
}

.modal__classificacao,
.modal__selo {
  display: inline-grid;
  place-items: center;
  height: 22px;
  padding: 0 6px;
  border-radius: 4px;
  font-size: 0.72rem;
  font-weight: 800;
}

.modal__classificacao {
  border: 1.5px solid rgba(255, 255, 255, 0.6);
}

.modal__selo {
  color: #1a0f2e;
  background: var(--cor-destaque);
}

.modal__sinopse {
  margin-top: 16px;
  font-size: 0.98rem;
  line-height: 1.7;
  color: #ddd5ee;
}

.modal__acoes {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 22px;
}

.modal__ficha {
  display: grid;
  align-content: start;
  gap: 14px;
  margin: 0;
  padding: 18px;
  border-radius: var(--raio);
  background: rgba(18, 11, 36, 0.55);
  border: 1px solid var(--cor-borda);
}

.modal__ficha dt {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--cor-texto-secundario);
}

.modal__ficha dd {
  margin: 2px 0 0;
  font-size: 0.92rem;
  font-weight: 500;
}

/* ---------- Recomendações ---------- */
.modal__recomendacoes {
  padding: 24px clamp(20px, 4vw, 40px) 32px;
  border-top: 1px solid var(--cor-borda);
}

.modal__recomendacoes h3 {
  font-size: 1.15rem;
  font-weight: 800;
}

.modal__recomendacoes ul {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 14px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
}

.recomendado {
  display: grid;
  gap: 6px;
  width: 100%;
  text-align: left;
}

.recomendado__poster {
  position: relative;
  aspect-ratio: 2 / 3;
  border-radius: 10px;
  overflow: hidden;
  transition:
    transform 0.35s var(--transicao),
    box-shadow 0.35s var(--transicao);
}

.recomendado:hover .recomendado__poster,
.recomendado:focus-visible .recomendado__poster {
  transform: translateY(-4px);
  box-shadow:
    0 0 0 2px var(--cor-acao),
    0 0 20px rgba(240, 98, 146, 0.5);
}

.recomendado__favorito {
  position: absolute;
  top: 6px;
  right: 6px;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--cor-acao);
}

.recomendado__nome {
  font-size: 0.82rem;
  font-weight: 700;
  line-height: 1.25;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.recomendado__meta {
  font-size: 0.72rem;
  color: var(--cor-texto-secundario);
}

/* ---------- Transição ---------- */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.35s var(--transicao);
}

.modal-enter-active .modal__janela,
.modal-leave-active .modal__janela {
  transition: transform 0.45s var(--transicao);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal__janela,
.modal-leave-to .modal__janela {
  transform: translateY(40px) scale(0.97);
}

/* ---------- Responsivo ---------- */
@media (max-width: 860px) {
  .modal__corpo {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  .modal__recomendacoes ul {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .modal {
    padding: 0;
  }
  .modal__janela {
    min-height: 100%;
    border-radius: 0;
    border: 0;
  }
  .player__controles {
    gap: 8px;
    padding: 10px 12px;
  }
  .player__botao--decorativo {
    display: none;
  }
  .player__play-central {
    width: 64px;
    height: 64px;
  }
  .modal__acoes .btn {
    flex: 1;
  }
}
</style>
