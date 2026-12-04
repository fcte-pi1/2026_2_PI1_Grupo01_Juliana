# Relatório de encerramento do projeto

## Resumo executivo

### O projeto

O Ratatouille é um *micromouse*: um robô autônomo que entra num labirinto desconhecido, mapeia as paredes enquanto anda e encontra sozinho o caminho até a área de objetivo, no canto oposto ao da largada. Junto com o robô, a equipe construiu um sistema web de telemetria que recebe os dados da corrida pelo Bluetooth, guarda tudo em banco de dados e mostra ao vivo o trajeto, a bateria, a velocidade, o tempo e o estado de cada tentativa.

O projeto foi desenvolvido na disciplina Projeto Integrador de Engenharia 1 (FCTE/UnB, 2026.2) pelo Grupo 01, com 16 integrantes de Engenharia de Software, Eletrônica e Automotiva, sob orientação da Profa. Juliana Petrocchi Rodrigues, entre 02/09/2026 e 12/12/2026.

### Como o Ratatouille foi construído

O trabalho foi dividido em quatro frentes, cada uma com um gerente, e uma gerência geral:

- **Estrutura:** chassi, fixação dos motores, rodas, suporte da bateria e dos sensores, e a pista de testes 4x4.
- **Energia:** fonte, regulação das tensões, proteções e leitura da carga da bateria.
- **Eletrônica:** placa com o microcontrolador, ponte H, sensores de distância, DIP switch, LED e buzzer.
- **Software:** firmware embarcado (navegação, controle de movimento e telemetria) e sistema web (ponte serial, back-end, banco de dados e interface).

O projeto seguiu cinco blocos: projeto conceitual de cada frente (documentos 4.1 a 4.4), construção, testes de cada subsistema (7.1 a 7.4), integração no robô montado (7.5) e, por fim, desempenho e entrega. O firmware foi feito sobre uma camada de abstração do hardware (HAL) com uma versão simulada, o que permitiu desenvolver e testar a navegação, o controle e a telemetria no computador antes de o robô ficar pronto. Todo o trabalho ficou no GitHub: issues com no máximo dois responsáveis, revisão por *pull request*, integração contínua compilando e testando cada área, e esta documentação publicada com o MkDocs.

### Principais requisitos

- **Labirintos:** resolver os três modelos da disciplina, 4x4 (72 x 72 cm), 8x4 (144 x 72 cm) e 12x4 (216 x 72 cm), com células de 18 cm, partindo de um canto e chegando ao canto oposto.
- **Autonomia total:** nenhuma intervenção humana nem controle remoto durante a corrida, e nenhuma mudança de código ou memória em execução.
- **Tempo e tentativas:** até 10 minutos por desafio, divididos em no máximo 3 tentativas.
- **Dimensões:** o robô não pode passar de 16,5 cm de comprimento nem de largura.
- **Telemetria obrigatória:** os dados da corrida precisam ser enviados e exibidos no sistema web; sem isso, a nota do desafio perde 25%.
- **Energia:** pelo menos 30 minutos de operação contínua (os três labirintos) e proteção contra inversão de polaridade e descarga profunda.
- **Segurança da corrida:** *health-check* dos componentes antes da largada, detecção de roda travada, parada pelo botão BOOT ou pela web, e retomada do ponto da falha depois de um reinício, com o mapa guardado na memória não volátil.

### Tecnologias

| Frente | Principais tecnologias |
|---|---|
| Estrutura | Chassi compacto modelado em CAD 3D, dois motores N20 de 6 V com redução e encoder, roda boba |
| Energia | Bateria LiPo 2S (7,4 V), diodo SS34 contra inversão de polaridade, reguladores de 5 V e 3,3 V, divisor de tensão para a leitura da carga; pilhas AA como fonte alternativa |
| Eletrônica | ESP32 DevKit V1, ponte H TB6612FNG, três sensores de distância *time-of-flight* VL53L0X (I²C), DIP switch para escolher o labirinto, LED e buzzer |
| Firmware | C/C++ com PlatformIO e o *framework* Arduino para ESP32 (FreeRTOS); navegação por *flood fill*; controle de velocidade e posição pelos encoders; NVS para guardar o mapa; Bluetooth SPP; testes com Unity, no PC e na placa |
| Sistema web | Ponte serial em Python; back-end FastAPI com PostgreSQL (SQLAlchemy e Alembic) e transmissão ao vivo por SSE; interface em React com TypeScript e Vite; testes com pytest, Vitest e Playwright; Docker Compose e GitHub Actions |

