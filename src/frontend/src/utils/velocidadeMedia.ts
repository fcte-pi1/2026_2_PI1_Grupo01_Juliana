import type { Execucao, PassoTrajeto, Tentativa } from '../api/tipos'
import { passosDaTentativa } from '../components/labirinto/trajeto'
import { LADO_CELULA_M } from './formatacao'

type DadosDaExecucao = Pick<Execucao, 'trajeto' | 'tentativas'>

/**
 * Velocidade média da tentativa em m/s, com três casas (RF12). Os eventos ao vivo não a trazem, então,
 * com a tentativa aberta, usa a mesma conta do backend: deslocamentos × lado da célula ÷ tempo.
 * Encerrada, vale o valor do servidor; a conta só entra se ele faltar. Sem `agora`, não estima a aberta.
 */
export function velocidadeMediaDaTentativa(execucao: DadosDaExecucao, tentativa: Tentativa, agora?: number): number | null {
  const aberta = tentativa.status === 'running'
  if (!aberta && tentativa.velocidade_media !== null) return tentativa.velocidade_media
  const tempo = aberta ? segundosEntre(tentativa.iniciada_em, agora)
    : tentativa.tempo_s ?? segundosEntre(tentativa.iniciada_em, tentativa.encerrada_em === null ? undefined : Date.parse(tentativa.encerrada_em))
  const passos = passosDe(execucao, tentativa)
  // a célula de partida não é deslocamento
  const deslocamentos = passos.length - 1
  if (deslocamentos <= 0 || tempo === null || tempo <= 0) return tentativa.velocidade_media
  return Math.round((deslocamentos * LADO_CELULA_M / tempo) * 1000) / 1000
}

/** Com uma tentativa só, todo o trajeto é dela, mesmo que os relógios do robô e do servidor difiram. */
function passosDe(execucao: DadosDaExecucao, tentativa: Tentativa): PassoTrajeto[] {
  return execucao.tentativas.length <= 1 ? execucao.trajeto
    : passosDaTentativa(execucao.trajeto, execucao.tentativas, tentativa.attempt_index)
}

function segundosEntre(inicioIso: string, fim: number | undefined): number | null {
  const inicio = Date.parse(inicioIso)
  return fim === undefined || !Number.isFinite(inicio) || !Number.isFinite(fim) ? null : (fim - inicio) / 1000
}

/** Tempo, em segundos, entre as duas últimas células vizinhas do trajeto. Sem os horários ou numa retomada, null. */
export function segundosDaUltimaCelula(trajeto: PassoTrajeto[]): number | null {
  const [anterior, ultimo] = trajeto.slice(-2)
  if (!anterior?.entrou_em || !ultimo?.entrou_em || ultimo.retomada) return null
  if (Math.abs(ultimo.x - anterior.x) + Math.abs(ultimo.y - anterior.y) !== 1) return null
  const tempo = segundosEntre(anterior.entrou_em, Date.parse(ultimo.entrou_em))
  return tempo !== null && tempo > 0 ? tempo : null
}

/**
 * Velocidade em mm/s estimada pela última célula, para quando a telemetria não traz a medida (o firmware envia 0).
 * Se o robô já demora mais na célula atual do que demorou na anterior, vale o tempo maior: parado, o número cai.
 */
export function velocidadeEstimada(execucao: DadosDaExecucao, tentativa: Tentativa, agora: number): number | null {
  const trajeto = passosDe(execucao, tentativa)
  const ultima = segundosDaUltimaCelula(trajeto)
  if (ultima === null) return null
  const tempo = Math.max(ultima, segundosEntre(trajeto.at(-1)!.entrou_em!, agora) ?? 0)
  return Math.round((LADO_CELULA_M * 1000) / tempo)
}
