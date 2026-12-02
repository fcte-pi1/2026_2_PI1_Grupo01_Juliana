import { useMemo, useState, type ReactNode } from 'react'
import type { Execucao, LeituraTelemetria, Tentativa } from '../../api/tipos'
import { formatarMedicao, formatarTempo, LIMITE_EXECUCAO_S, nomeCelula } from '../../utils/formatacao'
import { velocidadeEstimada, velocidadeMediaDaTentativa } from '../../utils/velocidadeMedia'
import { CartaoMetrica } from './CartaoMetrica'

const JANELA_MEDIA_BATERIA = 5

interface AmostraBateria {
  ordem: number
  bateria: number
  bateria_pct: number | null
}

interface BateriaEstabilizada {
  tentativaId: string
  assinatura: string
  ultimaOrdem: number
  amostras: AmostraBateria[]
  bateria: number | null
  percentual: number | null
}

function media(valores: number[]): number | null {
  return valores.length ? valores.reduce((soma, valor) => soma + valor, 0) / valores.length : null
}

function mediaBateria(amostras: AmostraBateria[]): number | null {
  return media(amostras.map((amostra) => amostra.bateria))
}

function mediaPercentual(amostras: AmostraBateria[]): number | null {
  const percentuais = amostras.map((amostra) => amostra.bateria_pct)
    .filter((percentual): percentual is number => percentual !== null)
  return media(percentuais)
}

function amostraBateria(leitura: LeituraTelemetria): AmostraBateria {
  return { ordem: leitura.ordem, bateria: leitura.bateria, bateria_pct: leitura.bateria_pct ?? null }
}

function atualizarBateriaEstabilizada(
  anterior: BateriaEstabilizada | null,
  tentativaId: string,
  assinatura: string,
  leituras: LeituraTelemetria[],
): BateriaEstabilizada {
  const novaTentativa = anterior?.tentativaId !== tentativaId
  let amostras = novaTentativa
    ? leituras.slice(-JANELA_MEDIA_BATERIA).map(amostraBateria)
    : anterior.amostras
  let bateria = novaTentativa ? mediaBateria(amostras) : anterior.bateria
  let percentual = novaTentativa ? mediaPercentual(amostras) : anterior.percentual
  let ultimaOrdem = novaTentativa ? (leituras.at(-1)?.ordem ?? -1) : anterior.ultimaOrdem

  if (!novaTentativa) {
    for (const leitura of leituras) {
      const existente = amostras.findIndex((amostra) => amostra.ordem === leitura.ordem)
      if (existente >= 0 && amostras[existente].bateria_pct == null && leitura.bateria_pct != null) {
        amostras = amostras.map((amostra, indice) => indice === existente
          ? { ...amostra, bateria_pct: leitura.bateria_pct ?? null }
          : amostra)
        if (bateria != null && Math.abs((mediaBateria(amostras) ?? bateria) - bateria) < 0.0001) {
          percentual = mediaPercentual(amostras)
        }
      }

      if (leitura.ordem <= ultimaOrdem) continue
      amostras = [...amostras, amostraBateria(leitura)].slice(-JANELA_MEDIA_BATERIA)
      ultimaOrdem = leitura.ordem
      const mediaAtual = mediaBateria(amostras)
      if (mediaAtual != null && (bateria == null || mediaAtual < bateria)) {
        bateria = mediaAtual
        percentual = mediaPercentual(amostras)
      }
    }
  }

  return { tentativaId, assinatura, ultimaOrdem, amostras, bateria, percentual }
}

interface MetricasTempoRealProps {
  execucao: Execucao
  tentativa: Tentativa | null
  agora: number
  compacta?: boolean
  children?: ReactNode
}