### Resultado

O Ratatouille resolveu os três labirintos montados na apresentação, dois 4x4 com desenhos diferentes e um 8x4, na primeira tentativa em cada um. Nos dois 4x4, o tempo foi de 41,4 s e 39,0 s; no 8x4, o maior, de 57,1 s. Os tempos ficaram muito abaixo do limite de 10 minutos, e nenhum desafio precisou da segunda ou da terceira tentativa.

## Discussão de resultados

### A equipe

Toda equipe se empenhou muito para que o projeto acontecesse. As frentes trabalharam em sintonia, para que cada uma conseguisse desenvolver a sua parte, e as pessoas colaboraram além das próprias áreas sempre que foi preciso.

Esse esforço apareceu principalmente na Eletrônica e na Energia. A equipe tinha apenas um estudante de Engenharia Eletrônica, e a maioria dos integrantes vinha da Engenharia de Software. Ninguém era especialista em montagem, então a solda da placa levou um tempo considerável, e vários integrantes aprenderam a soldar durante o projeto. Na Energia, o dimensionamento da bateria, da regulação e das proteções também exigiu bastante estudo.

### Dificuldades

Os problemas que surgiram, em sua maioria, estavam fora do alcance da equipe:

- **Atrasos na entrega de material:** parte do trabalho ficou parada esperando os componentes chegarem, o que apertou os prazos de montagem e de testes.
- **Componentes danificados:** o carregador da bateria chegou com defeito, e uma ESP32 e um sensor queimaram durante os testes. Todos foram substituídos a tempo, sem comprometer a entrega final e deixando apenas o teste de integração incompleto. 
- **Falta de experiência com montagem:** a solda e a montagem da placa tomaram mais tempo do que o previsto, pelo aprendizado necessário e porque a soldagem leva seu tempo natural. 

### Escolhas que fizeram diferença

A escolha dos componentes foi decisiva para o resultado. Os sensores de distância *time-of-flight*, os motores N20 com encoder e o tamanho compacto do robô ajudaram o Ratatouille a percorrer os três labirintos sem encostar em nenhuma parede.

A única ressalva foi o posicionamento dos sensores, que ficaram um pouco tortos no chassi. Isso exigiu mais calibração no software para compensar as leituras, mas não afetou o resultado: o robô resolveu todos os labirintos na primeira tentativa.

### Lições aprendidas

- **Os sensores de distância foram a melhor escolha do projeto, e faltou um atrás.** Os três sensores *time-of-flight* (frente, esquerda e direita) deram leituras em milímetros boas o bastante para mapear as paredes, manter o robô no meio do corredor e corrigir a direção. A falta apareceu na saída dos becos, que o robô faz de ré: sem sensor na traseira, ele recua sem ver o que há atrás, e o ângulo da ré precisou ser estimado pelas paredes laterais. Nos ensaios de 27/11, o robô voltava do beco de 4° a 14° torto enquanto os encoders indicavam 2°.
- **As rodas dependem muito do atrito do piso, e o piso de treino não era o da prova.** Num dos labirintos de treino, os encoders contaram uma célula inteira numa reta e o robô estava 76 mm antes: a roda patinou. No giro, o mesmo efeito fazia o robô virar menos do que o pedido (830° em dez giros de 90°, em vez de 900°). O encoder mede a roda, não o chão.
- **A calibração no piso real pesou tanto quanto o código.** Dois números regulados em pista mudaram o resultado mais do que qualquer mudança de lógica. A distância entre rodas usada no cálculo do giro passou de 85,5 mm para 90,5 mm, e sem isso o robô não passava do primeiro beco nesse labirinto. O quanto o robô confia nos sensores laterais para corrigir a direção na reta (`MOV_RUMO_FUSAO`) desceu de 0,09 para 0,015: as retas com 40 pulsos ou mais de diferença entre as rodas caíram de 11 em 28 para 0 em 28, e o zigue-zague sumiu.
- **O *flood fill* funcionou porque foi adaptado aos requisitos.** O algoritmo de base é o *flood fill*, com mudanças que saíram do que a equipe sabia sobre a prova. O objetivo é sempre o canto oposto ao da largada, e o tamanho do labirinto vem do DIP switch; como o robô não sabe para que lado o labirinto se estende, ele decide isso na primeira abertura lateral que encontra. Cada parede é registrada por votos de várias leituras, de modo que uma leitura errada não fecha um caminho. A navegação nunca manda o robô contra uma parede que o sensor está vendo, mesmo que o mapa diga que ali está livre. O mapa fica na memória não volátil.
- **Num corredor apertado, a manobra simples é a que funciona.** O giro de 180° dentro do corredor tinha cerca de 3 mm de folga de cada lado e raspava; sair do beco de ré resolveu. As curvas em arco travaram em 11 de 47 tentativas em 26/11; girar no lugar, perto do centro da célula, não depende de onde a curva começa.
- **Registrar cada decisão e cada movimento foi o que permitiu regular o robô.** O firmware manda pelo Bluetooth uma linha por decisão e uma por movimento, e a ponte guarda tudo em arquivo. Cada ajuste foi decidido comparando esses registros entre corridas no mesmo labirinto, e não pelo simulador: a pista decide.

