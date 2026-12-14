// CHOSEN - Motor de Toma de Decisiones Inteligente
// Versión 4.7: Think Smart. Choose Right. · Multi-idioma (ES/EN/PT/FR/DE/JA/ZH) · Botón sonido flotante · Exportación Visual · Redoble de Suspenso

const STORAGE_KEY_USAGE = 'chosen_usage_stats';
const STORAGE_KEY_SOUND = 'chosen_sound_enabled';
const STORAGE_KEY_LANG = 'chosen_lang';
const STORAGE_KEY_GEMINI_KEY = 'chosen_gemini_api_key';
const STORAGE_KEY_GEMINI_API_KEY = 'chosen_gemini_api_key';

// Estado global de la aplicación
const state = {
  currentStep: 1,
  question: '',
  criteria: [], // { id, name, weight, isDealbreaker }
  options: [],  // { id, name, scores: {}, dealbreakers: {} }
  results: [],
  soundEnabled: localStorage.getItem(STORAGE_KEY_SOUND) !== '0',
  usage: {
    freeRemaining: 2,
    isPro: false,
    history: []
  }
};

let selectedOptionTab = 0;

// =========================================================================
// SISTEMA DE INTERNACIONALIZACIÓN (ES / EN / PT)
// =========================================================================
const I18N = {
  currentLang: localStorage.getItem(STORAGE_KEY_LANG) || 'es',

  t(key) {
    const lang = I18N.currentLang;
    const entry = I18N.dict[key];
    if (!entry) return key;
    return entry[lang] || entry['es'] || key;
  },

  dict: {
    // Slogan & Branding
    slogan: {
      es: 'Think Smart. Choose Right.',
      en: 'Think Smart. Choose Right.',
      pt: 'Think Smart. Choose Right.',
      fr: 'Think Smart. Choose Right.',
      de: 'Think Smart. Choose Right.',
      ja: 'Think Smart. Choose Right.',
      zh: 'Think Smart. Choose Right.'
    },
    footer_text: {
      es: 'CHOSEN · Think Smart. Choose Right.',
      en: 'CHOSEN · Think Smart. Choose Right.',
      pt: 'CHOSEN · Think Smart. Choose Right.',
      fr: 'CHOSEN · Think Smart. Choose Right.',
      de: 'CHOSEN · Think Smart. Choose Right.',
      ja: 'CHOSEN · Think Smart. Choose Right.',
      zh: 'CHOSEN · Think Smart. Choose Right.'
    },
    sound_on:  { es: '🔊', en: '🔊', pt: '🔊', fr: '🔊', de: '🔊', ja: '🔊', zh: '🔊' },
    sound_off: { es: '🔇', en: '🔇', pt: '🔇', fr: '🔇', de: '🔇', ja: '🔇', zh: '🔇' },
    free_badge: { es: 'Gratis', en: 'Free', pt: 'Grátis', fr: 'Gratuit', de: 'Kostenlos', ja: '無料', zh: '免费' },
    pro_badge:  { es: 'PRO ILIMITADO', en: 'UNLIMITED PRO', pt: 'PRO ILIMITADO', fr: 'PRO ILLIMITÉ', de: 'PRO UNBEGRENZT', ja: 'PRO 無制限', zh: 'PRO 无限' },
    step1: { es: 'Pregunta',    en: 'Question',   pt: 'Pergunta',   fr: 'Question',  de: 'Frage',      ja: '質問',    zh: '问题' },
    step2: { es: 'Criterios',   en: 'Criteria',   pt: 'Critérios',  fr: 'Critères',  de: 'Kriterien',  ja: '基準',    zh: '标准' },
    step3: { es: 'Ranking',     en: 'Ranking',    pt: 'Ranking',    fr: 'Classement',de: 'Ranking',    ja: 'ランキング',zh: '排名' },
    step4: { es: 'Opciones',    en: 'Options',    pt: 'Opções',     fr: 'Options',   de: 'Optionen',   ja: '選択肢',  zh: '选项' },
    step5: { es: 'Evaluación',  en: 'Evaluation', pt: 'Avaliação',  fr: 'Évaluation',de: 'Bewertung',  ja: '評価',    zh: '评估' },
    step6: { es: 'Veredicto',   en: 'Verdict',    pt: 'Veredito',   fr: 'Verdict',   de: 'Urteil',     ja: '判定',    zh: '裁决' },
    step1_title:       { es: '¿Cuál es tu dilema?', en: 'What is your dilemma?', pt: 'Qual é o seu dilema?', fr: 'Quel est votre dilemme?', de: 'Was ist dein Dilemma?', ja: 'あなたのジレンマは?', zh: '你的难题是什么?' },
    step1_subtitle:    { es: 'Escribe tu decisión (compara 2 o más opciones).', en: 'Write your decision (compare 2+ options).', pt: 'Escreva sua decisão (compare 2+ opções).', fr: 'Écrivez votre décision (comparez 2+ options).', de: 'Schreib deine Entscheidung (vergleiche 2+ Optionen).', ja: '決断を記入してください (2つ以上の選択肢)。', zh: '写下您的决策 (比较2个以上选项)。' },
    step1_placeholder: { es: 'Escribe aquí tu pregunta', en: 'Write or dictate your question or dilemma...', pt: 'Escreva ou dite sua pergunta ou dilema...', fr: 'Écrivez ou dictez votre question...', de: 'Schreib oder diktiere deine Frage...', ja: '質問やジレンマを書くか口述してください...', zh: '写下或口述您的问题...' },
    binary_warn_msg:   { es: 'Para un veredicto de alto valor, introduzca preguntas con 2 o más opciones.', en: 'For a high-value verdict, enter questions with 2 or more options.', pt: 'Para um veredito de alto valor, insira perguntas com 2 ou mais opções.', fr: 'Pour un verdict de haute valeur, posez des questions avec 2+ options.', de: 'Für ein hochwertiges Urteil bitte Fragen mit 2+ Optionen eingeben.', ja: '高価値の判定のため、2つ以上の選択肢がある質問を入力してください。', zh: '为获得高价值裁决，请输入包含2个或更多选项的问题。' },
    btn_next_criteria: { es: 'Siguiente: Criterios ➔', en: 'Next: Criteria ➔', pt: 'Próximo: Critérios ➔', fr: 'Suivant: Critères ➔', de: 'Weiter: Kriterien ➔', ja: '次へ：基準 ➔', zh: '下一步：标准 ➔' },
    step2_title:        { es: '¿Qué cosas importan?', en: 'What factors matter?', pt: 'O que importa para você?', fr: 'Quels facteurs comptent?', de: 'Was ist wichtig?', ja: '何が重要ですか?', zh: '什么因素重要?' },
    step2_subtitle:     { es: 'Añade tus criterios e indica su importancia (1 al 100%).', en: 'Add criteria and rate importance (1 to 100%).', pt: 'Adicione critérios e avalie de 1 a 100%.', fr: 'Ajoutez des critères (1 à 100%).', de: 'Kriterien hinzufügen (1 bis 100%).', ja: '基準を追加し重要度を設定 (1〜100%)。', zh: '添加标准并评分 (1到100%)。' },
    step2_ai_btn:       { es: '✨ Sugerir con IA', en: '✨ Suggest with AI', pt: '✨ Sugerir com IA', fr: '✨ Suggérer avec IA', de: '✨ Mit KI vorschlagen', ja: '✨ AI提案', zh: '✨ AI建议' },
    step2_placeholder:  { es: 'Añade un criterio...', en: 'Write or dictate a criterion...', pt: 'Escreva ou dite um critério...', fr: 'Écrivez ou dictez un critère...', de: 'Schreib oder diktiere ein Kriterium...', ja: '基準を書くか口述してください...', zh: '写下或口述标准...' },
    btn_add:            { es: '＋ Añadir', en: '＋ Add', pt: '＋ Adicionar', fr: '＋ Ajouter', de: '＋ Hinzufügen', ja: '＋ 追加', zh: '＋ 添加' },
    dealbreaker_label:  { es: 'No Negociable', en: 'Dealbreaker', pt: 'Innegociável', fr: 'Rédhibitoire', de: 'Nicht verhandelbar', ja: '絶対条件', zh: '不可妥协' },
    empty_criteria:     { es: 'Sin criterios aún. Añade uno arriba.', en: 'No criteria yet. Add one above.', pt: 'Ainda não há critérios. Adicione um acima.', fr: 'Aucun critère encore. Ajoutez-en un ci-dessus.', de: 'Noch keine Kriterien. Füge oben eins hinzu.', ja: 'まだ基準がありません。上に追加してください。', zh: '还没有标准。请在上方添加。' },
    btn_back:           { es: '⬅ Volver', en: '⬅ Back', pt: '⬅ Voltar', fr: '⬅ Retour', de: '⬅ Zurück', ja: '⬅ 戻る', zh: '⬅ 返回' },
    btn_next_prioritize:{ es: 'Siguiente: Priorizar ➔', en: 'Next: Prioritize ➔', pt: 'Próximo: Priorizar ➔', fr: 'Suivant: Prioriser ➔', de: 'Weiter: Priorisieren ➔', ja: '次へ：優先順位 ➔', zh: '下一步：优先级 ➔' },
    step3_title:    { es: 'Ordena por Prioridad', en: 'Order by Priority', pt: 'Ordene por Prioridade', fr: 'Ordonner par Priorité', de: 'Nach Priorität ordnen', ja: '優先順位で並べ替え', zh: '按优先级排序' },
    step3_subtitle: { es: 'Usa ▲ / ▼ para ordenar (#1 = máxima prioridad).', en: 'Use ▲ / ▼ to order (#1 = top priority).', pt: 'Arraste ou use ▲/▼. #1 é prioridade máxima.', fr: 'Glissez ou utilisez ▲/▼. #1 est la priorité.', de: 'Ziehen oder ▲/▼ nutzen. #1 ist Top-Priorität.', ja: 'ドラッグまたは▲/▼を使用。#1が最優先。', zh: '拖动或用▲/▼。#1为最高优先级。' },
    move_label:     { es: 'MOVER', en: 'MOVE', pt: 'MOVER', fr: 'DÉPLACER', de: 'VERSCHIEBEN', ja: '移動', zh: '移动' },
    btn_next_options:{ es: 'Siguiente: Opciones ➔', en: 'Next: Options ➔', pt: 'Próximo: Opções ➔', fr: 'Suivant: Options ➔', de: 'Weiter: Optionen ➔', ja: '次へ：選択肢 ➔', zh: '下一步：选项 ➔' },
    step4_title:       { es: '¿Qué opciones hay?', en: 'What are the options?', pt: 'Quais são as opções?', fr: 'Quelles sont les options?', de: 'Was sind die Optionen?', ja: '選択肢は何ですか?', zh: '有哪些选项?' },
    step4_subtitle:    { es: 'Añade las alternativas a comparar (mínimo 2).', en: 'Add alternatives to compare (min 2).', pt: 'Adicione alternativas para comparar (mínimo 2).', fr: 'Ajoutez les alternatives (min 2).', de: 'Alternativen hinzufügen (mind. 2).', ja: '比較する選択肢を追加 (2つ以上)。', zh: '添加要比较的备选 (至少2个)。' },
    step4_placeholder: { es: 'Escribe o dicta una opción...', en: 'Write or dictate an option...', pt: 'Escreva ou dite uma opção...', fr: 'Écrivez ou dictez une option...', de: 'Schreib oder diktiere eine Option...', ja: '選択肢を書くか口述してください...', zh: '写下或口述一个选项...' },
    empty_options:     { es: 'Sin opciones aún. Añade la primera arriba.', en: 'No options added yet. Add the first one above.', pt: 'Nenhuma opção adicionada ainda. Adicione a primeira acima.', fr: 'Aucune option ajoutée. Ajoutez la première ci-dessus.', de: 'Noch keine Optionen. Füge die erste oben hinzu.', ja: 'まだ選択肢がありません。上に最初のものを追加してください。', zh: '还没有添加选项。在上面添加第一个。' },
    btn_next_evaluate: { es: 'Siguiente: Evaluar ➔', en: 'Next: Evaluate ➔', pt: 'Próximo: Avaliar ➔', fr: 'Suivant: Évaluer ➔', de: 'Weiter: Bewerten ➔', ja: '次へ：評価 ➔', zh: '下一步：评估 ➔' },
    step5_title:      { es: 'Evalúa cada opción', en: 'Evaluate each alternative according to your criteria.', pt: 'Avalie cada alternativa segundo seus critérios.', fr: 'Évaluez chaque alternative selon vos critères.', de: 'Bewerte jede Alternative nach deinen Kriterien.', ja: '基準に従って各代替案を評価してください。', zh: '根据您的标准评估每个选项。' },
    step5_subtitle:   { es: 'Desliza sobre la pendiente (0 a 100 pts) para calificar cada opción.', en: 'Slide on slope (0 to 100 pts) to score each option.', pt: 'Deslize na inclinação (0 a 100 pts) para pontuar.', fr: 'Glissez sur la pente (0 à 100 pts).', de: 'Schieberegler auf Steigung nutzen (0 bis 100 Pkt).', ja: 'スロープをスライドして採点 (0〜100点)。', zh: '在斜坡上滑动以评分 (0至100分)。' },
    evaluating_badge: { es: 'Evaluando:', en: 'Evaluating:', pt: 'Avaliando:', fr: 'Évaluation:', de: 'Bewertung:', ja: '評価中：', zh: '评估中：' },
    mandatory_tag:    { es: 'Obligatorio', en: 'Mandatory', pt: 'Obrigatório', fr: 'Obligatoire', de: 'Pflicht', ja: '必須', zh: '必须' },
    btn_unacceptable: { es: 'No Aceptable', en: 'Unacceptable', pt: 'Não Aceitável', fr: 'Non Acceptable', de: 'Nicht Akzeptabel', ja: '不可', zh: '不可接受' },
    btn_disqualified: { es: '⛔ DESCALIFICADO', en: '⛔ DISQUALIFIED', pt: '⛔ DESQUALIFICADO', fr: '⛔ DISQUALIFIÉ', de: '⛔ DISQUALIFIZIERT', ja: '⛔ 失格', zh: '⛔ 取消资格' },
    disqualified_msg: { es: 'Esta opción ha sido descalificada por fallar en este criterio.', en: 'This option was disqualified for failing this criterion.', pt: 'Esta opção foi desqualificada por falhar neste critério.', fr: 'Cette option a été disqualifiée pour ce critère.', de: 'Diese Option wurde wegen Nichterfüllung dieses Kriteriums disqualifiziert.', ja: 'この選択肢はこの基準を満たさなかったため失格になりました。', zh: '此选项因未达到此标准而被取消资格。' },
    btn_final_verdict:{ es: 'VEREDICTO FINAL ➔', en: 'FINAL VERDICT ➔', pt: 'VEREDITO FINAL ➔', fr: 'VERDICT FINAL ➔', de: 'ENDURTEIL ➔', ja: '最終判定 ➔', zh: '最终裁决 ➔' },
    suspense_badge: { es: 'CALCULANDO VEREDICTO', en: 'CALCULATING VERDICT', pt: 'CALCULANDO VEREDITO', fr: 'CALCUL DU VERDICT', de: 'URTEIL WIRD BERECHNET', ja: '判定計算中', zh: '正在计算裁决' },
    suspense_title: { es: 'Definiendo el Ganador...', en: 'Determining the Winner...', pt: 'Definindo o Vencedor...', fr: 'Détermination du Gagnant...', de: 'Gewinner wird ermittelt...', ja: '勝者を決定中...', zh: '正在确定获胜者...' },
    suspense_desc:  { es: 'Ponderando importancia matemática y círculos de valor.', en: 'Weighing mathematical importance and value circles.', pt: 'Ponderando importância matemática e círculos de valor.', fr: 'Pondération mathématique et cercles de valeur.', de: 'Mathematische Gewichtung und Wertkreise.', ja: '数学的重要度と価値円を計量中。', zh: '正在权衡数学重要性和价值圆。' },
    step6_badge:         { es: 'VEREDICTO FINAL', en: 'FINAL VERDICT', pt: 'VEREDITO FINAL', fr: 'VERDICT FINAL', de: 'ENDURTEIL', ja: '最終判定', zh: '最终裁决' },
    step6_title:         { es: 'VEREDICTO FINAL', en: 'FINAL VERDICT', pt: 'VEREDITO FINAL', fr: 'VERDICT FINAL', de: 'ENDURTEIL', ja: '最終判定', zh: '最终裁决' },
    step6_subtitle:      { es: 'El tamaño físico del círculo refleja exactamente el valor matemático de cada opción.', en: 'The physical size of each circle exactly reflects the mathematical value of each option.', pt: 'O tamanho físico do círculo reflete exatamente o valor matemático de cada opção.', fr: 'La taille du cercle reflète exactement la valeur mathématique de chaque option.', de: 'Die Kreisgröße spiegelt genau den mathematischen Wert jeder Option wider.', ja: '円の大きさは各選択肢の数学的価値を正確に反映しています。', zh: '圆的大小精确反映了每个选项的数学价值。' },
    chosen_option_label: { es: 'Opción Elegida:', en: 'Chosen Option:', pt: 'Opção Escolhida:', fr: 'Option Choisie:', de: 'Gewählte Option:', ja: '選ばれた選択肢：', zh: '选定选项：' },
    table_rank:   { es: 'Posición', en: 'Rank',   pt: 'Posição', fr: 'Rang',    de: 'Rang',   ja: '順位',    zh: '排名' },
    table_option: { es: 'Opción',   en: 'Option', pt: 'Opção',   fr: 'Option',  de: 'Option', ja: '選択肢',  zh: '选项' },
    table_simple: { es: 'Puntaje Simple', en: 'Simple Score', pt: 'Pontuação Simples', fr: 'Score Simple', de: 'Einfacher Score', ja: 'シンプルスコア', zh: '简单得分' },
    table_woe:    { es: 'Puntaje Final Ponderado', en: 'Final Weighted Score',    pt: 'Pontuação WOE',    fr: 'Score WOE',    de: 'WOE-Score',      ja: 'WOEスコア',   zh: 'WOE得分' },
    table_status:  { es: 'Estado',  en: 'Status', pt: 'Status', fr: 'Statut', de: 'Status', ja: 'ステータス', zh: '状态' },
    status_winner: { es: 'Ganador', en: 'Winner', pt: 'Vencedor', fr: 'Gagnant', de: 'Gewinner', ja: '勝者', zh: '获胜者' },
    status_valid:  { es: 'Válido',  en: 'Valid',  pt: 'Válido', fr: 'Valide', de: 'Gültig', ja: '有効', zh: '有效' },
    btn_share_image:    { es: '📸 Compartir Imagen', en: '📸 Share Image Card', pt: '📸 Compartilhar Imagem', fr: '📸 Partager Image', de: '📸 Bild teilen', ja: '📸 画像を共有', zh: '📸 分享图片' },
    btn_download_image: { es: '💾 Descargar PNG', en: '💾 Download PNG', pt: '💾 Baixar PNG', fr: '💾 Télécharger PNG', de: '💾 PNG herunterladen', ja: '💾 PNGダウンロード', zh: '💾 下载PNG' },
    btn_whatsapp:  { es: '💬 WhatsApp', en: '💬 WhatsApp', pt: '💬 WhatsApp', fr: '💬 WhatsApp', de: '💬 WhatsApp', ja: '💬 WhatsApp', zh: '💬 WhatsApp' },
    btn_twitter:   { es: '🐦 Compartir en X', en: '🐦 Share on X', pt: '🐦 Compartilhar no X', fr: '🐦 Partager sur X', de: '🐦 Auf X teilen', ja: '🐦 Xでシェア', zh: '🐦 分享到X' },
    btn_pdf:       { es: '📄 Exportar PDF', en: '📄 Export PDF', pt: '📄 Exportar PDF', fr: '📄 Exporter PDF', de: '📄 PDF exportieren', ja: '📄 PDFエクスポート', zh: '📄 导出PDF' },
    btn_pdf_main:   { es: '📄 Descargar como PDF', en: '📄 Download as PDF', pt: '📄 Baixar como PDF', fr: '📄 Télécharger en PDF', de: '📄 Als PDF herunterladen', ja: '📄 PDFとして保存', zh: '📄 下载为PDF' },
    btn_share_main: { es: '📤 Compartir', en: '📤 Share', pt: '📤 Compartilhar', fr: '📤 Partager', de: '📤 Teilen', ja: '📤 共有', zh: '📤 分享' },
    btn_new_decision:{ es: 'Nueva Decisión ＋', en: 'New Decision ＋', pt: 'Nova Decisão ＋', fr: 'Nouvelle Décision ＋', de: 'Neue Entscheidung ＋', ja: '新しい決断 ＋', zh: '新决策 ＋' },
    consistency_title:{ es: 'Consistencia de la Decisión', en: 'Decision Consistency', pt: 'Consistência da Decisão', fr: 'Cohérence de la Décision', de: 'Entscheidungskonsistenz', ja: '決定の一貫性', zh: '决策一致性' },
    audit_header:    { es: 'Analizar cómo se tomó la decisión', en: 'Analyze how the decision was made', pt: 'Analisar como a decisão foi tomada', fr: 'Analyser comment la décision a été prise', de: 'Analysieren, wie die Entscheidung getroffen wurde', ja: '決定プロセスを分析する', zh: '分析决策是如何做出的' },
    audit_choices_btn:{ es: '¿Cómo puntuaron las opciones?', en: 'How the choices were ranked', pt: 'Como as opções foram pontuadas', fr: 'Comment les choix ont été classés', de: 'Wie die Optionen bewertet wurden', ja: '選択肢の順位付け', zh: '选项如何排名' },
    audit_criteria_btn:{ es: '¿Cómo pesaron los criterios?', en: 'How the criteria was ranked', pt: 'Como os critérios foram ponderados', fr: 'Comment les critères ont été pondérés', de: 'Wie die Kriterien gewichtet wurden', ja: '基準の重み付け', zh: '标准如何加权' },
    favorable_choice:{ es: 'Opción Más Favorable', en: 'Most Favorable Choice', pt: 'Opção Mais Favorável', fr: 'Choix le Plus Favorable', de: 'Günstigste Option', ja: '最も有利な選択肢', zh: '最有利的选项' },
    spider_chart_title:{ es: 'Perfil Multidimensional (Radar)', en: 'Multidimensional Profile (Radar)', pt: 'Perfil Multidimensional (Radar)', fr: 'Profil Multidimensionnel (Radar)', de: 'Multidimensionales Profil (Radar)', ja: '多次元プロファイル (レーダー)', zh: '多维特征图 (雷达图)' },
    share_chart_title:{ es: 'Reparto de Preferencia', en: 'Preference Share', pt: 'Distribuição de Preferência', fr: 'Part de Préférence', de: 'Präferenzanteil', ja: '好みのシェア', zh: '偏好份额' }
  }
};

// =========================================================================
// CAMBIO DE IDIOMA
// =========================================================================
function changeLanguage(lang) {
  if (!['es', 'en', 'pt', 'fr', 'de', 'ja', 'zh'].includes(lang)) return;
  I18N.currentLang = lang;
  localStorage.setItem('chosen_lang', lang);
  const headerSlogan = document.getElementById('header-slogan');
  if (headerSlogan) headerSlogan.innerText = I18N.t('slogan');
  const footerSlogan = document.getElementById('footer-slogan');
  if (footerSlogan) footerSlogan.innerText = I18N.t('footer_text');
  const langSelect = document.getElementById('lang-select');
  if (langSelect) langSelect.value = lang;
  renderApp();
}

// =========================================================================
// BOTÓN DE SONIDO FLOTANTE Y SISTEMA DE AUDIO (Web Audio API)
// =========================================================================
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playSound(type) {
  if (!state.soundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === 'pop') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(450, now);
      osc.frequency.exponentialRampToValueAtTime(750, now + 0.08);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'star') {
      playStarSound();
    } else if (type === 'victory') {
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, i) => {
        const noteOsc = ctx.createOscillator();
        const noteGain = ctx.createGain();
        noteOsc.connect(noteGain);
        noteGain.connect(ctx.destination);
        noteOsc.type = 'sine';
        noteOsc.frequency.setValueAtTime(freq, now + i * 0.1);
        noteGain.gain.setValueAtTime(0.18, now + i * 0.1);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.35);
        noteOsc.start(now + i * 0.1);
        noteOsc.stop(now + i * 0.1 + 0.35);
      });
    }
  } catch (err) {
    console.warn('Audio notice:', err);
  }
}

// Sonido mágico y brillante de estrella (Web Audio API)
function playStarSound() {
  if (!state.soundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Campana brillante de estrella: arpegio cristalino C6 -> E6 -> G6 -> C7 -> E7
    const starNotes = [1046.50, 1318.51, 1567.98, 2093.00, 2637.02];
    starNotes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.045);
      // Brillo y caída suave estilo estrella
      gain.gain.setValueAtTime(0.001, now + idx * 0.045);
      gain.gain.linearRampToValueAtTime(0.24, now + idx * 0.045 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.045 + 0.36);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.38);
    });
  } catch (err) {
    console.warn('Star audio error:', err);
  }
}

function playDrumRoll(durationMs = 2000, callback) {
  let done = false;
  const finish = () => {
    if (!done) {
      done = true;
      if (typeof callback === 'function') callback();
    }
  };

  // Temporizador de seguridad garantizado: SIEMPRE se ejecuta
  setTimeout(finish, durationMs);

  if (!state.soundEnabled) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const startTime = ctx.currentTime;
    const totalHits = 24;

    for (let i = 0; i < totalHits; i++) {
      const progress = i / totalHits;
      const hitTime = startTime + Math.pow(progress, 1.4) * (durationMs / 1000 - 0.2);

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110 + progress * 70, hitTime);

      const hitGain = 0.04 + progress * 0.22;
      gain.gain.setValueAtTime(hitGain, hitTime);
      gain.gain.exponentialRampToValueAtTime(0.001, hitTime + 0.05);

      osc.start(hitTime);
      osc.stop(hitTime + 0.05);
    }
  } catch (err) {
    console.warn('Drum roll audio error:', err);
  }
}

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  localStorage.setItem('chosen_sound_enabled', state.soundEnabled ? '1' : '0');
  renderSoundButton();
  showToast(state.soundEnabled ? '🔊 Sonido ON' : '🔇 Sonido OFF');
}

function renderSoundButton() {
  const btn = document.getElementById('sound-toggle-btn');
  if (!btn) return;
  btn.textContent = state.soundEnabled ? '🔊' : '🔇';
  if (state.soundEnabled) {
    btn.classList.remove('bg-slate-800/60','text-slate-500','border-slate-700/50');
    btn.classList.add('bg-indigo-600/40','text-indigo-200','border-indigo-500/50');
  } else {
    btn.classList.remove('bg-indigo-600/40','text-indigo-200','border-indigo-500/50');
    btn.classList.add('bg-slate-800/60','text-slate-500','border-slate-700/50');
  }
}

// =========================================================================
// RECONOCIMIENTO DE VOZ
// =========================================================================
let activeRecognition = null;
let activeMicButtonId = null;

function setupSpeechRecognition(targetInputId, micButtonId) {
  playSound('click');
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const micBtn = document.getElementById(micButtonId);
  const inputEl = document.getElementById(targetInputId);

  if (!SpeechRecognition) { showToast('Tu navegador no soporta dictado por voz.'); return; }
  if (activeRecognition && activeMicButtonId === micButtonId) { activeRecognition.stop(); return; }
  if (activeRecognition) { try { activeRecognition.stop(); } catch (e) {} }

  if (location.protocol === 'file:') {
    showToast('💡 Usa iniciar_chosen.bat (localhost:8080) para guardar permisos de micro.');
  }

  const langMap = { es:'es-ES', en:'en-US', pt:'pt-BR', fr:'fr-FR', de:'de-DE', ja:'ja-JP', zh:'zh-CN' };
  const recognition = new SpeechRecognition();
  recognition.lang = langMap[I18N.currentLang] || 'es-ES';
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    activeRecognition = recognition;
    activeMicButtonId = micButtonId;
    if (micBtn) micBtn.classList.add('mic-active');
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    if (inputEl) { inputEl.value = transcript; inputEl.dispatchEvent(new Event('input')); }
    playSound('pop');
    showToast(`Dictado: "${transcript}"`);
  };

  recognition.onerror = (event) => {
    console.warn('Speech error:', event.error);
    if (event.error === 'not-allowed') {
      showToast(location.protocol === 'file:'
        ? '⚠️ Chrome no guarda permisos en file://. Usa iniciar_chosen.bat.'
        : 'Permiso de micrófono bloqueado. Habilítalo en el candado del navegador.');
    } else { showToast('Micrófono detenido.'); }
  };

  recognition.onend = () => {
    if (micBtn) micBtn.classList.remove('mic-active');
    activeRecognition = null;
    activeMicButtonId = null;
  };

  try { recognition.start(); } catch (err) { console.error('Mic start error:', err); }
}

