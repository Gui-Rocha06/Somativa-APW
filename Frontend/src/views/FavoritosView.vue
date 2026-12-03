<script setup>
import { onMounted } from 'vue'
import Icone from '../components/Icone.vue'
import PosterImagem from '../components/PosterImagem.vue'
import AvaliacaoEstrelas from '../components/AvaliacaoEstrelas.vue'
import { useAuthStore } from '../stores/auth.js'
import { useFavoritosStore } from '../stores/favoritos.js'
import { useFilmesStore } from '../stores/filmes.js'
import { formatarDuracao } from '../utils/filmes.js'

const auth = useAuthStore()
const favoritos = useFavoritosStore()
const filmesStore = useFilmesStore()

function formatarData(dataIso) {
  if (!dataIso) return ''
  return new Date(dataIso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

onMounted(() => {
  favoritos.carregar()
  // Necessário para as recomendações do modal de detalhes.
  filmesStore.carregar()
})
</script>

<template>
  <section class="favoritos container">
    <header class="favoritos__cabecalho">
      <div>
        <p class="favoritos__sobretitulo">Sua coleção</p>
        <h1 class="favoritos__titulo">Minha <span class="texto-degrade">Lista</span></h1>
        <p class="favoritos__descricao">
          <template v-if="favoritos.total">
            {{ favoritos.total }} {{ favoritos.total === 1 ? 'filme salvo' : 'filmes salvos' }}
            {{ auth.modoDemo ? 'neste navegador' : 'na sua conta' }}.
          </template>
          <template v-else>Os filmes que você favoritar aparecem aqui.</template>
        </p>
      </div>
    </header>

    <!-- Carregando -->
    <div v-if="favoritos.carregando && !favoritos.total" class="lista" aria-busy="true">
      <div v-for="indice in 3" :key="indice" class="item item--esqueleto" />
    </div>

    <!-- Lista vazia -->
    <div v-else-if="!favoritos.total" class="vazio">
      <div class="vazio__icone">
        <Icone nome="coracao" :tamanho="40" />
      </div>
      <h2>Você ainda não tem filmes favoritos</h2>
      <p>Explore o catálogo e toque em <strong>+</strong> ou em <strong>Favoritar</strong> para salvar os filmes de que mais gosta.</p>
      <RouterLink :to="{ name: 'filmes' }" class="btn btn-primario">
        <Icone nome="filme" :tamanho="18" /> Explorar catálogo
      </RouterLink>
    </div>

    <!-- Lista de favoritos -->
    <TransitionGroup v-else tag="ul" name="lista" class="lista">
      <li v-for="favorito in favoritos.itens" :key="favorito.id" class="item">
        <button class="item__poster" :aria-label="`Ver detalhes de ${favorito.filme.nome}`" @click="filmesStore.abrirDetalhes(favorito.filme)">
          <PosterImagem :src="favorito.filme.imagem" :alt="favorito.filme.nome" />
        </button>

        <div class="item__info">
          <h2 class="item__titulo">{{ favorito.filme.nome }}</h2>
          <p class="item__meta">
            <span>{{ favorito.filme.anoLancamento }}</span>
            <span v-if="favorito.filme.duracao">{{ formatarDuracao(favorito.filme.duracao) }}</span>
            <span class="item__genero">{{ favorito.filme.genero }}</span>
          </p>
          <AvaliacaoEstrelas :nota="favorito.filme.nota" :tamanho="14" />
          <p class="item__sinopse">{{ favorito.filme.sinopse }}</p>
          <p v-if="favorito.dataFavoritado" class="item__data">Adicionado em {{ formatarData(favorito.dataFavoritado) }}</p>
        </div>

        <div class="item__acoes">
          <button class="btn btn-primario" @click="filmesStore.abrirDetalhes(favorito.filme, { reproduzir: true })">
            <Icone nome="play" :tamanho="16" /> Assistir
          </button>
          <button
            class="btn btn-vidro item__remover"
            :disabled="favoritos.estaProcessando(favorito.filme.id)"
            :aria-label="`Remover ${favorito.filme.nome} dos favoritos`"
            @click="favoritos.remover(favorito.filme)"
          >
            <span v-if="favoritos.estaProcessando(favorito.filme.id)" class="carregando-icone" />
            <Icone v-else nome="lixeira" :tamanho="18" />
            <span>Remover</span>
          </button>
        </div>
      </li>
    </TransitionGroup>
  </section>
</template>

<style scoped>
.favoritos {
  padding-top: calc(var(--altura-navbar) + 40px);
  min-height: 80vh;
}

.favoritos__cabecalho {
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--cor-borda);
}

.favoritos__sobretitulo {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--cor-acao);
}

