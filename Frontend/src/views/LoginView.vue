<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AuthLayout from '../components/AuthLayout.vue'
import Icone from '../components/Icone.vue'
import { useAuthStore } from '../stores/auth.js'
import { useNotificacoesStore } from '../stores/notificacoes.js'
import { extrairMensagemErro } from '../services/api.js'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const notificacoes = useNotificacoesStore()

const formulario = reactive({
  identificador: route.query.identificador ?? '',
  senha: '',
})
const errosCampos = reactive({ identificador: '', senha: '' })
const mensagemErro = ref('')
const servidorOffline = ref(false)
const enviando = ref(false)
const mostrarSenha = ref(false)

const cadastroConcluido = computed(() => route.query.cadastro === 'ok')

function validarFormulario() {
  errosCampos.identificador = formulario.identificador.trim() ? '' : 'Informe seu usuário ou e-mail.'
  errosCampos.senha = formulario.senha ? '' : 'Informe sua senha.'
  return !errosCampos.identificador && !errosCampos.senha
}

function irParaDestino() {
  const destino = typeof route.query.redirecionar === 'string' ? route.query.redirecionar : '/catalogo'
  router.replace(destino)
}

async function entrar() {
  mensagemErro.value = ''
  servidorOffline.value = false
  if (!validarFormulario()) return

  enviando.value = true
  try {
    await auth.login(formulario.identificador.trim(), formulario.senha)
    notificacoes.sucesso(`Que bom ter você aqui, ${auth.nomeExibicao}!`)
    irParaDestino()
  } catch (erro) {
    if (!erro.response) {
      servidorOffline.value = true
      mensagemErro.value = extrairMensagemErro(erro)
    } else if (erro.response.status === 401) {
      mensagemErro.value = 'Usuário/e-mail ou senha inválidos. Confira os dados e tente novamente.'
    } else {
      mensagemErro.value = extrairMensagemErro(erro, 'Não foi possível entrar agora.')
    }
  } finally {
    enviando.value = false
  }
}

function entrarEmModoDemo() {
  auth.entrarModoDemo()
  notificacoes.info('Modo demonstração: catálogo local e favoritos salvos só neste navegador.')
  irParaDestino()
}
</script>

<template>
  <AuthLayout titulo="Entrar" subtitulo="Acesse sua conta para ver o catálogo e sua lista.">
    <div v-if="cadastroConcluido && !mensagemErro" class="alerta alerta-sucesso" role="status">
      <Icone nome="check" :tamanho="18" />
      <span>Conta criada com sucesso! Entre com seu e-mail e senha.</span>
    </div>

    <div v-if="mensagemErro" class="alerta alerta-erro" role="alert">
      <Icone nome="alerta" :tamanho="18" />
      <span>{{ mensagemErro }}</span>
    </div>

    <form class="formulario" novalidate @submit.prevent="entrar">
      <div class="campo">
        <label for="login-identificador">Usuário ou e-mail</label>
        <div class="campo-entrada">
          <Icone nome="email" />
          <input
            id="login-identificador"
            v-model="formulario.identificador"
            class="input"
            :class="{ invalido: errosCampos.identificador }"
            type="text"
            autocomplete="username"
            placeholder="voce@email.com"
            :aria-invalid="Boolean(errosCampos.identificador)"
            aria-describedby="erro-identificador"
          />
        </div>
        <span v-if="errosCampos.identificador" id="erro-identificador" class="mensagem-campo">
          {{ errosCampos.identificador }}
        </span>
      </div>

      <div class="campo">
        <label for="login-senha">Senha</label>
        <div class="campo-entrada">
          <Icone nome="cadeado" />
          <input
            id="login-senha"
            v-model="formulario.senha"
            class="input"
            :class="{ invalido: errosCampos.senha }"
            :type="mostrarSenha ? 'text' : 'password'"
            autocomplete="current-password"
            placeholder="Sua senha"
            :aria-invalid="Boolean(errosCampos.senha)"
            aria-describedby="erro-senha"
          />
          <button
            type="button"
            class="botao-olho"
            :aria-label="mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'"
            @click="mostrarSenha = !mostrarSenha"
          >
            <Icone :nome="mostrarSenha ? 'olhoFechado' : 'olho'" :tamanho="18" />
          </button>
        </div>
        <span v-if="errosCampos.senha" id="erro-senha" class="mensagem-campo">{{ errosCampos.senha }}</span>
      </div>

      <button type="submit" class="btn btn-primario botao-enviar" :disabled="enviando">
        <span v-if="enviando" class="carregando-icone" />
        {{ enviando ? 'Entrando...' : 'Entrar' }}
      </button>

      <button v-if="servidorOffline" type="button" class="btn btn-vidro botao-enviar" @click="entrarEmModoDemo">
        Explorar em modo demonstração
      </button>
    </form>

    <p class="rodape-form">
      Não tem uma conta?
      <RouterLink :to="{ name: 'cadastro' }" class="texto-degrade link-destaque">Cadastre-se</RouterLink>
    </p>
  </AuthLayout>
</template>

<style scoped>
.alerta {
  margin-bottom: 20px;
}

.formulario {
  display: grid;
  gap: 18px;
}

</style>
