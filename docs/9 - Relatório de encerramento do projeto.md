# Relatório de encerramento do projeto

!!! warning "Documento em preenchimento"
    O relatório será completado após a execução do projeto, com os resultados, as lições aprendidas e as questões em aberto.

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

Esta seção documenta as lições aprendidas de modo a aperfeiçoar os processos e evitar que os erros e problemas encontrados se repitam em futuros projetos.

### Planejado x realizado

| **Item** | **Planejado** | **Realizado** |
|:------:|-----------------|---------------|
| Objetivos | | |
| Prazos    | | |
| Orçamento | | |
| Escopo    | | |

### Recomendações para projetos futuros

*A preencher após o encerramento do projeto.*

### Questões em aberto

*A preencher após a consolidação das lições aprendidas.*

## Conclusões

Concluam o documento com um breve resumo da discussão de resultados.
