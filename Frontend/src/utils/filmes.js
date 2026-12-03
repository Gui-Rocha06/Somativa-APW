import { detalhesPorFilme } from '../data/detalhesFilmes.js'

/** Remove acentos e padroniza o texto para comparações e buscas. */
export function normalizarTexto(texto = '') {
  return String(texto)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

/** Converte "2.3 horas" ou "2,8 horas" em "2h18min"; mantém o texto original se não reconhecer. */
export function formatarDuracao(duracao) {
  if (!duracao) return ''
  const correspondencia = String(duracao).replace(',', '.').match(/(\d+(?:\.\d+)?)\s*h/i)
  if (!correspondencia) return String(duracao)

  const totalMinutos = Math.round(parseFloat(correspondencia[1]) * 60)
  const horas = Math.floor(totalMinutos / 60)
  const minutos = totalMinutos % 60
  return minutos ? `${horas}h${String(minutos).padStart(2, '0')}min` : `${horas}h`
}

/** Duração em segundos, usada pelo player simulado. */
export function duracaoEmSegundos(duracao) {
  const correspondencia = String(duracao || '').replace(',', '.').match(/(\d+(?:\.\d+)?)/)
  const horas = correspondencia ? parseFloat(correspondencia[1]) : 2
  return Math.round(horas * 3600)
}

function converterNota(nota) {
  const valor = parseInt(nota, 10)
  if (Number.isNaN(valor)) return null
  return Math.min(5, Math.max(1, valor))
}

/**
 * Adapta um filme vindo da API Django (titulo, ano_lancamento, duracao...)
 * ou do JSON base (nome, "ano de lançamento", "duração"...) para um único formato.
 */
export function normalizarFilme(filmeBruto, indice = 0) {
  const nome = filmeBruto.nome ?? filmeBruto.titulo ?? 'Filme sem título'
  const detalhes = detalhesPorFilme[normalizarTexto(nome)] ?? {}
  const vemDaApi = filmeBruto.id !== undefined && filmeBruto.id !== null

  return {
    id: vemDaApi ? filmeBruto.id : `local-${indice + 1}`,
    vemDaApi,
    nome,
    imagem: filmeBruto.imagem ?? '',
    duracao: filmeBruto['duração'] || filmeBruto.duracao || detalhes.duracao || '',
    anoLancamento: String(filmeBruto['ano de lançamento'] ?? filmeBruto.ano_lancamento ?? ''),
    nota: converterNota(filmeBruto.nota ?? detalhes.nota),
    genero: filmeBruto.genero || detalhes.genero || 'Variados',
    sinopse: filmeBruto.sinopse || detalhes.sinopse || 'Sinopse ainda não disponível para este filme.',
    elenco: detalhes.elenco ?? [],
    classificacao: detalhes.classificacao ?? '',
  }
}

export function generoCombina(filme, padrao) {
  return padrao.test(normalizarTexto(filme.genero))
}
