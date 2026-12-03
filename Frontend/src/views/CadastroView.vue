<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import AuthLayout from '../components/AuthLayout.vue'
import Icone from '../components/Icone.vue'
import { useAuthStore } from '../stores/auth.js'
import { useNotificacoesStore } from '../stores/notificacoes.js'
import { extrairErrosDeCampo, extrairMensagemErro } from '../services/api.js'

const router = useRouter()
const auth = useAuthStore()
const notificacoes = useNotificacoesStore()

const TAMANHO_MINIMO_SENHA = 8
const PADRAO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const formulario = reactive({ nome: '', email: '', senha: '', confirmacaoSenha: '' })
const errosCampos = reactive({ nome: '', email: '', senha: '', confirmacaoSenha: '' })
const mensagemErro = ref('')
const enviando = ref(false)
const mostrarSenha = ref(false)

// Nomes dos campos no backend -> nomes usados no formulário
const campoDoBackend = {
  nome: 'nome',
  email: 'email',
  password: 'senha',
  confirmacao_senha: 'confirmacaoSenha',
}

function validarFormulario() {
  errosCampos.nome = formulario.nome.trim().length >= 3 ? '' : 'Informe seu nome (mínimo de 3 letras).'
  errosCampos.email = PADRAO_EMAIL.test(formulario.email.trim()) ? '' : 'Informe um e-mail válido.'
  errosCampos.senha =
    formulario.senha.length >= TAMANHO_MINIMO_SENHA
      ? ''
      : `A senha precisa ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`
  errosCampos.confirmacaoSenha =
    formulario.confirmacaoSenha && formulario.confirmacaoSenha === formulario.senha
      ? ''
      : 'As senhas não conferem.'
  return Object.values(errosCampos).every((erro) => !erro)
}

async function cadastrar() {
  mensagemErro.value = ''
  if (!validarFormulario()) return

  enviando.value = true
  try {
    await auth.cadastrar({
      nome: formulario.nome.trim(),
      email: formulario.email.trim(),
      senha: formulario.senha,
      confirmacaoSenha: formulario.confirmacaoSenha,
    })
    notificacoes.sucesso('Cadastro realizado! Agora é só entrar.')
    router.push({ name: 'login', query: { cadastro: 'ok', identificador: formulario.email.trim() } })
  } catch (erro) {
    const errosBackend = extrairErrosDeCampo(erro)
    let algumErroDeCampo = false
    for (const [campoBackend, mensagem] of Object.entries(errosBackend)) {
      const campo = campoDoBackend[campoBackend]
      if (campo) {
        errosCampos[campo] = mensagem
        algumErroDeCampo = true
      }
    }
    mensagemErro.value = algumErroDeCampo
      ? 'Revise os campos destacados.'
      : extrairMensagemErro(erro, 'Não foi possível concluir o cadastro.')
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <AuthLayout titulo="Criar conta" subtitulo="Cadastre-se em segundos e comece a montar sua lista.">
    <div v-if="mensagemErro" class="alerta alerta-erro" role="alert">
      <Icone nome="alerta" :tamanho="18" />
      <span>{{ mensagemErro }}</span>
    </div>

    <form class="formulario" novalidate @submit.prevent="cadastrar">
      <div class="campo">
        <label for="cadastro-nome">Nome</label>
        <div class="campo-entrada">
          <Icone nome="usuario" />
          <input
            id="cadastro-nome"
            v-model="formulario.nome"
            class="input"
            :class="{ invalido: errosCampos.nome }"
            type="text"
            autocomplete="name"
            placeholder="Seu nome completo"
            :aria-invalid="Boolean(errosCampos.nome)"
            aria-describedby="erro-nome"
          />
        </div>
        <span v-if="errosCampos.nome" id="erro-nome" class="mensagem-campo">{{ errosCampos.nome }}</span>
      </div>

      <div class="campo">
        <label for="cadastro-email">E-mail</label>
        <div class="campo-entrada">
          <Icone nome="email" />
          <input
            id="cadastro-email"
            v-model="formulario.email"
            class="input"
            :class="{ invalido: errosCampos.email }"
            type="email"
            autocomplete="email"
            placeholder="voce@email.com"
            :aria-invalid="Boolean(errosCampos.email)"
            aria-describedby="erro-email"
          />
        </div>
        <span v-if="errosCampos.email" id="erro-email" class="mensagem-campo">{{ errosCampos.email }}</span>
      </div>

      <div class="campo">
        <label for="cadastro-senha">Senha</label>
        <div class="campo-entrada">
          <Icone nome="cadeado" />
          <input
            id="cadastro-senha"
            v-model="formulario.senha"
            class="input"
            :class="{ invalido: errosCampos.senha }"
            :type="mostrarSenha ? 'text' : 'password'"
            autocomplete="new-password"
            :placeholder="`Mínimo de ${TAMANHO_MINIMO_SENHA} caracteres`"
            :aria-invalid="Boolean(errosCampos.senha)"
            aria-describedby="erro-senha"
          />
          <button
            type="button"
            class="botao-olho"
            :aria-label="mostrarSenha ? 'Ocultar senhas' : 'Mostrar senhas'"
            @click="mostrarSenha = !mostrarSenha"
          >
            <Icone :nome="mostrarSenha ? 'olhoFechado' : 'olho'" :tamanho="18" />
          </button>
        </div>
        <span v-if="errosCampos.senha" id="erro-senha" class="mensagem-campo">{{ errosCampos.senha }}</span>
      </div>

      <div class="campo">
        <label for="cadastro-confirmacao">Confirmar senha</label>
        <div class="campo-entrada">
          <Icone nome="cadeado" />
          <input
            id="cadastro-confirmacao"
            v-model="formulario.confirmacaoSenha"
            class="input"
            :class="{ invalido: errosCampos.confirmacaoSenha }"
            :type="mostrarSenha ? 'text' : 'password'"
            autocomplete="new-password"
            placeholder="Repita a senha"
            :aria-invalid="Boolean(errosCampos.confirmacaoSenha)"
            aria-describedby="erro-confirmacao"
          />
        </div>
        <span v-if="errosCampos.confirmacaoSenha" id="erro-confirmacao" class="mensagem-campo">
          {{ errosCampos.confirmacaoSenha }}
        </span>
      </div>

      <button type="submit" class="btn btn-primario botao-enviar" :disabled="enviando">
        <span v-if="enviando" class="carregando-icone" />
        {{ enviando ? 'Cadastrando...' : 'Cadastrar' }}
      </button>
    </form>

    <p class="rodape-form">
      Já tem uma conta?
      <RouterLink :to="{ name: 'login' }" class="texto-degrade link-destaque">Faça login</RouterLink>
    </p>
  </AuthLayout>
</template>

<style scoped>
.alerta {
  margin-bottom: 20px;
}

.formulario {
  display: grid;
  gap: 16px;
}

</style>