.favoritos__titulo {
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 900;
  letter-spacing: -0.02em;
}

.favoritos__descricao {
  margin-top: 4px;
  color: var(--cor-texto-secundario);
}

/* ---------- Lista ---------- */
.lista {
  position: relative;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 520px), 1fr));
  gap: 20px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.item {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  grid-template-areas:
    'poster info'
    'poster acoes';
  gap: 12px 20px;
  padding: 16px;
  border-radius: var(--raio-grande);
  background: var(--cor-superficie);
  border: 1px solid var(--cor-borda);
  transition:
    border-color 0.3s,
    box-shadow 0.3s,
    transform 0.3s var(--transicao);
}

.item:hover {
  border-color: rgba(232, 114, 155, 0.45);
  box-shadow: 0 0 28px rgba(240, 98, 146, 0.15);
}

.item--esqueleto {
  height: 212px;
  animation: brilho 1.6s ease-in-out infinite;
}

.item__poster {
  grid-area: poster;
  aspect-ratio: 2 / 3;
  border-radius: var(--raio);
  overflow: hidden;
  box-shadow:
    0 0 0 2px rgba(240, 98, 146, 0.5),
    0 0 18px rgba(240, 98, 146, 0.3);
  transition: transform 0.35s var(--transicao);
}

.item__poster:hover {
  transform: scale(1.04);
}

.item__info {
  grid-area: info;
  display: grid;
  align-content: start;
  gap: 6px;
  min-width: 0;
}

.item__titulo {
  font-size: 1.15rem;
  font-weight: 800;
  line-height: 1.25;
}

.item__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  font-size: 0.82rem;
  color: var(--cor-texto-secundario);
}

.item__genero {
  color: var(--cor-destaque);
  font-weight: 600;
}

.item__sinopse {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 0.85rem;
  color: var(--cor-texto-secundario);
}

.item__data {
  font-size: 0.74rem;
  color: rgba(184, 174, 208, 0.7);
}

.item__acoes {
  grid-area: acoes;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-self: end;
}

.item__acoes .btn {
  min-height: 40px;
  padding-inline: 18px;
  font-size: 0.85rem;
}

.item__remover:hover:not(:disabled) {
  border-color: var(--cor-erro);
  color: var(--cor-erro);
}

/* ---------- Vazio ---------- */
.vazio {
  display: grid;
  justify-items: center;
  gap: 12px;
  max-width: 480px;
  margin: 24px auto 0;
  padding: 48px 16px;
  text-align: center;
  color: var(--cor-texto-secundario);
}

.vazio__icone {
  display: grid;
  place-items: center;
  width: 96px;
  height: 96px;
  margin-bottom: 8px;
  border-radius: 50%;
  color: var(--cor-acao);
  background: radial-gradient(circle, rgba(240, 98, 146, 0.25), transparent 70%);
  box-shadow: 0 0 0 1px rgba(240, 98, 146, 0.3);
}

.vazio h2 {
  font-size: 1.35rem;
  font-weight: 800;
  color: #fff;
}

.vazio strong {
  color: var(--cor-destaque);
}

.vazio .btn {
  margin-top: 12px;
}

/* ---------- Transições ---------- */
.lista-move,
.lista-enter-active,
.lista-leave-active {
  transition: all 0.45s var(--transicao);
}

.lista-enter-from,
.lista-leave-to {
  opacity: 0;
  transform: translateX(-24px);
}

.lista-leave-active {
  position: absolute;
  width: calc(50% - 10px);
}

@media (max-width: 1100px) {
  .lista-leave-active {
    width: 100%;
  }
}

@media (max-width: 520px) {
  .item {
    grid-template-columns: 92px minmax(0, 1fr);
    grid-template-areas:
      'poster info'
      'acoes acoes';
    padding: 14px;
  }
  .item__sinopse {
    display: none;
  }
  .item__acoes .btn {
    flex: 1;
  }
}
</style>
