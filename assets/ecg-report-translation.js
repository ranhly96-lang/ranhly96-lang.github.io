/* Reflowed English/Japanese reading editions for the ECG report. */
(() => {
  const lang = document.documentElement.lang;
  if (!['en', 'ja', 'zh-CN'].includes(lang)) return;

  const figures = (items) => `<div class="translation-figures">${items.map(([page, caption]) => `<figure><img src="../assets/ecg-report-pages/ecg${String(page).padStart(3, '0')}.png" alt="${caption}"><figcaption>${caption}</figcaption></figure>`).join('')}</div>`;

  const en = `
  <section class="translation-intro">
    <p class="translation-status"><strong>Translated reading edition.</strong> This page reconstructs the technical report in English from the original report. Mathematical expressions, values, tables, figures, and source-code logic are retained. The Chinese source-layout pages remain available from the Chinese edition.</p>
    <h2 id="abstract">Abstract</h2>
    <p>This course project develops an ECG acquisition, processing, analysis, and display system. MATLAB is used to inspect the spectrum of raw ECG data and to identify baseline drift, DC components, power-line interference, and high-frequency electromyographic noise. A first-order IIR DC-notch filter and a Parks-McClellan FIR low-pass filter are designed for suppression near 0 Hz and above 50 Hz, respectively. The filtered signal is linearly rescaled for a 320 × 240 TFT display. R-peak detection and heart-rate estimation follow the basic ideas of Pan-Tompkins.</p>
    <p>For the embedded implementation described in the report, ADS1292 is used as the biopotential analog front end and communicates with STM32 through SPI. The report describes waveform display, PC-side analysis and serial communication, together with an intended MCU-side processing chain. Statements in the report are retained as source material; they should not be interpreted as additional performance evidence beyond the original document.</p>

    <h2 id="ch1">1 ECG Signal Analysis and Processing</h2>
    <h3 id="requirements">1.1 Requirements Analysis</h3>
    <h4>1.1.1 Background and Significance</h4>
    <p>An ECG is a body-surface representation of the heart’s electrical activity during each cardiac cycle. The report identifies power-line interference, electromyographic noise, baseline drift caused by respiration or electrode motion, and DC components introduced during sampling as important sources of degradation. The purpose is to suppress these components, recover a clear waveform, and estimate physiological parameters such as heart rate.</p>
    <h4>1.1.2 Main Tasks and Technical Requirements</h4>
    <ol><li>Analyze the spectrum of the raw ECG data.</li><li>Design a DC-notch filter with attenuation at 0 Hz of no less than 30 dB.</li><li>Design an FIR low-pass filter that retains ECG components within 35 Hz, provides at least 40 dB stopband attenuation, and uses a transition band no wider than 10 Hz.</li><li>Limit the displayed time-domain dynamic range to approximately 120 for a 320 × 240 display.</li><li>Compare spectra before and after filtering with frequency axes in Hz.</li><li>Estimate heart rate from the processed ECG signal.</li></ol>
    <h3 id="scheme">1.2 Overall Scheme Design</h3>
    <p>The workflow is: read ECG data through SPI; inspect the time-domain waveform and FFT spectrum; suppress DC and baseline drift with an IIR notch whose zero is placed at z = 1 and whose pole is close to the unit circle; suppress power-line and high-frequency noise with a Parks-McClellan FIR low-pass filter; compare spectra at each stage; linearly scale the final waveform for display; and estimate heart rate from consecutive R-peak intervals.</p>
    <h3 id="modules">1.3 Module Design and Verification</h3>
    <h4>1.3.1 Raw ECG Spectrum Analysis</h4>
    <p>DFT/FFT converts the time-domain segment to the frequency domain. A Hamming window is applied to reduce spectral leakage. The frequency axis is calculated as \(f_k=kF_s/N\). The report analyzes 4096 ECG samples and expects a strong low-frequency/DC component, useful energy concentrated below 35 Hz, a 50 Hz power-line component, and high-frequency noise.</p>
    ${figures([[6, 'Figure 1. Raw ECG waveform (source figure).'], [7, 'Figure 2. Spectrum analysis of the raw ECG signal (source figure).']])}
    <h4 id="notch">1.3.2 Digital DC-Notch Filter Design and Implementation</h4>
    <p>The DC-notch filter is intended to attenuate baseline drift and DC offset while causing little change to neighboring low-frequency ECG components. Its transfer function is expressed as \(H(z)=(1-z^{-1})/(1-az^{-1})\), where the zero at z = 1 creates attenuation at DC and the parameter a controls the notch width. The report uses the design requirement of at least 30 dB attenuation at 0 Hz.</p>
    <h4 id="fir">1.3.3 FIR Digital Low-Pass Filter Design and Implementation</h4>
    <p>The FIR low-pass filter is designed with the Parks-McClellan equiripple method. The report sets a passband edge of 35 Hz, a stopband edge of 45 Hz, a 10 Hz transition band, and a target stopband attenuation of at least 40 dB. The order is estimated using a Kaiser/Fred Harris rule and then refined with MATLAB <code>firpmord</code> and <code>firpm</code>. The FIR output is the convolution \(y[n]=\sum_{k=0}^{N}h[k]x[n-k]\).</p>
    <table><thead><tr><th>Parameter</th><th>Design target</th><th>Reported selection/result</th></tr></thead><tbody><tr><td>Passband edge</td><td>≤ 35 Hz</td><td>35 Hz</td></tr><tr><td>Stopband start</td><td>Passband edge + ≤ 10 Hz</td><td>45 Hz</td></tr><tr><td>Transition bandwidth</td><td>≤ 10 Hz</td><td>10 Hz</td></tr><tr><td>Stopband attenuation</td><td>≥ 40 dB</td><td>42 dB</td></tr><tr><td>Passband ripple</td><td>&lt; 1 dB</td><td>0.5 dB</td></tr><tr><td>Filter order</td><td>Approximately 90</td><td>90</td></tr><tr><td>Sampling frequency</td><td>500 Hz</td><td>500 Hz</td></tr></tbody></table>
    <h4 id="range">1.3.4 Dynamic-Range Adjustment</h4>
    <p>Min-max normalization maps a filtered segment to the display interval. With <code>min_val</code> and <code>max_val</code>, the reported implementation computes the original range, uses a target range of 120, and applies \(x_{scaled}=(x-min\_val)/(max\_val-min\_val)\times target\_range\). This operation is intended for display and does not change relative waveform morphology.</p>
    <h4 id="hr">1.3.5 Heart-Rate Estimation</h4>
    <p>The report follows the basic Pan-Tompkins sequence: preprocessing, differentiation, squaring, moving-window integration, adaptive thresholding, R-peak localization, and RR-interval calculation. It discusses signal and noise levels, adaptive thresholds, T-wave discrimination, and search-back logic as mechanisms for robust QRS detection.</p>
    ${figures([[14, 'Figure 5. ECG signal after DC filtering (source figure).'], [17, 'Figures 6–8. Time-domain waveforms at successive filtering stages (source figures).'], [18, 'Figure 9. ECG waveform after dynamic-range scaling (source figure).'], [19, 'Figure 10. Spectral comparison across filtering stages (source figure).']])}
    <h3 id="test">1.4 Joint Debugging and Overall Testing</h3>
    <h4>1.4.1 Filtering Stages and Spectrum Comparison</h4>
    <p>The reported comparison examines the raw signal, the output after the DC-notch stage, and the output after the FIR low-pass stage. It describes attenuation near 0 Hz after notch filtering and attenuation beyond 45 Hz, including the 50 Hz component, after low-pass filtering. The scaled waveform maintains the same morphology while fitting the TFT display range.</p>
    <h4>1.4.2 Overall Performance Evaluation</h4>
    <p>The report gives an average RR interval of 497.5 samples (0.995 s) and an estimated average heart rate of 60.3 bpm. It also reports qualitative improvement in SNR and the following tabulated spectral values. These are reported project results, not additional independently reproduced measurements.</p>
    <table><thead><tr><th>Metric</th><th>Raw signal</th><th>After DC-notch</th><th>After low-pass</th></tr></thead><tbody><tr><td>Amplitude near 0 Hz</td><td>-10 dB</td><td>&lt; -50 dB</td><td>&lt; -50 dB</td></tr><tr><td>Amplitude at 50 Hz</td><td>-20 dB</td><td>-20 dB</td><td>&lt; -60 dB</td></tr><tr><td>Average noise power above 100 Hz</td><td>-30 dB</td><td>-30 dB</td><td>&lt; -70 dB</td></tr><tr><td>SNR (qualitative)</td><td>Low</td><td>Improved</td><td>Significantly improved</td></tr></tbody></table>
    <p>The report notes sensitivity to the notch parameter and FIR order. It also notes that R-peak detection can suffer misses or false detections when SNR is low or rhythm conditions are complex; the design was directed at the documented data and noise conditions.</p>

    <h2 id="ch2">2 ADS1292 and MCU-Based ECG Acquisition and Processing System</h2>
    <h3>2.1 Requirements</h3>
    <p>The system requirements include ADS1292-based acquisition, stable transfer to a PC, PC-side time/frequency analysis and denoising, MCU-side denoising and heart-rate extraction, and TFT waveform/BPM display. The stated technical requirements include at least 30 dB DC suppression, a 35 Hz low-pass cutoff, a transition band no wider than 10 Hz, at least 40 dB stopband attenuation, and heart-rate error within 10%.</p>
    <h3>2.2 Overall Design</h3>
    <h4>2.2.1 Hardware System</h4>
    <p>ADS1292 is described as the ECG analog front end, with two low-noise programmable-gain amplifiers, two 24-bit Delta-Sigma ADC channels, configurable gain and data rate, RLD/lead-off functions, SPI, an internal reference/oscillator, and a test signal. The MCU configures and reads ADS1292 through SPI, processes or transfers data, drives the TFT, and communicates with the PC through UART-to-USB.</p>
    <h4>2.2.2 Software Architecture and 2.2.3 Data Flow</h4>
    <p>The firmware is organized into ADS1292 SPI/DRDY driver functions, buffering and preprocessing, digital-filter modules, R-peak/RR processing, TFT rendering, serial communication, and a main-loop or RTOS scheduling layer. PC-side MATLAB functions receive and parse serial data, store data, perform waveform/FFT/PSD/filter analysis, and visualize results. The data flow is electrodes → ADS1292 → SPI/DRDY → STM32 → TFT and/or UART → PC analysis.</p>
    ${figures([[23, 'Hardware/system description page (source figure and table).'], [24, 'Software architecture and data-flow description (source page).'], [25, 'Module-design description (source page).']])}
    <h3>2.3 Module Design and Verification</h3>
    <p><strong>ADS1292 acquisition and PC transfer.</strong> The report describes initialization, register configuration, DRDY-triggered data reads, data framing, and serial transfer. <strong>PC-side analysis.</strong> MATLAB is used for waveform display, FFT, windowing, and spectrum analysis. <strong>PC-side denoising and heart-rate extraction.</strong> The report describes notch/FIR filtering and R-peak/heart-rate analysis in MATLAB.</p>
    <p><strong>MCU-side denoising and heart-rate extraction.</strong> The report presents a target implementation with fixed-point-oriented processing, adaptive thresholding, a dynamic refractory period, and search-back. This section should be read as the report’s implementation description; the original evidence should be used to distinguish PC-side validation from MCU-side runtime verification. <strong>TFT module.</strong> The processed waveform is mapped to pixel coordinates and BPM is rendered as text. <strong>Exploratory functions.</strong> The report discusses low- and high-heart-rate cases, T-wave interference, dynamic thresholds, dynamic refractory periods based on the recent RR average, and search-back after 1.66 × RR_avg.</p>
    <h2 id="results">3 Results</h2>
    <h3>3.1 ECG Simulator Output</h3><p>Source figures present simulator ECG outputs for 40, 50, 60, and 70 BPM.</p>
    ${figures([[30, 'Figure 12. Simulator ECG at 40 BPM (source figure).'], [31, 'Figures 13–14. Simulator ECG at 50 and 60 BPM (source figures).'], [32, 'Figure 15. Simulator ECG at 70 BPM (source figure).'], [33, 'Figure 16. Human ECG measurement (source figure).']])}
    <h3>3.2 Human ECG Measurement</h3><p>The report includes a human ECG measurement result as a source figure.</p>
    <h3>3.3 Conclusion</h3><p>The report concludes that the project connects analog-front-end acquisition, embedded processing, and PC-side analysis. It describes MATLAB design and verification of IIR/FIR filtering and the use of ADS1292 with STM32 for acquisition, display, and communication. The report’s stated achievements and limitations should be interpreted with the evidence distinction described above.</p>
    <h2 id="appendix">Appendix: MATLAB Source Code</h2>
    <p>The original appendix includes MATLAB code for raw-data reading, Hamming-window FFT, DC-notch filtering with <code>a_notch = 0.992</code>, Parks-McClellan FIR design, display scaling, spectrum comparison, and <code>findpeaks</code>-based heart-rate estimation. Source code is preserved in the original Chinese report and downloadable PDF; it is not altered by this English reading edition.</p>
  </section>`;

  const ja = `
  <section class="translation-intro">
    <p class="translation-status"><strong>日本語技術報告版。</strong> 本ページは、原報告に基づいて技術本文を日本語で再構成した閲覧版です。数式、数値、表、図、ソースコードの論理は保持します。中国語の原ページは中国語版で参照できます。</p>
    <h2 id="abstract">要旨</h2>
    <p>本課題では、ECG の取得、処理、解析、表示を統合したシステムを対象とする。MATLAB で原始 ECG データのスペクトルを観察し、ベースラインドリフト、DC 成分、商用周波数干渉、高周波筋電ノイズを分析する。0 Hz 近傍の抑圧には一次 IIR DC-notch filter、50 Hz 以上の抑圧には Parks-McClellan 法による FIR low-pass filter を用いる。処理後の信号は 320 × 240 TFT 表示に合わせて線形スケーリングし、Pan-Tompkins の基本的考え方に基づいて R-peak と心拍数を推定する。</p>
    <p>組込み系では、ADS1292 を生体電位用アナログフロントエンドとして用い、SPI により STM32 と通信する。報告書は波形表示、PC 側解析、シリアル通信、および MCU 側処理の構成を説明する。以下の記述は原報告の内容を忠実に反映したものであり、原資料を超える性能実証を意味しない。</p>
    <h2 id="ch1">1 ECG 信号の解析と処理</h2>
    <h3 id="requirements">1.1 要求分析</h3>
    <h4>1.1.1 背景と意義</h4><p>ECG は心拍周期ごとの心臓電気活動を体表面で観測した信号である。報告書では、商用周波数干渉、筋電ノイズ、呼吸または電極の揺れに起因するベースラインドリフト、サンプリング時の DC 成分を主要な妨害要因として扱う。目的は、これらを抑圧して明瞭な波形を得て、心拍数などの生理パラメータを推定することである。</p>
    <h4>1.1.2 主な課題と技術指標</h4><ol><li>原始 ECG データのスペクトルを解析する。</li><li>0 Hz で 30 dB 以上の減衰を持つ DC-notch filter を設計する。</li><li>35 Hz 以内の ECG 成分を保持し、阻止帯域で 40 dB 以上、遷移帯域 10 Hz 以下の FIR low-pass filter を設計する。</li><li>320 × 240 表示のために時系列のダイナミックレンジを約 120 に制限する。</li><li>各フィルタ前後のスペクトルを Hz 軸で比較する。</li><li>処理後 ECG から心拍数を推定する。</li></ol>
    <h3 id="scheme">1.2 全体方式</h3><p>処理フローは、SPI による ECG データ取得、時間波形と FFT スペクトルの観察、IIR DC-notch filter による DC/ベースラインドリフト除去、Parks-McClellan FIR low-pass filter による商用周波数・高周波ノイズ除去、各段階のスペクトル比較、表示用線形スケーリング、連続 R-peak の RR 間隔による心拍数推定である。</p>
    <h3 id="modules">1.3 モジュール設計と検証</h3>
    <h4>1.3.1 原始 ECG のスペクトル解析</h4><p>DFT/FFT により時系列を周波数領域へ変換する。スペクトルリーク低減のため Hamming window を適用し、周波数軸は \(f_k=kF_s/N\) で求める。報告書では 4096 点の ECG を対象に、低周波/DC 成分、35 Hz 以下の有効成分、50 Hz の商用周波数成分、高周波ノイズを観察する。</p>
    ${figures([[6, '図1 原始 ECG 波形（原資料）。'], [7, '図2 原始 ECG のスペクトル解析（原資料）。']])}
    <h4 id="notch">1.3.2 Digital DC-Notch Filter</h4><p>DC-notch filter はベースラインドリフトと DC オフセットを抑圧し、隣接する低周波 ECG 成分への影響を小さくすることを目的とする。伝達関数は \(H(z)=(1-z^{-1})/(1-az^{-1})\) と表され、z = 1 のゼロで DC 減衰を作り、a がノッチ幅を制御する。原報告の指標は 0 Hz で 30 dB 以上の減衰である。</p>
    <h4 id="fir">1.3.3 FIR Digital Low-Pass Filter</h4><p>FIR low-pass filter は Parks-McClellan の等リップル法で設計する。通過帯域端は 35 Hz、阻止帯域開始は 45 Hz、遷移帯域は 10 Hz、阻止帯域減衰は少なくとも 40 dB とする。次数は Kaiser/Fred Harris の経験式で見積もり、MATLAB の <code>firpmord</code> と <code>firpm</code> で調整する。出力は \(y[n]=\sum_{k=0}^{N}h[k]x[n-k]\) である。</p>
    <table><thead><tr><th>項目</th><th>設計目標</th><th>報告された選定値/結果</th></tr></thead><tbody><tr><td>通過帯域端</td><td>≤ 35 Hz</td><td>35 Hz</td></tr><tr><td>阻止帯域開始</td><td>通過帯域端 + ≤ 10 Hz</td><td>45 Hz</td></tr><tr><td>遷移帯域幅</td><td>≤ 10 Hz</td><td>10 Hz</td></tr><tr><td>阻止帯域減衰</td><td>≥ 40 dB</td><td>42 dB</td></tr><tr><td>通過帯域リップル</td><td>&lt; 1 dB</td><td>0.5 dB</td></tr><tr><td>フィルタ次数</td><td>約 90</td><td>90</td></tr><tr><td>サンプリング周波数</td><td>500 Hz</td><td>500 Hz</td></tr></tbody></table>
    <h4 id="range">1.3.4 ダイナミックレンジ調整</h4><p>Min-Max normalization により、フィルタ後の区間を表示用の範囲へ写像する。<code>min_val</code> と <code>max_val</code> から、\(x_{scaled}=(x-min\_val)/(max\_val-min\_val)\times target\_range\) を計算し、目標レンジを 120 とする。これは表示目的の処理であり、相対的な波形形状は保持される。</p>
    <h4 id="hr">1.3.5 心拍数推定</h4><p>報告書は Pan-Tompkins の基本系列、すなわち前処理、微分、二乗、移動窓積分、適応閾値、R-peak 位置決定、RR 間隔計算を採用する。Signal Level と Noise Level、適応閾値、T 波識別、search-back を QRS 検出のロバスト化要素として説明する。</p>
    ${figures([[14, '図5 DC filter 後 ECG（原資料）。'], [17, '図6–8 各フィルタ段階の時間波形（原資料）。'], [18, '図9 ダイナミックレンジ調整後 ECG（原資料）。'], [19, '図10 フィルタ段階間のスペクトル比較（原資料）。']])}
    <h3 id="test">1.4 統合デバッグと総合試験</h3><h4>1.4.1 フィルタ段階とスペクトル比較</h4><p>原始信号、DC-notch 後、FIR low-pass 後を比較する。報告書では、ノッチ処理後に 0 Hz 近傍の減衰、low-pass 処理後に 45 Hz 以上と 50 Hz 成分の減衰を記述する。スケーリング後の波形は形状を保ったまま TFT 表示範囲に収まる。</p><h4>1.4.2 総合性能評価</h4><p>報告書は平均 RR 間隔 497.5 サンプル（0.995 s）、推定平均心拍数 60.3 bpm を示す。また SNR の定性的改善と次のスペクトル値を示す。これらは原報告の記載値であり、本ページで独立に再測定した結果ではない。</p>
    <table><thead><tr><th>指標</th><th>原始信号</th><th>DC-notch 後</th><th>low-pass 後</th></tr></thead><tbody><tr><td>0 Hz 近傍の振幅</td><td>-10 dB</td><td>&lt; -50 dB</td><td>&lt; -50 dB</td></tr><tr><td>50 Hz の振幅</td><td>-20 dB</td><td>-20 dB</td><td>&lt; -60 dB</td></tr><tr><td>100 Hz 超の平均ノイズ電力</td><td>-30 dB</td><td>-30 dB</td><td>&lt; -70 dB</td></tr><tr><td>SNR（定性）</td><td>低い</td><td>改善</td><td>大きく改善</td></tr></tbody></table>
    <p>原報告は、ノッチ係数と FIR 次数の選定への感度、および低 SNR や複雑な不整脈条件での R-peak の見逃し・誤検出の可能性を限界として挙げる。</p>
    <h2 id="ch2">2 ADS1292 と MCU に基づく ECG 取得・処理システム</h2>
    <h3>2.1 要求</h3><p>ADS1292 を用いた取得、PC への安定転送、PC 側の時間/周波数解析とノイズ低減、MCU 側のノイズ低減と心拍抽出、TFT での波形/BPM 表示を要件とする。技術指標は DC 抑圧 30 dB 以上、35 Hz の low-pass cutoff、遷移帯域 10 Hz 以下、阻止帯域減衰 40 dB 以上、心拍誤差 10% 以下である。</p>
    <h3>2.2 全体設計</h3><h4>2.2.1 ハードウェア</h4><p>ADS1292 は、低ノイズ PGA 2 チャネル、24-bit Delta-Sigma ADC 2 チャネル、可変ゲインとデータレート、RLD/lead-off、SPI、内部基準/発振器、テスト信号を備えるアナログフロントエンドとして記述される。MCU は SPI により ADS1292 を設定・読出しし、データ処理または転送、TFT 駆動、UART-to-USB を介した PC 通信を担う。</p>
    <h4>2.2.2 ソフトウェア構成と 2.2.3 データフロー</h4><p>ファームウェアは ADS1292 の SPI/DRDY driver、バッファリングと前処理、digital filter、R-peak/RR 処理、TFT 描画、serial communication、および main loop または RTOS scheduling 層から構成される。PC 側 MATLAB は serial data を受信・解析・保存し、波形、FFT、PSD、filter 解析を行う。データフローは electrodes → ADS1292 → SPI/DRDY → STM32 → TFT および/または UART → PC である。</p>
    ${figures([[23, 'ハードウェア/システム説明（原資料）。'], [24, 'ソフトウェア構成とデータフロー（原資料）。'], [25, 'モジュール設計説明（原資料）。']])}
    <h3>2.3 モジュール設計と検証</h3><p><strong>ADS1292 取得と PC 転送。</strong> 初期化、register configuration、DRDY 応答読み出し、data framing、serial transfer を扱う。<strong>PC 側解析。</strong> MATLAB により波形、FFT、windowing、スペクトル解析を行う。<strong>PC 側ノイズ低減と心拍抽出。</strong> notch/FIR filtering と R-peak/heart-rate 解析を説明する。</p><p><strong>MCU 側ノイズ低減と心拍抽出。</strong> 報告書は fixed-point 指向の処理、適応閾値、dynamic refractory period、search-back を含む実装目標を示す。この部分は、PC 側検証と MCU runtime verification を区別して原資料に基づき解釈する必要がある。<strong>TFT module。</strong> 処理波形を pixel coordinate へ写像し、BPM を文字として表示する。<strong>その他の検討。</strong> 低/高心拍、T-wave 干渉、最近の RR 平均に基づく dynamic refractory period、1.66 × RR_avg 後の search-back を論じる。</p>
    <h2 id="results">3 成果展示</h2><h3>3.1 ECG シミュレータ出力</h3><p>原資料の図は 40、50、60、70 BPM のシミュレータ ECG を示す。</p>${figures([[30, '図12 40 BPM のシミュレータ ECG（原資料）。'], [31, '図13–14 50/60 BPM のシミュレータ ECG（原資料）。'], [32, '図15 70 BPM のシミュレータ ECG（原資料）。'], [33, '図16 人体 ECG 測定（原資料）。']])}
    <h3>3.2 人体 ECG 測定</h3><p>報告書は人体 ECG 測定結果を原図として掲載する。</p><h3>3.3 まとめ</h3><p>報告書は、アナログフロントエンド取得、組込み処理、PC 側解析を接続する実践として本課題をまとめる。IIR/FIR filter の MATLAB 設計・検証、ADS1292 と STM32 による取得、表示、通信を主要内容とし、成果と限界は原資料の証拠区分に従って解釈する。</p>
    <h2 id="appendix">付録：MATLAB ソースコード</h2><p>原付録には、raw data の読出し、Hamming-window FFT、<code>a_notch = 0.992</code> の DC-notch filter、Parks-McClellan FIR 設計、表示用スケーリング、スペクトル比較、<code>findpeaks</code> による心拍推定の MATLAB code が含まれる。ソースコードは中国語原報告およびダウンロード PDF に保持され、本日本語版ではコード自体を変更しない。</p>
  </section>`;

  const zh = `
  <section class="translation-intro">
    <p class="translation-status"><strong>中文网页阅读版。</strong> 本页面按照原课程报告的章节结构重建正文；封面未纳入正文。原始分页以可展开的核对材料形式保留，用于查阅全部原图、表格、公式与附录代码。</p>
    <h2 id="abstract">摘要</h2>
    <p>本课程设计围绕心电信号采集、处理、分析与显示构建完整信号链。报告首先在 MATLAB 中对原始 ECG 数据进行频谱分析，识别基线漂移、直流分量、工频干扰和高频肌电噪声；随后设计一阶 IIR 数字直流陷波器与基于 Parks–McClellan 方法的 FIR 数字低通滤波器，分别抑制 0 Hz 附近的直流干扰和 50 Hz 以上的高频噪声。处理后的信号经动态范围调整后用于 TFT 显示，并参考 Pan–Tompkins 方法的基本思想进行 R 峰检测与心率估算。</p>
    <p>系统实现部分以 ADS1292 作为心电模拟前端，并通过 SPI 与 STM32 通信。报告描述了波形显示、PC 端串口通信与分析、以及单片机端处理链路。文中有关算法部署和性能的表述均保留原报告含义；本网页不将设计目标或 MATLAB/PC 端结果额外表述为新的 STM32 实测结论。</p>
    <h2 id="ch1">1 心电信号分析与处理</h2>
    <h3 id="requirements">1.1 需求分析</h3><h4>1.1.1 项目背景与意义</h4>
    <p>ECG 信号反映心脏每个心动周期的生物电活动。报告将工频干扰、肌电噪声、由呼吸或电极晃动引起的基线漂移，以及采样过程引入的直流成分列为主要干扰来源。项目目标是在保留有效波形的前提下抑制这些干扰，并在此基础上估算心率等特征参数。</p>
    <h4>1.1.2 主要任务与技术指标</h4><ol><li>对原始 ECG 数据进行频谱分析。</li><li>设计数字直流陷波器，要求 0 Hz 处衰减不低于 30 dB。</li><li>设计 FIR 数字低通滤波器，保留 35 Hz 以内 ECG 成分，阻带衰减不低于 40 dB，过渡带不超过 10 Hz。</li><li>将时域波形动态范围调整至约 120，以适应 320 × 240 显示屏。</li><li>对每个滤波阶段前后的频谱进行以 Hz 为横坐标的比较。</li><li>根据处理后 ECG 估算心率。</li></ol>
    <h3 id="scheme">1.2 总体方案设计</h3><p>总体流程为：经 SPI 读取 ECG 数据；观察时域波形并进行 FFT 频谱分析；通过零点位于 z = 1、极点接近单位圆的 IIR 数字直流陷波器抑制直流分量和基线漂移；通过 Parks–McClellan FIR 低通滤波器抑制工频及高频噪声；比较各阶段频谱；对最终波形进行线性缩放；并通过连续 R 峰之间的 RR 间期估算心率。</p>
    <h3 id="modules">1.3 模块设计与验证</h3><h4>1.3.1 原始心电信号频谱分析</h4><p>使用 DFT/FFT 将时域信号转换到频域；为减小有限长度数据的频谱泄漏，报告采用 Hamming 窗。频率轴按 \(f_k=kF_s/N\) 计算。报告以 4096 点 ECG 数据为例，关注低频/直流成分、35 Hz 以内的有效 ECG 成分、50 Hz 工频成分及高频噪声。</p>
    ${figures([[6, '图 1 原始 ECG 波形（原报告页）。'], [7, '图 2 原始 ECG 频谱分析（原报告页）。']])}
    <h4 id="notch">1.3.2 数字直流陷波器设计与实现</h4><p>报告使用 \(H(z)=(1-z^{-1})/(1-az^{-1})\) 描述数字直流陷波器。z = 1 处的零点提供 DC 衰减，参数 a 用于控制陷波宽度。该模块针对直流偏置和基线漂移，设计指标为 0 Hz 处至少 30 dB 衰减。</p>
    <h4 id="fir">1.3.3 FIR 数字低通滤波器设计与实现</h4><p>FIR 低通滤波器采用 Parks–McClellan 等波纹设计方法。报告给出通带边缘 35 Hz、阻带边缘 45 Hz、过渡带 10 Hz、阻带衰减不少于 40 dB 的指标，并通过 Kaiser/Fred Harris 经验公式初估阶数后，使用 MATLAB 的 <code>firpmord</code> 与 <code>firpm</code> 进行设计。滤波输出可写为 \(y[n]=\sum_{k=0}^{N}h[k]x[n-k]\)。</p>
    <table><thead><tr><th>参数</th><th>设计要求</th><th>报告选定值/结果</th></tr></thead><tbody><tr><td>通带边缘</td><td>≤ 35 Hz</td><td>35 Hz</td></tr><tr><td>阻带起始</td><td>通带边缘 + ≤ 10 Hz</td><td>45 Hz</td></tr><tr><td>过渡带宽</td><td>≤ 10 Hz</td><td>10 Hz</td></tr><tr><td>阻带衰减</td><td>≥ 40 dB</td><td>42 dB</td></tr><tr><td>通带波纹</td><td>&lt; 1 dB</td><td>0.5 dB</td></tr><tr><td>滤波器阶数</td><td>约 90 阶</td><td>90 阶</td></tr><tr><td>采样频率</td><td>500 Hz</td><td>500 Hz</td></tr></tbody></table>
    <h4 id="range">1.3.4 滤波信号动态范围调整</h4><p>报告使用最小值—最大值归一化将滤波后的信号映射到显示范围。设 <code>min_val</code> 与 <code>max_val</code> 为区间极值，目标范围为 120，则 \(x_{scaled}=(x-min\_val)/(max\_val-min\_val)\\times target\_range\)。该处理服务于显示适配，不改变相对波形形态。</p>
    <h4 id="hr">1.3.5 心率估算</h4><p>报告参考 Pan–Tompkins 方法的基本处理序列：预处理、微分、平方、移动窗积分、自适应阈值、R 峰定位与 RR 间期计算；并讨论信号/噪声电平、自适应阈值、T 波识别与漏检后搜索机制。</p>
    ${figures([[14, '图 5 直流滤波后 ECG（原报告页）。'], [17, '图 6–8 各滤波阶段的时域波形（原报告页）。'], [18, '图 9 动态范围调整后 ECG（原报告页）。'], [19, '图 10 各阶段频谱比较（原报告页）。']])}
    <h3 id="test">1.4 联合调试与总体测试</h3><h4>1.4.1 各滤波阶段效果与频谱比较</h4><p>报告比较原始信号、直流陷波后信号和 FIR 低通后信号，并从频谱角度描述 0 Hz 附近、45 Hz 以上以及 50 Hz 成分的衰减。经动态范围调整后，波形在保留形态的同时适配 TFT 显示范围。</p><h4>1.4.2 系统总体性能评估</h4><p>报告记载平均 RR 间隔为 497.5 个样本（0.995 s），估计平均心率为 60.3 BPM；同时给出以下频谱数值和定性 SNR 变化。这些均为原报告陈述，而非本次网页转换新增的独立测试数据。</p>
    <table><thead><tr><th>指标</th><th>原始信号</th><th>直流陷波后</th><th>低通后</th></tr></thead><tbody><tr><td>0 Hz 附近幅值</td><td>-10 dB</td><td>&lt; -50 dB</td><td>&lt; -50 dB</td></tr><tr><td>50 Hz 幅值</td><td>-20 dB</td><td>-20 dB</td><td>&lt; -60 dB</td></tr><tr><td>100 Hz 以上平均噪声功率</td><td>-30 dB</td><td>-30 dB</td><td>&lt; -70 dB</td></tr><tr><td>SNR（定性）</td><td>较低</td><td>改善</td><td>显著改善</td></tr></tbody></table>
    <h2 id="ch2">2 基于 ADS1292 与单片机的心电信号采集与处理系统实现</h2><h3>2.1 需求分析</h3><p>系统功能包括 ADS1292 采集、稳定传输至 PC、PC 端时域/频域分析和降噪、单片机端降噪与心率提取、以及 TFT 波形与 BPM 显示。报告中给出的技术指标包括 DC 抑制、35 Hz 低通截止、过渡带、阻带衰减和心率误差要求。</p>
    <h3>2.2 总体方案设计</h3><h4>2.2.1 硬件系统构成</h4><p>ADS1292 被用作 ECG 模拟前端；报告描述其包含两路低噪声可编程增益放大器、两路 24-bit Delta-Sigma ADC、可配置增益与数据率、RLD/导联脱落检测、SPI、内部参考/振荡器和测试信号。STM32 完成 ADS1292 配置与读取、数据处理或传输、TFT 驱动以及经 UART-to-USB 的 PC 通信。</p><h4>2.2.2 软件系统架构与 2.2.3 系统数据流</h4><p>软件由 ADS1292 SPI/DRDY 驱动、数据缓冲与预处理、数字滤波、R 峰/RR 处理、TFT 绘制、串口通信和主循环或 RTOS 调度层构成；PC 端 MATLAB 负责串口接收、解析、存储、波形显示、FFT、PSD 和滤波分析。系统数据流为：电极 → ADS1292 → SPI/DRDY → STM32 → TFT 和/或 UART → PC。</p>
    ${figures([[23, '图 11 硬件系统说明（原报告页）。'], [24, '软件架构与数据流说明（原报告页）。'], [25, '模块设计说明（原报告页）。']])}
    <h3>2.3 模块设计与验证</h3><p><strong>ADS1292 采集与 PC 传输模块：</strong>涉及初始化、寄存器配置、DRDY 触发读取、数据封装与串口传输。<strong>PC 端信号分析模块：</strong>在 MATLAB 中完成波形、FFT、加窗及频谱分析。<strong>PC 端降噪与心率提取模块：</strong>报告描述了 MATLAB 中的陷波/FIR 设计与 R 峰、心率分析。</p><p><strong>单片机端降噪与心率提取模块：</strong>报告提出定点化处理、自适应阈值、动态不应期与搜索回溯等实现描述；应结合原始材料区分 PC 端验证与 MCU 端运行证据。<strong>TFT 屏幕显示模块：</strong>将处理后的波形映射到像素坐标，并显示 BPM。<strong>其他探索模块：</strong>讨论低/高心率、T 波干扰、动态阈值、基于近期 RR 平均的动态不应期及在 1.66 × RR_avg 之后的搜索回溯。</p>
    <h2 id="results">3 成果展示</h2><h3>3.1 模拟仪输出的心电信号</h3><p>原报告展示了模拟仪在 40、50、60、70 BPM 条件下输出的 ECG 信号。</p>${figures([[30, '图 12 40 BPM 模拟 ECG（原报告页）。'], [31, '图 13–14 50/60 BPM 模拟 ECG（原报告页）。'], [32, '图 15 70 BPM 模拟 ECG（原报告页）。'], [33, '图 16 人体 ECG 检测结果（原报告页）。']])}<h3>3.2 人体心电信号检测</h3><p>原报告保留了人体 ECG 采集结果图。</p><h3>3.3 总结与心得</h3><p>该项目将模拟前端采集、嵌入式数据读取、TFT 显示与 PC 端数字信号分析串联起来；IIR/FIR 的设计与验证应按原材料明确区分 MATLAB/PC 端与 STM32 端证据。</p>
    <h2 id="appendix">附录：MATLAB 源代码</h2><p>原附录包含原始数据读取、Hamming 窗 FFT、<code>a_notch = 0.992</code> 的直流陷波、Parks–McClellan FIR 设计、显示缩放、频谱比较和基于 <code>findpeaks</code> 的心率估算代码。完整代码保持在下方可展开的原始报告与下载 PDF 中。</p>
  </section>`;

  const body = lang === 'en' ? en : lang === 'ja' ? ja : zh;
  const report = document.querySelector('.ecg-report-wrap');
  if (!report) return;
  const note = report.querySelector('.ecg-lang-note');
  if (note) note.remove();
  const sourcePages = report.querySelector('.ecg-report-pages');
  const translation = document.createElement('div');
  translation.className = 'translated-report-body';
  translation.innerHTML = body;
  report.appendChild(translation);

  // Preserve every original source page as an auditable supplement.  The
  // translated reading edition is shown first; the original Chinese page
  // layouts remain available for checking figures, tables, equations, and
  // unmodified code listings against the source report.
  if (sourcePages) {
    const sourceDetails = document.createElement('details');
    sourceDetails.className = 'source-pages-details';
    const sourceSummary = document.createElement('summary');
    sourceSummary.textContent = lang === 'en'
      ? 'Original Chinese source pages (figures, tables, formulas, and code listings)'
      : lang === 'ja' ? '中国語原ページ（図・表・数式・コード掲載）'
      : '原始分页核对材料（全部图、表、公式与代码）';
    sourceDetails.appendChild(sourceSummary);
    sourceDetails.appendChild(sourcePages);
    report.appendChild(sourceDetails);
  }

  // Make the existing sidebar point to the reconstructed reading edition
  // rather than to hidden/source-layout page anchors wherever a matching
  // translated section is available.
  const tocMap = {
    'ecg-page-3': 'abstract', 'ecg-page-4': 'ch1', 'ecg-page-5': 'requirements',
    'ecg-page-6': 'scheme', 'ecg-page-7': 'modules', 'ecg-page-8': 'notch',
    'ecg-page-12': 'fir', 'ecg-page-14': 'range', 'ecg-page-15': 'hr',
    'ecg-page-16': 'test', 'ecg-page-19': 'ch2', 'ecg-page-20': 'ch2',
    'ecg-page-23': 'ch2', 'ecg-page-29': 'results', 'ecg-page-34': 'appendix'
  };
  document.querySelectorAll('.report-sidebar a[href^="#ecg-page-"]').forEach((link) => {
    const id = link.getAttribute('href').slice(1);
    if (tocMap[id]) link.setAttribute('href', `#${tocMap[id]}`);
  });
})();
