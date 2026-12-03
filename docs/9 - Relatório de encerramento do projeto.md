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

O Ratatouille resolveu os três labirintos da disciplina na primeira tentativa em cada um. Nos labirintos 4x4 e 8x4, o tempo médio foi de cerca de 40 segundos; no 12x4, o maior, de cerca de 1 minuto. Os tempos ficaram muito abaixo do limite de 10 minutos, e nenhum desafio precisou da segunda ou da terceira tentativa.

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

### Planejado x realizado

| **Item** | **Planejado** | **Realizado** |
|:------:|-----------------|---------------|
| Objetivos | Um micromouse autônomo que parte de um canto e chega à área de objetivo no canto oposto nos labirintos 4x4, 8x4 e 12x4, dentro de 10 minutos e em até 3 tentativas, com a telemetria de cada corrida gravada em banco de dados e exibida no sistema web (TAP). | Atingido. O robô resolveu os três labirintos na primeira tentativa, com tempo médio de cerca de 40 s no 4x4 e no 8x4 e de cerca de 1 min no 12x4. O sistema web recebe a telemetria pelo Bluetooth, grava as execuções e tentativas no PostgreSQL e mostra a corrida ao vivo e o histórico. |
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

**Calibração e testes**

- **Medir as constantes físicas reais assim que o robô andar.** Os pulsos por volta do encoder eram 840 no papel e 640 na prática, e vários testes tiveram de ser refeitos com o valor novo.
- **Testar a comunicação sem fio cedo, no notebook da apresentação.** O Bluetooth caía a mais de cerca de 3 m, e o ModemManager do Linux tomava as primeiras mensagens de cada conexão; os dois problemas só apareceram na integração.
- **Registrar as evidências no momento do teste.** Log, foto ou vídeo. Alguns resultados, como o LED por estado, foram conferidos só a olho e ficaram sem registro.

**Processo**
- **Manter a simulação do firmware desde o início.** A camada de abstração do hardware com uma versão simulada deixou a navegação, o controle e a telemetria prontos e testados antes de o robô existir.
- **Manter a revisão por outra pessoa em todos os *pull requests*.** As revisões encontraram problemas antes de chegarem ao robô, como o limite de PWM pela tensão da bateria. Nas mudanças que entraram sem revisão, algumas pendências só apareceram depois, como a velocidade enviada sempre como zero na telemetria.

### Questões em aberto

O robô cumpriu os objetivos do projeto, mas alguns pontos ficaram para uma próxima versão:

- **Corte por bateria baixa durante a corrida.** A bateria só é avaliada no *health-check*, antes da largada. Durante a corrida o firmware não envia a falha `low_battery` nem para o robô se a LiPo descer abaixo de 7,0 V, o que contraria a regra da Energia de nunca descarregá-la abaixo desse valor. Com a largada liberada pelo operador abaixo do corte ([ADR-023](decisoes/023-largar-com-bateria-abaixo-do-corte.md)), esse caso pode acontecer.
- **Largada forçada sem conferência no robô.** Quando só a bateria reprova, o back-end pode liberar a largada, e confere corretamente que os outros 7 itens foram aprovados. O firmware, porém, aceita o comando de largada forçada sem verificar qual item reprovou, então um comando enviado por outro caminho faria o robô partir com motor, encoder ou sensor reprovado.
- **Parada de emergência registrada como `stuck`.** Quando o sensor frontal detecta uma parede perto demais e o robô freia, a falha é registrada como roda travada (`stuck`). O motivo `collision` existe no contrato de telemetria, mas não é usado.
- **Velocidade e calibração do encoder fora da versão principal.** Na `dev` e na `main`, a telemetria ainda envia a velocidade sempre como zero, e os pulsos por volta do encoder seguem no valor provisório de 640. As duas correções (velocidade calculada pelas rodas e 574 pulsos por volta, medidos na pista) estão nos *pull requests* #293 e #295, ainda abertos.
- **Alcance do Bluetooth.** O enlace cai com o notebook a mais de cerca de 3 m do robô (teste 5.27). O teste não foi repetido e a causa não foi investigada.
- **Posição dos sensores.** Os sensores ficaram um pouco tortos no chassi e foram compensados por calibração no software. Uma nova versão dos suportes deixaria as leituras corretas sem depender dessa compensação.

## Conclusões

O Ratatouille atingiu o objetivo do projeto: resolveu os labirintos 4x4, 8x4 e 12x4 na primeira tentativa, em cerca de 40 s nos dois primeiros e cerca de 1 min no maior, muito abaixo do limite de 10 minutos, e foi entregue junto com o sistema web de telemetria. Todas as entregas da disciplina foram feitas no prazo, e o custo final, de R$ 1.308,16, ficou só 2,4% acima do orçamento revisado, mesmo com a reposição de um carregador, uma ESP32 e um sensor.

O resultado veio do empenho da equipe, que trabalhou em sintonia entre as frentes e aprendeu o que faltava, como soldar e dimensionar a energia, e de escolhas acertadas de componentes: sensores *time-of-flight*, motores N20 com encoder e um robô compacto. As dificuldades estiveram, em sua maioria, fora do controle da equipe, como atrasos na entrega de material e componentes com defeito, e foram contornadas a tempo. As questões em aberto e as recomendações acima ficam como ponto de partida para quem continuar o projeto ou fizer um *micromouse* nas próximas turmas.
