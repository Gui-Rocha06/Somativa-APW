<script setup>
import Icone from './Icone.vue'
import LogoViceFlix from './LogoViceFlix.vue'
import { API_URL } from '../services/api.js'

const anoAtual = new Date().getFullYear()
const REPOSITORIO_BACKEND = 'https://github.com/Gui-Rocha06/Som-Back-APW'
</script>

<template>
  <footer class="rodape">
    <div class="rodape__divisoria" aria-hidden="true" />

    <div class="rodape__conteudo container">
      <div class="rodape__marca">
        <LogoViceFlix tamanho="pequeno" />
        <p>Filmes sob o pôr do sol de Vice City. Monte sua lista e assista quando quiser.</p>
        <div class="rodape__sociais">
          <a :href="REPOSITORIO_BACKEND" target="_blank" rel="noopener" class="btn-icone" aria-label="Repositório no GitHub">
            <Icone nome="github" :tamanho="20" />
          </a>
          <a :href="API_URL" target="_blank" rel="noopener" class="btn-icone" aria-label="API REST do ViceFlix">
            <Icone nome="filme" :tamanho="20" />
          </a>
        </div>
      </div>

      <nav class="rodape__coluna" aria-label="Links do rodapé">
        <h2>Navegar</h2>
        <RouterLink :to="{ name: 'filmes' }">Início</RouterLink>
        <RouterLink :to="{ name: 'filmes', hash: '#em-alta' }">Em Alta</RouterLink>
        <RouterLink :to="{ name: 'filmes', hash: '#catalogo-completo' }">Catálogo completo</RouterLink>
        <RouterLink :to="{ name: 'favoritos' }">Minha Lista</RouterLink>
      </nav>

      <div class="rodape__coluna">
        <h2>Projeto</h2>
        <span>Vue.js 3 + Vite + Pinia</span>
        <span>Django REST Framework + JWT</span>
        <a :href="REPOSITORIO_BACKEND" target="_blank" rel="noopener">Código do backend</a>
      </div>
    </div>

    <div class="rodape__creditos container">
      <p>
        © {{ anoAtual }} ViceFlix · Projeto acadêmico da Situação de Aprendizagem de Aplicações Web —
        Centro Universitário SENAI São Paulo, Campus Campinas “Roberto Mange”.
      </p>
      <p>Pôsteres pertencem aos seus respectivos detentores de direitos.</p>
    </div>
  </footer>
</template>

<style scoped>
.rodape {
  position: relative;
  margin-top: 64px;
  padding-bottom: 32px;
  background: linear-gradient(180deg, transparent, rgba(30, 20, 56, 0.6));
}

.rodape__divisoria {
  height: 2px;
  background: var(--degrade-por-do-sol);
  box-shadow: 0 0 18px rgba(240, 98, 146, 0.5);
  opacity: 0.8;
}

.rodape__conteudo {
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr;
  gap: 40px;
  padding-top: 48px;
  padding-bottom: 32px;
}

.rodape__marca p {
  max-width: 34ch;
  margin-top: 12px;
  font-size: 0.88rem;
  color: var(--cor-texto-secundario);
}

.rodape__sociais {
  display: flex;
  gap: 6px;
  margin-top: 16px;
  margin-left: -10px;
  color: var(--cor-texto-secundario);
}

.rodape__sociais a:hover {
  color: var(--cor-acao);
}

.rodape__coluna {
  display: grid;
  align-content: start;
  gap: 10px;
  font-size: 0.88rem;
  color: var(--cor-texto-secundario);
}

.rodape__coluna h2 {
  margin-bottom: 4px;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #fff;
}

.rodape__coluna a {
  width: fit-content;
  transition: color 0.2s;
}

.rodape__coluna a:hover {
  color: var(--cor-destaque);
}

.rodape__creditos {
  display: grid;
  gap: 4px;
  padding-top: 20px;
  border-top: 1px solid var(--cor-borda);
  font-size: 0.78rem;
  color: rgba(184, 174, 208, 0.75);
}

@media (max-width: 760px) {
  .rodape__conteudo {
    grid-template-columns: 1fr 1fr;
    gap: 28px;
  }
  .rodape__marca {
    grid-column: 1 / -1;
  }
}
</style>
