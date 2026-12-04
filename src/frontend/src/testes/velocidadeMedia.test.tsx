import { render, screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import type { PassoTrajeto, Tentativa } from '../api/tipos'
import { MetricasTempoReal } from '../components/telemetria/MetricasTempoReal'
import { buscarCenario } from '../mocks/cenarios'
import { detalheAPI } from '../mocks/dados'
import { servidor } from '../mocks/servidor'
import { VisualizacaoLabirinto } from '../components/labirinto/VisualizacaoLabirinto'
import { segundosDaUltimaCelula, velocidadeEstimada, velocidadeMediaDaTentativa } from '../utils/velocidadeMedia'
import { renderizarRota } from './renderizar'

const INICIO = Date.parse('2026-12-02T12:00:00Z')
const em = (segundos: number) => new Date(INICIO + segundos * 1000).toISOString()

function passos(quantidade: number, inicioS = 1, seqInicial = 1): PassoTrajeto[] {
  return Array.from({ length: quantidade }, (_, i) => ({
    seq: seqInicial + i, passo_id: seqInicial + i, x: 0, y: i % 4, paredes_mask: 0,
    retomada: seqInicial > 1 && i === 0, entrou_em: em(inicioS + i),
  }))
}

function tentativa(parcial: Partial<Tentativa> = {}): Tentativa {
  return { ...buscarCenario('03-em-execucao').atual(INICIO).execucao!.tentativas[0], attempt_index: 1, status: 'running',
    iniciada_em: em(0), encerrada_em: null, tempo_s: null, velocidade_media: null, falha: null, ...parcial }
}

describe('velocidade média da tentativa (RF12)', () => {
  it('com a tentativa aberta, divide os deslocamentos pelo tempo decorrido', () => {
    const t = tentativa()
    // 5 deslocamentos x 0,18 m / 10 s
    expect(velocidadeMediaDaTentativa({ trajeto: passos(6), tentativas: [t] }, t, INICIO + 10_000)).toBe(0.09)
  })

  it('com a tentativa aberta, não fica presa ao valor antigo do servidor', () => {
    const t = tentativa({ velocidade_media: 0.5 })
    expect(velocidadeMediaDaTentativa({ trajeto: passos(6), tentativas: [t] }, t, INICIO + 10_000)).toBe(0.09)
  })

  it('encerrada, prefere o valor do servidor', () => {
    const t = tentativa({ status: 'success', tempo_s: 10, velocidade_media: 0.077 })
    expect(velocidadeMediaDaTentativa({ trajeto: passos(6), tentativas: [t] }, t)).toBe(0.077)
  })

  it.each([
    ['tempo_s', { tempo_s: 10 }],
    ['encerrada_em', { encerrada_em: em(10) }],
  ])('encerrada e sem valor do servidor, calcula por %s', (_nome, parcial) => {
    const t = tentativa({ status: 'success', ...parcial })
    expect(velocidadeMediaDaTentativa({ trajeto: passos(6), tentativas: [t] }, t)).toBe(0.09)
  })

  it.each<[string, PassoTrajeto[], number | undefined]>([
    ['sem passos', [], INICIO + 10_000],
    ['só com a célula de partida', passos(1), INICIO + 10_000],
    ['com tempo zero', passos(6), INICIO],
    ['com o relógio atrasado', passos(6), INICIO - 1_000],
    ['sem o instante atual', passos(6), undefined],
  ])('não inventa valor %s', (_nome, trajeto, agora) => {
    const t = tentativa()
    expect(velocidadeMediaDaTentativa({ trajeto, tentativas: [t] }, t, agora)).toBeNull()
  })

  it('na retomada, conta só os passos da própria tentativa', () => {
    const primeira = tentativa({ status: 'failed', encerrada_em: em(20), tempo_s: 20 })
    const segunda = tentativa({ tentativa_id: 't-2', attempt_index: 2, tipo_inicio: 'retomada', iniciada_em: em(30) })
    const execucao = { trajeto: [...passos(6), ...passos(3, 31, 7)], tentativas: [primeira, segunda] }
    // 2 deslocamentos x 0,18 m / 4 s e 5 x 0,18 m / 20 s
    expect(velocidadeMediaDaTentativa(execucao, segunda, INICIO + 34_000)).toBe(0.09)
    expect(velocidadeMediaDaTentativa(execucao, primeira)).toBe(0.045)
  })
})

describe('velocidade média nas telas', () => {
  it('aparece no Início durante a corrida', () => {
    const base = buscarCenario('03-em-execucao').atual(INICIO).execucao!
    const t = tentativa()
    render(<MetricasTempoReal execucao={{ ...base, trajeto: passos(6), tentativas: [t] }} tentativa={t} agora={INICIO + 10_000} />)
    expect(screen.getByText('Velocidade média: 0,09 m/s')).toBeInTheDocument()
  })

  it('mantém o traço enquanto o robô não saiu da largada', () => {
    const base = buscarCenario('03-em-execucao').atual(INICIO).execucao!
    const t = tentativa()
    render(<MetricasTempoReal execucao={{ ...base, trajeto: passos(1), tentativas: [t] }} tentativa={t} agora={INICIO + 10_000} />)
    expect(screen.getByText('Velocidade média: —')).toBeInTheDocument()
  })

  it('aparece na tabela do detalhe quando o servidor não manda o valor', async () => {
    const base = buscarCenario('04-concluida').atual(INICIO).execucao!
    const t = tentativa({ status: 'success', tempo_s: 10, encerrada_em: em(10) })
    const execucao = { ...base, trajeto: passos(6), tentativas: [t] }
    servidor.use(http.get(`*/api/execucoes/${execucao.execucao_id}`, () => HttpResponse.json(detalheAPI(execucao))))
    renderizarRota(`/execucoes/${execucao.execucao_id}`)
    const titulo = await screen.findByRole('heading', { name: 'Tentativas em ordem cronológica' })
    expect(within(titulo.closest('section')!).getByText('0,09 m/s')).toBeInTheDocument()
  })
})

/** Trajeto A1, A2, A3… com `s` segundos por célula. */
function ritmo(s: number): PassoTrajeto[] {
  return passos(3).map((p, i) => ({ ...p, entrou_em: em(i * s) }))
}

describe('velocidade pela última célula', () => {
  const estimar = (trajeto: PassoTrajeto[], agora: number) => {
    const t = tentativa()
    return velocidadeEstimada({ trajeto, tentativas: [t] }, t, agora)
  }

  it('a 1,5 s por célula, dá os 120 mm/s da regulagem de pista', () => {
    expect(segundosDaUltimaCelula(ritmo(1.5))).toBe(1.5)
    expect(estimar(ritmo(1.5), INICIO + 3_000)).toBe(120)
  })

  it('cai quando o robô demora mais na célula atual', () => {
    expect(estimar(ritmo(1.5), INICIO + 6_000)).toBe(60)
  })

  it('ignora o relógio da tela atrasado', () => {
    expect(estimar(ritmo(1.5), INICIO)).toBe(120)
  })

  it.each<[string, PassoTrajeto[]]>([
    ['com uma célula só', passos(1)],
    ['sem horário', ritmo(1.5).map((p) => ({ ...p, entrou_em: null }))],
    ['com os dois passos no mesmo instante', ritmo(0)],
    ['na retomada', ritmo(1.5).map((p, i) => ({ ...p, retomada: i === 2 }))],
    ['com salto de célula', ritmo(1.5).map((p, i) => (i === 2 ? { ...p, x: 3 } : p))],
  ])('não estima %s', (_nome, trajeto) => {
    expect(estimar(trajeto, INICIO + 3_000)).toBeNull()
  })

  it('não usa os passos da tentativa anterior', () => {
    const primeira = tentativa({ status: 'failed', encerrada_em: em(4) })
    const segunda = tentativa({ tentativa_id: 't-2', attempt_index: 2, tipo_inicio: 'retomada', iniciada_em: em(10) })
    expect(velocidadeEstimada({ trajeto: ritmo(1.5), tentativas: [primeira, segunda] }, segunda, INICIO + 11_000)).toBeNull()
  })
})

describe('cartão Velocidade', () => {
  function mostrar(velocidade: number | null, parcial: Partial<Tentativa> = {}) {
    const base = buscarCenario('03-em-execucao').atual(INICIO).execucao!
    const t = tentativa(parcial)
    const leituras = [{ ...base.leituras[0], velocidade }]
    render(<MetricasTempoReal execucao={{ ...base, leituras, trajeto: ritmo(1.5), tentativas: [t] }} tentativa={t} agora={INICIO + 3_000} />)
    return within(screen.getByText('Velocidade', { selector: '.metrica .rotulo' }).closest('section')!)
  }

  it.each([0, null])('estima quando a telemetria manda %s', (velocidade) => {
    expect(mostrar(velocidade).getByText('120')).toHaveTextContent('mm/s (estimada)')
  })

  it('mantém a medida do robô quando ela existe', () => {
    const cartao = mostrar(210)
    expect(cartao.getByText('210')).toHaveTextContent('mm/s')
    expect(cartao.queryByText(/estimada/)).not.toBeInTheDocument()
  })

  it('não estima com a tentativa encerrada', () => {
    const cartao = mostrar(0, { status: 'success', encerrada_em: em(3) })
    expect(cartao.getByText('0')).toBeInTheDocument()
    expect(cartao.queryByText(/estimada/)).not.toBeInTheDocument()
  })
})

describe('ritmo do mapa ao vivo', () => {
  function duracao(trajeto: PassoTrajeto[], compacto = true) {
    const { container } = render(<VisualizacaoLabirinto largura={4} altura={4} trajeto={trajeto} compacto={compacto} />)
    return container.querySelector<HTMLElement>('.labirinto')!.style.getPropertyValue('--duracao-passo')
  }

  it.each([[1, '1s'], [0.1, '0.3s'], [6, '1.5s']])('com %s s por célula, anima em %s', (s, esperado) => {
    expect(duracao(ritmo(s))).toBe(esperado)
  })

  it('a linha cresce uma célula junto do marcador, sem perder pontos', () => {
    const { container, rerender } = render(<VisualizacaoLabirinto largura={4} altura={4} trajeto={ritmo(1)} compacto />)
    const linha = container.querySelector('.labirinto__trecho--crescendo polyline.labirinto__trajeto')!
    expect(linha.getAttribute('points')!.split(' ')).toHaveLength(3)
    expect(linha).toHaveAttribute('pathLength', '2')
    rerender(<VisualizacaoLabirinto largura={4} altura={4} trajeto={ritmo(1)} />)
    expect(container.querySelector('.labirinto__trecho--crescendo')).not.toBeInTheDocument()
  })

  it('sem horários ou fora do mapa ao vivo, mantém o padrão do CSS', () => {
    expect(duracao(passos(1))).toBe('')
    expect(duracao(ritmo(1), false)).toBe('')
  })
})