export function MetricasTempoReal({ execucao, tentativa, agora, compacta = false, children }: MetricasTempoRealProps) {
  const ultima = execucao.leituras.at(-1)
  const celula = execucao.celula_atual ?? ultima ?? execucao.trajeto.at(-1)
  const execucaoAberta = execucao.status === 'em_andamento'
  const tentativaAberta = execucaoAberta && tentativa?.status === 'running'
  const tentativaId = tentativaAberta ? tentativa?.tentativa_id ?? null : null
  const inicioTentativa = tentativaAberta ? tentativa?.iniciada_em ?? null : null
  const leiturasDaTentativa = useMemo(() => inicioTentativa
    ? execucao.leituras.filter((leitura) => Date.parse(leitura.enviado_em) >= Date.parse(inicioTentativa))
      .sort((a, b) => a.ordem - b.ordem)
    : [], [execucao.leituras, inicioTentativa])
  const assinaturaLeituras = leiturasDaTentativa
    .map((leitura) => `${leitura.ordem}:${leitura.bateria}:${leitura.bateria_pct ?? ''}`)
    .join('|')
  const [bateriaEstabilizada, setBateriaEstabilizada] = useState<BateriaEstabilizada | null>(null)
  if (tentativaAberta && tentativaId
    && (bateriaEstabilizada?.tentativaId !== tentativaId || bateriaEstabilizada.assinatura !== assinaturaLeituras)) {
    setBateriaEstabilizada((anterior) => atualizarBateriaEstabilizada(
      anterior,
      tentativaId,
      assinaturaLeituras,
      leiturasDaTentativa,
    ))
  }

  const tempoExecucao = tempoDecorrido(execucao.iniciada_em, execucao.tempo_total_s, execucaoAberta, agora)
  const tempoTentativa = tentativa
    ? tempoDecorrido(tentativa.iniciada_em, tentativa.tempo_s, tentativaAberta, agora)
    : null
  const bateriaFiltradaAtual = tentativaAberta && bateriaEstabilizada?.tentativaId === tentativaId
    ? bateriaEstabilizada
    : null
  const leituraBateria = tentativaAberta ? leiturasDaTentativa.at(-1) : ultima
  const bateria = !tentativaAberta && tentativa?.bateria_final != null
    ? tentativa.bateria_final
    : bateriaFiltradaAtual?.bateria ?? leituraBateria?.bateria
      ?? tentativa?.health_check.find((item) => item.componente === 'bateria')?.valor_lido
  const percentual = bateriaFiltradaAtual?.bateria != null && bateria === bateriaFiltradaAtual.bateria
    ? bateriaFiltradaAtual.percentual
    : leituraBateria?.bateria === bateria ? leituraBateria?.bateria_pct : null
  const velocidadeMedia = tentativa ? velocidadeMediaDaTentativa(execucao, tentativa, agora) : null
  // o firmware envia 0 na velocidade; com a tentativa aberta, estima pela última célula
  const estimada = tentativa && tentativaAberta && !ultima?.velocidade ? velocidadeEstimada(execucao, tentativa, agora) : null
  const velocidade = estimada ?? ultima?.velocidade
  const visitadas = new Set(execucao.trajeto.map((passo) => `${passo.x},${passo.y}`)).size

  return (
    <div className={`metricas-tempo-real${compacta ? ' metricas-tempo-real--compactas' : ''}`} aria-label="Dados da execução em tempo real">
      <section className="cartao tempo tempo--principal">
        <div>
          <span className="rotulo">Tempo da tentativa</span>
          <p className="tempo__cronometro mono">
            {tempoTentativa === null ? '—' : formatarTempo(tempoTentativa)}<span className="metrica__unidade">min:s</span>
          </p>
          {!tentativaAberta && <p className="texto-suave">tempo final informado pelo servidor</p>}
        </div>
        <div className="tempo__limite">
          <section className="tempo__total">
            <span className="rotulo">Tempo da execução</span>
            <p className="mono">{tempoExecucao === null ? '—' : formatarTempo(tempoExecucao)}</p>
          </section>
          <div className="barra"><div className="barra__preenchida" style={{ width: `${tempoExecucao === null ? 0 : Math.min(tempoExecucao / LIMITE_EXECUCAO_S, 1) * 100}%` }} /></div>
          <p className="tempo__linha texto-suave">
            <span>restam <strong className="mono">{tempoExecucao === null ? '—' : formatarTempo(Math.max(LIMITE_EXECUCAO_S - tempoExecucao, 0))}</strong> de {LIMITE_EXECUCAO_S / 60} min</span>
          </p>
        </div>
      </section>
      <CartaoMetrica
        rotulo="Velocidade"
        valor={velocidade == null ? '—' : formatarMedicao(velocidade)}
        unidade={estimada === null ? 'mm/s' : 'mm/s (estimada)'}
        detalhe={`Velocidade média: ${velocidadeMedia === null ? '—' : `${formatarMedicao(velocidadeMedia)} m/s`}`}
      />
      <CartaoMetrica
        rotulo="Bateria"
        valor={bateria == null ? '—' : formatarMedicao(bateria)}
        unidade="mV"
        detalhe={percentual != null ? `${formatarMedicao(percentual)} % de carga` : 'Percentual pendente'}
        progresso={percentual ?? undefined}
      />
      <CartaoMetrica
        rotulo="Célula atual"
        valor={celula ? nomeCelula(celula) : '—'}
        detalhe={`${visitadas} de ${Number(execucao.labirinto.split('x')[0]) * Number(execucao.labirinto.split('x')[1])} células visitadas`}
      />
      {children}
    </div>
  )
}

function tempoDecorrido(iniciadaEm: string, tempoFinal: number | null, aberta: boolean, agora: number): number | null {
  if (!aberta) return tempoFinal
  const inicio = Date.parse(iniciadaEm)
  if (!Number.isFinite(inicio) || !Number.isFinite(agora)) return null
  return Math.max((agora - inicio) / 1000, 0)
}