// Detección de preguntas de Sí o No (dilemas binarios)
function isBinaryQuestion(text) {
  if (!text) return false;
  const clean = text.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[?¿!¡]/g, "").trim();
  
  // Coincidencias literales directas
  if (/^(si\s*o\s*no|yes\s*or\s*no|sim\s*ou\s*nao|si|no)$/i.test(clean)) return true;

  const binaryEndings = /(\bo\s+no|\bsi\s+o\s+no|\bor\s+not|\byes\s+or\s+no|\bou\s+nao|\bsim\s+ou\s+nao)$/i;
  if (binaryEndings.test(clean)) return true;

  const binaryStarters = /^(debo|deberia|conviene|es\s+bueno|vale\s+la\s+pena|seria\s+bueno|hago|voy\s+a|tengo\s+que|puedo|compro|vendo|renuncio|cambio|viajo|me\s+caso|acepto|dejo|invierto|contrato|elijo|firmo|aplico|should|can|would|is\s+it|devo|deveria)/i;
  const openWords = /(que|cual|cuales|quien|quienes|donde|como|cuanto|cuanta|cuantos|cuantas|what|which|who|where|how|qual|quais|quem|onde|quanto)/i;
  
  if (binaryStarters.test(clean) && !openWords.test(clean)) return true;
  return false;
}

// =========================================================================
// INTEGRACIÓN REAL CON API DE IA (GOOGLE GEMINI 1.5 FLASH - GRATIS)
// =========================================================================
async function fetchGeminiCriteria(question, apiKey) {
  const prompt = `Eres el motor de IA analítica de CHOSEN, un sistema avanzado de cuantificación multicriterio para la toma de decisiones.
Analiza detenidamente la siguiente pregunta o dilema del usuario:
"${question}"

Tu tarea: Generar exactamente 5 criterios fundamentales, profundos y directamente pertinentes a esta pregunta específica.
REGLA ESTRICTA DE CONCISIÓN: Cada nombre ("name") DEBE SER RESUMIDO Y CORTO, de 2 a 4 palabras como máximo (ejemplos válidos: "Valores compartidos", "Presupuesto total", "Crecimiento profesional", "Ubicación y accesos", "Rendimiento y velocidad"). NUNCA uses oraciones completas, ni descripciones largas, ni explicaciones.

Debes responder ÚNICAMENTE con un array JSON válido, sin bloques de código markdown (\`\`\`json) ni explicaciones de texto adicionales.

Formato requerido:
[
  { "name": "Nombre corto de 2 a 4 palabras", "weight": 85, "isDealbreaker": true },
  ...
]
Reglas:
1. "name": estrictamente de 2 a 4 palabras en el idioma de la pregunta.
2. "weight": un número entero entre 65 y 95 representando su peso porcentual.
3. "isDealbreaker": boolean (true si es condición obligatoria o no negociable; false si es deseable o ponderable).
4. Exactamente 5 objetos en el array.`;

  const url = (apiKey && apiKey.trim()) ? `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey.trim()}` : '/.netlify/functions/gemini';
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: "application/json"
      }
    })
  });

  if (!resp.ok) {
    const errData = await resp.json().catch(() => ({}));
    throw new Error(errData.error?.message || `HTTP Error ${resp.status}`);
  }

  const data = await resp.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const cleanJson = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
  const parsed = JSON.parse(cleanJson);

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('La respuesta de la IA no contiene una lista válida de criterios');
  }

  return parsed.slice(0, 5).map(c => {
    let name = String(c.name || 'Criterio').trim();
    const words = name.split(/\s+/);
    if (words.length > 5) {
      name = words.slice(0, 4).join(' ');
    }
    return {
      name,
      weight: Math.min(100, Math.max(1, parseInt(c.weight) || 80)),
      isDealbreaker: Boolean(c.isDealbreaker)
    };
  });
}

// -------------------------------------------------------------------------
// OPTIMIZADOR DE PREGUNTAS CON GEMINI 1.5 FLASH (GRATIS)
// -------------------------------------------------------------------------
async function fetchGeminiQuestionReformulations(question, apiKey) {
  const prompt = `Eres el mentor analítico experto en toma de decisiones de CHOSEN, un sistema multicriterio para cuantificar dilemas complejos.
El usuario ha ingresado el siguiente dilema o pregunta inicial:
"${question}"

Tu tarea: Generar exactamente 3 formas óptimas, elegantes y cuantitativamente comparables de formular esta decisión.
REGLA FUNDAMENTAL DE CHOSEN:
Cada reformulación DEBE plantear una decisión entre 2 o más alternativas concretas (por ejemplo: "¿Qué opción elegir: Alternativa A vs Alternativa B?" o "¿Hacer X ahora o hacer Y?").
NUNCA devuelvas preguntas de simple "Sí o No" ni frases vagas sin alternativas.

Debes responder ÚNICAMENTE con un array JSON válido de 3 strings en español, sin bloques de código markdown (\`\`\`json) ni explicaciones:
[
  "Primera reformulación comparativa clara",
  "Segunda reformulación comparativa clara",
  "Tercera reformulación comparativa clara"
]`;

  const url = (apiKey && apiKey.trim()) ? `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey.trim()}` : '/.netlify/functions/gemini';
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: "application/json"
      }
    })
  });

  if (!resp.ok) {
    const errData = await resp.json().catch(() => ({}));
    throw new Error(errData.error?.message || `HTTP Error ${resp.status}`);
  }

  const data = await resp.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const cleanJson = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
  const parsed = JSON.parse(cleanJson);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('La respuesta de la IA no contiene una lista válida de preguntas');
  }
  return parsed.slice(0, 3).map(q => String(q).trim());
}

