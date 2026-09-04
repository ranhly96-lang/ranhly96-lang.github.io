(() => {
  const lang = document.documentElement.lang;
  if (!['en', 'ja'].includes(lang)) return;

  const figure = (name, caption) => `<figure><img src="../assets/microcircuit-media/${name}" loading="lazy" alt="${caption}"><figcaption>${caption}</figcaption></figure>`;
  const figures = (items) => `<div class="cleaning-figure-grid">${items.map(([n,c]) => figure(n,c)).join('')}</div>`;

  const en = `
  <article class="cleaning-translated-report">
    <h1 id="cr-overview">1. Project Overview</h1>
    <p>The objective of this project was to develop an STM32-based intelligent cleaning robot capable of environmental sensing, autonomous cleaning, obstacle avoidance, remote operation, and execution of paths planned by a PC. The robot was organized as an embedded closed loop integrating perception, decision making, and actuation. STM32 performed sensor acquisition, time-sensitive control decisions, and motor-drive output, while a PC was used for computationally heavier planning tasks. Infrared distance sensors and a gyroscope supplied environmental and motion information, and H-bridge circuits drove the wheel, roller-brush, and side-brush motors.</p>
    ${figures([['image3.png','Figure 1.1 Reference cleaning robot shown in the original report.']])}
    <p>The system functions described in the report include: front-infrared obstacle avoidance; wall following using a side infrared sensor and gyroscope feedback; cliff protection using downward-facing infrared sensors; Bluetooth/serial remote control and state monitoring; and differential-drive cleaning with roller and side brushes. Safety-related behavior is executed locally by the lower-level controller, whereas the PC supplies higher-level path or motion commands.</p>

    <h1 id="cr-design">2. Detailed Design</h1>
    <h2 id="cr-pcb">2.1 PCB Design</h2>
    <p>The PCB integrates the STM32 controller, multiple sensor interfaces, two wheel-motor channels, cleaning-actuator drivers, power control for the buzzer, pump, and fan, and interfaces for the gyroscope, Bluetooth/serial communication, debugging, and expansion. Its design goals were power-domain separation and interference control, adequate protection margin for motor loads, and standardized interfaces for programming and fault diagnosis.</p>
    <h3>2.1.1 Overall Functions and PCB-Level Requirements</h3>
    <ul><li><strong>Hierarchical power supply and interference suppression:</strong> VBAT/VIN → 12 V → 5 V → 3.3 V, with local decoupling, filtering, and controlled return paths to isolate high-di/dt motor loops from MCU and sensor signals.</li><li><strong>Power-stage protection margin:</strong> wheel and brush motors are frequently started and stopped and may stall; the selected H-bridge solution therefore requires current regulation or over-current protection.</li><li><strong>Standardized and debuggable interfaces:</strong> motor terminals, encoder inputs, infrared-array connectors, gyroscope/Bluetooth/PC communication, SWD, BOOT, and RESET are brought out explicitly.</li></ul>
    <h3>2.1.2 Circuit Design of Individual Modules</h3>
    <p><strong>Power system.</strong> The report describes an LM2596-family buck stage for VIN-to-12 V conversion, with a 33 μH inductor, a 1N5824 Schottky diode, and 680 μF/220 μF capacitors. A TPS54331 buck stage supplies the main 5 V rail and includes its feedback divider and compensation network. An AMS1117-3.3 LDO produces the 3.3 V digital rail, with local high-frequency and bulk capacitors. Multiple 100 nF capacitors are placed around STM32 VDD/VDDA and the internal-regulator pins.</p>
    ${figures([['image4.png','Figure 2.1.1 VIN-to-12 V circuit.'],['image5.png','Figure 2.1.2 12 V-to-5 V circuit.'],['image6.png','Figure 2.1.3 5 V-to-3.3 V circuit.'],['image7.png','Figure 2.1.4 Power-supply filtering and decoupling.']])}
    <p><strong>Controller and debugging.</strong> The controller is STM32F405RGT6 with an 8 MHz main crystal and a 32.768 kHz RTC crystal. BOOT0/BOOT1, RESET, SWDIO, and SWCLK are exposed, and status LEDs support programming and debugging.</p>
    ${figures([['image8.png','Figure 2.1.5 STM32 clock circuit.'],['image9.png','Figure 2.1.6 Boot and reset circuit.'],['image10.png','Figure 2.1.7 SWD debugging interface.']])}
    <p><strong>Motion system.</strong> Two DRV8870 devices drive the left and right wheel motors. STM32 provides IN1/IN2 or PWM signals for direction and speed control. Low-value current-sense resistors set the current limit, and A/B encoder signals are routed to the MCU for speed feedback and odometry.</p>
    <p><strong>Cleaning actuators.</strong> Roller-brush, side-brush, pump, fan, and buzzer loads use N-channel MOSFET low-side switching controlled by MCU PWM or GPIO outputs. <strong>Infrared sensing.</strong> Series resistors limit infrared LED current, S8050 transistor circuitry is used on the receiver side, and an ST150(ZD) photo-interrupter provides a digital trigger. Gyroscope and Bluetooth/serial connectors implement the lower-controller/PC architecture.</p>
    ${figures([['image11.png','Figure 2.1.8 Wheel-motor driver circuit.'],['image12.png','Figure 2.1.9 Cleaning-actuator driver circuit.'],['image13.png','Figure 2.1.10 Infrared transmitting and receiving circuit.'],['image14.png','Figure 2.1.11 Photo-interrupter circuit.']])}
    <h3>2.1.3 PCB Layout and Routing</h3>
    <p>The layout separates power, control, and interface regions. Switching converters, motor drivers, MOSFETs, and high-current terminals are placed near board edges so that current paths remain short. STM32 and its clock, BOOT/RESET, VCAP, and decoupling components form a compact minimum-system region. High-di/dt buck loops and switch-node copper areas are minimized; motor and main-power traces are widened or implemented as copper pours with multiple vias. Sensor inputs are kept away from switching nodes and motor PWM lines, while SWD, BOOT, RESET, and indicators remain accessible.</p>
    ${figures([['image15.png','Figure 2.1.12 PCB layout.']])}

    <h2 id="cr-embedded">2.2 Embedded Software Architecture</h2>
    <p>The firmware uses a modular, multi-file structure. <code>main.c</code> configures the clock and interrupts, initializes GPIO, ADC, PWM, UART, and functional modules, and schedules sensor acquisition and control logic in the main loop.</p>
    <p><strong>Motor-control module.</strong> <code>motor_control.c</code> encapsulates PWM and direction control for the two wheel motors and cleaning motors. The report describes encoder or gyroscope feedback for PID-based straight-line correction, turn-angle correction, and wheel-speed adjustment during wall following.</p>
    <p><strong>Sensing and safety behavior.</strong> Infrared signals are read through ADC and gyroscope data through I²C/SPI. The control logic uses the priority order cliff protection &gt; collision avoidance &gt; wall following. A cliff alarm interrupts the current action and triggers retreat; an obstacle condition causes deceleration, stopping, and a turn; wall-following corrections are allowed only when no higher-priority hazard exists.</p>
    <p><strong>Bluetooth communication.</strong> <code>bluetooth.c</code> exchanges start/stop, direction, and path commands with the PC and reports operating state. The report also describes checksum/acknowledgement handling, path-point parsing, execution-progress feedback, and sharing of state flags among software modules.</p>

    <h2 id="cr-pc">2.3 PC-Side Functions</h2>
    <h3>2.3.1 Algorithm Implementation</h3>
    <p>The PC software was developed with Python and PyQt5. A boustrophedon-style coverage planner processes room and obstacle polygons using Shapely. Obstacles are expanded and the valid room boundary is contracted according to the robot footprint. Candidate scan orientations from 0° to 180° are evaluated, parallel scan segments are generated, and separated regions are connected using multi-scale A*. Collinear-point simplification and smoothing produce the waypoint sequence sent to the controller.</p>
    ${figures([['image16.png','Equation/diagram for geometric preprocessing in the original report.'],['image18.png','Equation/diagram for scan-angle selection.'],['image20.png','Equation/diagram for scan-line generation.']])}
    <h3>2.3.2 Algorithm Tests</h3>
    <p>The planning software was tested with U-shaped and multi-room simulated environments. The report describes corrections for direct wall-crossing connections, unordered region transitions, and rigid row-priority connections. A distance-based greedy connector, A* obstacle avoidance, collinear optimization, and short-segment filtering were introduced to improve path continuity. Statements such as complete coverage or avoidance percentage are retained as report claims and are not treated here as additional independently reproduced measurements.</p>
    ${figures([['image22.png','Figure 2.3.1 U-shaped test environment.'],['image23.png','Figure 2.3.2 Simulated indoor floor plan.'],['image24.png','Figure 2.3.3 Comprehensive-test reference.'],['image25.png','Figure 2.3.4 Comprehensive-test result.'],['image26.png','Planning equation/parameter shown in the report.'],['image28.png','Figure 2.3.5 Early failure case and path-connection problem.']])}
    <h3>2.3.3 Communication</h3>
    <p>The PC and STM32 exchange data through BLE or a serial module. The documented Wheeltec-style frame contains seven bytes: the 0xA5/0x5A header, signed 16-bit linear velocity, signed 16-bit angular velocity, and an 8-bit checksum. Commands are applied only after verification, while pose, mileage, battery, and fault state may be returned to the PC.</p>
    <h3>2.3.4 User Interface</h3>
    <p>The PyQt5 interface combines a QGraphicsView map, a status panel, and a console. It visualizes boundaries, obstacles, planned paths, and robot trajectories. The status panel presents position, heading, linear/angular velocity, battery, and mileage; users can issue manual WASD commands or adjust parameters, and the log window displays connection and planning messages.</p>
    <h3>2.3.5 Exploratory Functions</h3>
    <p><strong>User-defined cleaning areas:</strong> a rough mode allows freehand region selection, while a precise mode records a boundary demonstrated by keyboard-controlled robot motion. <strong>Run-history management:</strong> trajectory points are serialized as JSON for preview and mileage statistics. <strong>Point-goal navigation:</strong> selecting a target on the map triggers an A*-planned route from the current position.</p>
    ${figures([['image29.png','User-defined cleaning area: rough mode.'],['image30.png','User-defined cleaning area: precise mode.'],['image31.png','Run-history management and analysis.'],['image32.png','Point-goal selection and navigation.']])}

    <h1 id="cr-development">3. Development Process</h1>
    <p><strong>Week 9:</strong> component soldering, power-rail verification, minimum-system firmware, and debugging-interface checks. <strong>Week 10:</strong> PWM wheel control, forward/reverse verification, brush-motor drivers, and basic chassis motion. <strong>Week 11:</strong> collision, cliff, and downward-infrared sensor drivers, filtering/debouncing, and threshold calibration. <strong>Week 12:</strong> random cleaning, basic avoidance, wall following, modular software organization, and version management.</p>
    <p><strong>Week 13:</strong> coverage-path planning and avoidance refinement. <strong>Week 14:</strong> wireless communication, PC/mobile remote-control interface, and status indication. <strong>Week 15:</strong> long-duration operation, power-consumption checks, temperature observation, and bug correction. <strong>Week 16:</strong> final mechanical/electrical integration, documented performance checks, report and presentation preparation. <strong>Week 17:</strong> demonstration rehearsals and course-project acceptance on 6 January 2026.</p>

    <h1 id="cr-reflection">4. Engineering Review</h1>
    <p>The report summarizes four aspects: completing the loop from schematic and PCB layout through assembly and system debugging; integrating sensing, drive, power, and STM32 control on one board; locating data-loss, noise, communication, and planning faults through modular diagnosis; and gaining experience with EDA tools, fabrication, oscilloscopes, multimeters, embedded drivers, and control algorithms.</p>
    <p>The documented troubleshooting measures include hardware filtering, power decoupling, signal isolation, communication checksum/retransmission mechanisms, and repeated simulation or physical testing of path-planning logic. These measures are reported as part of the team’s development process.</p>

    <h1 id="cr-contribution">5. Team Responsibilities and Contributions</h1>
    <p><strong>Zhao Yanjie:</strong> hardware design and debugging, including schematics, PCB, power management, and motor-drive circuits. <strong>Lin Zhiye:</strong> STM32 embedded-control software, low-level drivers, sensor-data processing, infrared obstacle avoidance, wall-following logic, PID motion control, and embedded-system integration/debugging. <strong>Liu Xiao:</strong> PC-side functions, including path planning, Bluetooth protocol, control interface, remote monitoring, and interaction functions.</p>
  </article>`;

  const ja = `
  <article class="cleaning-translated-report">
    <h1 id="cr-overview">1. プロジェクト概要</h1>
    <p>本プロジェクトの目的は、環境認識、自律清掃、障害物回避、遠隔操作、および PC で計画した経路の実行に対応する STM32 ベースの掃除ロボットを開発することである。システムは認識・判断・実行を統合した組込み閉ループとして構成され、STM32 がセンサ取得、即時性を要する制御判断、モータ駆動を担当し、PC が計算量の大きい経路計画を担当する。赤外線距離センサとジャイロスコープから環境・運動情報を取得し、H ブリッジ回路で走行輪、ローラブラシ、サイドブラシを駆動する。</p>
    ${figures([['image3.png','図1.1 原報告に掲載された掃除ロボットの参考図。']])}
    <p>報告書に記載された主要機能は、前方赤外線センサによる障害物回避、側方赤外線センサとジャイロフィードバックによる壁追従、下向き赤外線センサによる段差・落下防止、Bluetooth/serial による遠隔操作と状態監視、ならびに差動駆動とローラ／サイドブラシによる清掃である。安全動作は下位コントローラで即時実行し、PC は上位の経路・運動指令を与える。</p>

    <h1 id="cr-design">2. 設計詳細</h1><h2 id="cr-pcb">2.1 PCB 設計</h2>
    <p>PCB には STM32、複数のセンサ入力、左右走行モータ、清掃機構、ブザー／ポンプ／ファンの制御、ジャイロ、Bluetooth/serial、デバッグおよび拡張端子を統合した。設計上の重点は、電源系統の分離と耐ノイズ性、モータ負荷に対する保護余裕、書込み・診断・拡張が可能な標準化インタフェースである。</p>
    <h3>2.1.1 全体機能と PCB レベルの要求</h3><ul><li><strong>段階的電源と耐ノイズ：</strong>VBAT/VIN → 12 V → 5 V → 3.3 V とし、デカップリング、フィルタ、リターン経路の管理によりモータの高 di/dt ループを MCU・センサ信号から分離する。</li><li><strong>駆動回路の保護余裕：</strong>頻繁な起動・停止および拘束の可能性があるため、H ブリッジに電流制限または過電流保護を設ける。</li><li><strong>標準化とデバッグ性：</strong>モータ、エンコーダ、赤外線アレイ、ジャイロ、Bluetooth/PC 通信、SWD、BOOT、RESET を明示的に引き出す。</li></ul>
    <h3>2.1.2 各回路モジュール</h3><p><strong>電源系。</strong> VIN から 12 V への変換には LM2596 系 buck、33 μH インダクタ、1N5824 Schottky diode、680 μF/220 μF コンデンサを用いる。主 5 V 系には TPS54331 と帰還・補償回路、3.3 V 系には AMS1117-3.3 LDO を用い、STM32 の VDD/VDDA および内部レギュレータ周辺には 100 nF を中心とするデカップリングを配置する。</p>
    ${figures([['image4.png','図2.1.1 VIN–12 V 回路。'],['image5.png','図2.1.2 12 V–5 V 回路。'],['image6.png','図2.1.3 5 V–3.3 V 回路。'],['image7.png','図2.1.4 電源フィルタ／デカップリング。']])}
    <p><strong>主制御・デバッグ。</strong> STM32F405RGT6 に 8 MHz 主水晶と 32.768 kHz RTC 水晶を接続し、BOOT0/BOOT1、RESET、SWDIO、SWCLK、状態表示 LED を設けた。<strong>走行系。</strong> 左右輪は各 1 個の DRV8870 で駆動し、IN1/IN2 または PWM により方向と速度を制御する。電流検出抵抗で電流制限を設定し、A/B 相エンコーダを速度フィードバックとオドメトリに用いる。</p>
    ${figures([['image8.png','図2.1.5 クロック回路。'],['image9.png','図2.1.6 BOOT／RESET 回路。'],['image10.png','図2.1.7 SWD デバッグ端子。'],['image11.png','図2.1.8 走行モータ駆動回路。']])}
    <p><strong>清掃アクチュエータ。</strong> ローラブラシ、サイドブラシ、ポンプ、ファン、ブザーは N-channel MOSFET のローサイドスイッチで制御する。<strong>赤外線系。</strong> 発光 LED の直列抵抗で電流を設定し、受信側には S8050 を用いる。ST150(ZD) フォトインタラプタはデジタルトリガを出力する。ジャイロと Bluetooth/serial 端子により PC と下位制御器の協調構成を実現する。</p>
    ${figures([['image12.png','図2.1.9 清掃アクチュエータ駆動回路。'],['image13.png','図2.1.10 赤外線送受信回路。'],['image14.png','図2.1.11 フォトインタラプタ回路。']])}
    <h3>2.1.3 PCB 配置・配線</h3><p>基板を電力、制御、インタフェースの領域に分け、電源コンバータ、モータドライバ、MOSFET、電流端子を基板端に集約する。STM32 と水晶、BOOT/RESET、VCAP、デカップリング部品は小さな最小システム領域を形成する。buck の高 di/dt ループと SW ノード面積を最小化し、モータ・主電源には幅広配線、銅箔、複数 via を用いる。センサ配線は SW ノードと PWM 配線から離し、SWD、BOOT、RESET、LED は作業しやすい位置に配置する。</p>
    ${figures([['image15.png','図2.1.12 PCB レイアウト。']])}

    <h2 id="cr-embedded">2.2 組込みソフトウェア構成</h2><p>firmware は複数ファイルのモジュール構成とし、<code>main.c</code> が clock、interrupt、GPIO、ADC、PWM、UART および各機能を初期化し、main loop でセンサ取得と制御処理を実行する。</p>
    <p><strong>モータ制御：</strong><code>motor_control.c</code> は左右輪と清掃モータの PWM・方向制御を提供する。報告書では、encoder または gyroscope feedback を用いた PID により直進補正、旋回角補正、壁追従時の左右輪速度調整を行う。<strong>センシングと安全動作：</strong>赤外線を ADC、ジャイロを I²C/SPI で取得し、段差保護 &gt; 衝突回避 &gt; 壁追従の優先順位で動作を排他制御する。</p>
    <p><strong>Bluetooth 通信：</strong><code>bluetooth.c</code> は PC から start/stop、方向、経路点を受信し、動作状態を返送する。報告書には checksum/acknowledgement、経路点列の解析、実行進捗・異常通知、モジュール間での状態共有も記載されている。</p>

    <h2 id="cr-pc">2.3 PC 側機能</h2><h3>2.3.1 アルゴリズム</h3><p>PC software は Python と PyQt5 で構築され、Shapely により領域・障害物 polygon を処理する。ロボット寸法を考慮して障害物を膨張し、領域境界を収縮する。0–180°の候補走査角度から適切な方向を選び、平行な scan segment を生成し、分離領域を multi-scale A* で接続する。共線点の削減と平滑化後、waypoint 列を下位制御器へ送る。</p>
    ${figures([['image16.png','原報告の幾何前処理に関する式／図。'],['image18.png','走査方向選択に関する式／図。'],['image20.png','走査線生成に関する式／図。']])}
    <h3>2.3.2 アルゴリズム試験</h3><p>U 字環境および複数室内環境で計画器を試験し、壁を横切る直接接続、領域間の不規則な移動、行優先接続による硬直した経路を分析した。距離フィードバックに基づく greedy connection、A*、共線最適化、短線分フィルタを導入して経路連続性を改善した。原報告にある被覆率・回避率等の表現は報告記載として保持し、本ページで新たに再測定した値とはしない。</p>
    ${figures([['image22.png','図2.3.1 U 字型試験環境。'],['image23.png','図2.3.2 模擬室内平面。'],['image24.png','図2.3.3 総合試験参照。'],['image25.png','図2.3.4 総合試験結果。'],['image26.png','報告書中の計画式／パラメータ。'],['image28.png','図2.3.5 初期の失敗例。']])}
    <h3>2.3.3 通信</h3><p>PC と STM32 は BLE または serial で双方向通信する。記載された Wheeltec 形式は 7 byte で、0xA5/0x5A header、signed 16-bit linear velocity、signed 16-bit angular velocity、8-bit checksum から成る。検証後に指令を適用し、姿勢、走行距離、電池、故障情報を PC に返送できる。</p>
    <h3>2.3.4 インタフェース</h3><p>PyQt5 UI は QGraphicsView map、状態パネル、console を統合し、境界、障害物、計画経路、軌跡を表示する。位置、方位、速度、電池、走行距離を表示し、WASD 操作、パラメータ更新、serial／algorithm log の確認に対応する。</p>
    <h3>2.3.5 拡張機能</h3><p>粗略モードの freehand 指定または精密モードの教示走行で清掃領域を指定する。軌跡点列は JSON として保存し、履歴・走行距離を確認できる。既存地図上で目標点を選択すると、現在位置から A* 経路を生成して移動する。</p>
    ${figures([['image29.png','清掃領域指定：粗略モード。'],['image30.png','清掃領域指定：精密モード。'],['image31.png','運行履歴管理と解析。'],['image32.png','目標点指定と経路移動。']])}

    <h1 id="cr-development">3. 開発過程</h1><p><strong>第9週：</strong>部品実装、電源確認、最小システム firmware、デバッグ端子確認。<strong>第10週：</strong>PWM 走行制御、正逆転、ブラシ駆動、基本動作。<strong>第11週：</strong>衝突・段差・下向き赤外線センサ、filter/debounce、threshold calibration。<strong>第12週：</strong>random cleaning、障害回避、壁追従、software modularization と version management。</p>
    <p><strong>第13週：</strong>coverage path planning と回避改善。<strong>第14週：</strong>wireless communication、遠隔 UI、状態表示。<strong>第15週：</strong>長時間運転、消費電力・温度確認、bug 修正。<strong>第16週：</strong>最終統合、性能項目確認、報告・発表準備。<strong>第17週：</strong>デモ rehearsal と 2026年1月6日の授業プロジェクト受入試験。</p>

    <h1 id="cr-reflection">4. 考察・振り返り</h1><p>報告書は、回路図・PCB・実装・システムデバッグまでの設計閉ループ、センサ／駆動／電源／STM32 の統合、データ欠落・ノイズ・通信・経路計画問題のモジュール単位での診断、EDA・計測器・組込み driver・制御アルゴリズムの実践を主要な学習事項として整理している。対策として hardware filtering、decoupling、signal isolation、通信 checksum／retransmission、および計画ロジックの反復試験が記載されている。</p>
    <h1 id="cr-contribution">5. メンバーの担当と貢献</h1><p><strong>趙彦杰：</strong>回路図、PCB、電源管理、モータ駆動を含む hardware 設計・デバッグ。<strong>林芝叶：</strong>STM32 組込み制御、low-level driver、sensor data processing、赤外線障害物回避、壁追従、PID motion control、software integration/debugging。<strong>劉暁：</strong>経路計画、Bluetooth protocol、PC 制御 UI、遠隔監視などの PC 側機能。</p>
  </article>`;

  const report = document.querySelector('.embedded-report');
  const source = report?.querySelector('.embedded-report-content');
  if (!report || !source) return;
  const title = report.querySelector('#micro-report-title');
  const intro = report.querySelector('.embedded-report-intro');
  const download = report.querySelector('.report-docx-link');
  if (lang === 'en') {
    title.textContent = 'Microcircuit Course Design Report: Full Text';
    intro.textContent = 'The cover is omitted. The report body, technical figures, equations, project records, and team responsibilities are reconstructed below in English.';
    download.textContent = 'Download the original DOCX report';
  } else {
    title.textContent = 'マイクロ回路設計・授業レポート：本文';
    intro.textContent = '表紙を除き、本文、技術図、数式、開発記録、メンバー分担を日本語の技術報告形式で再構成しています。';
    download.textContent = '原 DOCX レポートをダウンロード';
  }
  const translated = document.createElement('div');
  translated.innerHTML = lang === 'en' ? en : ja;
  source.before(translated);
  const details = document.createElement('details');
  details.className = 'cleaning-source-details';
  const summary = document.createElement('summary');
  summary.textContent = lang === 'en' ? 'Original Chinese report text for verification' : '照合用の中国語原文';
  details.append(summary, source);
  report.append(details);
})();