Nas três corridas da apresentação, o registro da ponte mostra que todos os movimentos terminaram normalmente, sem nenhuma nova tentativa de movimento e sem movimento encerrado por tempo. Os dados de cada corrida estão em [Registros](#registros).

### Planejado x realizado

| **Item** | **Planejado** | **Realizado** |
|:------:|-----------------|---------------|
| Objetivos | Um micromouse autônomo que parte de um canto e chega à área de objetivo no canto oposto nos labirintos 4x4, 8x4 e 12x4, dentro de 10 minutos e em até 3 tentativas, com a telemetria de cada corrida gravada em banco de dados e exibida no sistema web (TAP). | Atingido. O robô resolveu os três labirintos na primeira tentativa, dois 4x4 e um 8x4, em 41,4 s, 39,0 s e 57,1 s. O 12x4 não foi montado na apresentação. O sistema web recebe a telemetria pelo Bluetooth, grava as execuções e tentativas no PostgreSQL e mostra a corrida ao vivo e o histórico. |
| Prazos | Projeto de 02/09/2026 a 12/12/2026 (TAP), com as entregas nos marcos da disciplina (tabela abaixo). | Todas as entregas foram enviadas no Moodle na data prevista, e o produto foi apresentado em 02/12/2026. |
| Orçamento | R$ 1.186,04 no TAP, com a arquitetura inicial (motores de passo e sensores infravermelhos). Depois da troca de arquitetura, o orçamento revisado ficou em R$ 1.277,58: Energia R$ 308,32, Eletrônica R$ 529,26, Estrutura R$ 440,00 e Software R$ 0,00. | R$ 1.308,16, R$ 30,58 (2,4%) acima do orçamento revisado. A diferença veio de três compras que não estavam previstas: um carregador da bateria novo, porque o primeiro chegou com defeito, uma ESP32 e um sensor, os dois queimados durante os testes. |
| Escopo | Estrutura de até 16,5 cm, placa eletrônica própria com microcontrolador, sensores e acionamento, sistema de energia embarcado, firmware 100% autônomo (mapeamento, detecção de paredes, localização e navegação), sistema web de telemetria em tempo real e banco de dados com o histórico das execuções (TAP). | Todos os itens do escopo do produto foram entregues. A principal mudança foi a arquitetura do robô: os motores de passo e os sensores infravermelhos do TAP deram lugar a motores N20 com encoder, ponte H TB6612FNG e sensores *time-of-flight* VL53L0X, e o módulo Bluetooth externo foi substituído pelo Bluetooth da própria ESP32. O sistema também ganhou comandos da web para o robô (pedir o *health-check*, largar e interromper), com a largada liberada só depois do *health-check* aprovado. |

**Marcos da disciplina**

| **Marco** | **Entrega** | **Data prevista** | **Realizado** |
|:------:|-------------|:-----------------:|---------------|
| AP2 | Termo de Abertura do Projeto (TAP) | 09/09/2026 | Entregue no prazo |
| AP3 | Requisitos | 14/09/2026 | Entregue no prazo |
| AP4 | Estrutura Analítica do Produto (EAP) | 16/09/2026 | Entregue no prazo |
| AP5 | Projeto conceitual | 28/09/2026 | Entregue no prazo |
| AP6 | Cronograma e orçamento | 30/09/2026 | Entregue no prazo |
| AP12 | Testes de estrutura, energia, hardware e software (7.1 a 7.4) | 26/10/2026 | Entregue no prazo |
| AP18 | Testes de integração (7.5) | 23/11/2026 | Entregue no prazo |
| APT | Apresentação do produto | 02/12/2026 | Apresentado em 02/12/2026; os três labirintos resolvidos na primeira tentativa |
| AP20 | Avaliação de desempenho e relatório de encerramento | 04/12/2026 | Entregue no prazo |

### Recomendações para projetos futuros

**Compras e materiais**

- **Comprar com antecedência e com reserva.** Os atrasos de entrega deixaram parte do trabalho parada, e uma ESP32 e um sensor queimaram durante os testes, além do carregador que chegou com defeito. Ter um sobressalente dos componentes críticos (microcontrolador, sensores e ponte H) evita esperar a reposição.

**Hardware e montagem**

- **Treinar a solda antes de montar a placa final.** Praticar numa placa de teste e validar o circuito em protoboard antes de soldar a versão definitiva.
- **Testar cada conector e cada trilha logo depois da solda.** Um dos ToF laterais passou dias tratado como defeituoso, até a troca de módulos entre conectores mostrar que o problema estava no conector da placa (teste 5.2). Um teste de continuidade teria encontrado o defeito na hora.
- **Fechar a pinagem entre Eletrônica e Software antes de desenhar a placa.** Faltou um GPIO para o sentido do motor direito, resolvido depois com o GPIO18, e o resistor de *pull-up* no STBY da ponte H a deixava ligada no boot.

**Estrutura**

- **Projetar no CAD suportes fixos para os sensores e a bateria.** Os sensores ficaram um pouco tortos, o que exigiu mais calibração, e a bateria solta encostava na roda esquerda e invalidou testes de avanço (5.28 a 5.34).

- **Colocar os sensores mais para dentro da estrutura e alinhados.** Sensores salientes batem na parede nas curvas, e cada grau de desalinhamento vira correção no software.
- **Avaliar outras rodas.** As rodas usadas patinaram num dos pisos de treino. Vale testar pneus de borracha mais macia ou mais largos antes de fechar a estrutura.
- **Prever um sensor de distância na traseira.** A saída de beco de ré ficaria medida, e não estimada.
- **Facilitar a troca da bateria.** Trocar a bateria exigia mexer no robô, o que toma tempo entre as tentativas e pode tirar peças do lugar. Um suporte com encaixe rápido resolve.

**Calibração e testes**

- **Medir as constantes físicas reais assim que o robô andar.** Os pulsos por volta do encoder eram 840 no papel e 640 na prática, e vários testes tiveram de ser refeitos com o valor novo.
- **Testar a comunicação sem fio cedo, no notebook da apresentação.** O Bluetooth caía a mais de cerca de 3 m, e o ModemManager do Linux tomava as primeiras mensagens de cada conexão; os dois problemas só apareceram na integração.
- **Registrar as evidências no momento do teste.** Log, foto ou vídeo. Alguns resultados, como o LED por estado, foram conferidos só a olho e ficaram sem registro.

- **Calibrar no piso e no labirinto da prova, com um procedimento curto.** O ensaio de dez giros de 90° leva cerca de três minutos e dá a correção do giro para aquele piso. Limpar as rodas e o piso antes de correr.

**Para a disciplina**

- **Informar com antecedência o material dos labirintos.** Saber de que são feitos o piso e as paredes (tipo de madeira, acabamento e espessura) permite montar uma pista de treino parecida. A diferença de atrito entre a pista da equipe e a da prova foi a maior fonte de retrabalho na calibração.

**Processo**
- **Manter a simulação do firmware desde o início.** A camada de abstração do hardware com uma versão simulada deixou a navegação, o controle e a telemetria prontos e testados antes de o robô existir.
- **Manter a revisão por outra pessoa em todos os *pull requests*.** As revisões encontraram problemas antes de chegarem ao robô, como o limite de PWM pela tensão da bateria. Nas mudanças que entraram sem revisão, algumas pendências só apareceram depois, como a velocidade enviada sempre como zero na telemetria.

### Questões em aberto

O robô cumpriu os objetivos e os critérios de aceite do projeto. Ficaram em aberto pontos que não impediram o resultado e que valem para uma próxima versão:

- **Velocidade na telemetria.** O firmware usado na apresentação envia a velocidade sempre como zero. A correção está pronta no repositório, mas não foi gravada no robô, para não mexer no que já estava validado em pista.
- **Curva em arco para a direita.** Termina a cerca de 20 mm da parede direita, enquanto a da esquerda termina centrada. A hipótese é a roda esquerda ser mais fraca; o teste de bancada não confirmou nem descartou.
- **Mapa entre as tentativas.** Depois de uma falha, o robô não aproveita as paredes já vistas partindo de novo da largada: ou retoma da célula onde parou, ou apaga o mapa. Como nenhum desafio precisou da segunda tentativa, isso não chegou a pesar.
- **Largada depois de uma falha.** O comando de largada não diz se é uma execução nova ou uma retomada; é preciso um toque no botão BOOT antes de uma execução nova, ou a tela mostra o trajeto deslocado.
- **Detecção de robô preso.** Hoje é só por tempo: o robô força por até 3 s antes de desistir do movimento.

## Conclusões

O Ratatouille atingiu o objetivo do projeto: resolveu os três labirintos da apresentação (dois 4x4 e um 8x4) na primeira tentativa, em cerca de 40 s nos dois 4x4 e em 57 s no 8x4, muito abaixo do limite de 10 minutos, e foi entregue junto com o sistema web de telemetria. Todas as entregas da disciplina foram feitas no prazo, e o custo final, de R$ 1.308,16, ficou só 2,4% acima do orçamento revisado, mesmo com a reposição de um carregador, uma ESP32 e um sensor.

O resultado veio do empenho da equipe, que trabalhou em sintonia entre as frentes e aprendeu o que faltava, como soldar e dimensionar a energia, e de escolhas acertadas de componentes: sensores *time-of-flight*, motores N20 com encoder e um robô compacto. As dificuldades estiveram, em sua maioria, fora do controle da equipe, como atrasos na entrega de material e componentes com defeito, e foram contornadas a tempo. As recomendações acima ficam como ponto de partida para quem continuar o projeto ou fizer um *micromouse* nas próximas turmas.

### Registros

**Vídeos das corridas**

| **Labirinto** | **Tentativa** | **Tempo** | **Vídeo** |
|:------:|:------:|:------:|---------|
| 4x4 | 1ª | 41,4 s | [![Corrida no 4x4](https://img.youtube.com/vi/gLTD1KODq2E/mqdefault.jpg)](https://youtube.com/shorts/gLTD1KODq2E) |
| 4x4 - 2 | 1ª | 39,0 s | [![Corrida no 4x4 - 2](https://img.youtube.com/vi/SJnGB9xtmYA/mqdefault.jpg)](https://youtube.com/shorts/SJnGB9xtmYA) |
| 8x4 | 1ª | 57,1 s | [![Corrida no 8x4](https://img.youtube.com/vi/VER0fbli-y0/mqdefault.jpg)](https://youtube.com/shorts/VER0fbli-y0) |

**Histórico de cada corrida no sistema web**

Telas do detalhe de cada execução no sistema de telemetria, com o trajeto que o robô mandou pelo Bluetooth, o tempo, o consumo e o *health-check* feito antes da largada. O registro da ponte é o arquivo com tudo o que o robô enviou durante a corrida, linha por linha. As três corridas foram em 02/12/2026; "células" é o número de células percorridas, e "bateria" é a tensão na largada.

| **Execução** | **Labirinto** | **Largada** | **Tempo** | **Células** | **Bateria** | **Registro** |
|:------:|:------:|:------:|:------:|:------:|:------:|:------:|
| #0101 | 4x4 | 16:09:45 | 41,4 s | 12 | 7,95 V | [arquivo](evidencias/encerramento/corrida-1-4x4-ponte.txt) |
| #0102 | 4x4 | 16:22:29 | 39,0 s | 12 | 7,94 V | [arquivo](evidencias/encerramento/corrida-2-4x4-ponte.txt) |
| #0103 | 8x4 | 17:07:16 | 57,1 s | 20 | 7,90 V | [arquivo](evidencias/encerramento/corrida-3-8x4-ponte.txt) |

![Execução 101, labirinto 4x4](figs/encerramento/corrida-1-4x4.png)

<font size="3"><p style="text-align: center">Figura 1: Corrida 1, labirinto 4x4, execução #0101 </p></font>

![Execução 102, labirinto 4x4](figs/encerramento/corrida-2-4x4.png)

<font size="3"><p style="text-align: center">Figura 2: Corrida 2, labirinto 4x4, execução #0102 </p></font>

![Execução 103, labirinto 8x4](figs/encerramento/corrida-3-8x4.png)

<font size="3"><p style="text-align: center">Figura 3: Corrida 3, labirinto 8x4, execução #0103 </p></font>

**Fotos**

![Ratatouille](figs/encerramento/foto-carrinho.jpeg)

<font size="3"><p style="text-align: center">Figura 4: Ratatouille </p></font>

![Foto do grupo](figs/encerramento/foto-grupo.jpeg)

<font size="3"><p style="text-align: center">Figura 5: Grupo 01 - Juliana - 2026.2 </p></font>