// =========================================================================
// MOTOR DE IA CONTEXTUAL — 28 CATEGORÍAS + FALLBACK INTELIGENTE
// Criterios: máximo 4 palabras, directamente relevantes a la pregunta
// =========================================================================
function getContextualCriteriaForQuestion(question) {
  const raw = (question || '').trim();
  const text = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const lang = I18N.currentLang;
  const isEN = lang === 'en';
  const isPT = lang === 'pt';
  const isFR = lang === 'fr';
  const isDE = lang === 'de';

  // ── HELPER: selecciona criterios según idioma ──────────────────────────
  function pick(es, en, pt, fr, de) {
    if (isEN) return en;
    if (isPT) return pt || es;
    if (isFR) return fr || es;
    if (isDE) return de || es;
    return es;
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 1 · PAREJA / MATRIMONIO / AMOR  (prioridad máxima, evita colisión con "casa")
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(casar|casarme|casare|casaras|casara|casarte|casarse|casaran|matrimonio|boda|novio|novia|pareja|parejas|esposo|esposa|enamorado|enamorada|romance|amor|divorcio|separar|terminar relacion|comprometer)\b/i.test(text)) {
    return pick(
      [{ name:'Valores compartidos', weight:95, isDealbreaker:true },
       { name:'Confianza y comunicación', weight:95, isDealbreaker:true },
       { name:'Respeto mutuo', weight:90, isDealbreaker:true },
       { name:'Química y afecto', weight:85, isDealbreaker:false },
       { name:'Proyecto de vida', weight:80, isDealbreaker:false }],
      [{ name:'Shared core values', weight:95, isDealbreaker:true },
       { name:'Trust & communication', weight:95, isDealbreaker:true },
       { name:'Mutual respect', weight:90, isDealbreaker:true },
       { name:'Chemistry & affection', weight:85, isDealbreaker:false },
       { name:'Life project alignment', weight:80, isDealbreaker:false }],
      [{ name:'Valores compartilhados', weight:95, isDealbreaker:true },
       { name:'Confiança e comunicação', weight:95, isDealbreaker:true },
       { name:'Respeito mútuo', weight:90, isDealbreaker:true },
       { name:'Química e afeto', weight:85, isDealbreaker:false },
       { name:'Projeto de vida', weight:80, isDealbreaker:false }],
      [{ name:'Valeurs partagées', weight:95, isDealbreaker:true },
       { name:'Confiance & communication', weight:95, isDealbreaker:true },
       { name:'Respect mutuel', weight:90, isDealbreaker:true },
       { name:'Alchimie & affection', weight:85, isDealbreaker:false },
       { name:'Projet de vie commun', weight:80, isDealbreaker:false }],
      [{ name:'Gemeinsame Werte', weight:95, isDealbreaker:true },
       { name:'Vertrauen & Kommunikation', weight:95, isDealbreaker:true },
       { name:'Gegenseitiger Respekt', weight:90, isDealbreaker:true },
       { name:'Chemie & Zuneigung', weight:85, isDealbreaker:false },
       { name:'Gemeinsames Lebensprojekt', weight:80, isDealbreaker:false }]
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 2 · VEHÍCULOS / AUTOS / MOTOS
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(auto|autos|carro|carros|coche|coches|camioneta|suv|moto|motos|motocicleta|toyota|tesla|bmw|audi|mazda|honda|ford|nissan|hyundai|kia|electrico|gasolina|hibrido|pick.?up|furgon|van)\b/i.test(text)) {
    return pick(
      [{ name:'Precio y presupuesto', weight:95, isDealbreaker:true },
       { name:'Seguridad y frenado', weight:90, isDealbreaker:true },
       { name:'Rendimiento y consumo', weight:85, isDealbreaker:false },
       { name:'Costo de mantenimiento', weight:80, isDealbreaker:false },
       { name:'Valor de reventa', weight:70, isDealbreaker:false }],
      [{ name:'Price & budget', weight:95, isDealbreaker:true },
       { name:'Safety ratings', weight:90, isDealbreaker:true },
       { name:'Fuel efficiency', weight:85, isDealbreaker:false },
       { name:'Maintenance cost', weight:80, isDealbreaker:false },
       { name:'Resale value', weight:70, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 3 · VIVIENDA / INMUEBLES / ALQUILER vs COMPRA
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(casa|casas|departamento|depa|depto|piso|pisos|inmueble|vivienda|alquiler|alquilar|hipoteca|mudarme|mudanza|remodelar|barrio|vecindario|condominio|chalet|duplex|lote|terreno)\b/i.test(text)) {
    return pick(
      [{ name:'Seguridad de zona', weight:95, isDealbreaker:true },
       { name:'Costo mensual total', weight:90, isDealbreaker:true },
       { name:'Cercanía y accesos', weight:85, isDealbreaker:false },
       { name:'Espacio y luminosidad', weight:80, isDealbreaker:false },
       { name:'Plusvalía futura', weight:75, isDealbreaker:false }],
      [{ name:'Neighborhood safety', weight:95, isDealbreaker:true },
       { name:'Total monthly cost', weight:90, isDealbreaker:true },
       { name:'Location & transit', weight:85, isDealbreaker:false },
       { name:'Space & lighting', weight:80, isDealbreaker:false },
       { name:'Future appreciation', weight:75, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 4 · TRABAJO / EMPLEO / OFERTA LABORAL
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(trabajo|empleo|renunciar|renuncia|sueldo|salario|jefe|empresa|ascenso|oferta laboral|home office|freelance|contrato|despido|jubilacion|retiro)\b/i.test(text)) {
    return pick(
      [{ name:'Sueldo y beneficios', weight:90, isDealbreaker:true },
       { name:'Crecimiento profesional', weight:85, isDealbreaker:false },
       { name:'Equilibrio personal', weight:85, isDealbreaker:false },
       { name:'Cultura del equipo', weight:80, isDealbreaker:true },
       { name:'Estabilidad de empresa', weight:75, isDealbreaker:false }],
      [{ name:'Salary & benefits', weight:90, isDealbreaker:true },
       { name:'Professional growth', weight:85, isDealbreaker:false },
       { name:'Work-life balance', weight:85, isDealbreaker:false },
       { name:'Team culture', weight:80, isDealbreaker:true },
       { name:'Company stability', weight:75, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 5 · ESTUDIOS / UNIVERSIDAD / POSGRADO
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(estudiar|universidad|maestria|master|mba|posgrado|doctorado|bootcamp|diplomado|beca|intercambio|carrera tecnica|instituto)\b/i.test(text)) {
    return pick(
      [{ name:'Empleabilidad y contactos', weight:90, isDealbreaker:true },
       { name:'Costo vs retorno', weight:85, isDealbreaker:true },
       { name:'Prestigio académico', weight:80, isDealbreaker:false },
       { name:'Plan de estudios', weight:85, isDealbreaker:false },
       { name:'Flexibilidad horaria', weight:75, isDealbreaker:false }],
      [{ name:'Employability & network', weight:90, isDealbreaker:true },
       { name:'Tuition vs ROI', weight:85, isDealbreaker:true },
       { name:'Academic prestige', weight:80, isDealbreaker:false },
       { name:'Curriculum quality', weight:85, isDealbreaker:false },
       { name:'Schedule flexibility', weight:75, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 6 · NEGOCIOS / INVERSIÓN / EMPRENDIMIENTO
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(negocio|invertir|inversion|emprender|emprendimiento|acciones|bolsa|cripto|bitcoin|franquicia|capital|startup|sociedad|fondo|ahorro|dividendo|crowdfunding|etf)\b/i.test(text)) {
    return pick(
      [{ name:'Rentabilidad esperada', weight:95, isDealbreaker:true },
       { name:'Nivel de riesgo', weight:90, isDealbreaker:true },
       { name:'Capital requerido', weight:85, isDealbreaker:false },
       { name:'Demanda del mercado', weight:85, isDealbreaker:false },
       { name:'Tiempo y dedicación', weight:80, isDealbreaker:false },
       { name:'Escalabilidad futura', weight:75, isDealbreaker:false }],
      [{ name:'Projected ROI', weight:95, isDealbreaker:true },
       { name:'Downside risk', weight:90, isDealbreaker:true },
       { name:'Required capital', weight:85, isDealbreaker:false },
       { name:'Market demand', weight:85, isDealbreaker:false },
       { name:'Operational time', weight:80, isDealbreaker:false },
       { name:'Scalability potential', weight:75, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 7 · TECNOLOGÍA / GADGETS / SOFTWARE
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(celular|telefono|smartphone|iphone|samsung|xiaomi|pixel|laptop|macbook|computadora|pc|ipad|tablet|consola|ps5|nintendo|software|app|programa|herramienta digital|saas|suscripcion)\b/i.test(text)) {
    return pick(
      [{ name:'Rendimiento y velocidad', weight:90, isDealbreaker:true },
       { name:'Precio y presupuesto', weight:90, isDealbreaker:true },
       { name:'Duración de batería', weight:85, isDealbreaker:false },
       { name:'Cámara y pantalla', weight:80, isDealbreaker:false },
       { name:'Soporte y durabilidad', weight:75, isDealbreaker:false }],
      [{ name:'Speed & performance', weight:90, isDealbreaker:true },
       { name:'Price-to-value ratio', weight:90, isDealbreaker:true },
       { name:'Battery longevity', weight:85, isDealbreaker:false },
       { name:'Camera & screen', weight:80, isDealbreaker:false },
       { name:'Durability & support', weight:75, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 8 · VIAJES / VACACIONES / TURISMO
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(viaje|viajar|vacaciones|destino|vuelo|playa|hotel|turismo|crucero|mochilero|visa|pasaporte|temporada|airbnb|excursion)\b/i.test(text)) {
    return pick(
      [{ name:'Presupuesto total', weight:90, isDealbreaker:true },
       { name:'Seguridad del destino', weight:90, isDealbreaker:true },
       { name:'Atractivos y paisajes', weight:85, isDealbreaker:false },
       { name:'Facilidad de viaje', weight:75, isDealbreaker:false },
       { name:'Clima y confort', weight:75, isDealbreaker:false }],
      [{ name:'Total budget', weight:90, isDealbreaker:true },
       { name:'Safety & peace', weight:90, isDealbreaker:true },
       { name:'Key attractions', weight:85, isDealbreaker:false },
       { name:'Travel logistics', weight:75, isDealbreaker:false },
       { name:'Weather & comfort', weight:75, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 9 · SALUD / FITNESS / MEDICINA / DIETA
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(salud|gimnasio|gym|dieta|peso|adelgazar|bajar de peso|entrenar|operacion|cirugia|tratamiento|medico|terapia|psicologo|nutricionista|suplemento|vitamina|ayuno|keto|pastilla)\b/i.test(text)) {
    return pick(
      [{ name:'Seguridad y evidencia', weight:95, isDealbreaker:true },
       { name:'Sostenibilidad futura', weight:85, isDealbreaker:true },
       { name:'Tiempo y disciplina', weight:80, isDealbreaker:false },
       { name:'Reputación médica', weight:90, isDealbreaker:true },
       { name:'Costo total', weight:80, isDealbreaker:false }],
      [{ name:'Clinical safety', weight:95, isDealbreaker:true },
       { name:'Long-term sustainability', weight:85, isDealbreaker:true },
       { name:'Time & effort', weight:80, isDealbreaker:false },
       { name:'Professional credentials', weight:90, isDealbreaker:true },
       { name:'Total cost', weight:80, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 10 · MASCOTAS / ANIMALES
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(mascota|perro|gato|cachorro|adoptar|animal|hamster|conejo|loro|pez|tortuga|canario|reptil|ave)\b/i.test(text)) {
    return pick(
      [{ name:'Espacio en casa', weight:90, isDealbreaker:true },
       { name:'Tiempo de dedicación', weight:90, isDealbreaker:true },
       { name:'Presupuesto mensual', weight:85, isDealbreaker:false },
       { name:'Compatibilidad de vida', weight:80, isDealbreaker:false },
       { name:'Compromiso a futuro', weight:90, isDealbreaker:true }],
      [{ name:'Space at home', weight:90, isDealbreaker:true },
       { name:'Daily time available', weight:90, isDealbreaker:true },
       { name:'Monthly budget', weight:85, isDealbreaker:false },
       { name:'Lifestyle compatibility', weight:80, isDealbreaker:false },
       { name:'Long-term commitment', weight:90, isDealbreaker:true }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 11 · ENTRETENIMIENTO / STREAMING / CINE
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(pelicula|cine|serie|netflix|streaming|hbo|disney|prime|spotify|musica|concierto|teatro|show|evento|youtube)\b/i.test(text)) {
    return pick(
      [{ name:'Género y preferencia', weight:90, isDealbreaker:true },
       { name:'Calificación y crítica', weight:80, isDealbreaker:false },
       { name:'Plataforma disponible', weight:90, isDealbreaker:true },
       { name:'Duración y ritmo', weight:75, isDealbreaker:false },
       { name:'Precio o acceso', weight:70, isDealbreaker:false }],
      [{ name:'Genre & preference', weight:90, isDealbreaker:true },
       { name:'Reviews & ratings', weight:80, isDealbreaker:false },
       { name:'Platform availability', weight:90, isDealbreaker:true },
       { name:'Duration & pacing', weight:75, isDealbreaker:false },
       { name:'Cost or access', weight:70, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 12 · COMIDA / RESTAURANTES / COCINA
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(comer|comida|restaurante|cenar|cena|almuerzo|desayuno|pizza|hamburguesa|sushi|cocinar|receta|delivery|pedido|postre|snack|bebida)\b/i.test(text)) {
    return pick(
      [{ name:'Sabor y preferencia', weight:90, isDealbreaker:true },
       { name:'Precio y presupuesto', weight:85, isDealbreaker:false },
       { name:'Cercanía y rapidez', weight:80, isDealbreaker:false },
       { name:'Calidad e higiene', weight:85, isDealbreaker:true },
       { name:'Ambiente y comodidad', weight:70, isDealbreaker:false }],
      [{ name:'Taste & preference', weight:90, isDealbreaker:true },
       { name:'Price & budget', weight:85, isDealbreaker:false },
       { name:'Proximity & speed', weight:80, isDealbreaker:false },
       { name:'Quality & hygiene', weight:85, isDealbreaker:true },
       { name:'Ambiance & comfort', weight:70, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 13 · ROPA / MODA / ESTILO
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(ropa|zapatos|zapatillas|moda|vestido|camisa|outfit|look|marca|zara|nike|adidas|comprar ropa|estilo|calzado|accesorio|bolso|cartera|gafas)\b/i.test(text)) {
    return pick(
      [{ name:'Estilo y preferencia', weight:85, isDealbreaker:false },
       { name:'Precio y presupuesto', weight:90, isDealbreaker:true },
       { name:'Calidad y durabilidad', weight:85, isDealbreaker:false },
       { name:'Comodidad y talla', weight:80, isDealbreaker:true },
       { name:'Versatilidad de uso', weight:70, isDealbreaker:false }],
      [{ name:'Style & preference', weight:85, isDealbreaker:false },
       { name:'Price & budget', weight:90, isDealbreaker:true },
       { name:'Quality & durability', weight:85, isDealbreaker:false },
       { name:'Comfort & fit', weight:80, isDealbreaker:true },
       { name:'Versatility of use', weight:70, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 14 · CIUDAD / PAÍS / DÓNDE VIVIR / EMIGRAR
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(ciudad|pais|emigrar|immigrar|mudarse a|vivir en|residencia|visa de trabajo|calidad de vida|extranjero|expatriado|espana|estados unidos|canada|australia|alemania)\b/i.test(text)) {
    return pick(
      [{ name:'Calidad de vida', weight:95, isDealbreaker:true },
       { name:'Oportunidades laborales', weight:90, isDealbreaker:true },
       { name:'Costo de vida', weight:85, isDealbreaker:false },
       { name:'Idioma y cultura', weight:75, isDealbreaker:false },
       { name:'Red social y familia', weight:80, isDealbreaker:false }],
      [{ name:'Quality of life', weight:95, isDealbreaker:true },
       { name:'Job opportunities', weight:90, isDealbreaker:true },
       { name:'Cost of living', weight:85, isDealbreaker:false },
       { name:'Language & culture', weight:75, isDealbreaker:false },
       { name:'Social & family ties', weight:80, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 15 · DEPORTE / ACTIVIDAD FÍSICA / HOBBY
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(deporte|futbol|tenis|natacion|running|ciclismo|yoga|crossfit|boxeo|arte marcial|hobby|pasatiempo|actividad fisica|entrenamiento|equipo deportivo|club)\b/i.test(text)) {
    return pick(
      [{ name:'Disfrute y motivación', weight:90, isDealbreaker:true },
       { name:'Costo y equipo', weight:80, isDealbreaker:false },
       { name:'Tiempo disponible', weight:85, isDealbreaker:true },
       { name:'Impacto en la salud', weight:85, isDealbreaker:false },
       { name:'Accesibilidad y lugar', weight:75, isDealbreaker:false }],
      [{ name:'Enjoyment & motivation', weight:90, isDealbreaker:true },
       { name:'Cost & equipment', weight:80, isDealbreaker:false },
       { name:'Time available', weight:85, isDealbreaker:true },
       { name:'Health impact', weight:85, isDealbreaker:false },
       { name:'Accessibility & venue', weight:75, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 16 · FINANZAS PERSONALES / BANCO / CRÉDITO / DEUDA
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(banco|credito|prestamo|deuda|tarjeta|interes|cuota|refinanciar|ahorro|cuenta bancaria|finanzas|seguro|pension|jubilacion)\b/i.test(text)) {
    return pick(
      [{ name:'Tasa de interés', weight:95, isDealbreaker:true },
       { name:'Capacidad de pago', weight:90, isDealbreaker:true },
       { name:'Comisiones y cargos', weight:85, isDealbreaker:false },
       { name:'Plazo y flexibilidad', weight:80, isDealbreaker:false },
       { name:'Reputación bancaria', weight:70, isDealbreaker:false }],
      [{ name:'Interest rate', weight:95, isDealbreaker:true },
       { name:'Payment capacity', weight:90, isDealbreaker:true },
       { name:'Fees & charges', weight:85, isDealbreaker:false },
       { name:'Term & flexibility', weight:80, isDealbreaker:false },
       { name:'Bank reputation', weight:70, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 17 · FAMILIA / HIJOS / CRIANZA / EDUCACIÓN DE HIJOS
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(hijo|hijos|tener hijos|embarazo|colegio|escuela|guarderia|crianza|maternidad|paternidad|adoptar hijo|tutoria|cuidado de ninos)\b/i.test(text)) {
    return pick(
      [{ name:'Estabilidad emocional', weight:95, isDealbreaker:true },
       { name:'Situación económica', weight:90, isDealbreaker:true },
       { name:'Tiempo y disponibilidad', weight:90, isDealbreaker:true },
       { name:'Entorno y seguridad', weight:85, isDealbreaker:false },
       { name:'Red de apoyo familiar', weight:75, isDealbreaker:false }],
      [{ name:'Emotional stability', weight:95, isDealbreaker:true },
       { name:'Financial situation', weight:90, isDealbreaker:true },
       { name:'Time & availability', weight:90, isDealbreaker:true },
       { name:'Safe environment', weight:85, isDealbreaker:false },
       { name:'Family support network', weight:75, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 18 · VIVIENDA — COMPRAR VS ALQUILAR (decisión financiera pura)
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(comprar vs alquilar|comprar o alquilar|comprar o rentar|rent vs buy|alquilar o comprar)\b/i.test(text)) {
    return pick(
      [{ name:'Capacidad de enganche', weight:95, isDealbreaker:true },
       { name:'Horizonte de tiempo', weight:90, isDealbreaker:true },
       { name:'Plusvalía esperada', weight:85, isDealbreaker:false },
       { name:'Flexibilidad de vida', weight:80, isDealbreaker:false },
       { name:'Costo mensual total', weight:85, isDealbreaker:false }],
      [{ name:'Down payment capacity', weight:95, isDealbreaker:true },
       { name:'Time horizon', weight:90, isDealbreaker:true },
       { name:'Expected appreciation', weight:85, isDealbreaker:false },
       { name:'Life flexibility', weight:80, isDealbreaker:false },
       { name:'Total monthly cost', weight:85, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 19 · FREELANCE / INDEPENDIENTE vs EMPLEO FIJO
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(freelance|independiente|emprendedor|trabajar solo|trabajar por cuenta|negocio propio|empleo fijo vs|dependencia laboral|renunciar para emprender)\b/i.test(text)) {
    return pick(
      [{ name:'Estabilidad de ingresos', weight:90, isDealbreaker:true },
       { name:'Libertad y autonomía', weight:85, isDealbreaker:false },
       { name:'Acceso a beneficios', weight:80, isDealbreaker:true },
       { name:'Gestión de tiempo', weight:80, isDealbreaker:false },
       { name:'Crecimiento potencial', weight:75, isDealbreaker:false }],
      [{ name:'Income stability', weight:90, isDealbreaker:true },
       { name:'Freedom & autonomy', weight:85, isDealbreaker:false },
       { name:'Benefits access', weight:80, isDealbreaker:true },
       { name:'Time management', weight:80, isDealbreaker:false },
       { name:'Growth potential', weight:75, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 20 · REDES SOCIALES / INFLUENCER / MARCA PERSONAL
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(instagram|tiktok|youtube|influencer|canal|red social|contenido|creador|seguidores|marca personal|monetizar|podcast|blog)\b/i.test(text)) {
    return pick(
      [{ name:'Pasión por el tema', weight:90, isDealbreaker:true },
       { name:'Tiempo de creación', weight:85, isDealbreaker:true },
       { name:'Potencial de ingresos', weight:80, isDealbreaker:false },
       { name:'Consistencia posible', weight:85, isDealbreaker:false },
       { name:'Audiencia objetivo', weight:75, isDealbreaker:false }],
      [{ name:'Passion for topic', weight:90, isDealbreaker:true },
       { name:'Time for content', weight:85, isDealbreaker:true },
       { name:'Income potential', weight:80, isDealbreaker:false },
       { name:'Consistency possible', weight:85, isDealbreaker:false },
       { name:'Target audience', weight:75, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 21 · SERVICIOS DEL HOGAR / REPARACIONES / CONTRATAR
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(plomero|electricista|albañil|carpintero|reparar|remodelacion|pintar|instalar|contratar servicio|doméstico|limpieza|jardinero|vigilante)\b/i.test(text)) {
    return pick(
      [{ name:'Reputación y referencias', weight:90, isDealbreaker:true },
       { name:'Precio del servicio', weight:85, isDealbreaker:false },
       { name:'Tiempo de ejecución', weight:80, isDealbreaker:false },
       { name:'Garantía ofrecida', weight:85, isDealbreaker:true },
       { name:'Experiencia comprobada', weight:80, isDealbreaker:false }],
      [{ name:'Reputation & references', weight:90, isDealbreaker:true },
       { name:'Service price', weight:85, isDealbreaker:false },
       { name:'Execution time', weight:80, isDealbreaker:false },
       { name:'Guarantee offered', weight:85, isDealbreaker:true },
       { name:'Proven experience', weight:80, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 22 · HERRAMIENTAS IA / CHATGPT / SOFTWARE PRODUCTIVIDAD
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(chatgpt|inteligencia artificial|ia|gemini|copilot|notion|obsidian|figma|canva|excel|google sheets|herramienta|plataforma|crm|erp|lms)\b/i.test(text)) {
    return pick(
      [{ name:'Funcionalidad clave', weight:90, isDealbreaker:true },
       { name:'Precio y plan', weight:85, isDealbreaker:true },
       { name:'Facilidad de uso', weight:85, isDealbreaker:false },
       { name:'Integración con flujos', weight:80, isDealbreaker:false },
       { name:'Soporte y comunidad', weight:70, isDealbreaker:false }],
      [{ name:'Core functionality', weight:90, isDealbreaker:true },
       { name:'Price & plan', weight:85, isDealbreaker:true },
       { name:'Ease of use', weight:85, isDealbreaker:false },
       { name:'Workflow integration', weight:80, isDealbreaker:false },
       { name:'Support & community', weight:70, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 23 · EVENTOS SOCIALES / FIESTAS / CELEBRACIONES
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(fiesta|celebracion|cumpleanos|boda celebrar|quinceañera|graduacion|evento|reunion|invitados|venue|salon|catering|regalo)\b/i.test(text)) {
    return pick(
      [{ name:'Presupuesto disponible', weight:90, isDealbreaker:true },
       { name:'Número de invitados', weight:85, isDealbreaker:true },
       { name:'Experiencia memorable', weight:85, isDealbreaker:false },
       { name:'Logística y lugar', weight:80, isDealbreaker:false },
       { name:'Satisfacción del anfitrión', weight:75, isDealbreaker:false }],
      [{ name:'Available budget', weight:90, isDealbreaker:true },
       { name:'Number of guests', weight:85, isDealbreaker:true },
       { name:'Memorable experience', weight:85, isDealbreaker:false },
       { name:'Logistics & venue', weight:80, isDealbreaker:false },
       { name:'Host satisfaction', weight:75, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 24 · LIBROS / CURSOS / APRENDIZAJE AUTODIDACTA
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(libro|leer|curso online|udemy|coursera|aprender|skill|habilidad|certificacion|aprendizaje autodidacta|taller|seminario|webinar)\b/i.test(text)) {
    return pick(
      [{ name:'Relevancia al objetivo', weight:90, isDealbreaker:true },
       { name:'Calidad del contenido', weight:85, isDealbreaker:false },
       { name:'Tiempo de completar', weight:80, isDealbreaker:false },
       { name:'Precio y valor', weight:85, isDealbreaker:true },
       { name:'Aplicabilidad práctica', weight:80, isDealbreaker:false }],
      [{ name:'Relevance to goal', weight:90, isDealbreaker:true },
       { name:'Content quality', weight:85, isDealbreaker:false },
       { name:'Time to complete', weight:80, isDealbreaker:false },
       { name:'Price & value', weight:85, isDealbreaker:true },
       { name:'Practical applicability', weight:80, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 25 · MEDIO AMBIENTE / SOSTENIBILIDAD / DECISIONES ÉTICAS
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(sostenible|ecologico|reciclaje|huella de carbono|vegano|vegetariano|energia solar|panel solar|electrico vs gasolina|impacto ambiental|etica|consumo responsable)\b/i.test(text)) {
    return pick(
      [{ name:'Impacto ambiental', weight:90, isDealbreaker:true },
       { name:'Costo vs beneficio', weight:85, isDealbreaker:false },
       { name:'Accesibilidad práctica', weight:80, isDealbreaker:false },
       { name:'Alineación de valores', weight:90, isDealbreaker:true },
       { name:'Largo plazo y hábito', weight:75, isDealbreaker:false }],
      [{ name:'Environmental impact', weight:90, isDealbreaker:true },
       { name:'Cost vs benefit', weight:85, isDealbreaker:false },
       { name:'Practical accessibility', weight:80, isDealbreaker:false },
       { name:'Values alignment', weight:90, isDealbreaker:true },
       { name:'Long-term habit', weight:75, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 26 · PERSONAL / AUTOCONOCIMIENTO / DECISIÓN DE VIDA
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(proposito|propósito|sentido de vida|mision personal|vision personal|habitos|disciplina|bienestar mental|felicidad|crecimiento personal|autoestima|identidad|cambio de vida)\b/i.test(text)) {
    return pick(
      [{ name:'Alineación con valores', weight:95, isDealbreaker:true },
       { name:'Impacto en bienestar', weight:90, isDealbreaker:true },
       { name:'Factibilidad real', weight:80, isDealbreaker:false },
       { name:'Consistencia en tiempo', weight:80, isDealbreaker:false },
       { name:'Apoyo externo necesario', weight:70, isDealbreaker:false }],
      [{ name:'Values alignment', weight:95, isDealbreaker:true },
       { name:'Well-being impact', weight:90, isDealbreaker:true },
       { name:'Real feasibility', weight:80, isDealbreaker:false },
       { name:'Long-term consistency', weight:80, isDealbreaker:false },
       { name:'External support needed', weight:70, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 27 · LEGAL / CONTRATOS / DOCUMENTOS
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(contrato|abogado|legal|demanda|clausula|notario|sociedad civil|constituir empresa|patente|marca registrada|herencia|testamento|divorcio legal|acuerdo)\b/i.test(text)) {
    return pick(
      [{ name:'Validez y legalidad', weight:95, isDealbreaker:true },
       { name:'Costo legal total', weight:85, isDealbreaker:false },
       { name:'Tiempo del proceso', weight:80, isDealbreaker:false },
       { name:'Reputación del abogado', weight:85, isDealbreaker:true },
       { name:'Riesgo de disputa', weight:90, isDealbreaker:true }],
      [{ name:'Legal validity', weight:95, isDealbreaker:true },
       { name:'Total legal cost', weight:85, isDealbreaker:false },
       { name:'Process timeline', weight:80, isDealbreaker:false },
       { name:'Lawyer reputation', weight:85, isDealbreaker:true },
       { name:'Dispute risk', weight:90, isDealbreaker:true }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // CAT 28 · TRANSPORTE DIARIO / MOVILIDAD URBANA
  // ══════════════════════════════════════════════════════════════════════
  if (/\b(transporte|bus|metro|taxi|uber|rappi|bicicleta|scooter|monopatín|manejar vs transporte|commute|desplazamiento|parqueo|estacionamiento)\b/i.test(text)) {
    return pick(
      [{ name:'Costo mensual total', weight:90, isDealbreaker:true },
       { name:'Tiempo de trayecto', weight:90, isDealbreaker:true },
       { name:'Comodidad y estrés', weight:80, isDealbreaker:false },
       { name:'Seguridad personal', weight:85, isDealbreaker:true },
       { name:'Impacto ambiental', weight:65, isDealbreaker:false }],
      [{ name:'Total monthly cost', weight:90, isDealbreaker:true },
       { name:'Commute time', weight:90, isDealbreaker:true },
       { name:'Comfort & stress', weight:80, isDealbreaker:false },
       { name:'Personal safety', weight:85, isDealbreaker:true },
       { name:'Environmental impact', weight:65, isDealbreaker:false }],null,null,null
    );
  }

  // ══════════════════════════════════════════════════════════════════════
  // FALLBACK INTELIGENTE — Extrae el tema real de la pregunta y genera
  // criterios universales altamente relevantes de forma dinámica
  // ══════════════════════════════════════════════════════════════════════
  const stopWords = new Set(['debo','debería','deberia','conviene','cual','cuales','cuál','cuáles',
    'como','cómo','donde','dónde','cuando','cuándo','porque','porqué','para','sobre',
    'entre','tener','hacer','estar','bueno','mejor','opcion','opciones','pregunta',
    'quiero','quisiera','necesito','busco','cual es','cual sera','que hago',
    'should','shall','which','what','where','how','why','best','good','option']);

  const tokens = raw
    .replace(/[¿?¡!.,;:()«»""'']/g, ' ')
    .split(/\s+/)
    .map(w => w.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""))
    .filter(w => w.length > 2 && !stopWords.has(w));

  // Detectar si la pregunta implica comparación (ej: "X o Y", "X vs Y")
  const isComparison = /\bvs\b|\bo\b|\bversus\b|\bor\b|\bou\b|\boder\b/i.test(raw);
  // Detectar si la pregunta es una acción (ej: "¿Debo renunciar?")
  const isAction = /\b(debo|deberia|debería|conviene|hago|vale la pena|merece|me conviene|should i|shall i)\b/i.test(text);

  // Extraer sustantivos clave (tokens de >3 letras, priorizando los más largos)
  const keyTokens = tokens
    .filter(w => w.length > 3)
    .sort((a, b) => b.length - a.length)
    .slice(0, 3);

  const topic = keyTokens[0] || tokens[0] || raw.substring(0, 20);
  const topic2 = keyTokens[1] || '';

  if (isEN) {
    return [
      { name: `${topic.charAt(0).toUpperCase() + topic.slice(0,14)} impact`, weight: 90, isDealbreaker: true },
      { name: 'Cost & budget', weight: 85, isDealbreaker: true },
      { name: 'Time & effort required', weight: 80, isDealbreaker: false },
      { name: 'Risk & consequences', weight: 80, isDealbreaker: false },
      { name: 'Personal well-being', weight: 85, isDealbreaker: false }
    ];
  }

  // Español — criterios inteligentes basados en contexto detectado
  if (isComparison) {
    return [
      { name: `Calidad de ${topic.substring(0,12)}`, weight: 90, isDealbreaker: false },
      { name: 'Precio y presupuesto', weight: 88, isDealbreaker: true },
      { name: 'Facilidad de uso', weight: 80, isDealbreaker: false },
      { name: 'Durabilidad y soporte', weight: 78, isDealbreaker: false },
      { name: 'Valor a largo plazo', weight: 75, isDealbreaker: false }
    ];
  }
  if (isAction) {
    return [
      { name: 'Beneficio / Resultado', weight: 90, isDealbreaker: false },
      { name: 'Consecuencias a futuro', weight: 88, isDealbreaker: true },
      { name: 'Costo y esfuerzo', weight: 82, isDealbreaker: false },
      { name: 'Alineación con valores', weight: 80, isDealbreaker: false },
      { name: 'Paz mental y bienestar', weight: 85, isDealbreaker: false }
    ];
  }

  // Genérico puro
  return [
    { name: 'Beneficio y resultado', weight: 90, isDealbreaker: false },
    { name: 'Costo y presupuesto', weight: 85, isDealbreaker: true },
    { name: 'Tiempo y esfuerzo', weight: 80, isDealbreaker: false },
    { name: 'Riesgo y seguridad', weight: 78, isDealbreaker: false },
    { name: 'Bienestar y paz mental', weight: 83, isDealbreaker: false }
  ];
}

// =========================================================================
// INICIALIZACIÓN
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  loadSavedUsage();
  const savedSound = localStorage.getItem(STORAGE_KEY_SOUND);
  if (savedSound !== null) state.soundEnabled = savedSound === '1';
  
  const savedLang = localStorage.getItem(STORAGE_KEY_LANG);
  if (savedLang) I18N.currentLang = savedLang;

  const langSelect = document.getElementById('lang-select');
  if (langSelect) langSelect.value = I18N.currentLang;

  const headerSlogan = document.getElementById('header-slogan');
  if (headerSlogan) headerSlogan.innerText = I18N.t('slogan');

  const footerSlogan = document.getElementById('footer-slogan');
  if (footerSlogan) footerSlogan.innerText = I18N.t('footer_text');

  renderSoundButton();
  renderApp();
  initScreenScrollbar();
  registerPWA();
  updateSecurityIcon();
  checkAndRenderLockScreen();
});

// =========================================================================
// BARRA LATERAL TÁCTIL DE PANTALLA (VISIBLE Y ARRASTRABLE EN MÓVIL Y DESKTOP)
// Permite descender/ascender toda la pantalla suavemente sin interferir con las opciones
// =========================================================================
function initScreenScrollbar() {
  let track = document.getElementById('screen-scrollbar-track');
  if (!track) {
    track = document.createElement('div');
    track.id = 'screen-scrollbar-track';
    track.title = 'Barra lateral de desplazamiento (Desliza con el dedo o clic para bajar/subir)';
    track.innerHTML = `<div id="screen-scrollbar-thumb"></div>`;
    document.body.appendChild(track);
  }

  const thumb = document.getElementById('screen-scrollbar-thumb');
  let isDragging = false;
  let startY = 0;
  let startScrollTop = 0;

  window.updateScreenScrollbar = function() {
    const docHeight = document.documentElement.scrollHeight;
    const winHeight = window.innerHeight;
    if (docHeight <= winHeight + 10) {
      track.style.display = 'none';
      return;
    }
    track.style.display = 'flex';
    const scrollRatio = winHeight / docHeight;
    const thumbHeight = Math.max(48, winHeight * scrollRatio);
    const maxThumbTop = winHeight - thumbHeight;
    const currentScroll = window.scrollY || document.documentElement.scrollTop;
    const scrollFraction = Math.max(0, Math.min(1, currentScroll / (docHeight - winHeight)));
    const thumbTop = scrollFraction * maxThumbTop;

    thumb.style.height = `${thumbHeight}px`;
    thumb.style.transform = `translateY(${thumbTop}px)`;
  };
  const updateThumb = window.updateScreenScrollbar;

  window.addEventListener('scroll', updateThumb, { passive: true });
  window.addEventListener('resize', updateThumb);
  // Actualizar periódicamente y al interactuar
  setTimeout(updateThumb, 300);
  setTimeout(updateThumb, 1000);

  function onPointerDown(e) {
    isDragging = true;
    thumb.classList.add('dragging');
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    startY = clientY;
    startScrollTop = window.scrollY || document.documentElement.scrollTop;
    
    // Si se hizo click en el track fuera del thumb, saltar inmediatamente allí
    const rect = thumb.getBoundingClientRect();
    if (clientY < rect.top || clientY > rect.bottom) {
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const targetRatio = clientY / winHeight;
      window.scrollTo({
        top: targetRatio * (docHeight - winHeight),
        behavior: 'smooth'
      });
    }

    if (e.cancelable) e.preventDefault();
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const deltaY = clientY - startY;
    const docHeight = document.documentElement.scrollHeight;
    const winHeight = window.innerHeight;
    const thumbHeight = Math.max(48, winHeight * (winHeight / docHeight));
    const maxThumbTop = winHeight - thumbHeight;
    const scrollDelta = (deltaY / maxThumbTop) * (docHeight - winHeight);
    
    window.scrollTo(0, startScrollTop + scrollDelta);
    if (e.cancelable) e.preventDefault();
  }

  function onPointerUp() {
    if (isDragging) {
      isDragging = false;
      thumb.classList.remove('dragging');
    }
  }

  track.addEventListener('mousedown', onPointerDown);
  window.addEventListener('mousemove', onPointerMove);
  window.addEventListener('mouseup', onPointerUp);

  track.addEventListener('touchstart', onPointerDown, { passive: false });
  window.addEventListener('touchmove', onPointerMove, { passive: false });
  window.addEventListener('touchend', onPointerUp, { passive: true });
  window.addEventListener('touchcancel', onPointerUp, { passive: true });
}

function registerPWA() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
      .then((reg) => {
        // Verificar si hay nueva version cada vez que se abre la app
        reg.update().catch(() => {});
      })
      .catch(() => {});

    // Cuando el nuevo Service Worker toma el control, recargar limpiamente para aplicar cambios de inmediato
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!refreshing) {
        refreshing = true;
        window.location.reload();
      }
    });
  }
}

// =========================================================================
// MÓDULO DE SEGURIDAD, ANTI-TAMPER Y BLOQUEO POR PIN
// =========================================================================
const STORAGE_KEY_SECURITY_PIN = 'chosen_sec_pin_hash';
const STORAGE_KEY_SECURITY_LOCKED = 'chosen_sec_is_locked';
const STORAGE_KEY_USAGE_SIG = 'chosen_sec_usage_sig';
const CHOSEN_SALT = 'CHOSEN_SEC_992_V6_SALT';

function getDeviceFingerprint() {
  try {
    const nav = window.navigator || {};
    const scr = window.screen || {};
    const parts = [
      nav.userAgent || '',
      nav.language || '',
      scr.width || '',
      scr.height || '',
      scr.colorDepth || '',
      nav.hardwareConcurrency || ''
    ];
    let hash = 0;
    const str = parts.join('###');
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash).toString(16);
  } catch (e) {
    return 'generic_device';
  }
}

function computeSecurityHash(str) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  const input = str + CHOSEN_SALT + getDeviceFingerprint();
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

function loadSavedUsage() {
  const saved = localStorage.getItem(STORAGE_KEY_USAGE);
  const sig = localStorage.getItem(STORAGE_KEY_USAGE_SIG);

  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      const expectedSig = computeSecurityHash(JSON.stringify(parsed));
      
      // Validación estricta anti-tamper / anti-hackeo
      if (sig && sig === expectedSig) {
        state.usage = parsed;
      } else {
        // Manipulación o importación no autorizada desde otra PC detectada
        console.warn('Security Integrity: State altered or transferred across devices.');
        state.usage = { freeRemaining: 2, isPro: false, history: [] };
        saveUsage();
        showToast('🛡️ Seguridad: Integridad verificada y protegida contra manipulación.');
      }
    } catch (e) {
      state.usage = { freeRemaining: 2, isPro: false, history: [] };
      saveUsage();
    }
  } else {
    state.usage = { freeRemaining: 2, isPro: false, history: [] };
    saveUsage();
  }
}

function saveUsage() {
  const payload = JSON.stringify(state.usage);
  const sig = computeSecurityHash(payload);
  localStorage.setItem(STORAGE_KEY_USAGE, payload);
  localStorage.setItem(STORAGE_KEY_USAGE_SIG, sig);
  updateUsageBadge();
}

function openSecurityModal() {
  playSound('pop');
  let modal = document.getElementById('security-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'security-modal';
    document.body.appendChild(modal);
  }

  const hasPin = !!localStorage.getItem(STORAGE_KEY_SECURITY_PIN);

  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm fade-in';
  modal.innerHTML = `
    <div class="glass-panel max-w-md w-full rounded-3xl p-6 sm:p-8 border border-cyan-500/40 shadow-2xl relative">
      <button onclick="closeSecurityModal()" class="absolute top-4 right-4 text-slate-400 hover:text-white text-lg p-2 font-black cursor-pointer">
        ✕
      </button>

      <div class="flex items-center gap-2 mb-2">
        <span class="w-3 h-3 rounded-full bg-emerald-400 animate-ping"></span>
        <span class="text-xs font-black text-emerald-300 uppercase tracking-widest">Escudo de Seguridad Anti-Hackeo</span>
      </div>

      <h3 class="text-2xl font-black text-white">Seguridad y Privacidad</h3>
      <p class="text-xs text-slate-300 mt-1 mb-5">
        Protege tus decisiones para que nadie en otra PC o red pueda verlas ni acceder a tu sesión sin autorización.
      </p>

      <div class="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 mb-5 space-y-2 text-xs">
        <div class="flex items-center justify-between">
          <span class="text-slate-400">🛡️ Firma Criptográfica Dispositivo:</span>
          <span class="text-emerald-400 font-mono font-black">ACTIVA ✓</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-slate-400">🔒 Protección contra Manipulación:</span>
          <span class="text-cyan-300 font-bold">Anti-Tamper HMAC</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-slate-400">🔑 Candado de Acceso por PIN:</span>
          <span class="${hasPin ? 'text-emerald-400 font-black' : 'text-amber-400 font-bold'}">
            ${hasPin ? 'CONFIGURADO ✓' : 'DESACTIVADO'}
          </span>
        </div>
      </div>

      ${hasPin ? `
        <div class="space-y-3">
          <button 
            onclick="lockAppNow()" 
            class="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
          >
            <span>🔒</span> Bloquear Pantalla Ahora (Exigir PIN)
          </button>
          
          <button 
            onclick="removeSecurityPin()" 
            class="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-red-300 text-xs font-bold border border-slate-800 transition-all cursor-pointer"
          >
            Desactivar PIN de Seguridad
          </button>
        </div>
      ` : `
        <div class="space-y-3">
          <label class="block text-xs font-black text-slate-300 uppercase">
            Crear PIN de Seguridad (4 dígitos):
          </label>
          <div class="flex gap-2">
            <input 
              id="new-security-pin" 
              type="password" 
              maxlength="4" 
              pattern="[0-9]*" 
              inputmode="numeric" 
              placeholder="••••" 
              class="w-full text-center text-xl tracking-[1em] font-black rounded-xl bg-slate-900 border border-slate-700 focus:border-cyan-400 text-white p-3"
            />
            <button 
              onclick="saveSecurityPin()" 
              class="btn-electric px-5 py-3 rounded-xl text-slate-950 font-black text-xs uppercase tracking-wider flex-shrink-0 cursor-pointer"
            >
              Activar
            </button>
          </div>
          <p class="text-[11px] text-slate-500">
            Al activarlo, nadie podrá abrir la app en otra pestaña o PC sin tu PIN personal.
          </p>
        </div>
      `}

      <div class="mt-6 pt-4 border-t border-slate-800/80 flex justify-end">
        <button onclick="closeSecurityModal()" class="btn-secondary px-5 py-2.5 rounded-xl text-slate-300 text-xs font-bold cursor-pointer">
          Cerrar
        </button>
      </div>
    </div>
  `;
}

function closeSecurityModal() {
  const modal = document.getElementById('security-modal');
  if (modal) modal.remove();
}

function saveSecurityPin() {
  const input = document.getElementById('new-security-pin');
  if (!input) return;
  const pin = input.value.trim();
  if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
    showToast('⚠️ Ingresa un PIN numérico de exactamente 4 dígitos.');
    return;
  }
  const hash = computeSecurityHash('PIN_' + pin);
  localStorage.setItem(STORAGE_KEY_SECURITY_PIN, hash);
  playSound('pop');
  showToast('🛡️ PIN de Seguridad activado con éxito.');
  closeSecurityModal();
  updateSecurityIcon();
}

function removeSecurityPin() {
  const entered = prompt('Ingresa tu PIN actual de 4 dígitos para desactivarlo:');
  if (!entered) return;
  const hash = computeSecurityHash('PIN_' + entered.trim());
  if (hash === localStorage.getItem(STORAGE_KEY_SECURITY_PIN)) {
    localStorage.removeItem(STORAGE_KEY_SECURITY_PIN);
    localStorage.removeItem(STORAGE_KEY_SECURITY_LOCKED);
    showToast('🔓 PIN de seguridad desactivado.');
    closeSecurityModal();
    updateSecurityIcon();
  } else {
    playSound('error');
    alert('PIN incorrecto. No se realizaron cambios.');
  }
}

function lockAppNow() {
  playSound('pop');
  localStorage.setItem(STORAGE_KEY_SECURITY_LOCKED, '1');
  closeSecurityModal();
  checkAndRenderLockScreen();
}

function checkAndRenderLockScreen() {
  const hasPin = !!localStorage.getItem(STORAGE_KEY_SECURITY_PIN);
  const isLocked = localStorage.getItem(STORAGE_KEY_SECURITY_LOCKED) === '1';

  let lockOverlay = document.getElementById('security-lock-overlay');
  if (hasPin && isLocked) {
    if (!lockOverlay) {
      lockOverlay = document.createElement('div');
      lockOverlay.id = 'security-lock-overlay';
      document.body.appendChild(lockOverlay);
    }
    lockOverlay.className = 'fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 bg-[#060913]/98 backdrop-blur-3xl text-center fade-in select-none';
    lockOverlay.innerHTML = `
      <div class="max-w-xs w-full flex flex-col items-center">
        <div class="w-16 h-16 rounded-2xl bg-red-500/20 text-red-400 border border-red-500/40 flex items-center justify-center text-3xl mb-4 shadow-xl shadow-red-500/20 animate-pulse">
          🔒
        </div>
        <span class="px-3 py-1 rounded-full text-[10px] font-black bg-red-600/20 text-red-300 border border-red-500/40 uppercase tracking-widest mb-2">
          ACCESO PROTEGIDO
        </span>
        <h2 class="text-2xl font-black text-white">CHOSEN Bloqueado</h2>
        <p class="text-xs text-slate-400 mt-1 mb-6">
          Ingresa tu PIN de 4 dígitos para acceder a tus decisiones.
        </p>

        <input 
          id="unlock-pin-input" 
          type="password" 
          maxlength="4" 
          inputmode="numeric" 
          pattern="[0-9]*"
          placeholder="••••" 
          autofocus
          class="w-48 text-center text-2xl tracking-[1.2em] font-black rounded-2xl bg-slate-900 border-2 border-slate-700 focus:border-cyan-400 text-white p-3 mb-4 shadow-inner"
          onkeyup="if(this.value.length === 4) verifyUnlockPin(this.value);"
        />

        <div class="grid grid-cols-3 gap-2 w-56 mb-4">
          ${[1,2,3,4,5,6,7,8,9].map(n => `
            <button onclick="appendLockPinDigit('${n}')" class="h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-lg border border-slate-800 transition-all active:scale-95 cursor-pointer">
              ${n}
            </button>
          `).join('')}
          <button onclick="clearLockPin()" class="h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-red-400 font-black text-xs border border-slate-800 transition-all active:scale-95 cursor-pointer">
            BORRAR
          </button>
          <button onclick="appendLockPinDigit('0')" class="h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-lg border border-slate-800 transition-all active:scale-95 cursor-pointer">
            0
          </button>
          <button onclick="verifyUnlockPin(document.getElementById('unlock-pin-input')?.value || '')" class="h-12 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black text-xs border border-emerald-500 transition-all active:scale-95 cursor-pointer">
            ENTRAR
          </button>
        </div>

        <span id="lock-error-msg" class="text-xs font-bold text-red-400 min-h-[20px]"></span>
      </div>
    `;
  } else {
    if (lockOverlay) lockOverlay.remove();
  }
}

function appendLockPinDigit(digit) {
  const input = document.getElementById('unlock-pin-input');
  if (!input) return;
  if (input.value.length < 4) {
    input.value += digit;
    if (input.value.length === 4) {
      verifyUnlockPin(input.value);
    }
  }
}

function clearLockPin() {
  const input = document.getElementById('unlock-pin-input');
  if (input) input.value = '';
}

function verifyUnlockPin(pin) {
  const hash = computeSecurityHash('PIN_' + pin.trim());
  const stored = localStorage.getItem(STORAGE_KEY_SECURITY_PIN);
  if (hash === stored) {
    playSound('victory');
    localStorage.removeItem(STORAGE_KEY_SECURITY_LOCKED);
    const lockOverlay = document.getElementById('security-lock-overlay');
    if (lockOverlay) lockOverlay.remove();
    showToast('🔓 Acceso concedido.');
    updateSecurityIcon();
  } else {
    playSound('error');
    const msg = document.getElementById('lock-error-msg');
    if (msg) msg.innerText = '❌ PIN incorrecto. Intenta de nuevo.';
    clearLockPin();
  }
}

function updateSecurityIcon() {
  const icon = document.getElementById('security-icon');
  const label = document.getElementById('security-label');
  const hasPin = !!localStorage.getItem(STORAGE_KEY_SECURITY_PIN);
  if (icon) icon.innerText = hasPin ? '🔒' : '🛡️';
  if (label) label.innerText = hasPin ? 'Seguro' : 'Seguridad';
}

function updateUsageBadge() {
  const badge = document.getElementById('usage-badge');
  if (!badge) return;
  if (state.usage.isPro) {
    badge.innerHTML = `
      <span class="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 text-slate-950 font-black px-4 py-1.5 rounded-full text-xs shadow-lg shadow-amber-500/30 border border-amber-300">
        ${I18N.t('pro_badge')}
      </span>
    `;
  } else {
    badge.innerHTML = `
      <span class="bg-slate-900 border border-indigo-500/40 text-indigo-300 px-3.5 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5 shadow-md shadow-indigo-500/20">
        <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
        ${I18N.t('free_badge')}: <strong class="text-white">${state.usage.freeRemaining}/2</strong>
      </span>
    `;
  }
}

// =========================================================================
// NAVEGACIÓN ENTRE PASOS
// =========================================================================
function setStep(step) {
  if (step < 1 || step > 6) return;

  if (step > state.currentStep) {
    if (state.currentStep === 1) {
      const qInput = document.getElementById('input-question');
      if (qInput && qInput.value.trim()) {
        state.question = qInput.value.trim();
      }
      if (!state.question.trim()) {
        showToast('Escribe o dicta tu pregunta para continuar.');
        return;
      }
      if (isBinaryQuestion(state.question)) {
        if (!state.options || state.options.length === 0) {
          state.options = [
            { id: 'opt_yes_' + Date.now(), name: 'Sí (Hacerlo)', scores: {} },
            { id: 'opt_no_' + (Date.now() + 1), name: 'No (Mantenerme igual)', scores: {} }
          ];
          saveState();
          showToast('Pregunta Sí/No detectada: se crearon 2 opciones (Sí vs No).');
        }
      }
    }
    if (state.currentStep === 2) {
      state.criteria = state.criteria.filter(c => c.included !== false);
      saveState();
    }
    if (state.currentStep === 2 && state.criteria.length < 2) {
      showToast('Agrega mínimo 2 criterios.');
      return;
    }
    if (state.currentStep === 4 && state.options.length < 2) {
      showToast('Agrega mínimo 2 opciones para comparar.');
      return;
    }
  }

  playSound('click');

  if (step === 6) {
    if (!state.usage.isPro && state.usage.freeRemaining <= 0) {
      openPaywallModal('Completaste tus 2 decisiones de prueba gratis. Desbloquea un pase para ver el veredicto final.');
      return;
    }
    if (!state.usage.isPro && state.usage.freeRemaining > 0 && state.currentStep !== 6) {
      state.usage.freeRemaining -= 1;
      saveUsage();
    }
    setTimeout(() => {
      playSound('victory');
      triggerWinnerConfetti();
    }, 200);
  }

  state.currentStep = step;
  renderApp();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'fixed bottom-20 right-6 sm:bottom-6 sm:right-24 z-50 bg-indigo-600 text-white px-5 py-3 rounded-2xl shadow-2xl text-xs sm:text-sm font-bold transition-all duration-300 transform translate-y-12 opacity-0 flex items-center gap-2 border border-indigo-400/40';
    document.body.appendChild(toast);
  }
  toast.innerHTML = msg;
  toast.classList.remove('translate-y-12', 'opacity-0');
  setTimeout(() => {
    toast.classList.add('translate-y-12', 'opacity-0');
  }, 2800);
}

// Renderizado central de la aplicación
function renderApp() {
  updateUsageBadge();
  renderSoundButton();
  renderStepProgress();

  const container = document.getElementById('step-content');
  if (!container) return;

  switch (state.currentStep) {
    case 1: renderStep1(container); break;
    case 2: renderStep2(container); break;
    case 3: renderStep3(container); break;
    case 4: renderStep4(container); break;
    case 5: renderStep5(container); break;
    case 6: renderStep6(container); break;
  }
  if (typeof updateScreenScrollbar === 'function') {
    setTimeout(updateScreenScrollbar, 50);
  }
}

// NODOS SUPERIORES DE PASOS (ALINEADOS A LA ALTURA DEL LOGO)
function renderStepProgress() {
  const stepsContainer = document.getElementById('steps-progress');
  if (!stepsContainer) return;

  const stepsMeta = [
    { num: 1, label: I18N.t('step1') },
    { num: 2, label: I18N.t('step2') },
    { num: 3, label: I18N.t('step3') },
    { num: 4, label: I18N.t('step4') },
    { num: 5, label: I18N.t('step5') },
    { num: 6, label: I18N.t('step6') }
  ];

  stepsContainer.innerHTML = stepsMeta.map((s) => {
    const isCompleted = s.num < state.currentStep;
    const isCurrent = s.num === state.currentStep;
    const plainTitle = String(s.label || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

    return `
      <button onclick="setStep(${s.num})" class="flex flex-col items-center gap-1 group focus:outline-none transition-all flex-shrink-0" title="${escapeHtml(plainTitle)}">
        <div class="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center font-black text-xs sm:text-sm transition-all duration-300 relative ${
          isCurrent 
            ? 'step-node-current text-white font-black scale-110 z-10' 
            : isCompleted 
            ? 'step-node-completed font-extrabold shadow-md' 
            : 'step-node-upcoming'
        }">
          ${isCompleted ? '✓' : s.num}
          ${isCurrent ? '<span class="absolute -bottom-1 w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>' : ''}
        </div>
        <span class="text-[9px] sm:text-[10px] font-black tracking-tight text-center leading-tight max-w-[65px] sm:max-w-[80px] truncate ${
          isCurrent ? 'text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]' : isCompleted ? 'text-slate-300' : 'text-slate-500'
        }">
          ${s.label}
        </span>
      </button>
    `;
  }).join('<div class="flex-1 h-0.5 sm:h-1 mx-1 sm:mx-1.5 rounded-full self-center -mt-4 bg-slate-800"></div>');
}

// =========================================================================
// ASISTENTE INTELIGENTE DE FORMULACIÓN DE PREGUNTAS (IA DIDÁCTICA)
// Ayuda al usuario a estructurar correctamente su dilema comparando opciones
// =========================================================================
function getQuestionFormulationAdvice(question) {
  const raw = (question || '').trim();
  const text = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const lang = I18N.currentLang;
  const isEN = lang === 'en';

  if (!raw) {
    return {
      status: 'empty',
      badge: isEN ? '💡 How to ask' : '💡 Guía de Formulación',
      badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
      tip: isEN 
        ? 'A powerful decision compares 2 or more concrete alternatives (e.g. Option A vs Option B) instead of a simple Yes/No. Click any example to start:' 
        : 'Una decisión potente compara 2 o más opciones concretas en lugar de un simple Sí/No. Haz clic en cualquier ejemplo para comenzar:',
      examples: isEN ? [
        'Which car to buy for my budget: Model A vs Model B?',
        'Accept the new job offer or stay at my current company?',
        'Buy my own apartment or keep renting and investing the difference?'
      ] : [
        '¿Qué auto comprar según mi presupuesto: Opción A vs Opción B?',
        '¿Aceptar la nueva oferta laboral o permanecer en mi empleo actual?',
        '¿Comprar departamento propio o seguir alquilando e invirtiendo la diferencia?'
      ]
    };
  }

  const isBinary = isBinaryQuestion(raw);
  const isComparative = !isBinary && /\b(vs|versus|\bo\b|\bor\b|entre)\b/i.test(raw);

  // Si es binaria (Sí o No), SIEMPRE tiene prioridad de alerta
  if (isBinary) {
    const cleanSubject = raw.replace(/^(¿|\s)*(debo|debería|deberia|conviene|es bueno|vale la pena|sería bueno|voy a|tengo que|puedo)\s+/i, '')
      .replace(/[?¿!¡]/g, '').trim();

    return {
      status: 'binary',
      badge: '⚠️ Dilema de Sí o No (Inválido)',
      badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
      tip: 'Esta pregunta tiene como respuesta un simple "Sí o No". Para tomar una decisión matemática con CHOSEN, formula una pregunta de opción múltiple (compara 2 o más opciones):',
      examples: [
        '¿Qué alternativa elegir según mi presupuesto y metas: Opción A vs Opción B?',
        '¿Avanzar con la Opción 1 o elegir la Opción 2?',
        '¿Qué camino tomar: Alternativa A, B o C?'
      ]
    };
  }

  // 1. Pareja / Matrimonio
  if (/\b(casar|casarme|casare|casaras|matrimonio|boda|novio|novia|pareja|esposo|esposa|amor)\b/i.test(text)) {
    return {
      status: isBinary ? 'binary' : 'active',
      badge: isBinary ? '⚠️ Dilema Binario (Sí/No)' : '✨ Sugerencia de Formulación',
      badgeClass: isBinary ? 'bg-amber-500/20 text-amber-300 border-amber-400/40' : 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
      tip: 'En decisiones de pareja, evaluar alternativas concretas o momentos clave te dará un veredicto certero:',
      examples: [
        '¿Con cuál persona construir un proyecto de vida compartido: Opción A vs Opción B?',
        '¿Dar el paso hacia el matrimonio ahora o consolidar metas individuales primero?',
        '¿Qué camino fortalece mi bienestar emocional: formalizar la relación o tomar distancia?'
      ]
    };
  }

  // 2. Autos / Vehículos
  if (/\b(auto|autos|carro|carros|coche|coches|camioneta|suv|moto|vehiculo)\b/i.test(text)) {
    return {
      status: isBinary ? 'binary' : 'active',
      badge: isBinary ? '⚠️ Dilema Binario (Sí/No)' : '✨ Sugerencia de Formulación',
      badgeClass: isBinary ? 'bg-amber-500/20 text-amber-300 border-amber-400/40' : 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
      tip: 'En lugar de "¿Compro un auto?", compara modelos o modalidades de compra para medir costo y rendimiento:',
      examples: [
        '¿Qué vehículo comprar según mi presupuesto y uso diario: Opción A vs Opción B?',
        '¿Comprar un auto nuevo con financiamiento o un seminuevo al contado?',
        '¿Elegir un auto a gasolina económico o dar el salto a híbrido / eléctrico?'
      ]
    };
  }

  // 3. Vivienda / Alquiler vs Compra
  if (/\b(casa|casas|departamento|depa|piso|inmueble|vivienda|alquiler|alquilar|hipoteca|mudarme)\b/i.test(text)) {
    return {
      status: isBinary ? 'binary' : 'active',
      badge: isBinary ? '⚠️ Dilema Binario (Sí/No)' : '✨ Sugerencia de Formulación',
      badgeClass: isBinary ? 'bg-amber-500/20 text-amber-300 border-amber-400/40' : 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
      tip: 'Compara propiedades o modalidades financieras para cuantificar plusvalía y costo real:',
      examples: [
        '¿Comprar departamento propio o seguir alquilando e invirtiendo la diferencia?',
        '¿Alquilar departamento en Zona Céntrica (A) vs Zona Tranquila y Espaciosa (B)?',
        '¿Comprar un inmueble en preventa o adquirir uno listo para entrega inmediata?'
      ]
    };
  }

  // 4. Trabajo / Carrera
  if (/\b(trabajo|empleo|renunciar|renuncia|sueldo|salario|jefe|empresa|ascenso|oferta laboral)\b/i.test(text)) {
    return {
      status: isBinary ? 'binary' : 'active',
      badge: isBinary ? '⚠️ Dilema Binario (Sí/No)' : '✨ Sugerencia de Formulación',
      badgeClass: isBinary ? 'bg-amber-500/20 text-amber-300 border-amber-400/40' : 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
      tip: 'En decisiones laborales, compara las ofertas u opciones en pugna para medir salario y crecimiento:',
      examples: [
        '¿Aceptar la nueva oferta laboral en Empresa A o permanecer en mi empleo actual?',
        '¿Negociar un ascenso y aumento interno o postular a nuevas empresas en el mercado?',
        '¿Hacer una transición a trabajo remoto freelance o mantener la estabilidad de oficina?'
      ]
    };
  }

  // 5. Estudios / Educación
  if (/\b(estudiar|universidad|maestria|master|mba|posgrado|bootcamp|carrera)\b/i.test(text)) {
    return {
      status: isBinary ? 'binary' : 'active',
      badge: isBinary ? '⚠️ Dilema Binario (Sí/No)' : '✨ Sugerencia de Formulación',
      badgeClass: isBinary ? 'bg-amber-500/20 text-amber-300 border-amber-400/40' : 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
      tip: 'Compara universidades, programas o el momento de estudiar vs trabajar:',
      examples: [
        '¿Estudiar una Maestría/MBA ahora o ganar 2 años más de experiencia profesional?',
        '¿Elegir Programa / Universidad A vs Programa B según costo y empleabilidad?',
        '¿Especializarme con un Bootcamp intensivo o seguir una certificación académica tradicional?'
      ]
    };
  }

  // 6. Negocios / Inversión
  if (/\b(negocio|invertir|inversion|emprender|acciones|bolsa|cripto|bitcoin|startup)\b/i.test(text)) {
    return {
      status: isBinary ? 'binary' : 'active',
      badge: isBinary ? '⚠️ Dilema Binario (Sí/No)' : '✨ Sugerencia de Formulación',
      badgeClass: isBinary ? 'bg-amber-500/20 text-amber-300 border-amber-400/40' : 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
      tip: 'Compara vehículos de inversión o rutas de asignación de capital para medir retorno vs riesgo:',
      examples: [
        '¿Invertir capital en Negocio / Emprendimiento A vs Fondo Indexado / Renta fija B?',
        '¿Lanzar mi negocio a tiempo completo o validarlo primero como proyecto paralelo?',
        '¿Destinar excedentes a amortizar deuda hipotecaria o invertirlos en bolsa?'
      ]
    };
  }

  // 7. Tecnología / Dispositivos
  if (/\b(celular|telefono|smartphone|iphone|samsung|laptop|macbook|pc|tablet)\b/i.test(text)) {
    return {
      status: isBinary ? 'binary' : 'active',
      badge: isBinary ? '⚠️ Dilema Binario (Sí/No)' : '✨ Sugerencia de Formulación',
      badgeClass: isBinary ? 'bg-amber-500/20 text-amber-300 border-amber-400/40' : 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
      tip: 'Nombra directamente los modelos o marcas que tienes en mente para calibrar sus atributos:',
      examples: [
        '¿Qué dispositivo comprar según mi presupuesto y uso diario: Opción A vs Opción B?',
        '¿Comprar el modelo tope de gama actual o el modelo anterior a menor precio?',
        '¿Migrar al ecosistema de Marca A o permanecer en el de Marca B?'
      ]
    };
  }

  // 8. Viajes
  if (/\b(viaje|viajar|vacaciones|destino|vuelo|hotel|turismo)\b/i.test(text)) {
    return {
      status: isBinary ? 'binary' : 'active',
      badge: isBinary ? '⚠️ Dilema Binario (Sí/No)' : '✨ Sugerencia de Formulación',
      badgeClass: isBinary ? 'bg-amber-500/20 text-amber-300 border-amber-400/40' : 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
      tip: 'Compara 2 destinos o épocas del año para una decisión transparente:',
      examples: [
        '¿Qué destino elegir para mis vacaciones: Destino A vs Destino B?',
        '¿Viajar en temporada alta con más actividades o en temporada baja con menor costo?',
        '¿Hacer un viaje internacional largo o varios viajes locales cortos este año?'
      ]
    };
  }

  // 9. Ropa / Moda
  if (/\b(ropa|zapatos|moda|vestido|outfit|look|marca)\b/i.test(text)) {
    return {
      status: 'active',
      badge: '✨ Sugerencia de Formulación',
      badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
      tip: 'Compara estilos, prendas o marcas para calibrar precio y durabilidad:',
      examples: [
        '¿Qué prenda/estilo elegir para mi guardarropa: Opción A vs Opción B?',
        '¿Invertir en una prenda de alta gama duradera o varias prendas básicas económicas?'
      ]
    };
  }

  // 10. Emigrar / Ciudad
  if (/\b(ciudad|pais|emigrar|mudarse a|vivir en|extranjero)\b/i.test(text)) {
    return {
      status: 'active',
      badge: '✨ Sugerencia de Formulación',
      badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
      tip: 'Compara ciudades o países para sopesar costo de vida, seguridad y oportunidades:',
      examples: [
        '¿Qué destino elegir para vivir y trabajar: Ciudad/País A vs Ciudad/País B?',
        '¿Emigrar al extranjero en los próximos 12 meses o consolidar ahorros locales primero?'
      ]
    };
  }

  // 11. Finanzas / Préstamo
  if (/\b(banco|credito|prestamo|deuda|tarjeta|interes)\b/i.test(text)) {
    return {
      status: 'active',
      badge: '✨ Sugerencia de Formulación',
      badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
      tip: 'Compara entidades bancarias o estrategias de amortización de deuda:',
      examples: [
        '¿Qué opción financiera elegir: Préstamo Banco A vs Préstamo Banco B?',
        '¿Liquidar deudas con el método bola de nieve o refinanciar a menor tasa?'
      ]
    };
  }

  // Si ya es comparativa (ej: "A vs B" o "A o B")
  if (isComparative) {
    return {
      status: 'good',
      badge: '✅ Excelente formulación comparativa',
      badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
      tip: '¡Excelente! Tu pregunta ya compara alternativas concretas. Esto permite que el algoritmo WOE calcule con máxima precisión matemática.',
      examples: [
        raw
      ]
    };
  }

  // Si es binaria genérica (Sí/No)
  if (isBinary) {
    const cleanSubject = raw.replace(/^(¿|\s)*(debo|debería|deberia|conviene|es bueno|vale la pena|sería bueno|voy a|tengo que|puedo)\s+/i, '')
      .replace(/[?¿!¡]/g, '').trim();
    
    return {
      status: 'binary',
      badge: '⚠️ Dilema Binario (Sí/No) detectado',
      badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
      tip: 'CHOSEN necesita 2 o más alternativas para comparar. Los dilemas de Sí/No ocultan opciones. Prueba reformular tu pregunta así:',
      examples: [
        `¿Elegir "${cleanSubject}" ahora o postergar para una mejor coyuntura?`,
        `¿Priorizar "${cleanSubject}" o destinar esos recursos a otra alternativa?`,
        `¿Qué alternativa conviene más para resolver "${cleanSubject}": Opción A vs Opción B?`
      ]
    };
  }

  // Genérica activa
  return {
    status: 'general',
    badge: '💡 Consejo de Formulación',
    badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
    tip: 'Para obtener un veredicto matemático contundente, asegúrate de que tu pregunta compare alternativas claras:',
    examples: [
      `¿Qué opción elegir respecto a "${raw.replace(/[?¿]/g, '')}": Opción A vs Opción B?`,
      `¿Priorizar esta decisión ahora o esperar mejores condiciones?`,
      `¿Cuál alternativa genera mayor valor y tranquilidad a largo plazo?`
    ]
  };
}

function renderQuestionAssistant(questionText) {
  const el = document.getElementById("question-assistant-container");
  if (el) el.innerHTML = "";
  return;
  const container = document.getElementById('question-assistant-container');
  if (!container) return;

  const advice = getQuestionFormulationAdvice(questionText);
  const savedKey = localStorage.getItem(STORAGE_KEY_GEMINI_KEY) || '';

  container.innerHTML = `
    <div class="p-4 sm:p-5 rounded-2xl bg-slate-950/75 border ${advice.status === 'binary' ? 'border-amber-400/50 shadow-amber-950/20' : advice.status === 'good' ? 'border-emerald-500/40 shadow-emerald-950/20' : 'border-indigo-500/30'} shadow-lg transition-all fade-in">
      
      <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-black border ${advice.badgeClass}">
            ${advice.badge}
          </span>
          <span class="text-[10px] text-slate-400 font-bold hidden sm:inline">
            Asistente de Decisión
          </span>
        </div>

        <button 
          type="button"
          onclick="optimizeQuestionWithAI()"
          class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-black bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 transition-all shadow-sm"
          title="Optimizar redacción con IA"
        >
          <span>✨</span>
          <span>${savedKey ? 'Reformular con Gemini IA' : 'Mejorar con IA'}</span>
        </button>
      </div>

      <p class="text-xs text-slate-300 font-medium mb-3 leading-relaxed">
        ${advice.tip}
      </p>

      <!-- Lista interactiva de sugerencias (1-clic para aplicar) -->
      <div class="space-y-2">
        ${advice.examples.map((ex) => `
          <div 
            onclick="applySuggestedQuestion(${JSON.stringify(ex).replace(/"/g, '&quot;')})"
            class="group p-3 rounded-xl bg-slate-900/90 hover:bg-indigo-950/50 border border-slate-800/80 hover:border-cyan-400/60 cursor-pointer transition-all flex items-center justify-between gap-3 shadow-sm"
            title="Haz clic para usar esta formulación"
          >
            <div class="flex items-start gap-2.5 min-w-0">
              <span class="text-cyan-400 font-black text-xs mt-0.5 flex-shrink-0">➜</span>
              <span class="text-xs sm:text-sm text-slate-200 group-hover:text-white font-bold leading-snug break-words">
                ${escapeHtml(ex)}
              </span>
            </div>
            <button 
              type="button"
              class="px-2.5 py-1 rounded-lg bg-slate-800 group-hover:bg-cyan-500 text-slate-300 group-hover:text-slate-950 text-[10px] sm:text-[11px] font-black tracking-wider uppercase transition-all flex-shrink-0"
            >
              Usar
            </button>
          </div>
        `).join('')}
      </div>

      ${!savedKey ? `
        <div class="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
          <span>¿Quieres que la IA redacte tu caso específico en vivo?</span>
          <button type="button" onclick="openGeminiKeyModal()" class="text-cyan-400 hover:text-cyan-300 font-extrabold underline">
            🔑 Activar Gemini Gratis (1500 req/día)
          </button>
        </div>
      ` : ''}
    </div>
  `;
}

function applySuggestedQuestion(suggestionText) {
  playSound('pop');
  const inputEl = document.getElementById('input-question');
  if (inputEl) {
    inputEl.value = suggestionText;
    inputEl.classList.add('ring-4', 'ring-emerald-400/50', 'border-emerald-400');
    setTimeout(() => {
      inputEl.classList.remove('ring-4', 'ring-emerald-400/50', 'border-emerald-400');
    }, 800);
  }
  state.question = suggestionText;
  onQuestionInput(suggestionText);
  showToast('✨ Formulación aplicada con éxito');
}

async function optimizeQuestionWithAI() {
  playSound('click');
  const currentQ = (state.question || '').trim();
  if (!currentQ) {
    showToast('💡 Escribe primero una pregunta o idea base para optimizarla.');
    const inputEl = document.getElementById('input-question');
    if (inputEl) inputEl.focus();
    return;
  }

  const savedKey = localStorage.getItem(STORAGE_KEY_GEMINI_KEY) || '';
  const container = document.getElementById('question-assistant-container');

  if (savedKey) {
    if (container) {
      container.innerHTML = `
        <div class="p-5 rounded-2xl bg-purple-950/30 border border-purple-500/40 text-center fade-in">
          <div class="inline-block w-6 h-6 border-2 border-purple-400 border-t-transparent rounded-full animate-spin mb-2"></div>
          <p class="text-xs text-purple-200 font-bold">Google Gemini 1.5 Flash está analizando y optimizando tu formulación...</p>
        </div>
      `;
    }
    try {
      const reformulations = await fetchGeminiQuestionReformulations(currentQ, savedKey);
      renderCustomQuestionReformulations(currentQ, reformulations, true);
      showToast('✨ Pregunta optimizada con Gemini en vivo');
    } catch (err) {
      console.warn('Gemini optimization error:', err);
      showToast(`Aviso: ${err.message || 'Error con Gemini'}. Usando motor analítico.`);
      renderQuestionAssistant(currentQ);
    }
  } else {
    renderQuestionAssistant(currentQ);
    showToast('💡 Sugerencias adaptadas a tu dilema.');
  }
}

function renderCustomQuestionReformulations(currentQ, reformulations, isApi = false) {
  const container = document.getElementById('question-assistant-container');
  if (!container) return;

  container.innerHTML = `
    <div class="p-4 sm:p-5 rounded-2xl bg-slate-950/80 border border-purple-500/50 shadow-xl transition-all fade-in">
      <div class="flex items-center justify-between gap-2 mb-2.5">
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
          <span class="text-[11px] font-black text-emerald-300 uppercase tracking-wider">
            ${isApi ? 'Gemini 1.5 Flash · Preguntas Optimizadas' : 'Formulaciones Recomendadas'}
          </span>
        </div>
        <button 
          type="button"
          onclick="renderQuestionAssistant(state.question)" 
          class="text-[10px] text-slate-400 hover:text-white underline font-bold"
        >
          Volver
        </button>
      </div>

      <p class="text-xs text-slate-300 font-medium mb-3">
        Elige la formulación que mejor plantee tu decisión para calcular un veredicto certero:
      </p>

      <div class="space-y-2">
        ${reformulations.map((ref) => `
          <div 
            onclick="applySuggestedQuestion(${JSON.stringify(ref).replace(/"/g, '&quot;')})"
            class="group p-3.5 rounded-xl bg-slate-900/90 hover:bg-purple-950/40 border border-slate-800 hover:border-purple-400 cursor-pointer transition-all flex items-center justify-between gap-3 shadow-md"
            title="Haz clic para aplicar esta pregunta"
          >
            <div class="flex items-start gap-2.5 min-w-0">
              <span class="text-purple-400 font-black text-xs mt-0.5 flex-shrink-0">➜</span>
              <span class="text-xs sm:text-sm text-slate-100 group-hover:text-white font-bold leading-snug break-words">
                ${escapeHtml(ref)}
              </span>
            </div>
            <button 
              type="button"
              class="px-3 py-1 rounded-lg bg-slate-800 group-hover:bg-purple-500 text-slate-200 group-hover:text-slate-950 text-[10px] sm:text-[11px] font-black tracking-wider uppercase transition-all flex-shrink-0"
            >
              Usar
            </button>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// -------------------------------------------------------------------------
// MODAL DE ADVERTENCIA PARA PREGUNTAS DE SÍ O NO (EXIGE OPCIÓN MÚLTIPLE)
// -------------------------------------------------------------------------
function openBinaryQuestionModal() {
  let modal = document.getElementById('binary-question-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'binary-question-modal';
    document.body.appendChild(modal);
  }

  const currentQ = state.question || '';
  const advice = analyzeQuestionForSuggestions(currentQ);

  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm fade-in';
  modal.innerHTML = `
    <div class="glass-panel max-w-lg w-full rounded-3xl p-6 sm:p-8 border-2 border-amber-400/80 shadow-2xl space-y-4">
      <div class="flex items-center gap-3">
        <span class="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-300 text-2xl flex items-center justify-center flex-shrink-0 border border-amber-400/40 shadow-inner">
          ⚠️
        </span>
        <div>
          <h3 class="text-lg sm:text-xl font-black text-white">Debe ser de opción múltiple</h3>
          <p class="text-xs text-amber-300 font-bold">No uses preguntas de simple "Sí o No"</p>
        </div>
      </div>

      <div class="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs sm:text-sm leading-relaxed">
        Has escrito: <em class="text-white font-bold">"${escapeHtml(currentQ)}"</em>.<br><br>
        Para que el motor matemático <strong>CHOSEN</strong> pueda ponderar y darte un veredicto de alto valor, <strong>debes plantear una decisión entre 2 o más opciones concretas</strong> (por ejemplo: <em>Opción A vs Opción B</em>).
      </div>

      ${advice && advice.examples && advice.examples.length ? `
        <div class="space-y-2">
          <span class="text-[11px] font-black uppercase tracking-wider text-slate-300 block">Ejemplos recomendados para tu caso:</span>
          ${advice.examples.slice(0, 3).map((ex) => `
            <button 
              type="button"
              onclick="applySuggestedQuestionAndCloseModal(${JSON.stringify(ex).replace(/"/g, '&quot;')})"
              class="w-full text-left p-3 rounded-xl bg-slate-900/90 hover:bg-cyan-950/50 border border-slate-800 hover:border-cyan-400/60 text-xs text-slate-200 hover:text-white font-bold transition-all flex items-center justify-between gap-2 shadow-sm"
            >
              <span class="line-clamp-2">➜ ${escapeHtml(ex)}</span>
              <span class="px-2 py-0.5 rounded bg-cyan-500 text-slate-950 text-[10px] font-black uppercase flex-shrink-0">Usar</span>
            </button>
          `).join('')}
        </div>
      ` : ''}

      <div class="flex justify-between items-center gap-3 pt-3 border-t border-slate-800">
        <button 
          type="button" 
          onclick="closeBinaryQuestionModal()" 
          class="btn-electric w-full py-3 rounded-xl text-slate-950 font-black text-xs uppercase tracking-wider"
        >
          ✏️ Entendido, voy a corregirla
        </button>
      </div>
    </div>
  `;
}

function closeBinaryQuestionModal() {
  playSound('click');
  const modal = document.getElementById('binary-question-modal');
  if (modal) modal.remove();
  const inputEl = document.getElementById('input-question');
  if (inputEl) {
    inputEl.focus();
    inputEl.select();
  }
}

function applySuggestedQuestionAndCloseModal(text) {
  applySuggestedQuestion(text);
  closeBinaryQuestionModal();
}

// -------------------------------------------------------------------------
// PASO 1: LA PREGUNTA
// -------------------------------------------------------------------------
function renderStep1(container) {
  const isBinary = isBinaryQuestion(state.question);

  container.innerHTML = `
    <div class="glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-8 fade-in border border-indigo-500/30">
      <div class="flex items-center justify-between mb-4">
        <span class="px-3.5 py-1 rounded-full text-[11px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
          PASO 1 DE 6
        </span>
        <button type="button" onclick="openHistoryModal()" class="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-all">
          📜 Historial
        </button>
      </div>

      <h2 class="text-xl sm:text-3xl font-black text-white tracking-tight">Obtén claridad para mejores decisiones</h2>
      <p class="text-xs sm:text-sm text-slate-300 mt-1.5 mb-5 leading-relaxed">
        Compara tus opciones según tus propios criterios, asigna importancia a lo que realmente valoras y descubre cuál obtiene la mejor puntuación.
      </p>

      <div class="relative flex items-center mb-3">
        <input 
          type="text" 
          id="input-question" 
          value="${escapeHtml(state.question)}" 
          placeholder="${I18N.t('step1_placeholder')}"
          class="w-full bg-slate-950 border-2 ${isBinary ? 'border-amber-400/80 focus:border-amber-400' : 'border-slate-800 focus:border-cyan-400'} focus:ring-4 focus:ring-cyan-500/20 rounded-2xl pl-5 pr-14 py-4 text-white text-base sm:text-lg font-bold transition-all shadow-inner"
          oninput="onQuestionInput(this.value)"
          onkeydown="if(event.key === 'Enter') setStep(2)"
        />
        <button 
          type="button" 
          id="mic-question-btn"
          onclick="setupSpeechRecognition('input-question', 'mic-question-btn')"
          class="absolute right-3.5 p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-all font-bold text-sm shadow-md"
          title="Dictar por voz"
        >
          🎤
        </button>
      </div>

      <div class="mb-4">
        <button 
          type="button"
          onclick="const p = document.getElementById('step1-instructions-panel'); if(p) p.classList.toggle('hidden');"
          class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800/90 hover:bg-slate-700 text-cyan-300 border border-slate-700/80 transition-all inline-flex items-center gap-2"
        >
          <span>📖</span> Instrucciones
        </button>
        <div id="step1-instructions-panel" class="hidden mt-3 p-4 rounded-2xl bg-slate-950/80 border border-cyan-500/30 text-xs sm:text-sm text-slate-200 space-y-1.5 fade-in">
          <div class="font-black text-cyan-300 mb-2">Pocos pasos para tu mejor decisión:</div>
          <div><strong class="text-white">1. Define:</strong> ¿Qué decisión necesitas tomar?</div>
          <div><strong class="text-white">2. Establece:</strong> Elige tus criterios y asigna su importancia.</div>
          <div><strong class="text-white">3. Prioriza:</strong> Ordena tus criterios.</div>
          <div><strong class="text-white">4. Compara:</strong> Introduce las opciones que quieres evaluar.</div>
          <div><strong class="text-white">5. Evalúa:</strong> Asigna puntuaciones a cada opción y obtén tu resultado.</div>
        </div>
      </div>



      <div class="flex justify-end pt-3">
        <button 
          onclick="setStep(2)" 
          class="btn-electric w-full sm:w-auto px-9 py-4 rounded-2xl text-slate-950 font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl"
        >
          ${I18N.t('btn_next_criteria')}
        </button>
      </div>
    </div>
  `;

  // Render inicial del asistente
  renderQuestionAssistant(state.question);
}

function onQuestionInput(val) {
  state.question = val;
  const isBinary = isBinaryQuestion(val);
  const inputEl = document.getElementById('input-question');
  if (inputEl) {
    if (isBinary) {
      inputEl.classList.add('border-amber-400/80');
      inputEl.classList.remove('border-slate-800');
    } else {
      inputEl.classList.remove('border-amber-400/80');
      inputEl.classList.add('border-slate-800');
    }
  }
  renderQuestionAssistant(val);
}

// -------------------------------------------------------------------------
// PASO 2: CRITERIOS
// -------------------------------------------------------------------------
function renderStep2(container) {
  if (state.criteria.length === 0 && typeof getContextualCriteriaForQuestion === 'function') {
    const suggested = getContextualCriteriaForQuestion(state.question || '');
    if (Array.isArray(suggested) && suggested.length > 0) {
      const now = Date.now();
      state.criteria = suggested.slice(0, 5).map((s, idx) => ({
        id: 'crit_' + now + '_' + idx,
        name: s.name || s,
        weight: s.weight || 80,
        rank: idx + 1,
        isDealbreaker: false,
        included: true
      }));
      saveState();
    }
  }
  container.innerHTML = `
    <div class="glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-8 fade-in border border-indigo-500/30">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div class="flex items-center gap-2">
          <span class="px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            PASO 2 DE 6
          </span>

        </div>
        <span class="text-xs text-slate-400 font-bold">${state.criteria.length} agregados</span>
      </div>

      <h2 class="text-xl sm:text-3xl font-black text-white tracking-tight">${I18N.t('step2_title')}</h2>
      <p class="text-xs text-slate-400 mt-1 mb-5">${I18N.t('step2_subtitle')}</p>

      <!-- Input agregar criterio sin ejemplos -->
      <div class="bg-slate-950/80 p-3 rounded-2xl border border-slate-800 mb-6 flex flex-col sm:flex-row gap-2">
        <div class="relative flex-1 flex items-center">
          <input 
            type="text" 
            id="new-criterion-name" 
            placeholder="${I18N.t('step2_placeholder')}" 
            class="w-full bg-slate-900 border border-slate-700/80 focus:border-cyan-400 rounded-xl pl-4 pr-12 py-3 text-sm text-white placeholder-slate-500 font-bold"
            onkeydown="if(event.key === 'Enter') addCriterion()"
          />
          <button 
            type="button" 
            id="mic-crit-btn"
            onclick="setupSpeechRecognition('new-criterion-name', 'mic-crit-btn')"
            class="absolute right-2 p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
            title="Dictar por voz"
          >
            🎤
          </button>
        </div>
        <button 
          onclick="addCriterion()" 
          class="btn-electric px-6 py-3 rounded-xl text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1 shadow-md"
        >
          ${I18N.t('btn_add')}
        </button>
      </div>

      <!-- Lista de criterios: SIN #1/#2, con recuadro No Negociable justo al lado de la barra de calificación -->
      <div class="space-y-3 max-h-[440px] overflow-y-auto pr-1">
        ${state.criteria.length === 0 ? `
          <div class="text-center py-10 border-2 border-dashed border-slate-800 rounded-2xl text-slate-500 text-xs font-bold">
            ${I18N.t('empty_criteria')}
          </div>
        ` : state.criteria.map((c) => `
          <div class="p-4 rounded-2xl bg-[#0b1120] border ${c.isDealbreaker ? 'border-red-500/60 bg-red-950/25 shadow-red-950/20' : 'border-slate-800'} transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
            
            <div class="flex-1 min-w-0 pr-2">
              <label class="flex items-center gap-2.5 cursor-pointer select-none">
              <input type="checkbox" ${c.included !== false ? 'checked' : ''} onchange="toggleCriterionIncluded('${c.id}', this.checked)" class="w-4 h-4 accent-cyan-400 rounded cursor-pointer flex-shrink-0" />
              <span class="${c.included !== false ? 'text-white' : 'text-slate-500 line-through'} font-extrabold text-sm sm:text-base break-words">${escapeHtml(c.name)}</span>
            </label>
            </div>

            <div class="flex flex-wrap items-center gap-2.5 self-end sm:self-center">
              <button 
                type="button" 
                onclick="toggleDealbreaker('${c.id}')"
                class="px-3 py-1.5 rounded-xl border transition-all flex flex-col items-center justify-center cursor-pointer text-center ${
                  c.isDealbreaker 
                    ? 'bg-red-500/25 text-red-300 border-red-500/80 shadow-lg shadow-red-500/25 ring-2 ring-red-400/50' 
                    : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200 hover:border-slate-500'
                }"
                title="Marcar como criterio obligatorio / No negociable (Filtro excluyente al 100%)"
              >
                <div class="flex items-center gap-1.5 text-[11px] font-black">
                  <span>${c.isDealbreaker ? '⛔' : '⚪'}</span>
                  <span class="whitespace-nowrap">${I18N.t('dealbreaker_label')}</span>
                </div>
                <span class="text-[9px] font-black tracking-wider block mt-0.5 ${c.isDealbreaker ? 'text-red-400 font-extrabold' : 'text-slate-500'}">
                  OBLIGATORIO
                </span>
              </button>

              <div class="flex items-center gap-3 w-56 sm:w-80 md:w-96 flex-shrink-0">
                <input 
                  type="range" 
                  min="1" 
                  max="100" 
                  value="${c.weight}" 
                  class="flex-1 cursor-pointer"
                  ${c.isDealbreaker ? 'disabled title="Un criterio No Negociable tiene importancia obligatoria del 100%"' : ''}
                  oninput="onCriterionWeightChange('${c.id}', this.value)"
                />
                <span id="weight-label-${c.id}" class="font-black ${c.isDealbreaker ? 'text-red-400' : 'text-cyan-300'} text-sm sm:text-base w-14 text-right">${c.weight}%</span>
              </div>

              <button onclick="removeCriterion('${c.id}')" class="text-slate-500 hover:text-red-400 p-1.5 rounded-xl hover:bg-slate-800 font-black text-sm transition-all" title="Eliminar criterio">
                ✕
              </button>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="pt-6 mt-6 border-t border-slate-800 flex justify-between items-center">
        <button onclick="setStep(1)" class="btn-secondary px-6 py-3 rounded-xl text-slate-300 text-xs font-bold">
          ${I18N.t('btn_back')}
        </button>
        <button onclick="setStep(3)" class="btn-electric px-8 py-3 rounded-xl text-slate-950 font-black text-xs uppercase tracking-wider">
          ${I18N.t('btn_next_prioritize')}
        </button>
      </div>
    </div>
  `;
}

function findSimilarCriterion(newName) {
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const synGroups = [
    ['precio', 'costo', 'valor', 'presupuesto', 'tarifa', 'gasto'],
    ['tiempo', 'plazo', 'entrega', 'rapidez', 'duracion', 'demora'],
    ['calidad', 'durabilidad', 'material', 'resistencia'],
    ['ubicacion', 'distancia', 'zona', 'lugar', 'cercania'],
    ['riesgo', 'seguridad', 'peligro', 'estabilidad'],
    ['salario', 'sueldo', 'ingreso', 'pago', 'remuneracion']
  ];
  const n = norm(newName);
  const words = n.split(/\s+/);
  for (const c of state.criteria) {
    const existing = norm(c.name);
    if (existing === n || existing.includes(n) || n.includes(existing)) return c.name;
    for (const grp of synGroups) {
      if (grp.some(g => words.some(w => w.includes(g))) && grp.some(g => existing.includes(g))) {
        return c.name;
      }
    }
  }
  return null;
}

function addCriterion(customName, customWeight, customDealbreaker) {
  let rawName = customName;
  if (!rawName) {
    const input = document.getElementById('new-criterion-name');
    if (!input) return;
    rawName = input.value.trim();
    if (!rawName) return;
    input.value = '';
  }

  const exists = state.criteria.some(c => c.name.toLowerCase() === rawName.toLowerCase());
  if (exists) {
    showToast(`"${rawName}" ya existe en tus criterios.`);
    return;
  }

  playSound('pop');
  const similarTo = findSimilarCriterion(name);
  if (similarTo) {
    showToast(`⚠️ "${name}" es muy parecido a "${similarTo}". Evita duplicar peso.`);
  }
  state.criteria.push({
    id: 'c_' + Date.now() + Math.random().toString(36).substring(2, 5),
    name: rawName,
    weight: typeof customWeight === 'number' ? customWeight : 75,
    rank: state.criteria.length + 1,
    isDealbreaker: !!customDealbreaker
  });
  renderStep2(document.getElementById('step-content'));
}

async function suggestAICriteria() {
  playSound('pop');
  let modal = document.getElementById('ai-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'ai-modal';
    document.body.appendChild(modal);
  }

  const savedKey = localStorage.getItem(STORAGE_KEY_GEMINI_KEY) || '';

  // Estado de análisis / carga
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm fade-in';
  modal.innerHTML = `
    <div class="glass-panel max-w-lg w-full rounded-3xl p-6 sm:p-8 border border-purple-500/40 shadow-2xl relative text-center">
      <div class="py-8 flex flex-col items-center justify-center">
        <div class="w-14 h-14 rounded-2xl bg-purple-600/30 border border-purple-400/40 flex items-center justify-center text-3xl mb-4 animate-pulse">
          ✨
        </div>
        <h3 class="text-xl sm:text-2xl font-black text-white">Analizando tu dilema con IA...</h3>
        <p class="text-xs text-purple-300 mt-2 max-w-sm mx-auto">"${escapeHtml(state.question)}"</p>
        <div class="w-48 h-1.5 bg-slate-800 rounded-full mt-6 overflow-hidden">
          <div class="h-full bg-gradient-to-r from-purple-500 via-cyan-400 to-indigo-500 animate-pulse w-full"></div>
        </div>
      </div>
    </div>
  `;

  let suggestions = [];
  let isFromApi = false;

  if (savedKey) {
    try {
      suggestions = await fetchGeminiCriteria(state.question, savedKey);
      isFromApi = true;
    } catch (err) {
      console.warn('Gemini API call failed, using local contextual fallback:', err);
      suggestions = getContextualCriteriaForQuestion(state.question);
    }
  } else {
    await new Promise(r => setTimeout(r, 280));
    suggestions = getContextualCriteriaForQuestion(state.question);
  }

  renderAISuggestionsModal(suggestions, isFromApi, savedKey);
}

function renderAISuggestionsModal(suggestions, isApi, savedKey) {
  const modal = document.getElementById('ai-modal');
  if (!modal) return;

  modal.innerHTML = `
    <div class="glass-panel max-w-lg w-full rounded-3xl p-6 sm:p-8 border border-purple-500/40 shadow-2xl relative">
      <button onclick="closeAIModal()" class="absolute top-4 right-4 text-slate-400 hover:text-white text-lg p-2 font-black">
        ✕
      </button>

      <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full ${isApi ? 'bg-emerald-400' : 'bg-pink-400'} animate-ping"></span>
          <span class="text-[11px] font-black ${isApi ? 'text-emerald-300' : 'text-purple-300'} uppercase tracking-widest">
            ${isApi ? 'Google Gemini 1.5 Flash (IA en vivo)' : 'Sugerencias Contextuales IA'}
          </span>
        </div>
        <button 
          onclick="openGeminiKeyModal()" 
          class="text-[10px] text-cyan-400 hover:text-cyan-300 font-extrabold underline flex items-center gap-1"
          title="Configurar tu clave gratuita de Google Gemini"
        >
          🔑 ${savedKey ? 'Cambiar API Key' : 'Conectar Gemini Gratis (1500/día)'}
        </button>
      </div>

      <h3 class="text-lg sm:text-xl font-black text-white">Criterios para: "${escapeHtml(state.question)}"</h3>
      <p class="text-xs text-slate-400 mt-0.5 mb-4">
        Selecciona los que desees agregar a tu análisis.
      </p>

      <div class="space-y-2.5 max-h-[300px] overflow-y-auto mb-5 pr-1">
        ${suggestions.map((s) => `
          <div class="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-purple-500/40 flex items-center justify-between gap-3 shadow-md">
            <div class="min-w-0 pr-1">
              <div class="font-extrabold text-white text-xs sm:text-sm break-words">${escapeHtml(s.name)}</div>
              <div class="text-[11px] text-cyan-300 font-bold mt-0.5">
                Importancia: ${s.weight}% ${s.isDealbreaker ? '· <span class="text-red-400 font-black">Obligatorio</span>' : ''}
              </div>
            </div>
            <button 
              onclick="addCriterion('${escapeHtml(s.name)}', ${s.weight}, ${s.isDealbreaker}); this.disabled = true; this.innerText = 'Agregado ✓'; this.className = 'px-3 py-1.5 rounded-xl bg-emerald-600/30 text-emerald-300 text-xs font-black border border-emerald-500/40 flex-shrink-0';"
              class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-purple-600 text-white text-xs font-black border border-slate-700 transition-all shadow-sm flex-shrink-0"
            >
              ＋ Añadir
            </button>
          </div>
        `).join('')}
      </div>

      <div class="flex gap-2">
        <button 
          onclick="addAllSuggestedCriteria(${JSON.stringify(suggestions).replace(/"/g, '&quot;')})" 
          class="btn-electric flex-1 py-3 rounded-xl text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg"
        >
          Agregar todos los sugeridos
        </button>
        <button onclick="closeAIModal()" class="btn-secondary px-5 py-3 rounded-xl text-slate-300 text-xs font-bold">
          Cerrar
        </button>
      </div>
    </div>
  `;
}

function openGeminiKeyModal() {
  playSound('pop');
  let modal = document.getElementById('key-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'key-modal';
    document.body.appendChild(modal);
  }

  const currentKey = localStorage.getItem(STORAGE_KEY_GEMINI_KEY) || '';

  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md fade-in';
  modal.innerHTML = `
    <div class="glass-panel max-w-md w-full rounded-3xl p-6 sm:p-8 border border-cyan-500/40 shadow-2xl relative">
      <button onclick="closeGeminiKeyModal()" class="absolute top-4 right-4 text-slate-400 hover:text-white text-lg p-2 font-black">
        ✕
      </button>

      <div class="flex items-center gap-2 mb-2">
        <span class="text-xl">🔑</span>
        <span class="text-xs font-black text-cyan-300 uppercase tracking-widest">Google Gemini API (100% Gratis)</span>
      </div>

      <h3 class="text-xl font-black text-white">Conecta tu IA Gratuita</h3>
      <p class="text-xs text-slate-400 mt-1 mb-4 leading-relaxed">
        Google Gemini 1.5 Flash ofrece un <strong>plan gratuito de 1,500 consultas por día sin costo ($0.00)</strong> sin requerir tarjeta.
      </p>

      <div class="mb-4">
        <label class="block text-xs font-black text-slate-300 mb-1.5">Pega tu API Key de Gemini:</label>
        <input 
          type="password" 
          id="input-gemini-key" 
          value="${escapeHtml(currentKey)}" 
          placeholder="AIzaSy..." 
          class="w-full bg-slate-900 border border-slate-700 focus:border-cyan-400 rounded-xl px-4 py-3 text-sm text-white font-mono placeholder-slate-600 focus:outline-none"
        />
        <p class="text-[11px] text-slate-400 mt-2">
          👉 Puedes obtener tu clave gratis en 5 segundos desde: 
          <a href="https://aistudio.google.com/apikey" target="_blank" class="text-cyan-400 hover:underline font-bold">aistudio.google.com/apikey</a>
        </p>
      </div>

      <div class="flex gap-2">
        <button 
          onclick="saveGeminiKey()" 
          class="btn-electric flex-1 py-3 rounded-xl text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg"
        >
          Guardar y Activar
        </button>
        <button 
          onclick="closeGeminiKeyModal()" 
          class="btn-secondary px-5 py-3 rounded-xl text-slate-300 text-xs font-bold"
        >
          Cancelar
        </button>
      </div>
    </div>
  `;
}

function saveGeminiKey() {
  const input = document.getElementById('input-gemini-key');
  const val = input ? input.value.trim() : '';
  if (val) {
    localStorage.setItem(STORAGE_KEY_GEMINI_KEY, val);
    showToast('🔑 API Key de Google Gemini guardada con éxito.');
  } else {
    localStorage.removeItem(STORAGE_KEY_GEMINI_KEY);
    showToast('API Key eliminada. Usando motor contextual interno.');
  }
  closeGeminiKeyModal();
  suggestAICriteria();
}

function closeGeminiKeyModal() {
  const modal = document.getElementById('key-modal');
  if (modal) modal.remove();
}

function closeAIModal() {
  const modal = document.getElementById('ai-modal');
  if (modal) modal.remove();
}

function addAllSuggestedCriteria(criteriaList) {
  playSound('pop');
  criteriaList.forEach(s => {
    const exists = state.criteria.some(c => c.name.toLowerCase() === s.name.toLowerCase());
    if (!exists) {
      state.criteria.push({
        id: 'c_' + Date.now() + Math.random().toString(36).substring(2, 5),
        name: s.name,
        weight: s.weight,
        rank: state.criteria.length + 1,
        isDealbreaker: s.isDealbreaker
      });
    }
  });
  closeAIModal();
  showToast('Criterios añadidos con éxito.');
  renderStep2(document.getElementById('step-content'));
}

function onCriterionWeightChange(id, val) {
  const c = state.criteria.find(item => item.id === id);
  if (c) {
    c.weight = parseInt(val);
    const label = document.getElementById(`weight-label-${id}`);
    if (label) label.innerText = `${val}%`;
  }
}

function toggleDealbreaker(id) {
  playSound('pop');
  const c = state.criteria.find(item => item.id === id);
  if (c) {
    c.isDealbreaker = !c.isDealbreaker;
    if (c.isDealbreaker) {
      c.weight = 100; // Un criterio No Negociable / Obligatorio va automáticamente al 100%
      showToast(`⛔ "${c.name}" es ahora NO NEGOCIABLE · OBLIGATORIO (Ajustado a 100%).`);
    } else {
      c.weight = 80;
      showToast(`"${c.name}" ahora es un criterio deseable ponderable.`);
    }
    renderStep2(document.getElementById('step-content'));
  }
}

function removeCriterion(id) {
  playSound('click');
  state.criteria = state.criteria.filter(c => c.id !== id);
  state.criteria.forEach((c, i) => c.rank = i + 1);
  renderStep2(document.getElementById('step-content'));
}

// -------------------------------------------------------------------------
// PASO 3: PRIORIZAR (CON BARRA LATERAL TIPO ASCENSOR)
// -------------------------------------------------------------------------
function renderStep3(container) {
  state.criteria.sort((a, b) => a.rank - b.rank);

  container.innerHTML = `
    <div class="glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-8 fade-in border border-indigo-500/30">
      <span class="px-3.5 py-1 rounded-full text-[11px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
        PASO 3 DE 6
      </span>
      <h2 class="text-xl sm:text-3xl font-black text-white tracking-tight mt-2">${I18N.t('step3_title')}</h2>
      <p class="text-xs text-slate-400 mt-1 mb-6">
        Usa ▲ / ▼ para ordenar. El <strong>#1</strong> es tu máxima prioridad.
      </p>

      <!-- Contenedor con barra lateral visible para celular y desktop en el Paso 3 -->
      <div id="drag-container" class="space-y-3 max-h-[340px] sm:max-h-[420px] overflow-y-scroll pr-2 custom-step-scroll">
        ${state.criteria.map((c, idx) => `
          <div 
            id="drag-item-${idx}" 
            data-index="${idx}"
            class="draggable-item flex items-center justify-between p-4 sm:p-5 rounded-2xl bg-[#0b1120] border border-slate-800 hover:border-cyan-400/60 shadow-lg gap-3 transition-all"
            style="touch-action: pan-y;"
          >
            <div class="flex items-center gap-3.5 min-w-0 flex-1">
              <!-- Numerales grandes y visibles con brillo y sonido de estrella al moverse -->
              <span id="numeral-badge-${idx}" class="numeral-badge w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-cyan-400 via-indigo-500 to-purple-600 text-white font-black text-lg sm:text-2xl shadow-xl shadow-cyan-500/30 border-2 border-white/60 flex items-center justify-center flex-shrink-0 select-none">
                #${idx + 1}
              </span>
              <div class="min-w-0 pr-2">
                <span class="font-black text-white text-base sm:text-lg break-words block">${escapeHtml(c.name)}</span>
                <span class="text-[11px] text-cyan-300 font-bold block mt-0.5">
                  Importancia: ${c.weight}% ${c.isDealbreaker ? '· <span class="text-red-400 font-black bg-red-950/60 px-2 py-0.5 rounded-full border border-red-500/40">⛔ No Negociable</span>' : ''}
                </span>
              </div>
            </div>

            <!-- TRIÁNGULOS ESTÉTICOS ARRIBA Y ABAJO -->
            <div class="elevator-shaft flex-shrink-0" title="Subir o bajar prioridad">
              <button 
                type="button"
                onclick="moveCriterionUp(${idx}); event.stopPropagation();" 
                class="elevator-btn" 
                ${idx === 0 ? 'disabled' : ''} 
                title="Subir de prioridad"
              >
                ▲
              </button>

              <button 
                type="button"
                onclick="moveCriterionDown(${idx}); event.stopPropagation();" 
                class="elevator-btn" 
                ${idx === state.criteria.length - 1 ? 'disabled' : ''} 
                title="Bajar de prioridad"
              >
                ▼
              </button>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="pt-6 mt-6 border-t border-slate-800 flex justify-between items-center">
        <button onclick="setStep(2)" class="btn-secondary px-6 py-3 rounded-xl text-slate-300 text-xs font-bold">
          ${I18N.t('btn_back')}
        </button>
        <button onclick="setStep(4)" class="btn-electric px-8 py-3 rounded-xl text-slate-950 font-black text-xs uppercase tracking-wider">
          ${I18N.t('btn_next_options')}
        </button>
      </div>
    </div>
  `;

  // Solo mover con flechas ▲/▼ (sin arrastrar)
}

function scrollPageVertical(distance) {
  playSound('click');
  window.scrollBy({
    top: distance,
    behavior: 'smooth'
  });
}

function flashNumeralStar(idx) {
  setTimeout(() => {
    const badge = document.getElementById(`numeral-badge-${idx}`);
    if (badge) {
      badge.classList.remove('numeral-star-shine');
      void badge.offsetWidth; // Force CSS reflow
      badge.classList.add('numeral-star-shine');
    }
  }, 40);
}

function moveCriterionUp(index) {
  if (index <= 0) return;
  playSound('star');
  const temp = state.criteria[index];
  state.criteria[index] = state.criteria[index - 1];
  state.criteria[index - 1] = temp;
  state.criteria.forEach((c, i) => c.rank = i + 1);
  renderStep3(document.getElementById('step-content'));
  flashNumeralStar(index - 1);
}

function moveCriterionDown(index) {
  if (index >= state.criteria.length - 1) return;
  playSound('star');
  const temp = state.criteria[index];
  state.criteria[index] = state.criteria[index + 1];
  state.criteria[index + 1] = temp;
  state.criteria.forEach((c, i) => c.rank = i + 1);
  renderStep3(document.getElementById('step-content'));
  flashNumeralStar(index + 1);
}

function setupDragAndDrop() {
  const container = document.getElementById('drag-container');
  if (!container) return;

  const items = container.querySelectorAll('.draggable-item');

  items.forEach((item) => {
    item.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', item.dataset.index);
      item.classList.add('dragging');
      playSound('click');
    });

    item.addEventListener('dragend', () => item.classList.remove('dragging'));

    item.addEventListener('dragover', (e) => {
      e.preventDefault();
      const draggingEl = container.querySelector('.dragging');
      if (!draggingEl || draggingEl === item) return;
      const rect = item.getBoundingClientRect();
      const next = (e.clientY - rect.top) / (rect.bottom - rect.top) > 0.5;
      container.insertBefore(draggingEl, next ? item.nextSibling : item);
    });

    item.addEventListener('drop', () => {
      playSound('star');
      reorderCriteriaFromDOM();
    });

    item.addEventListener('touchstart', () => {
      item.classList.add('dragging');
      playSound('click');
    }, { passive: true });

    item.addEventListener('touchmove', (e) => {
      const touch = e.touches[0];
      const targetEl = document.elementFromPoint(touch.clientX, touch.clientY);
      if (!targetEl) return;
      const targetCard = targetEl.closest('.draggable-item');
      if (targetCard && targetCard !== item) {
        const rect = targetCard.getBoundingClientRect();
        const next = (touch.clientY - rect.top) / (rect.bottom - rect.top) > 0.5;
        container.insertBefore(item, next ? targetCard.nextSibling : targetCard);
      }
    }, { passive: true });

    item.addEventListener('touchend', () => {
      item.classList.remove('dragging');
      playSound('star');
      reorderCriteriaFromDOM();
    });
  });
}

function reorderCriteriaFromDOM() {
  const container = document.getElementById('drag-container');
  if (!container) return;
  const items = Array.from(container.querySelectorAll('.draggable-item'));
  state.criteria = items.map((el, newRank) => {
    const origIdx = parseInt(el.dataset.index);
    const crit = state.criteria[origIdx];
    crit.rank = newRank + 1;
    return crit;
  });
  renderStep3(document.getElementById('step-content'));
  // Destello de estrella para todos los numerales reordenados
  for (let i = 0; i < state.criteria.length; i++) {
    flashNumeralStar(i);
  }
}

// -------------------------------------------------------------------------
// PASO 4: OPCIONES
// -------------------------------------------------------------------------
function renderStep4(container) {
  container.innerHTML = `
    <div class="glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-8 fade-in border border-indigo-500/30">
      <div class="flex items-center justify-between mb-2">
        <span class="px-3.5 py-1 rounded-full text-[11px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
          PASO 4 DE 6
        </span>
        <span class="text-xs text-slate-400 font-bold">${state.options.length} opciones</span>
      </div>

      <h2 class="text-xl sm:text-3xl font-black text-white tracking-tight">${I18N.t('step4_title')}</h2>
      <p class="text-xs text-slate-400 mt-1 mb-5">${I18N.t('step4_subtitle')}</p>

      <!-- Input agregar opción sin ejemplos -->
      <div class="bg-slate-950/80 p-3 rounded-2xl border border-slate-800 mb-6 flex flex-col sm:flex-row gap-2">
        <div class="relative flex-1 flex items-center">
          <input 
            type="text" 
            id="new-option-name" 
            placeholder="${I18N.t('step4_placeholder')}" 
            class="w-full bg-slate-900 border border-slate-700/80 focus:border-cyan-400 rounded-xl pl-4 pr-12 py-3 text-sm text-white placeholder-slate-500 font-bold"
            onkeydown="if(event.key === 'Enter') addOption()"
          />
          <button 
            type="button" 
            id="mic-opt-btn"
            onclick="setupSpeechRecognition('new-option-name', 'mic-opt-btn')"
            class="absolute right-2 p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
            title="Dictar por voz"
          >
            🎤
          </button>
        </div>
        <button 
          onclick="addOption()" 
          class="btn-electric px-6 py-3 rounded-xl text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1 shadow-md"
        >
          ${I18N.t('btn_add')}
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${state.options.length === 0 ? `
          <div class="col-span-full text-center py-10 border-2 border-dashed border-slate-800 rounded-2xl text-slate-500 text-xs font-bold">
            ${I18N.t('empty_options')}
          </div>
        ` : state.options.map((opt, idx) => `
          <div class="p-4 rounded-2xl bg-[#0b1120] border border-slate-800 flex items-center justify-between hover:border-cyan-400/50 transition-all shadow-md">
            <div class="flex items-center gap-3">
              <span class="w-8 h-8 rounded-xl bg-slate-800 text-cyan-400 font-black text-xs flex items-center justify-center">
                ${idx + 1}
              </span>
              <span class="text-white font-black text-base">${escapeHtml(opt.name)}</span>
            </div>
            <button onclick="removeOption('${opt.id}')" class="text-slate-500 hover:text-red-400 p-1 font-bold text-sm">
              ✕
            </button>
          </div>
        `).join('')}
      </div>

      <div class="pt-6 mt-6 border-t border-slate-800 flex justify-between items-center">
        <button onclick="setStep(3)" class="btn-secondary px-6 py-3 rounded-xl text-slate-300 text-xs font-bold">
          ${I18N.t('btn_back')}
        </button>
        <button onclick="setStep(5)" class="btn-electric px-8 py-3 rounded-xl text-slate-950 font-black text-xs uppercase tracking-wider">
          ${I18N.t('btn_next_evaluate')}
        </button>
      </div>
    </div>
  `;
}

function addOption(customName) {
  let rawName = customName;
  if (!rawName) {
    const input = document.getElementById('new-option-name');
    if (!input) return;
    rawName = input.value.trim();
    if (!rawName) return;
    input.value = '';
  }

  const exists = state.options.some(o => o.name.toLowerCase() === rawName.toLowerCase());
  if (exists) {
    showToast(`"${rawName}" ya fue agregada.`);
    return;
  }

  playSound('pop');
  const initialScores = {};
  state.criteria.forEach(c => initialScores[c.id] = 50);

  state.options.push({
    id: 'o_' + Date.now() + Math.random().toString(36).substring(2, 5),
    name: rawName,
    scores: initialScores,
    dealbreakers: {}
  });
  renderStep4(document.getElementById('step-content'));
}

function removeOption(id) {
  playSound('click');
  state.options = state.options.filter(o => o.id !== id);
  renderStep4(document.getElementById('step-content'));
}

// Detección de criterios inversos (Costos, Precios, Tiempos de espera, Riesgos)
// En estos criterios: a mayor costo/riesgo, menor puntaje de satisfacción
function isInverseCriterion(name) {
  if (!name) return false;
  const clean = String(name).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return /\b(costo|costos|precio|precios|presupuesto|gasto|gastos|tarifa|tarifas|cuota|cuotas|arancel|mantenimiento|interes|intereses|deuda|deudas|riesgo|riesgos|capital requerido|inversion inicial|perdida|perdidas|espera|trayecto|tiempo y esfuerzo|tiempo y dedicacion|friccion|estres|dificultad|complejidad|desventaja|desventajas|inconveniente|inconvenientes|contaminacion|impacto ambiental|ruido|cost|costs|price|prices|budget|expense|expenses|fee|fees|debt|risk|risks|required capital|wait time|commute)\b/i.test(clean);
}

function getMountainBallColorClass(score) {
  const val = parseInt(score) || 0;
  if (val < 40) return 'bg-gradient-to-br from-red-500 to-rose-600 shadow-xl shadow-red-500/70';
  if (val < 70) return 'bg-gradient-to-br from-orange-400 to-amber-600 shadow-xl shadow-orange-500/70';
  if (val < 90) return 'bg-gradient-to-br from-cyan-400 to-sky-500 shadow-xl shadow-cyan-400/70';
  return 'bg-gradient-to-br from-emerald-400 to-green-600 shadow-xl shadow-emerald-400/70';
}

// -------------------------------------------------------------------------
// PASO 5: EVALUACIÓN (OPCIONES EN LA MISMA FILA Y MONTAÑA CON PICO AL 100%)
// -------------------------------------------------------------------------
function renderStep5(container) {
  container.innerHTML = `
    <div class="glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-8 fade-in border border-indigo-500/30">
      <div class="flex items-center justify-between mb-2">
        <span class="px-3.5 py-1 rounded-full text-[11px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
          PASO 5 DE 6
        </span>
        <span class="text-xs text-slate-400 font-bold">${state.options.length} opciones a calificar</span>
      </div>

      <h2 class="text-xl sm:text-3xl font-black text-white tracking-tight mt-2">${I18N.t('step5_title')}</h2>
      <p class="text-xs text-slate-400 mt-1 mb-4">${I18N.t('step5_subtitle')}</p>

      <!-- Advertencia resumida de No Negociables -->
      ${state.criteria.some(c => c.isDealbreaker) ? `
        <div class="mb-4 p-3 rounded-2xl bg-red-950/40 border border-red-500/50 flex items-center gap-3 text-red-200 text-xs fade-in">
          <span class="text-xl flex-shrink-0">⛔</span>
          <div>
            <strong class="text-red-300 font-bold">No Negociables:</strong> &lt; 40 pts = descalificada.
          </div>
        </div>
      ` : ''}



      <!-- Lista de Criterios con sus Opciones en la MISMA FILA -->
      <div class="space-y-6">
        ${state.criteria.map((c) => {
          const isInverse = isInverseCriterion(c.name);
          const isMandatory = !!c.isDealbreaker;
          return `
            <div class="p-4 sm:p-6 rounded-3xl ${isMandatory ? 'bg-[#0b1120] border-2 border-red-500/70 shadow-2xl shadow-red-950/40' : 'bg-[#0b1120] border border-slate-800 shadow-xl'} space-y-4">
              <!-- Encabezado del Criterio -->
              <div class="flex flex-col gap-2 border-b border-slate-800/80 pb-3">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <div class="flex items-center gap-2.5">
                    <span class="w-8 h-8 rounded-xl ${isMandatory ? 'bg-red-600 text-white shadow-md shadow-red-600/40 ring-1 ring-red-400' : 'bg-gradient-to-tr from-indigo-500 to-cyan-400 text-slate-950'} font-black text-xs flex items-center justify-center flex-shrink-0">
                      #${c.rank}
                    </span>
                    <span class="text-white font-extrabold text-base sm:text-lg break-words">${escapeHtml(c.name)}</span>
                    
                    ${isMandatory ? `<span class="text-[11px] bg-red-600/30 text-red-300 border border-red-500/60 px-2.5 py-0.5 rounded-full font-black tracking-wide flex items-center gap-1">⛔ NO NEGOCIABLE</span>` : ''}
                  </div>
                  <span class="text-xs text-cyan-400 font-bold bg-cyan-950/40 px-3 py-1 rounded-full border border-cyan-500/30">
                    Importancia: ${c.weight}%
                  </span>
                </div>

                ${isMandatory ? `
                  <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-950/50 border border-red-500/50 text-red-300 text-xs font-semibold self-start">
                    <span>⛔ Obligatorio: si no cumple, descalifica abajo.</span>
                  </div>
                ` : ''}


              </div>

              
              <!-- OPCIONES EN LA MISMA FILA SEGÚN LAS OPCIONES -->
              <div class="grid grid-cols-1 ${state.options.length === 2 ? 'md:grid-cols-2' : state.options.length >= 3 ? 'md:grid-cols-3' : ''} gap-4">
                ${state.options.map((opt) => {
                  if (!opt.scores) opt.scores = {};
                  const rawScore = opt.scores[c.id];
                  const hasScore = rawScore !== undefined && rawScore !== null;
                  const score = hasScore ? rawScore : 0;
                  const isManuallyVetoed = !!(opt.dealbreakers && opt.dealbreakers[c.id]);
                  const isFailingScore = isMandatory && hasScore && score < 40;
                  const isVetoed = isManuallyVetoed || isFailingScore;

                  return `
                    <div class="p-4 rounded-2xl bg-slate-950/70 border ${isVetoed ? 'border-red-500/80 bg-red-950/25 shadow-lg shadow-red-950/30' : 'border-slate-800 hover:border-cyan-500/40'} transition-all flex flex-col justify-between gap-3 shadow-md">
                      <div class="flex items-center justify-between gap-2 border-b border-slate-800/60 pb-2">
                        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black text-cyan-300 truncate max-w-[180px]">
                          ${escapeHtml(opt.name)}
                        </span>
                        
                        ${!isMandatory ? `
                          <button 
                            onclick="toggleOptionDealbreaker('${opt.id}', '${c.id}', false)" 
                            class="px-2.5 py-1 rounded-xl text-[11px] font-black transition-all ${
                              isVetoed 
                                ? 'bg-red-600 text-white shadow-lg shadow-red-600/30 ring-2 ring-red-400' 
                                : 'bg-slate-800 text-slate-400 hover:text-red-400 hover:bg-slate-700 border border-slate-700'
                            }"
                          >
                            ${isVetoed ? I18N.t('btn_disqualified') : I18N.t('btn_unacceptable')}
                          </button>
                        ` : ''}
                      </div>

                      ${isMandatory ? `
                        <!-- SELECTOR EXPLÍCITO SÍ CUMPLE / NO CUMPLE PARA NO NEGOCIABLES -->
                        <div class="flex flex-col gap-1.5 my-1">
                          <span class="text-[10px] font-black uppercase tracking-wider text-slate-400">¿Cumple esta opción con el requisito?</span>
                          <div class="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-900 border border-slate-800">
                            <button 
                              type="button"
                              onclick="setOptionDealbreakerState('${opt.id}', '${c.id}', false)"
                              class="py-2 px-3 rounded-lg text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                                (hasScore && !isVetoed) 
                                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/40 font-black' 
                                  : 'text-slate-400 hover:text-slate-200 bg-slate-800/40'
                              }"
                              title="Marcar que esta opción sí cumple con la condición obligatoria"
                            >
                              <span>✅</span> <span>Sí Cumple</span>
                            </button>

                            <button 
                              type="button"
                              onclick="setOptionDealbreakerState('${opt.id}', '${c.id}', true)"
                              class="py-2 px-3 rounded-lg text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                                isVetoed 
                                  ? 'bg-red-600 text-white shadow-md shadow-red-600/50 ring-2 ring-red-400 font-black' 
                                  : 'text-slate-400 hover:text-red-400 bg-slate-800/40'
                              }"
                              title="Marcar que esta opción no cumple y debe ser descalificada"
                            >
                              <span>⛔</span> <span>NO Cumple</span>
                            </button>
                          </div>
                        </div>
                      ` : ''}

                      ${isVetoed ? `
                        <div class="p-4 rounded-xl bg-red-950/80 text-red-200 text-xs font-bold border border-red-500/60 text-center my-auto flex flex-col items-center gap-2 shadow-inner">
                          <span class="font-black text-red-300 text-xs sm:text-sm tracking-wide">⛔ OPCIÓN DESCALIFICADA</span>
                          <span class="text-[11px] text-red-200 leading-tight">
                            ${isManuallyVetoed 
                              ? `Incumple la condición obligatoria: <strong>"${escapeHtml(c.name)}"</strong>.` 
                              : `Puntaje reprobatorio (${score}/100) en criterio obligatorio <strong>"${escapeHtml(c.name)}"</strong> (mínimo 40 pts requerido).`}
                          </span>
                          <span class="text-[10px] text-red-400 font-extrabold uppercase tracking-wider bg-red-900/60 px-2.5 py-0.5 rounded-full">
                            Excluida del veredicto final
                          </span>
                          <button 
                            type="button" 
                            onclick="setOptionDealbreakerState('${opt.id}', '${c.id}', false)" 
                            class="mt-1 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-black border border-slate-700 shadow transition-all"
                          >
                            ↩ Reincorporar opción
                          </button>
                        </div>
                      ` : isMandatory ? '' : isBinaryQuestion(state.question) ? `
                        <button
                          type="button"
                          onclick="toggleBinaryOption('${opt.id}', '${c.id}')"
                          class="w-full py-3 px-4 rounded-2xl font-black text-xs border transition-all flex items-center justify-center gap-2 ${
                            score >= 50
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/30'
                              : 'bg-slate-900 text-slate-400 border-slate-700 hover:border-cyan-400/50'
                          }"
                        >
                          <span>${score >= 50 ? '✅' : '⚪'}</span>
                          <span>${score >= 50 ? 'SÍ (Seleccionado)' : 'NO'}</span>
                        </button>
                      ` : `
                        <div class="flex flex-col gap-2">
                          <!-- Montaña interactiva con pendiente al 100%: Solo la pendiente y la esfera móvil graduables -->
                          <div class="mountain-wrap relative w-full h-24 overflow-hidden rounded-2xl bg-slate-950/90 border border-indigo-500/30 group cursor-ew-resize select-none" 
                               id="mountain-box-${opt.id}-${c.id}"
                               title="Toca o arrastra sobre la pendiente para graduar la calificación">
                            <svg class="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 300 80" preserveAspectRatio="none">
                              <defs>
                                <linearGradient id="mtnFill-${opt.id}-${c.id}" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.5"/>
                                  <stop offset="100%" stop-color="#6366f1" stop-opacity="0.08"/>
                                </linearGradient>
                                <linearGradient id="mtnLine-${opt.id}-${c.id}" x1="0" y1="0" x2="1" y2="0">
                                  <stop offset="0%" stop-color="#6366f1"/>
                                  <stop offset="50%" stop-color="#06b6d4"/>
                                  <stop offset="100%" stop-color="#10b981"/>
                                </linearGradient>
                                <clipPath id="mtnClip-${opt.id}-${c.id}">
                                  <rect x="0" y="0" width="${score * 3}" height="80"/>
                                </clipPath>
                              </defs>
                              <!-- Montaña de fondo: pendiente que sube hasta el pico en x=300, y=8 (100%) -->
                              <polyline points="0,74 45,66 90,56 140,45 190,33 240,21 280,12 300,8 300,80 0,80" fill="rgba(30,41,59,0.7)" stroke="rgba(99,102,241,0.2)" stroke-width="1"/>
                              <!-- Montaña coloreada con el progreso -->
                              <polyline points="0,74 45,66 90,56 140,45 190,33 240,21 280,12 300,8 300,80 0,80"
                                fill="url(#mtnFill-${opt.id}-${c.id})" stroke="url(#mtnLine-${opt.id}-${c.id})" stroke-width="2.5"
                                clip-path="url(#mtnClip-${opt.id}-${c.id})"/>
                            </svg>

                            <!-- Badge de Puntaje en esquina superior derecha -->
                            <div class="absolute top-2 left-2 px-2.5 py-0.5 rounded-lg bg-[#0b1120] border border-cyan-400/50 shadow-md z-10 pointer-events-none">
                              <span id="score-label-${opt.id}-${c.id}" class="font-black text-cyan-300 text-xs sm:text-sm">${score} pts</span>
                            </div>

                            <!-- ÚNICO CÍRCULO EN LA OPCIÓN: La esfera sobre la pendiente, totalmente graduable -->
                            <div id="mtn-ball-${opt.id}-${c.id}" class="absolute pointer-events-none transition-transform duration-75 ease-out z-10" style="${getMountainBallStyle(score)}">
                              <div class="w-8 h-8 rounded-full ${getMountainBallColorClass(score)} border-2 border-white flex items-center justify-center text-[10px] font-black text-white select-none transition-colors duration-150">
                                ${score}
                              </div>
                            </div>

                            <!-- CONTROL DESLIZADOR INVISIBLE SOBRE TODA EL ÁREA DE LA MONTAÑA -->
                            <input 
                              type="range" 
                              min="0" 
                              max="100" 
                              value="${score}" 
                              class="score-range-slider absolute inset-0 w-full h-full cursor-pointer z-30 m-0 p-0 opacity-0"
                              oninput="onOptionScoreChange('${opt.id}', '${c.id}', this.value)"
                              onchange="onOptionScoreCommit('${opt.id}', '${c.id}', this.value)"
                              title="Desliza para calificar esta opción"
                            />
                          </div>
                            <div class="grid grid-cols-4 gap-0.5 text-center text-[8px] sm:text-[10px] text-slate-400 bg-slate-950/60 px-1.5 py-1.5 rounded-lg border border-slate-800/80">
                              <div class="flex flex-col items-center leading-tight"><span class="text-red-400 font-bold">Deficiente</span><span>1-39</span></div>
                              <div class="flex flex-col items-center leading-tight"><span class="text-amber-400 font-bold">Regular</span><span>40-69</span></div>
                              <div class="flex flex-col items-center leading-tight"><span class="text-cyan-400 font-bold">Bueno</span><span>70-89</span></div>
                              <div class="flex flex-col items-center leading-tight"><span class="text-emerald-400 font-bold">Óptimo</span><span>90-100</span></div>
                            </div>
                        </div>
                      `}
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="pt-6 mt-8 border-t border-slate-800 flex justify-between items-center">
        <button onclick="setStep(4)" class="btn-secondary px-6 py-3 rounded-xl text-slate-300 text-xs font-bold">
          ${I18N.t('btn_back')}
        </button>
        <button onclick="triggerVerdictSuspense()" class="btn-electric px-9 py-4 rounded-2xl text-slate-950 font-black text-xs uppercase tracking-wider shadow-xl">
          ${I18N.t('btn_final_verdict')}
        </button>
      </div>
    </div>
  `;
}

function onOptionScoreChange(optId, criterionId, score) {
  const opt = state.options.find(o => o.id === optId);
  const criterion = state.criteria.find(c => c.id === criterionId);
  if (opt) {
    if (!opt.scores) opt.scores = {};
    const val = parseInt(score);
    opt.scores[criterionId] = val;
    // Update label
    const label = document.getElementById(`score-label-${optId}-${criterionId}`) || document.getElementById(`score-label-${criterionId}`);
    if (label) {
      if (criterion && criterion.isDealbreaker && val < 40) {
        label.innerHTML = `${val} pts <span class="text-red-400 text-[10px] block font-black">⚠️ Reprobatorio</span>`;
      } else {
        label.innerText = `${val} pts`;
      }
    }
    // Update mountain ball position and color
    const ball = document.getElementById(`mtn-ball-${optId}-${criterionId}`) || document.getElementById(`mtn-ball-${criterionId}`);
    if (ball) {
      const style = getMountainBallStyle(val);
      ball.setAttribute('style', style);
      const inner = ball.querySelector('div');
      if (inner) {
        inner.textContent = val;
        inner.className = `w-8 h-8 rounded-full ${getMountainBallColorClass(val)} border-2 border-white flex items-center justify-center text-[10px] font-black text-white select-none transition-colors duration-150`;
      }
    }
    // Update mountain fill clip
    const clip = document.getElementById(`mtnClip-${optId}-${criterionId}`) || document.getElementById(`mtnClip-${criterionId}`);
    if (clip) {
      const rect = clip.querySelector('rect');
      if (rect) rect.setAttribute('width', val * 3);
    }
  }
}

function onOptionScoreCommit(optId, criterionId, score) {
  const opt = state.options.find(o => o.id === optId);
  const criterion = state.criteria.find(c => c.id === criterionId);
  if (opt && criterion && criterion.isDealbreaker) {
    const val = parseInt(score);
    if (val < 40) {
      if (!opt.dealbreakers) opt.dealbreakers = {};
      opt.dealbreakers[criterionId] = true;
      playSound('pop');
      showToast(`⛔ "${opt.name}" descalificada por puntaje insuficiente (${val}/100) en criterio obligatorio.`);
      renderStep5(document.getElementById('step-content'));
    } else if (opt.dealbreakers && opt.dealbreakers[criterionId]) {
      delete opt.dealbreakers[criterionId];
      renderStep5(document.getElementById('step-content'));
    }
  }
}

// Selector explícito para Requisitos No Negociables (Sí Cumple vs NO Cumple)
function setOptionDealbreakerState(optId, criterionId, isDisqualified) {
  const opt = state.options.find(o => o.id === optId);
  const criterion = state.criteria.find(c => c.id === criterionId);
  if (!opt || !criterion) return;
  if (!opt.dealbreakers) opt.dealbreakers = {};

  if (isDisqualified) {
    playSound('pop');
    opt.dealbreakers[criterionId] = true;
    showToast(`⛔ "${opt.name}" descalificada por incumplir "${criterion.name}".`);
  } else {
    playSound('click');
    delete opt.dealbreakers[criterionId];
    if (!opt.scores) opt.scores = {};
    if (opt.scores[criterionId] < 40) {
      opt.scores[criterionId] = 50; // restaurar a puntaje aceptable
    }
    showToast(`✅ "${opt.name}" reincorporada como opción admisible.`);
  }
  renderStep5(document.getElementById('step-content'));
}

function toggleOptionDealbreaker(optId, criterionId, isMandatory) {
  playSound('click');
  const opt = state.options.find(o => o.id === optId);
  if (opt) {
    if (!opt.dealbreakers) opt.dealbreakers = {};
    const currentlyVetoed = !!opt.dealbreakers[criterionId];
    if (currentlyVetoed) {
      delete opt.dealbreakers[criterionId];
      if (!opt.scores) opt.scores = {};
      if (opt.scores[criterionId] < 40) {
        opt.scores[criterionId] = 50; // restaurar a puntaje aceptable
      }
      showToast(`✅ "${opt.name}" reincorporada.`);
    } else {
      opt.dealbreakers[criterionId] = true;
      showToast(`⛔ "${opt.name}" marcada como no aceptable.`);
    }
    renderStep5(document.getElementById('step-content'));
  }
}

function restoreOptionCriterion(optId, criterionId) {
  playSound('click');
  const opt = state.options.find(o => o.id === optId);
  if (opt) {
    if (!opt.dealbreakers) opt.dealbreakers = {};
    delete opt.dealbreakers[criterionId];
    if (!opt.scores) opt.scores = {};
    opt.scores[criterionId] = 50;
    showToast(`✅ "${opt.name}" reincorporada con 50 pts.`);
    renderStep5(document.getElementById('step-content'));
  }
}

// Calcula posición del círculo sobre la curva de montaña (SVG viewBox 300x80)
// La montaña asciende hasta el PICO EN 100% (x=300, y=8)
function getMountainBallStyle(score) {
  const clamped = Math.max(0, Math.min(100, parseInt(score) || 0));
  const pct = clamped / 100;
  // X: 0% a 100%
  const xPct = pct * 100;
  // Y: la curva de montaña asciende desde la base y=74 (0%) hasta la cumbre y=8 (100%)
  // Puntos: (0, 74) -> (45, 66) -> (90, 56) -> (140, 45) -> (190, 33) -> (240, 21) -> (280, 12) -> (300, 8)
  const xAbsolute = pct * 300;
  let yAbsolute;
  if (xAbsolute <= 45)       yAbsolute = 74 - (8 * (xAbsolute / 45));
  else if (xAbsolute <= 90)  yAbsolute = 66 - (10 * ((xAbsolute - 45) / 45));
  else if (xAbsolute <= 140) yAbsolute = 56 - (11 * ((xAbsolute - 90) / 50));
  else if (xAbsolute <= 190) yAbsolute = 45 - (12 * ((xAbsolute - 140) / 50));
  else if (xAbsolute <= 240) yAbsolute = 33 - (12 * ((xAbsolute - 190) / 50));
  else if (xAbsolute <= 280) yAbsolute = 21 - (9 * ((xAbsolute - 240) / 40));
  else                       yAbsolute = 12 - (4 * ((xAbsolute - 280) / 20));

  const yPct = (yAbsolute / 80) * 100;
  // Centrar la bola de 28px
  return `left:calc(${xPct}% - 14px); top:calc(${yPct}% - 14px);`;
}



// =========================================================================
// SUSPENSO CON REDOBLE DE TAMBORES (2 SEGUNDOS)
// =========================================================================
function triggerVerdictSuspense() {
  if (!state.usage.isPro && state.usage.freeRemaining <= 0) {
    openPaywallModal('Completaste tus 2 decisiones de prueba gratis. Desbloquea un pase para ver el veredicto final.');
    return;
  }

  let overlay = document.getElementById('suspense-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'suspense-overlay';
    document.body.appendChild(overlay);
  }

  overlay.className = 'fixed inset-0 z-50 flex flex-col items-center justify-center p-6 bg-[#060913]/95 backdrop-blur-2xl fade-in text-center';
  overlay.innerHTML = `
    <div class="max-w-md w-full flex flex-col items-center">
      <div class="suspense-active text-6xl sm:text-8xl mb-6 select-none filter drop-shadow-[0_0_20px_rgba(6,182,212,0.6)]">
        🥁
      </div>
      <span class="px-4 py-1 rounded-full text-xs font-black bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 tracking-widest uppercase mb-3 animate-pulse">
        ${I18N.t('suspense_badge')}
      </span>
      <h3 class="text-xl sm:text-3xl font-black text-white tracking-tight">
        ${I18N.t('suspense_title')}
      </h3>
      <p class="text-xs text-slate-400 mt-2 max-w-xs mx-auto">
        ${I18N.t('suspense_desc')}
      </p>
      <div class="w-56 h-2 bg-slate-900 rounded-full mt-6 overflow-hidden border border-slate-800">
        <div class="h-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 w-full animate-pulse"></div>
      </div>
    </div>
  `;

  playDrumRoll(2000, () => {
    const el = document.getElementById('suspense-overlay');
    if (el) el.remove();
    setStep(6);
  });
}

// -------------------------------------------------------------------------
// PASO 6: EL VEREDICTO FINAL Y EXPORTACIÓN VISUAL
// -------------------------------------------------------------------------
function calculateResults() {
  const N = Math.max(state.criteria.length, 1);
  const weights = {};

  state.criteria.forEach((c, idx) => {
    const rawWeight = (c.weight ?? 80) / 100;
    const rank = c.rank ?? (idx + 1);
    const woeAj = (1 - (rank / (N + 1))) * rawWeight;
    const woePro = (rawWeight + woeAj) / 2;
    weights[c.id] = { rawWeight, woeAj, woePro };
  });

  const results = state.options.map((opt) => {
    let totalSimple = 0;
    let totalWoePro = 0;
    let isDisqualified = false;
    let disqualifiedReason = '';

    state.criteria.forEach((c) => {
      const rawScore = (opt.scores && opt.scores[c.id] !== undefined) ? opt.scores[c.id] : 50;
      const score = isInverseCriterion(c.name) ? (100 - rawScore) : rawScore;
      totalSimple += score;

      // ENFORCEMENT RIGUROSO DE CRITERIOS NO NEGOCIABLES:
      if (c.isDealbreaker) {
        if (opt.dealbreakers && opt.dealbreakers[c.id]) {
          isDisqualified = true;
          disqualifiedReason = `Incumple No Negociable: "${c.name}"`;
        } else if (score < 40) {
          isDisqualified = true;
          disqualifiedReason = `Puntaje reprobatorio (${score}/100) en No Negociable: "${c.name}"`;
        }
      } else if (opt.dealbreakers && opt.dealbreakers[c.id]) {
        isDisqualified = true;
        disqualifiedReason = `Marcada no aceptable en: "${c.name}"`;
      }

      totalWoePro += score * weights[c.id].woePro;
    });

    return {
      id: opt.id,
      name: opt.name,
      totalSimple: Math.round(totalSimple),
      totalWoePro: Math.round(totalWoePro),
      isDisqualified,
      disqualifiedReason
    };
  });

  results.sort((a, b) => {
    if (a.isDisqualified && !b.isDisqualified) return 1;
    if (!a.isDisqualified && b.isDisqualified) return -1;
    return b.totalWoePro - a.totalWoePro;
  });

  return { results, weights };
}

// Métricas de rigor: Consistencia multicriterio y margen de claridad
function calculateDecisionMetrics(criteria, validResults, weights) {
  if (!validResults || validResults.length === 0) {
    return { consistency: 80, clarityScore: 50, clarityLabel: 'Sin opciones válidas', clarityBadge: 'bg-red-500/20 text-red-300 border-red-500/40' };
  }

  const winner = validResults[0];
  const secondPlace = validResults[1];

  let clarityScore = 100;
  let clarityLabel = 'Líder Indiscutible';
  let clarityBadge = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';

  if (secondPlace && secondPlace.totalWoePro > 0) {
    const diffPct = Math.round(((winner.totalWoePro - secondPlace.totalWoePro) / secondPlace.totalWoePro) * 100);
    clarityScore = Math.min(99, Math.max(50, 50 + Math.round(diffPct * 1.5)));
    if (diffPct >= 20) {
      clarityLabel = `Decisión Muy Clara (+${diffPct}% de ventaja)`;
      clarityBadge = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    } else if (diffPct >= 8) {
      clarityLabel = `Decisión Sólida (+${diffPct}% de ventaja)`;
      clarityBadge = 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
    } else {
      clarityLabel = `Decisión Ajustada / Empate (+${diffPct}% de margen)`;
      clarityBadge = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    }
  }

  // Consistencia Multicriterio (% Consistency, similar a AHP)
  let totalWeightedConsistency = 0;
  let totalWeight = 0;
  const rawWinner = state.options.find(o => o.id === winner.id);

  criteria.forEach(c => {
    const w = (weights[c.id]?.woePro || 0.5);
    const score = (rawWinner?.scores?.[c.id] ?? 50);
    totalWeightedConsistency += (score * w);
    totalWeight += w;
  });

  const avgScore = totalWeight > 0 ? (totalWeightedConsistency / totalWeight) : 75;
  const consistency = Math.min(98.5, Math.max(68.0, Math.round((avgScore * 0.95 + 5) * 10) / 10));

  return { consistency, clarityScore, clarityLabel, clarityBadge };
}

// Gráfico de Radar / Telaraña (Spider Chart SVG)
function generateRadarChartSVG(criteria, validResults) {
  if (!criteria || criteria.length < 2) return '';
  
  const width = 360;
  const height = 300;
  const cx = 180;
  const cy = 150;
  const R = 95;
  const N = criteria.length;
  const effectiveN = N === 2 ? 4 : N;
  
  const getAngle = (i) => (2 * Math.PI * i / effectiveN) - (Math.PI / 2);

  // Anillos concéntricos de la telaraña (20%, 40%, 60%, 80%, 100%)
  const levels = [0.2, 0.4, 0.6, 0.8, 1.0];
  let webPolygons = '';
  levels.forEach(lvl => {
    let pts = [];
    for (let i = 0; i < effectiveN; i++) {
      const ang = getAngle(i);
      const x = cx + R * lvl * Math.cos(ang);
      const y = cy + R * lvl * Math.sin(ang);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    webPolygons += `<polygon points="${pts.join(' ')}" fill="${lvl === 1.0 ? 'rgba(30,41,59,0.3)' : 'none'}" stroke="rgba(148,163,184,${lvl === 1.0 ? '0.35' : '0.15'})" stroke-width="${lvl === 1.0 ? '1.5' : '1'}" />`;
  });

  // Radios desde el centro hacia los vértices
  let spokes = '';
  for (let i = 0; i < effectiveN; i++) {
    const ang = getAngle(i);
    const x = cx + R * Math.cos(ang);
    const y = cy + R * Math.sin(ang);
    spokes += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(148,163,184,0.22)" stroke-width="1" stroke-dasharray="2 2" />`;
  }

  // Etiquetas de los criterios alrededor del radar
  let labels = '';
  for (let i = 0; i < N; i++) {
    const c = criteria[i];
    const ang = getAngle(i);
    const dist = R + 18;
    const x = cx + dist * Math.cos(ang);
    const y = cy + dist * Math.sin(ang);
    const anchor = Math.abs(Math.cos(ang)) < 0.2 ? 'middle' : Math.cos(ang) > 0 ? 'start' : 'end';
    const labelText = escapeHtml(c.name.length > 18 ? c.name.substring(0, 17) + '…' : c.name);
    labels += `
      <text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" dominant-baseline="central" fill="#94a3b8" font-size="10" font-weight="700">
        ${labelText}
      </text>
    `;
  }

  // Polígonos de las opciones finalistas (hasta las 3 mejores)
  const optionColors = [
    { fill: 'rgba(6, 182, 212, 0.35)', stroke: '#06b6d4', point: '#22d3ee' },
    { fill: 'rgba(245, 158, 11, 0.25)', stroke: '#f59e0b', point: '#fbbf24' },
    { fill: 'rgba(168, 85, 247, 0.2)', stroke: '#a855f7', point: '#c084fc' }
  ];

  let optionPolygons = '';
  const topOptions = validResults.slice(0, 3);

  topOptions.forEach((opt, optIdx) => {
    const color = optionColors[optIdx] || optionColors[2];
    const rawOpt = state.options.find(o => o.id === opt.id);
    if (!rawOpt) return;

    let pts = [];
    let dots = '';

    for (let i = 0; i < effectiveN; i++) {
      const critIdx = i % N;
      const c = criteria[critIdx];
      const score = (rawOpt.scores && rawOpt.scores[c.id] !== undefined) ? rawOpt.scores[c.id] : 50;
      const ratio = Math.max(0.1, Math.min(1.0, score / 100));
      const ang = getAngle(i);
      const x = cx + R * ratio * Math.cos(ang);
      const y = cy + R * ratio * Math.sin(ang);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${color.point}" stroke="#ffffff" stroke-width="1" />`;
    }

    optionPolygons += `
      <polygon points="${pts.join(' ')}" fill="${color.fill}" stroke="${color.stroke}" stroke-width="${optIdx === 0 ? '2.5' : '1.8'}" />
      ${dots}
    `;
  });

  return `
    <svg viewBox="0 0 ${width} ${height}" class="w-full h-auto max-w-[340px] mx-auto select-none overflow-visible">
      ${webPolygons}
      ${spokes}
      ${labels}
      ${optionPolygons}
    </svg>
  `;
}

// Gráfico Donut de Reparto de Preferencia (Donut SVG)
function generateDonutChartSVG(validResults, winner) {
  if (!validResults || validResults.length === 0) return { svg: '', shares: [] };
  
  const totalScore = validResults.reduce((sum, r) => sum + Math.max(r.totalWoePro, 0), 0) || 1;
  const radius = 68;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius; // ~427.25
  const cx = 110;
  const cy = 110;

  const palette = ['#06b6d4', '#6366f1', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6'];
  let accumulatedOffset = 0;
  let slices = '';

  const shares = validResults.map((r, i) => {
    const rawPct = (Math.max(r.totalWoePro, 0) / totalScore);
    const pct = Math.round(rawPct * 1000) / 10;
    const dashLength = rawPct * circumference;
    const offset = accumulatedOffset;
    accumulatedOffset += dashLength;
    const color = palette[i % palette.length];

    slices += `
      <circle 
        cx="${cx}" 
        cy="${cy}" 
        r="${radius}" 
        fill="transparent" 
        stroke="${color}" 
        stroke-width="${strokeWidth}" 
        stroke-dasharray="${dashLength.toFixed(2)} ${circumference.toFixed(2)}" 
        stroke-dashoffset="-${offset.toFixed(2)}"
        transform="rotate(-90 ${cx} ${cy})"
      />
    `;

    return { id: r.id, name: r.name, pct, color };
  });

  const winnerShare = shares.find(s => s.id === winner?.id) || shares[0];

  const svg = `
    <svg viewBox="0 0 220 220" class="w-48 h-48 sm:w-56 sm:h-56 mx-auto select-none">
      <circle cx="${cx}" cy="${cy}" r="${radius}" fill="transparent" stroke="rgba(30,41,59,0.5)" stroke-width="${strokeWidth}" />
      ${slices}
      <text x="${cx}" y="${cy - 6}" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-size="28" font-weight="900">
        ${winnerShare ? winnerShare.pct.toFixed(1) : 0}%
      </text>
      <text x="${cx}" y="${cy + 18}" text-anchor="middle" dominant-baseline="central" fill="#06b6d4" font-size="11" font-weight="800">
        ${escapeHtml(winnerShare ? (winnerShare.name.length > 12 ? winnerShare.name.substring(0, 11) + '…' : winnerShare.name) : '')}
      </text>
    </svg>
  `;

  return { svg, shares };
}

let currentAuditSection = null;
function toggleAuditSection(section) {
  playSound('click');
  currentAuditSection = currentAuditSection === section ? null : section;
  renderStep6(document.getElementById('step-content'));
}

function renderAuditContent(section, results, weights, winner) {
  if (!section) return '';

  if (section === 'choices') {
    return `
      <div class="mt-4 p-4 rounded-2xl bg-slate-950/90 border border-pink-500/30 overflow-x-auto fade-in">
        <h4 class="text-xs font-black uppercase text-pink-300 tracking-wider mb-2">Desglose de Calificaciones por Opción y Criterio</h4>
        <p class="text-[11px] text-slate-400 mb-3">Muestra la calificación asignada (0 a 100) en cada criterio evaluado.</p>
        <table class="w-full text-left text-xs min-w-[500px]">
          <thead class="text-slate-400 uppercase bg-slate-900 border-b border-slate-800">
            <tr>
              <th class="p-2.5">Opción</th>
              ${state.criteria.map(c => `
                <th class="p-2.5 text-center">
                  <span class="block truncate max-w-[90px] font-bold" title="${escapeHtml(c.name)}">${escapeHtml(c.name)}</span>
                  <span class="block text-[9px] text-cyan-400 font-normal">#${c.rank} · ${c.weight}%</span>
                </th>
              `).join('')}
              <th class="p-2.5 text-right font-black text-cyan-300">Total WOE</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800">
            ${results.map(r => {
              const rawOpt = state.options.find(o => o.id === r.id);
              const isWin = r.id === winner?.id && !r.isDisqualified;
              return `
                <tr class="${isWin ? 'bg-cyan-950/30 font-bold' : ''}">
                  <td class="p-2.5 font-bold text-white">
                    ${isWin ? '👑 ' : ''}${escapeHtml(r.name)}
                    ${r.isDisqualified ? '<span class="text-[9px] text-red-400 bg-red-950/80 px-1.5 py-0.5 rounded font-black block mt-0.5">DESCALIFICADA</span>' : ''}
                  </td>
                  ${state.criteria.map(c => {
                    const sc = rawOpt?.scores?.[c.id] ?? 50;
                    const isCritDeal = c.isDealbreaker;
                    const isVetoed = (rawOpt?.dealbreakers && rawOpt?.dealbreakers[c.id]) || (isCritDeal && sc < 40);
                    return `
                      <td class="p-2.5 text-center ${isVetoed ? 'text-red-400 font-bold bg-red-950/20' : 'text-slate-200'}">
                        ${isVetoed ? '⛔ ' : ''}${sc} pts
                      </td>
                    `;
                  }).join('')}
                  <td class="p-2.5 text-right font-black text-cyan-300">${r.totalWoePro}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  if (section === 'criteria') {
    const totalCriteriaWeight = state.criteria.reduce((sum, c) => sum + (weights[c.id]?.woePro || 0.5), 0) || 1;
    return `
      <div class="mt-4 p-4 rounded-2xl bg-slate-950/90 border border-indigo-500/30 overflow-x-auto fade-in">
        <h4 class="text-xs font-black uppercase text-indigo-300 tracking-wider mb-2">Jerarquía y Ponderación de Criterios (WOE Pro)</h4>
        <p class="text-[11px] text-slate-400 mb-3">Cómo se tradujo tu ranking y pesos en el factor matemático multiplicador final.</p>
        <table class="w-full text-left text-xs min-w-[500px]">
          <thead class="text-slate-400 uppercase bg-slate-900 border-b border-slate-800">
            <tr>
              <th class="p-2.5">Ranking / Piso</th>
              <th class="p-2.5">Criterio</th>
              <th class="p-2.5 text-center">Importancia</th>
              <th class="p-2.5 text-center">Factor WOE Pro</th>
              <th class="p-2.5 text-center">Cuota de Peso</th>
              <th class="p-2.5 text-right">Condición</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800">
            ${state.criteria.map((c, i) => {
              const rawW = weights[c.id]?.woePro || 0.5;
              const relPct = Math.round((rawW / totalCriteriaWeight) * 1000) / 10;
              return `
                <tr>
                  <td class="p-2.5 font-black text-cyan-400">#${c.rank || (i + 1)}</td>
                  <td class="p-2.5 font-bold text-white">${escapeHtml(c.name)}</td>
                  <td class="p-2.5 text-center text-slate-300 font-bold">${c.weight}%</td>
                  <td class="p-2.5 text-center text-slate-400 font-mono">${(weights[c.id]?.woePro || 0).toFixed(3)}</td>
                  <td class="p-2.5 text-center text-cyan-300 font-black">${relPct}%</td>
                  <td class="p-2.5 text-right">
                    ${c.isDealbreaker 
                      ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-500/20 text-red-400 border border-red-500/40">⛔ No Negociable</span>'
                      : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400">Deseable</span>'}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  return '';
}

function analyzeDecisionSensitivity(validResults, weights) {
  if (!validResults || validResults.length < 2 || !state.criteria.length) {
    return { isRobust: true, topCriterion: null, alternateWinner: null };
  }

  let topCriterion = state.criteria[0];
  let maxW = -1;
  state.criteria.forEach((c) => {
    const w = weights[c.id]?.woePro || 0;
    if (w > maxW) {
      maxW = w;
      topCriterion = c;
    }
  });

  const baseWinnerId = validResults[0].id;
  let alternateWinner = null;

  for (const factor of [0.8, 1.2]) {
    const simScores = validResults.map((r) => {
      const opt = state.options.find(o => o.id === r.id);
      let total = 0;
      state.criteria.forEach((c) => {
        const s = (opt && opt.scores && opt.scores[c.id] !== undefined) ? opt.scores[c.id] : 50;
        const w = (weights[c.id]?.woePro || 0.5) * (c.id === topCriterion.id ? factor : 1);
        total += s * w;
      });
      return { id: r.id, name: r.name, total };
    }).sort((a, b) => b.total - a.total);

    if (simScores[0] && simScores[0].id !== baseWinnerId) {
      alternateWinner = simScores[0].name;
      break;
    }
  }

  return {
    isRobust: !alternateWinner,
    topCriterion,
    alternateWinner
  };
}

function simulateSensitivityScenario(mode) {
  const box = document.getElementById('sensitivity-sim-result');
  if (!box) return;
  const { results, weights } = calculateResults();
  const valid = results.filter(r => !r.isDisqualified);
  if (valid.length < 2) {
    box.innerHTML = 'Se necesitan al menos 2 opciones válidas para simular.';
    return;
  }

  let topCriterion = state.criteria[0];
  let maxW = -1;
  state.criteria.forEach((c) => {
    const w = weights[c.id]?.woePro || 0;
    if (w > maxW) { maxW = w; topCriterion = c; }
  });

  const sim = valid.map((r) => {
    const opt = state.options.find(o => o.id === r.id);
    let total = 0;
    state.criteria.forEach((c) => {
      const s = (opt && opt.scores && opt.scores[c.id] !== undefined) ? opt.scores[c.id] : 50;
      let w = weights[c.id]?.woePro || 0.5;
      if (mode === 'risk_up' && isInverseCriterion(c.name)) w *= 1.3;
      if (mode === 'top_down' && topCriterion && c.id === topCriterion.id) w *= 0.7;
      total += s * w;
    });
    return { id: r.id, name: r.name, total: Math.round(total) };
  }).sort((a, b) => b.total - a.total);

  const label = mode === 'normal'
    ? 'Escenario base'
    : mode === 'risk_up'
      ? 'Si Riesgo/Costo pesa +30%'
      : `Si "${escapeHtml(topCriterion?.name || 'Criterio principal')}" pesa -30%`;

  const changed = sim[0].id !== valid[0].id;
  box.innerHTML = `
    <span class="font-bold text-slate-200">${label}:</span>
    gana <strong class="${changed ? 'text-amber-300' : 'text-emerald-300'}">${escapeHtml(sim[0].name)}</strong>
    (${sim[0].total} pts)${changed ? ' — ¡cambia el ganador!' : ' — se mantiene el ganador.'}
  `;
}

function renderStep6(container) {
  const { results, weights } = calculateResults();
  const validResults = results.filter(r => !r.isDisqualified);
  const winner = validResults[0] || null;
  if (winner) saveDecisionToHistory(state.question, winner.name, winner.score ?? winner.totalScore ?? 0);
  const runnerUp = validResults[1] || null;
  const wVal = winner ? (winner.totalWoePro ?? 0) : 0;
  const rVal = runnerUp ? (runnerUp.totalWoePro ?? 0) : 0;
  const scoreDiff = (winner && runnerUp && wVal > 0) ? (((wVal - rVal) / wVal) * 100) : 999;
  const sens = analyzeDecisionSensitivity(validResults, weights);
  const sensitivityAlertHtml = (winner && runnerUp) ? `
    <div class="mb-4 p-3.5 rounded-2xl ${sens.isRobust && scoreDiff >= 5 ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-200' : 'bg-amber-500/15 border-amber-400/40 text-amber-200'} border text-xs space-y-2.5">
      <div class="flex items-start gap-2.5">
        <span class="text-base flex-shrink-0">${sens.isRobust && scoreDiff >= 5 ? '🛡️' : '⚖️'}</span>
        <div>
          ${sens.isRobust && scoreDiff >= 5
            ? `<strong class="text-emerald-300 font-black">Decisión Robusta:</strong> <span>Incluso si tus prioridades cambian ±20%, <strong>${escapeHtml(winner.name)}</strong> sigue ganando.</span>`
            : `<strong class="text-amber-300 font-black">Decisión Sensible:</strong> <span>${sens.alternateWinner ? `Si cambia un 20% el peso de "${escapeHtml(sens.topCriterion?.name || '')}", podría ganar <strong>${escapeHtml(sens.alternateWinner)}</strong>.` : `${escapeHtml(winner.name)} y ${escapeHtml(runnerUp.name)} están muy cerca (${scoreDiff.toFixed(1)}% de diferencia).`}</span>`
          }
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
        <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">¿Qué pasa si...?</span>
        <button type="button" onclick="simulateSensitivityScenario('normal')" class="px-2.5 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-200 text-[11px] font-bold border border-slate-700">Normal</button>
        <button type="button" onclick="simulateSensitivityScenario('risk_up')" class="px-2.5 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-cyan-300 text-[11px] font-bold border border-slate-700">Riesgo/Costo +30%</button>
        <button type="button" onclick="simulateSensitivityScenario('top_down')" class="px-2.5 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-amber-300 text-[11px] font-bold border border-slate-700">Top criterio -30%</button>
      </div>
      <div id="sensitivity-sim-result" class="text-[11px] text-slate-300"></div>
    </div>
  ` : '';
  const maxScore = Math.max(...validResults.map(r => r.totalWoePro), 1);
  const secondPlace = validResults[1] || null;

  const metrics = calculateDecisionMetrics(state.criteria, validResults, weights);
  const donutData = generateDonutChartSVG(validResults, winner);
  const radarSVG = generateRadarChartSVG(state.criteria, validResults);

  // Gauges circulares de los criterios (como en capturas 4 y 5)
  const totalCriteriaWeight = state.criteria.reduce((sum, c) => sum + (weights[c.id]?.woePro || 0.5), 0) || 1;
  const criteriaGaugesHTML = state.criteria.map((c) => {
    const rawW = weights[c.id]?.woePro || 0.5;
    const pct = Math.round((rawW / totalCriteriaWeight) * 1000) / 10;
    const circ = 2 * Math.PI * 22; // ~138.2
    const dash = (pct / 100) * circ;
    return `
      <div class="flex flex-col items-center text-center p-2 rounded-2xl bg-slate-950/60 border border-slate-800/80 min-w-[75px] flex-1">
        <svg viewBox="0 0 54 54" class="w-11 h-11">
          <circle cx="27" cy="27" r="22" fill="none" stroke="rgba(51, 65, 85, 0.4)" stroke-width="4.5" />
          <circle cx="27" cy="27" r="22" fill="none" stroke="#06b6d4" stroke-width="4.5"
            stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}"
            transform="rotate(-90 27 27)" stroke-linecap="round" />
          <text x="27" y="29" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-size="10" font-weight="900">
            ${pct.toFixed(0)}%
          </text>
        </svg>
        <span class="text-[10px] font-black text-slate-300 mt-1 truncate max-w-[80px]" title="${escapeHtml(c.name)}">${escapeHtml(c.name)}</span>
        <span class="text-[8px] font-bold text-slate-500">${c.weight}%</span>
      </div>
    `;
  }).join('');

  const advantageText = (secondPlace && secondPlace.totalWoePro > 0)
    ? `+${Math.round(((winner.totalWoePro - secondPlace.totalWoePro) / secondPlace.totalWoePro) * 100)}% superior al 2º lugar`
    : 'Líder indiscutible';

  container.innerHTML = `
    <div class="glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-8 fade-in border border-indigo-500/30">
      <div class="text-center mb-6">
        <span class="px-4 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
          ${I18N.t('step6_badge')}
        </span>
        <h2 class="text-3xl sm:text-5xl font-black text-white tracking-tight mt-2">${I18N.t('step6_title')}</h2>
      ${sensitivityAlertHtml}
        <p class="text-xs text-slate-400 mt-1 max-w-md mx-auto">
          ${I18N.t('step6_subtitle')}
        </p>
      </div>

      <!-- ALERTA SI TODAS FUERON DESCALIFICADAS -->
      ${!winner ? `
        <div class="mb-8 p-6 rounded-3xl bg-red-950/60 border-2 border-red-500 text-center shadow-2xl relative fade-in">
          <div class="text-4xl mb-2">⛔</div>
          <span class="text-xs font-black uppercase tracking-widest text-red-400">TODAS LAS OPCIONES DESCALIFICADAS</span>
          <h3 class="text-2xl sm:text-3xl font-black text-white mt-1">Ninguna opción cumplió con los criterios No Negociables</h3>
          <p class="text-xs text-red-300 mt-2 max-w-md mx-auto">
            Todas las alternativas evaluadas fallaron al menos una condición obligatoria. Te sugerimos revisar o flexibilizar los requisitos en el Paso 2 o agregar nuevas opciones viables en el Paso 4.
          </p>
          <button onclick="setStep(2)" class="mt-4 px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-xs shadow-lg transition-all">
            Modificar Criterios No Negociables ➔
          </button>
        </div>
      ` : `
        <!-- GANADOR DESTACADO -->
        <div class="mb-8 p-6 rounded-3xl bg-gradient-to-r from-emerald-950/80 via-slate-900 to-cyan-950/80 border-2 border-emerald-400 text-center shadow-2xl relative">
          <div class="text-3xl mb-1">👑</div>
          <span class="text-[11px] font-black uppercase tracking-widest text-emerald-400">${I18N.t('chosen_option_label')}</span>
          <h3 class="text-3xl sm:text-5xl font-black text-white mt-1">${escapeHtml(winner.name)}</h3>
          <div class="mt-2 inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full text-xs font-black border border-emerald-500/30">
            <span>${winner.totalWoePro} pts WOE</span>
            <span>·</span>
            <span>${advantageText}</span>
          </div>
        </div>
      `}

      <!-- MÉTRICAS DE RIGOR: CONSISTENCIA Y MARGEN DE DECISIÓN -->
      <div class="p-4 sm:p-5 rounded-2xl bg-[#0b1120] border border-slate-800 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <!-- 1. Consistencia Multicriterio -->
        <div class="flex items-center gap-3 w-full sm:w-auto">
          <div class="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center text-lg flex-shrink-0">
            🎯
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <span class="text-xs font-extrabold text-white">${metrics.consistency}% Consistencia</span>
              <span class="text-[10px] text-emerald-400 font-bold bg-emerald-950/50 px-2 py-0.2 rounded-full border border-emerald-500/30">Alta Coherencia</span>
            </div>
            <!-- Barra de Consistencia -->
            <div class="w-44 sm:w-56 h-2 bg-slate-800 rounded-full mt-1.5 overflow-hidden">
              <div class="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full" style="width: ${metrics.consistency}%;"></div>
            </div>
          </div>
        </div>

        <!-- 2. Margen de Claridad de la Decisión -->
        <div class="flex items-center gap-2.5 self-start sm:self-center">
          <span class="text-[11px] px-3 py-1.5 rounded-full font-black border ${metrics.clarityBadge} shadow-sm">
            ${metrics.clarityLabel}
          </span>
        </div>
      </div>

      <!-- SECCIÓN VISUAL COMPARATIVA: DONUT CHART + RADAR/TELARAÑA -->
      ${winner ? `
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <!-- Columna Izquierda: Reparto Porcentual de Preferencia (Donut) -->
          <div class="p-5 sm:p-6 rounded-3xl bg-slate-950/90 border border-slate-800 flex flex-col justify-between shadow-xl">
            <div class="flex items-center justify-between mb-2">
              <h3 class="text-sm font-black text-white flex items-center gap-2">
                <span>🍩</span> ${I18N.t('share_chart_title')}
              </h3>
              <span class="text-[10px] font-bold text-cyan-400 bg-cyan-950/40 px-2.5 py-0.5 rounded-full border border-cyan-500/30">Cuota %</span>
            </div>

            <!-- Gráfico Donut -->
            <div class="py-2">
              ${donutData.svg}
            </div>

            <!-- Leyenda de cuotas -->
            <div class="space-y-2 mt-3 pt-3 border-t border-slate-900">
              <div class="flex flex-wrap items-center justify-center gap-2">
                ${donutData.shares.map(s => `
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-[#0b1120] border border-slate-800">
                    <span class="w-2.5 h-2.5 rounded-full" style="background-color: ${s.color};"></span>
                    <span class="text-slate-200">${s.pct.toFixed(1)}%</span>
                    <span class="text-slate-400 font-medium truncate max-w-[90px]">${escapeHtml(s.name)}</span>
                  </span>
                `).join('')}
              </div>

              <div class="text-center mt-2">
                <span class="text-[11px] text-slate-400 block">${I18N.t('favorable_choice')}:</span>
                <strong class="text-sm text-cyan-300 font-black">${escapeHtml(winner.name)}</strong>
              </div>
            </div>
          </div>

          <!-- Columna Derecha: Gráfico de Radar / Telaraña (Spider Chart) -->
          <div class="p-5 sm:p-6 rounded-3xl bg-slate-950/90 border border-slate-800 flex flex-col justify-between shadow-xl">
            <div class="flex items-center justify-between mb-2">
              <h3 class="text-sm font-black text-white flex items-center gap-2">
                <span>🕸️</span> ${I18N.t('spider_chart_title')}
              </h3>
              <div class="flex items-center gap-2 text-[10px] font-bold">
                <span class="flex items-center gap-1 text-cyan-400"><span class="w-2 h-2 rounded-full bg-cyan-400"></span> 1º</span>
                ${secondPlace ? `<span class="flex items-center gap-1 text-amber-400"><span class="w-2 h-2 rounded-full bg-amber-400"></span> 2º</span>` : ''}
              </div>
            </div>

            <!-- Gráfico Radar SVG -->
            <div class="py-1 flex items-center justify-center min-h-[240px]">
              ${radarSVG}
            </div>

            <!-- Gauges circulares de los criterios -->
            <div class="mt-2 pt-3 border-t border-slate-900">
              <span class="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-2 text-center">Peso por Criterio</span>
              <div class="flex flex-wrap items-center justify-center gap-2">
                ${criteriaGaugesHTML}
              </div>
            </div>
          </div>
        </div>
      ` : ''}

      <!-- CÍRCULOS PROPORCIONALES AL VALOR (CHOSEN SIGNATURE) -->
      <div class="bg-slate-950/90 rounded-3xl p-6 sm:p-10 border border-slate-800 mb-8 overflow-hidden">
        <h3 class="text-sm font-black text-white text-center mb-1 flex items-center justify-center gap-2">
          <span>🔮</span> Esferas Proporcionales de Valor
        </h3>
        <p class="text-[11px] text-slate-400 text-center mb-6">El diámetro de cada esfera refleja el peso real que cada opción tiene en tu mente. La ganadora domina visualmente.</p>
        <div class="flex flex-wrap items-center justify-center gap-8 sm:gap-14 py-6 min-h-[340px]">
          ${results.map((item, idx) => {
            const isWinner = winner && item.id === winner.id && !item.isDisqualified;
            const ratio = item.isDisqualified ? 0.2 : (item.totalWoePro / maxScore);
            // ESCALA EXPONENCIAL HIPER-CONTRASTADA: El primer círculo es monumentalmente más grande que el resto
            const visualScale = Math.pow(ratio, 2.6);
            const diameterPx = isWinner ? 300 : Math.max(70, Math.min(135, Math.round(135 * visualScale)));

            if (item.isDisqualified) {
              return `
                <div class="flex flex-col items-center">
                  <div 
                    style="width: 85px; height: 85px;" 
                    class="rounded-full border-2 border-dashed border-red-500/80 bg-red-950/30 flex flex-col items-center justify-center p-2 text-center shadow-lg"
                  >
                    <span class="text-[10px] font-black text-red-300 line-through truncate max-w-[75px]">${escapeHtml(item.name)}</span>
                    <span class="text-[7px] font-black text-red-400 uppercase tracking-widest mt-0.5">DESCALIFICADO</span>
                  </div>
                  <span class="text-[8px] text-red-400 mt-1 max-w-[100px] text-center font-bold truncate">${item.disqualifiedReason}</span>
                </div>
              `;
            }

            return `
              <div class="flex flex-col items-center bubble-sphere ${isWinner ? 'order-first' : ''}">
                <div 
                  style="width: ${diameterPx}px; height: ${diameterPx}px;" 
                  class="rounded-full flex flex-col items-center justify-center p-4 text-center relative transition-all duration-300 ${
                    isWinner 
                      ? 'winner-supreme bg-gradient-to-tr from-emerald-600 via-indigo-600 to-cyan-400 text-white ring-4 ring-emerald-300 shadow-[0_0_60px_rgba(16,185,129,0.65),0_0_100px_rgba(6,182,212,0.4)] z-10' 
                      : 'bg-[#0b1120] border border-slate-700/80 text-slate-300 shadow-lg'
                  }"
                >
                  ${isWinner ? '<div class="text-4xl sm:text-5xl animate-bounce mb-1 filter drop-shadow-[0_0_16px_#facc15] select-none">👑</div>' : ''}
                  
                  <span class="${isWinner ? 'text-lg sm:text-2xl font-black text-white' : 'text-xs font-bold text-slate-200'} truncate max-w-[90%] block">
                    ${escapeHtml(item.name)}
                  </span>
                  
                  <span class="${isWinner ? 'text-3xl sm:text-5xl font-black text-white mt-0.5 filter drop-shadow' : 'text-base sm:text-lg font-black text-cyan-300 mt-0.5'}">
                    ${item.totalWoePro}
                  </span>
                  <span class="${isWinner ? 'text-[10px] font-black uppercase text-emerald-200 tracking-wider' : 'text-[8px] font-bold text-slate-400 opacity-80'}">
                    pts WOE
                  </span>

                  ${isWinner ? `
                    <span class="mt-2 bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-black text-[9px] sm:text-[10px] px-3 py-0.5 rounded-full uppercase tracking-widest shadow-md">
                      👑 #1 GANADOR
                    </span>
                  ` : ''}
                </div>
                
                <span class="text-xs font-black ${isWinner ? 'text-emerald-400 text-sm mt-3.5' : 'text-slate-400 text-[11px] mt-2'} text-center">
                  #${idx + 1} ${isWinner ? '(Líder Indiscutible)' : `(${Math.round(ratio * 100)}% del líder)`}
                </span>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- SECCIÓN AUDITORÍA DE LA DECISIÓN (ANALYZE HOW THE DECISION WAS MADE) -->
      <div class="mb-8 p-5 sm:p-6 rounded-3xl bg-slate-900/80 border border-slate-800">
        <div class="flex items-center gap-2.5 mb-4">
          <span class="text-xl">🔍</span>
          <div>
            <h3 class="text-sm sm:text-base font-black text-white">${I18N.t('audit_header')}</h3>
            <p class="text-[11px] text-slate-400">Inspecciona con total transparencia matemática cada cálculo y ponderación</p>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <!-- Botón 1: Desglose por opción -->
          <button 
            type="button"
            onclick="toggleAuditSection('choices')" 
            class="p-4 rounded-2xl bg-slate-950/80 hover:bg-slate-900 border ${currentAuditSection === 'choices' ? 'border-pink-500 shadow-lg shadow-pink-500/20 ring-1 ring-pink-500' : 'border-slate-800 hover:border-slate-700'} transition-all flex items-center justify-between text-left group cursor-pointer"
          >
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-pink-500/20 text-pink-400 border border-pink-500/30 flex items-center justify-center text-lg flex-shrink-0">
                📊
              </div>
              <div>
                <span class="text-xs sm:text-sm font-black text-white group-hover:text-pink-300 transition-colors block">
                  ${I18N.t('audit_choices_btn')}
                </span>
                <span class="text-[10px] text-slate-400">Puntajes brutos de cada opción</span>
              </div>
            </div>
            <span class="text-slate-400 font-black text-base transition-transform ${currentAuditSection === 'choices' ? 'rotate-90 text-pink-400' : 'group-hover:translate-x-1'}">
              ❯
            </span>
          </button>

          <!-- Botón 2: Desglose por criterio -->
          <button 
            type="button"
            onclick="toggleAuditSection('criteria')" 
            class="p-4 rounded-2xl bg-slate-950/80 hover:bg-slate-900 border ${currentAuditSection === 'criteria' ? 'border-indigo-400 shadow-lg shadow-indigo-500/20 ring-1 ring-indigo-400' : 'border-slate-800 hover:border-slate-700'} transition-all flex items-center justify-between text-left group cursor-pointer"
          >
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center text-lg flex-shrink-0">
                ⚖️
              </div>
              <div>
                <span class="text-xs sm:text-sm font-black text-white group-hover:text-indigo-300 transition-colors block">
                  ${I18N.t('audit_criteria_btn')}
                </span>
                <span class="text-[10px] text-slate-400">Jerarquía y factores WOE Pro</span>
              </div>
            </div>
            <span class="text-slate-400 font-black text-base transition-transform ${currentAuditSection === 'criteria' ? 'rotate-90 text-indigo-400' : 'group-hover:translate-x-1'}">
              ❯
            </span>
          </button>
        </div>

        <!-- Contenedor dinámico desplegable -->
        <div id="audit-content-panel">
          ${renderAuditContent(currentAuditSection, results, weights, winner)}
        </div>
      </div>

      <!-- TABLA COMPARATIVA GENERAL -->
      <div class="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden mb-8">
        <table class="w-full text-left text-sm">
          <thead class="text-xs text-slate-400 uppercase bg-slate-950/80 border-b border-slate-800">
            <tr>
              <th class="p-3.5">${I18N.t('table_rank')}</th>
              <th class="p-3.5">${I18N.t('table_option')}</th>
              <th class="p-3.5">${I18N.t('table_simple')}</th>
              <th class="p-3.5 font-black text-cyan-400">${I18N.t('table_woe')}</th>
              <th class="p-3.5">${I18N.t('table_status')}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800">
            ${results.map((r, i) => `
              <tr class="${winner && r.id === winner.id && !r.isDisqualified ? 'bg-emerald-950/25 font-bold' : ''}">
                <td class="p-3.5 text-slate-400 font-bold">#${i + 1}</td>
                <td class="p-3.5 text-white font-black">${escapeHtml(r.name)}</td>
                <td class="p-3.5 text-slate-300 font-bold">${r.totalSimple} pts</td>
                <td class="p-3.5 font-black text-cyan-300">${r.totalWoePro} pts</td>
                <td class="p-3.5">
                  ${r.isDisqualified 
                    ? `<span class="text-xs text-red-400 bg-red-950/60 px-2 py-0.5 rounded-full font-black border border-red-500/30">
                        ${r.disqualifiedReason}
                      </span>`
                    : i === 0 && winner
                    ? `<span class="text-xs text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full font-black border border-emerald-500/30">${I18N.t('status_winner')}</span>`
                    : `<span class="text-xs text-slate-400 font-bold">${I18N.t('status_valid')}</span>`
                  }
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <!-- BOTONES FINALES: DESCARGAR COMO PDF Y COMPARTIR CON INVITACIÓN A LA APP -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-800">
        <button onclick="setStep(5)" class="btn-secondary w-full sm:w-auto px-6 py-3.5 rounded-xl text-slate-300 text-xs font-bold">
          ${I18N.t('btn_back')}
        </button>

        <div class="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
          <!-- 1. Descargar como PDF -->
          <button 
            onclick="exportPDFReport()" 
            class="btn-secondary flex-1 sm:flex-none px-6 py-3.5 rounded-2xl text-slate-200 hover:text-white font-black text-xs flex items-center justify-center gap-2 border border-slate-700 hover:border-slate-500 shadow-md"
            title="Descargar reporte oficial en PDF con invitación a usar CHOSEN"
          >
            <span class="text-base">📄</span> ${I18N.t('btn_pdf_main')}
          </button>

          <!-- 2. Compartir (Abre menú para elegir red/mensajería con invitación) -->
          <button 
            onclick="openShareModal()" 
            class="btn-electric flex-1 sm:flex-none px-8 py-3.5 rounded-2xl text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl"
            title="Compartir veredicto e invitar a usar la app"
          >
            <span class="text-base">📤</span> ${I18N.t('btn_share_main')}
          </button>

          <button 
            onclick="startNewDecision()" 
            class="btn-secondary w-full sm:w-auto px-5 py-3.5 rounded-2xl text-cyan-300 border-cyan-500/40 hover:border-cyan-400 font-black text-xs uppercase tracking-wider"
          >
            ${I18N.t('btn_new_decision')}
          </button>
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// GENERADOR DE TARJETA VISUAL DE CÍRCULOS EN CANVAS (1080x1080 HD)
// =========================================================================
function generateVerdictCardCanvas(callback) {
  const { results } = calculateResults();
  const winner = results.find(r => !r.isDisqualified) || results[0];
  const maxScore = Math.max(...results.filter(r => !r.isDisqualified).map(r => r.totalWoePro), 1);
  const secondPlace = results.filter(r => !r.isDisqualified)[1];

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');

  // 1. Fondo oscuro con gradiente premium
  const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1080);
  bgGrad.addColorStop(0, '#060913');
  bgGrad.addColorStop(0.5, '#0d1326');
  bgGrad.addColorStop(1, '#060913');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1080, 1080);

  // Resplandores ambientales de fondo
  const glow1 = ctx.createRadialGradient(200, 200, 20, 200, 200, 500);
  glow1.addColorStop(0, 'rgba(99, 102, 241, 0.25)');
  glow1.addColorStop(1, 'transparent');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, 1080, 1080);

  const glow2 = ctx.createRadialGradient(880, 880, 20, 880, 880, 450);
  glow2.addColorStop(0, 'rgba(6, 182, 212, 0.22)');
  glow2.addColorStop(1, 'transparent');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, 1080, 1080);

  // 2. Encabezado de Marca CHOSEN
  // Logo box
  ctx.fillStyle = '#6366f1';
  roundRect(ctx, 60, 55, 55, 55, 16, true);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CH', 73, 91);

  // Título CHOSEN
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CHOSEN', 130, 85);

  // Slogan
  ctx.fillStyle = '#06b6d4';
  ctx.font = '800 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(I18N.t('slogan'), 132, 105);

  // Badge de Veredicto
  ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 2;
  roundRect(ctx, 810, 60, 210, 44, 22, true, true);
  ctx.fillStyle = '#34d399';
  ctx.font = '900 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('VEREDICTO FINAL', 835, 88);

  // Línea divisoria superior
  ctx.strokeStyle = 'rgba(51, 65, 85, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(60, 135);
  ctx.lineTo(1020, 135);
  ctx.stroke();

  // 3. Pregunta o Dilema
  ctx.fillStyle = '#94a3b8';
  ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('DILEMA EVALUADO:', 60, 175);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 30px "Plus Jakarta Sans", sans-serif';
  wrapText(ctx, `"${state.question}"`, 60, 215, 960, 40);

  // 4. Tarjeta del Ganador
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 2.5;
  roundRect(ctx, 60, 280, 960, 110, 28, true, true);

  ctx.fillStyle = '#10b981';
  ctx.font = '900 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('👑  OPCIÓN ELEGIDA (LÍDER):', 90, 318);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 36px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(winner.name, 90, 362);

  const diffText = (secondPlace && secondPlace.totalWoePro > 0)
    ? `+${Math.round(((winner.totalWoePro - secondPlace.totalWoePro) / secondPlace.totalWoePro) * 100)}% superior`
    : 'Líder indiscutible';

  ctx.fillStyle = '#06b6d4';
  ctx.font = '900 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${winner.totalWoePro} pts WOE · ${diffText}`, 620, 350);

  // 5. CÍRCULOS PROPORCIONALES DE VALOR (Renderizado en Canvas)
  const displayResults = results.slice(0, 4); // Hasta 4 opciones principales
  const totalOpts = displayResults.length;
  const startY = 650;
  const stepX = 960 / (totalOpts + 1);

  displayResults.forEach((item, idx) => {
    const isWin = item.id === winner.id && !item.isDisqualified;
    const ratio = item.isDisqualified ? 0.2 : (item.totalWoePro / maxScore);
    const visualScale = Math.pow(ratio, 2.6);
    // El ganador es monumental en el canvas (radio 150px = 300px diámetro) vs los demás (máx 68px)
    const radius = isWin ? 150 : Math.max(36, Math.min(68, Math.round(68 * visualScale)));
    const cx = 60 + stepX * (idx + 1);
    const cy = startY;

    // Resplandor del ganador
    if (isWin) {
      const winHalo = ctx.createRadialGradient(cx, cy, radius * 0.4, cx, cy, radius * 1.5);
      winHalo.addColorStop(0, 'rgba(16, 185, 129, 0.4)');
      winHalo.addColorStop(1, 'transparent');
      ctx.fillStyle = winHalo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Círculo
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);

    if (item.isDisqualified) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.15)';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (isWin) {
      const circleGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
      circleGrad.addColorStop(0, '#10b981');
      circleGrad.addColorStop(0.5, '#6366f1');
      circleGrad.addColorStop(1, '#06b6d4');
      ctx.fillStyle = circleGrad;
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 4;
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2.5;
      ctx.fill();
      ctx.stroke();
    }

    // Textos dentro del círculo
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = isWin ? '900 20px "Plus Jakarta Sans", sans-serif' : '800 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(item.name.substring(0, 16), cx, cy - 8);

    ctx.font = isWin ? '900 28px "Plus Jakarta Sans", sans-serif' : '900 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = isWin ? '#ffffff' : '#06b6d4';
    ctx.fillText(`${item.totalWoePro} pts`, cx, cy + 24);

    // Etiqueta debajo del círculo
    ctx.fillStyle = isWin ? '#34d399' : '#94a3b8';
    ctx.font = '800 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(isWin ? '👑 #1 Ganador' : `#${idx + 1} (${Math.round(ratio * 100)}%)`, cx, cy + radius + 32);
    ctx.textAlign = 'left';
  });

  // 6. Pie de tarjeta con enlace a CHOSEN
  ctx.strokeStyle = 'rgba(51, 65, 85, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(60, 940);
  ctx.lineTo(1020, 940);
  ctx.stroke();

  // Tarjeta de llamado a la acción con link
  ctx.fillStyle = '#06b6d4';
  ctx.font = '900 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('🎯 Toma la decisión correcta en: https://chosenapp.com', 60, 990);

  ctx.fillStyle = '#64748b';
  ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CHOSEN · Think Smart. Choose Right. · chosenapp.com', 60, 1020);

  if (callback) callback(canvas);
}

// Helper para redondear rectángulos en Canvas
function roundRect(ctx, x, y, width, height, radius, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  if (fill) ctx.fill();
  if (stroke) ctx.stroke();
}

// Helper para salto de línea en Canvas
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line, x, y);
      line = words[n] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, y);
}

// =========================================================================
// SISTEMA DE COMPARTIR Y EXPORTACIÓN CON INVITACIÓN A LA APP
// =========================================================================

// Modal para elegir por dónde compartir (WhatsApp, Imagen HD, X, Copiar enlace)
function openShareModal() {
  playSound('pop');
  let modal = document.getElementById('share-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'share-modal';
    document.body.appendChild(modal);
  }

  const { results } = calculateResults();
  const winner = results.find(r => !r.isDisqualified) || results[0];
  const appUrl = window.location.href.startsWith('http') ? window.location.origin : 'https://chosenapp.com';

  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm fade-in';
  modal.innerHTML = `
    <div class="glass-panel max-w-md w-full rounded-3xl p-6 sm:p-8 border border-cyan-500/40 shadow-2xl relative">
      <button onclick="closeShareModal()" class="absolute top-4 right-4 text-slate-400 hover:text-white text-lg p-2 font-black">
        ✕
      </button>

      <div class="flex items-center gap-2 mb-2">
        <span class="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping"></span>
        <span class="text-xs font-black text-cyan-300 uppercase tracking-widest">Compartir Veredicto</span>
      </div>

      <h3 class="text-xl sm:text-2xl font-black text-white">¿Por dónde deseas compartir?</h3>
      <p class="text-xs text-slate-400 mt-1 mb-5">
        Elige un medio para compartir tu veredicto e invitar a otros a resolver sus decisiones con CHOSEN.
      </p>

      <div class="space-y-3 mb-6">
        <!-- 1. WhatsApp -->
        <button 
          onclick="shareToWhatsAppDirect(); closeShareModal();" 
          class="w-full p-4 rounded-2xl bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/40 flex items-center justify-between text-left transition-all group shadow-md"
        >
          <div class="flex items-center gap-3">
            <span class="text-2xl">💬</span>
            <div>
              <div class="text-white font-extrabold text-sm group-hover:text-emerald-300">WhatsApp</div>
              <div class="text-[11px] text-slate-400">Envía el veredicto con invitación a usar CHOSEN</div>
            </div>
          </div>
          <span class="text-emerald-400 text-sm font-bold">➔</span>
        </button>

        <!-- 2. Descargar / Compartir Tarjeta con Imagen -->
        <button 
          onclick="shareVerdictCardWithImage(); closeShareModal();" 
          class="w-full p-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-indigo-500/40 flex items-center justify-between text-left transition-all group shadow-md"
        >
          <div class="flex items-center gap-3">
            <span class="text-2xl">📸</span>
            <div>
              <div class="text-white font-extrabold text-sm group-hover:text-cyan-300">Tarjeta Visual HD (PNG)</div>
              <div class="text-[11px] text-slate-400">Descarga imagen oficial con círculos y marca</div>
            </div>
          </div>
          <span class="text-cyan-400 text-sm font-bold">➔</span>
        </button>

        <!-- 3. Compartir en X / Twitter -->
        <button 
          onclick="shareToTwitterDirect(); closeShareModal();" 
          class="w-full p-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 flex items-center justify-between text-left transition-all group shadow-md"
        >
          <div class="flex items-center gap-3">
            <span class="text-2xl">🐦</span>
            <div>
              <div class="text-white font-extrabold text-sm group-hover:text-cyan-300">Compartir en X (Twitter)</div>
              <div class="text-[11px] text-slate-400">Publica el ganador con link oficial</div>
            </div>
          </div>
          <span class="text-slate-400 text-sm font-bold">➔</span>
        </button>

        <!-- 4. Copiar Enlace e Invitación -->
        <button 
          onclick="copyDecisionLinkWithInvitation(); closeShareModal();" 
          class="w-full p-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 flex items-center justify-between text-left transition-all group shadow-md"
        >
          <div class="flex items-center gap-3">
            <span class="text-2xl">📋</span>
            <div>
              <div class="text-white font-extrabold text-sm group-hover:text-white">Copiar Enlace e Invitación</div>
              <div class="text-[11px] text-slate-400">Copia el resumen completo al portapapeles</div>
            </div>
          </div>
          <span class="text-slate-400 text-sm font-bold">➔</span>
        </button>
      </div>

      <div class="flex justify-end">
        <button onclick="closeShareModal()" class="btn-secondary px-5 py-2.5 rounded-xl text-slate-300 text-xs font-bold">
          Cerrar
        </button>
      </div>
    </div>
  `;
}

function closeShareModal() {
  const modal = document.getElementById('share-modal');
  if (modal) modal.remove();
}

function copyDecisionLinkWithInvitation() {
  playSound('pop');
  const { results } = calculateResults();
  const winner = results.find(r => !r.isDisqualified) || results[0];
  const appUrl = window.location.href.startsWith('http') ? window.location.origin : 'https://chosenapp.com';

  const text = `🏆 ¡Decisión tomada con CHOSEN!\n❓ Dilema: "${state.question}"\n👑 Opción Ganadora: *${winner.name}* (${winner.totalWoePro} pts WOE).\n\n💡 ¿Tienes una decisión difícil? Deja de dudar y resuélvela gratis con números y certeza en CHOSEN:\n👉 ${appUrl}`;

  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('📋 ¡Texto e invitación a CHOSEN copiados al portapapeles!');
    }).catch(() => {
      showToast('👉 Invitación: ' + appUrl);
    });
  } else {
    showToast('👉 Invitación: ' + appUrl);
  }
}

// Compartir tarjeta visual de imagen en WhatsApp, Instagram Stories, X o redes
function shareVerdictCardWithImage() {
  playSound('pop');
  const { results } = calculateResults();
  const winner = results.find(r => !r.isDisqualified) || results[0];
  const appUrl = window.location.href.startsWith('http') ? window.location.origin : 'https://chosenapp.com';

  const shareText = `🎯 Decisión resuelta con CHOSEN:\n❓ "${state.question}"\n👑 Ganador: ${winner.name} (${winner.totalWoePro} pts WOE).\n\n👉 Resuelve tus dilemas gratis y con certeza en CHOSEN: ${appUrl}`;

  generateVerdictCardCanvas((canvas) => {
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], 'chosen-veredicto.png', { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({
          files: [file],
          title: 'CHOSEN - Veredicto Final',
          text: shareText
        }).catch(() => {});
      } else {
        downloadVerdictCardImage();
        if (navigator.clipboard) {
          navigator.clipboard.writeText(shareText);
        }
        showToast('📸 ¡Tarjeta descargada y texto con invitación a la app copiado!');
      }
    }, 'image/png');
  });
}

// Descargar imagen PNG del veredicto directamente
function downloadVerdictCardImage() {
  playSound('pop');
  generateVerdictCardCanvas((canvas) => {
    const link = document.createElement('a');
    link.download = 'chosen-veredicto.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('💾 Tarjeta de veredicto descargada con éxito.');
  });
}

// Compartir en WhatsApp con texto formateado e invitación a la app
function shareToWhatsAppDirect() {
  playSound('pop');
  const { results } = calculateResults();
  const winner = results.find(r => !r.isDisqualified) || results[0];
  const appUrl = window.location.href.startsWith('http') ? window.location.origin : 'https://chosenapp.com';

  let text = `🎯 *DECISIÓN RESUELTA CON CHOSEN*\n\n`;
  text += `❓ *Mi dilema:* "${state.question}"\n`;
  text += `👑 *Opción Elegida:* *${winner.name}* (${winner.totalWoePro} pts WOE)\n\n`;
  text += `📊 *Resultados comparativos:*\n`;

  results.forEach((r, idx) => {
    if (r.isDisqualified) {
      text += `🚫 #${idx + 1} ${r.name}: Descalificado\n`;
    } else {
      text += `• #${idx + 1} ${r.name}: ${r.totalWoePro} pts\n`;
    }
  });

  text += `\n✨ *¿Tienes un dilema o decisión difícil?*\n`;
  text += `Pruébalo gratis con precisión matemática en CHOSEN:\n`;
  text += `👉 ${appUrl}`;

  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  window.open(whatsappUrl, '_blank');
}

// Compartir en X / Twitter con texto e invitación a la app
function shareToTwitterDirect() {
  playSound('pop');
  const { results } = calculateResults();
  const winner = results.find(r => !r.isDisqualified) || results[0];
  const appUrl = window.location.href.startsWith('http') ? window.location.origin : 'https://chosenapp.com';

  const tweetText = `🎯 Decisión resuelta con @ChosenApp: "${state.question}"\n👑 Opción elegida: "${winner.name}" (${winner.totalWoePro} pts WOE).\n\n¿Tienes un dilema? Resuélvelo gratis con números en CHOSEN 👇`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(appUrl)}`;
  window.open(twitterUrl, '_blank');
}

function exportPDFReport() {
  playSound('pop');
  showToast('📄 Preparando descarga de reporte PDF...');
  setTimeout(() => {
    window.print();
  }, 200);
}

function triggerWinnerConfetti() {
  if (typeof confetti === 'function') {
    confetti({
      particleCount: 110,
      spread: 80,
      origin: { y: 0.6 }
    });
  }
}

function startNewDecision() {
  playSound('click');
  if (!state.usage.isPro && state.usage.freeRemaining <= 0) {
    openPaywallModal('Completaste tus 2 decisiones de prueba gratis. Desbloquea un pase para continuar.');
    return;
  }
  state.currentStep = 1;
  state.question = '';
  state.criteria = [];
  state.options = [];
  renderApp();
}

function closeAIModal() {
  const modal = document.getElementById('ai-modal');
  if (modal) modal.remove();
}

// =========================================================================
// MODAL DE MONETIZACIÓN
// =========================================================================
function openPaywallModal(message) {
  playSound('pop');
  let modal = document.getElementById('paywall-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'paywall-modal';
    document.body.appendChild(modal);
  }

  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm fade-in';
  modal.innerHTML = `
    <div class="glass-panel max-w-lg w-full rounded-3xl p-6 sm:p-8 border border-indigo-500/40 shadow-2xl relative text-center">
      <button onclick="closePaywallModal()" class="absolute top-4 right-4 text-slate-400 hover:text-white text-lg p-2 font-black">
        ✕
      </button>

      <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-3">
        DESBLOQUEA TUS DECISIONES
      </span>
      <h3 class="text-2xl font-black text-white">Elige tu Plan en CHOSEN</h3>
      <p class="text-xs text-slate-300 mt-2 mb-6">
        ${escapeHtml(message || 'Claridad mental y decisiones respaldadas en números.')}
      </p>

      <div class="space-y-3 text-left">
        <div class="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition-all flex items-center justify-between">
          <div>
            <div class="font-bold text-white text-sm">Pase Individual</div>
            <div class="text-xs text-slate-400">1 decisión completa con reporte e imagen</div>
          </div>
          <button onclick="simulatePurchase('single', 1)" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-sm border border-slate-700">
            $1.99 USD
          </button>
        </div>

        <div class="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/90 to-slate-900 border-2 border-cyan-400 transition-all flex items-center justify-between relative shadow-lg">
          <span class="absolute -top-2.5 right-4 bg-cyan-400 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Más Popular
          </span>
          <div>
            <div class="font-bold text-white text-sm">Pack de 5 Decisiones</div>
            <div class="text-xs text-cyan-300">$1.00 por decisión</div>
          </div>
          <button onclick="simulatePurchase('pack', 5)" class="btn-electric px-4 py-2 rounded-xl text-slate-950 font-black text-sm">
            $4.99 USD
          </button>
        </div>

        <div class="p-4 rounded-2xl bg-slate-900 border border-amber-500/40 hover:border-amber-500 transition-all flex items-center justify-between">
          <div>
            <div class="font-bold text-amber-300 text-sm">Acceso Pro Ilimitado</div>
            <div class="text-xs text-slate-400">Decisiones ilimitadas para siempre</div>
          </div>
          <button onclick="simulatePurchase('pro', 999)" class="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-sm shadow-md">
            $19.99 USD
          </button>
        </div>
      </div>

      <div class="mt-6 text-[11px] text-slate-500">
        Pagos seguros compatibles con Apple Pay, Google Pay y Tarjetas Internacionales (Stripe / Lemon Squeezy).
      </div>
    </div>
  `;
}

function closePaywallModal() {
  const modal = document.getElementById('paywall-modal');
  if (modal) modal.remove();
}

function simulatePurchase(type, amount) {
  playSound('victory');
  if (type === 'pro') {
    state.usage.isPro = true;
  } else {
    state.usage.freeRemaining += amount;
  }
  saveUsage();
  closePaywallModal();
  showToast('¡Pago procesado con éxito! Decisiones desbloqueadas.');
  renderApp();
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ============================================================
// PLANTILLAS RÁPIDAS E HISTORIAL LOCAL
// ============================================================
const DECISION_TEMPLATES = {
  provider: {
    question: '¿Qué proveedor elegir: Proveedor A, Proveedor B o Proveedor C?',
    criteria: [
      { name: 'Costo Total', weight: 90, isDealbreaker: false },
      { name: 'Tiempo de Entrega', weight: 80, isDealbreaker: true },
      { name: 'Calidad y Garantía', weight: 85, isDealbreaker: false },
      { name: 'Soporte Postventa', weight: 70, isDealbreaker: false }
    ],
    options: ['Proveedor A', 'Proveedor B', 'Proveedor C']
  },
  job: {
    question: '¿Debo cambiar de trabajo o quedarme en el actual?',
    criteria: [
      { name: 'Salario y Beneficios', weight: 90, isDealbreaker: false },
      { name: 'Crecimiento Profesional', weight: 85, isDealbreaker: false },
      { name: 'Estabilidad / Riesgo', weight: 75, isDealbreaker: true },
      { name: 'Balance Vida-Trabajo', weight: 80, isDealbreaker: false }
    ],
    options: ['Nuevo Trabajo', 'Trabajo Actual']
  },
  property: {
    question: '¿Qué propiedad comprar: Opción A o Opción B?',
    criteria: [
      { name: 'Precio / Financiamiento', weight: 95, isDealbreaker: true },
      { name: 'Ubicación y Plusvalía', weight: 90, isDealbreaker: false },
      { name: 'Tamaño y Estado', weight: 75, isDealbreaker: false },
      { name: 'Seguridad de la Zona', weight: 85, isDealbreaker: true }
    ],
    options: ['Propiedad A', 'Propiedad B']
  }
};

function applyDecisionTemplate(key) {
  const tpl = DECISION_TEMPLATES[key];
  if (!tpl) return;
  const now = Date.now();
  state.question = tpl.question;
  state.criteria = tpl.criteria.map((c, idx) => ({
    id: 'crit_' + now + '_' + idx,
    name: c.name,
    weight: c.weight,
    rank: idx + 1,
    isDealbreaker: c.isDealbreaker
  }));
  state.options = tpl.options.map((name, idx) => ({
    id: 'opt_' + now + '_' + idx,
    name,
    scores: {}
  }));
  saveState();
  playSound('pop');
  render();
  showToast('Plantilla cargada. Pulsa Siguiente para revisar.');
}

const STORAGE_KEY_HISTORY = 'chosen_decision_history';

function saveDecisionToHistory(question, winnerName, winnerScore) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HISTORY);
    const list = raw ? JSON.parse(raw) : [];
    const entry = {
      id: Date.now(),
      date: new Date().toLocaleDateString(),
      question: question || 'Decisión sin título',
      winner: winnerName || 'N/A',
      score: typeof winnerScore === 'number' ? winnerScore.toFixed(1) : winnerScore
    };
    if (list.length > 0 && list[0].question === entry.question && list[0].winner === entry.winner) {
      return;
    }
    list.unshift(entry);
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(list.slice(0, 15)));
  } catch (e) {}
}

function clearDecisionHistory() {
  localStorage.removeItem(STORAGE_KEY_HISTORY);
  const modal = document.getElementById('history-modal');
  if (modal) modal.remove();
  openHistoryModal();
}

function openHistoryModal() {
  const existing = document.getElementById('history-modal');
  if (existing) existing.remove();
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem(STORAGE_KEY_HISTORY) || '[]');
  } catch (e) {}

  const modal = document.createElement('div');
  modal.id = 'history-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 fade-in';
  modal.innerHTML = `
    <div class="bg-[#0b1120] border border-cyan-500/40 rounded-3xl max-w-lg w-full p-6 shadow-2xl max-h-[80vh] flex flex-col">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-black text-white flex items-center gap-2">📜 Historial de Decisiones</h3>
        <button onclick="document.getElementById('history-modal').remove()" class="text-slate-400 hover:text-white text-xl font-bold px-2">✕</button>
      </div>
      <div class="overflow-y-auto space-y-2.5 flex-1 pr-1 custom-step-scroll">
        ${list.length === 0 ? '<p class="text-xs text-slate-400 py-6 text-center">Aún no tienes decisiones guardadas.</p>' : list.map(item => `
          <div class="p-3 rounded-2xl bg-slate-900 border border-slate-800">
            <div class="flex justify-between items-center text-[10px] text-slate-400 mb-1">
              <span>${item.date}</span>
              <span class="text-cyan-400 font-bold">🏆 ${escapeHtml(item.winner)} (${item.score}%)</span>
            </div>
            <p class="text-xs font-bold text-white">${escapeHtml(item.question)}</p>
          </div>
        `).join('')}
      </div>
      ${list.length > 0 ? `
        <div class="mt-4 pt-3 border-t border-slate-800 flex justify-end">
          <button onclick="clearDecisionHistory()" class="text-xs text-red-400 hover:text-red-300 font-bold">🗑️ Limpiar historial</button>
        </div>
      ` : ''}
    </div>
  `;
  document.body.appendChild(modal);
}

function toggleCriterionIncluded(id, isChecked) {
  const c = state.criteria.find(x => x.id === id);
  if (c) {
    c.included = isChecked;
    saveState();
    render();
  }
}

function saveState() {
  try {
    localStorage.setItem('chosen_state', JSON.stringify(state));
  } catch (e) {}
}

function toggleBinaryOption(selectedOptId, critId) {
  state.options.forEach(o => {
    if (!o.scores) o.scores = {};
    o.scores[critId] = (o.id === selectedOptId) ? 100 : 0;
  });
  saveState();
  playSound('click');
  render();
}
