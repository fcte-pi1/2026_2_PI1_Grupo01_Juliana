import type { components } from './schema'

// Modelos da View. Os endpoints normalizam os dados do OpenAPI para estes tipos.
// Os números sequenciais pertencem ao protótipo; a API identifica execuções por UUID.
export type TipoLabirinto = components['schemas']['Labirinto']

export type StatusExecucao = components['schemas']['StatusExecucao']

/** Lado em que o 8x4 ou o 12x4 se estende, informado pelo backend. */
export type EixoLongo = components['schemas']['EixoLongo']
export type Rumo = components['schemas']['Rumo']

export type StatusTentativa = components['schemas']['StatusTentativa']

export type TipoInicio = 'nova' | 'retomada'

export type ComponenteHealthCheck =
  | 'bateria'
  | 'tof_frontal'
  | 'tof_esquerdo'
  | 'tof_direito'
  | 'motor_esquerdo'
  | 'motor_direito'
  | 'encoder_esquerdo'
  | 'encoder_direito'

export type MotivoFalha =
  | 'collision'
  | 'stuck'
  | 'out_of_track'
  | 'time_exceeded'
  | 'falha_componente'
  | 'low_battery'
  | 'health_check_failed'
  | 'link_lost'
  | 'encerrado_operador'

/** Motivos que o operador pode escolher em Encerrar tentativa (RF30). */
export type MotivoEncerramento = Extract<MotivoFalha, 'collision' | 'stuck' | 'out_of_track'>

export type OrigemFalha = 'automatica' | 'encerrado_operador'

export type MotivoRecusa = components['schemas']['MotivoRecusa']

export type EstadoRobo = components['schemas']['EstadoRobo'] & { ponte: 'conectada' | 'reconectando' | 'desligada' }

export type UltimoHealthCheck = components['schemas']['UltimoHealthCheck']

export type ResumoCampanha = components['schemas']['ResumoCampanha']

export type ResumoConfiguracao = components['schemas']['ResumoConfiguracao']

export interface Celula {
  x: number
  y: number
}

export interface Labirinto {
  tipo: TipoLabirinto
  largura: number
  altura: number
  melhor_tempo_s: number | null
  melhor_execucao_numero: number | null
}

export interface ItemHealthCheck {
  componente: ComponenteHealthCheck
  aprovado: boolean | null
  valor_lido: number | null
}

export interface LeituraTelemetria {
  ordem: number
  x: number
  y: number
  /** Tensão recebida do robô, em mV. */
  bateria: number
  /** Carga calculada pelo backend; o GET atual não fornece este campo. */
  bateria_pct?: number | null
  /** Velocidade instantânea em mm/s; a média da tentativa usa m/s. */
  velocidade: number | null
  rumo?: components['schemas']['Rumo'] | null
  enviado_em: string
}

export interface PassoTrajeto {
  passo_id?: number
  entrou_em?: string | null
  seq: number
  x: number
  y: number
  /** Paredes lidas na célula, em bits: N = 1, S = 2, L = 4, O = 8. */
  paredes_mask: number
  retomada: boolean
}

export interface Falha {
  motivo: MotivoFalha
  origem: OrigemFalha
  celula_x: number
  celula_y: number
  componente: ComponenteHealthCheck | null
  observacao: string | null
  momento_falha: string
}

export interface Tentativa {
  tentativa_id: string
  attempt_index: number
  status: StatusTentativa
  tipo_inicio: TipoInicio
  tipo_descoberto: components['schemas']['TipoDip'] | null
  iniciada_em: string
  encerrada_em: string | null
  tempo_s: number | null
  velocidade_media: number | null
  bateria_inicial: number | null
  bateria_final: number | null
  consumo_bateria: number | null
  consumo_bateria_pct?: number | null
  health_check: ItemHealthCheck[]
  falha: Falha | null
}

export interface Recusa {
  motivo: MotivoRecusa
  ocorrida_em: string
}

/** Execução lógica com tudo o que as telas de Início e Detalhe exibem. */
export interface Execucao {
  execucao_id: string
  /** Última posição recebida por REST/SSE, sem fabricar uma leitura de telemetria. */
  celula_atual?: Celula | null
  /** Instante observado de recebimento SSE; não altera o horário informado pelo robô. */
  ultima_atualizacao_em?: number
  numero?: number
  labirinto: TipoLabirinto
  status: StatusExecucao
  tentativas_usadas: number
  iniciada_em: string
  encerrada_em: string | null
  tempo_total_s: number | null
  variacao_melhor_tempo_pct?: number | null
  configuracao?: string | null
  observacao?: string | null
  tentativas: Tentativa[]
  trajeto: PassoTrajeto[]
  leituras: LeituraTelemetria[]
  ultima_mensagem_em: string | null
  /** Null no 4x4 e enquanto o robô não saiu do canto 4x4 da largada. */
  eixo_longo: EixoLongo | null
}

/** Linha do histórico (GET /execucoes). */
export interface ResumoExecucao {
  execucao_id: string
  numero?: number
  labirinto: TipoLabirinto
  status: StatusExecucao
  resultado: StatusExecucao | null
  tentativas_usadas: number
  iniciada_em: string
  tempo_total_s: number | null
  velocidade_media: number | null
  consumo_bateria: number | null
  /** Rótulo de configuração de paredes informado ao abrir a execução. */
  configuracao?: string | null
  observacao?: string | null
}

/** Estado da View montado com GET /execucoes/em-andamento e GET /execucoes. */
export interface ExecucaoAtualResposta {
  /** Execução lógica mais recente, em andamento ou recém-encerrada; null se não houver. */
  execucao: Execucao | null
  ultima: ResumoExecucao | null
  /** Última recusa de abertura de tentativa (RF19), se houver. */
  recusa: Recusa | null
  proximo_numero?: number
}

export type NovaExecucaoPedido = Omit<components['schemas']['NovaExecucao'], 'ignorar_bateria'> & { ignorar_bateria?: boolean }

export type RetornoNovaExecucao = components['schemas']['RetornoNovaExecucao']

export interface EncerrarPedido {
  motivo: MotivoEncerramento
  observacao: string | null
}

/** Eventos do stream SSE da execução (GET /execucoes/{id}/stream). */
export type EventoExecucao =
  | components['schemas']['EventoTelemetria']
  | components['schemas']['EventoPasso']
  | components['schemas']['EventoStatus']
  | components['schemas']['EventoHealthCheck']
  | components['schemas']['EventoFalha']
  | components['schemas']['EventoSucesso']
