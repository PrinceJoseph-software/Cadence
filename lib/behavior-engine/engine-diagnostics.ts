import { classifyTrend, hasEffortContraction, hasLatencySpike as hasLatencySpikeSignal, hasMoodAnomaly } from './signals';
import type { UIStrings } from './i18n';
import type { LanguageCode, PolicyGoal, StateSnapshot } from './types';

/** The technical diagnostic summary and shift alerts, worded per language. */
export function buildLocalizedDiagnosticSummary(
  snapshot: StateSnapshot,
  goal: PolicyGoal,
  language: LanguageCode,
  labels: Pick<UIStrings, 'archetypes' | 'goals'>
): { summary: string; shiftAlerts: string[] } {
  const { shortTerm, baseline, anomaly, driftVelocity, archetype, temporal, effort, linguistic } =
    snapshot;
  const loc = labels;
  const archLabel = loc.archetypes[archetype].label;
  const goalLabel = loc.goals[goal].technical;
  const shiftAlerts: string[] = [];

  const axisNames: Record<
    LanguageCode,
    [string, string, string, string, string]
  > = {
    en: ['Valence', 'Arousal', 'Engagement', 'Directness', 'Trust/LSM'],
    es: ['Valencia', 'Activación', 'Compromiso', 'Franqueza', 'Confianza/LSM'],
    fr: ['Valence', 'Activation', 'Engagement', 'Franchise', 'Confiance/LSM'],
    de: ['Valenz', 'Erregung', 'Engagement', 'Direktheit', 'Vertrauen/LSM'],
    pt: ['Valência', 'Ativação', 'Engajamento', 'Objetividade', 'Confiança/LSM'],
    it: ['Valenza', 'Attivazione', 'Coinvolgimento', 'Franchezza', 'Fiducia/LSM'],
    ja: ['感情価', '覚醒度', '関与度', '率直さ', '信頼/LSM'],
    zh: ['效价', '唤醒度', '投入度', '直接度', '信任/LSM'],
    ko: ['정서가', '각성도', '참여도', '직설성', '신뢰/LSM'],
    ar: ['التكافؤ', 'الاستثارة', 'التفاعل', 'الصراحة', 'الثقة/LSM'],
  };

  const names = axisNames[language];
  const axes: Array<[string, number]> = [
    [names[0], anomaly.valence],
    [names[1], anomaly.arousal],
    [names[2], anomaly.engagement],
    [names[3], anomaly.directness],
    [names[4], anomaly.trust],
  ];
  axes.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const [topAxis, delta] = axes[0];
  const deltaStr = `${delta >= 0 ? '+' : ''}${delta.toFixed(2)}`;
  const normStr = snapshot.anomalyNorm.toFixed(2);
  const dvStr = driftVelocity.valence.toFixed(2);
  const daStr = `+${driftVelocity.arousal.toFixed(2)}`;
  const deStr = driftVelocity.engagement.toFixed(2);
  const dtStr = `+${driftVelocity.trust.toFixed(2)}`;
  const lsmPct = (linguistic.lsmScore * 100).toFixed(0);

  const hasAnomaly = hasMoodAnomaly(snapshot);
  const trend = classifyTrend(driftVelocity);
  const isEscalating = trend === 'heating';
  const isWithdrawing = trend === 'pulling';
  const isWarming = trend === 'warming';
  const hasLatencySpike = hasLatencySpikeSignal(snapshot);
  const hasEffortDrop = hasEffortContraction(snapshot);

  switch (language) {
    case 'es': {
      if (hasAnomaly) shiftAlerts.push(`Anomalía de tono (‖Δ‖=${normStr}): ${topAxis} cambió ${deltaStr} frente a la base.`);
      if (isEscalating) shiftAlerts.push(`Trayectoria de escalada (dv/dt=${dvStr}, da/dt=${daStr}): acelerando hacia conflicto.`);
      else if (isWithdrawing) shiftAlerts.push(`Deriva de retraimiento (de/dt=${deStr}): baja el esfuerzo de respuesta.`);
      else if (isWarming) shiftAlerts.push(`Trayectoria de reparación (dv/dt=+${dvStr}, dτ/dt=${dtStr}).`);
      if (hasLatencySpike) shiftAlerts.push(`Pico de latencia (z=+${temporal.latencyZScore.toFixed(2)}σ sobre la media).`);
      if (hasEffortDrop) shiftAlerts.push(`Contracción de extensión (${effort.tokenAsymmetry.toFixed(2)}x de su media).`);
      return {
        shiftAlerts,
        summary: `El participante está en ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)}) frente a su base (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}). Sincronía LSM en ${lsmPct}%. Optimizando para "${goalLabel}".`,
      };
    }
    case 'fr': {
      if (hasAnomaly) shiftAlerts.push(`Anomalie de ton (‖Δ‖=${normStr}) : ${topAxis} a dévié de ${deltaStr} par rapport à la base.`);
      if (isEscalating) shiftAlerts.push(`Trajectoire d’escalade (dv/dt=${dvStr}, da/dt=${daStr}) : tension croissante.`);
      else if (isWithdrawing) shiftAlerts.push(`Dérive de retrait (de/dt=${deStr}) : baisse d’investissement.`);
      else if (isWarming) shiftAlerts.push(`Trajectoire de réchauffement (dv/dt=+${dvStr}, dτ/dt=${dtStr}).`);
      if (hasLatencySpike) shiftAlerts.push(`Pic de latence (z=+${temporal.latencyZScore.toFixed(2)}σ au-dessus de la référence).`);
      if (hasEffortDrop) shiftAlerts.push(`Contraction d’effort (${effort.tokenAsymmetry.toFixed(2)}x la longueur habituelle).`);
      return {
        shiftAlerts,
        summary: `Le participant est en ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)}) vs référence (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}). Synchronie LSM à ${lsmPct}%. Objectif : "${goalLabel}".`,
      };
    }
    case 'de': {
      if (hasAnomaly) shiftAlerts.push(`Stimmungsanomalie (‖Δ‖=${normStr}): ${topAxis} um ${deltaStr} zur Basislinie verschoben.`);
      if (isEscalating) shiftAlerts.push(`Eskalationstrend (dv/dt=${dvStr}, da/dt=${daStr}): zunehmende Spannung.`);
      else if (isWithdrawing) shiftAlerts.push(`Rückzugstrend (de/dt=${deStr}): sinkender Antwortaufwand.`);
      else if (isWarming) shiftAlerts.push(`Erwärmungstrend (dv/dt=+${dvStr}, dτ/dt=${dtStr}).`);
      if (hasLatencySpike) shiftAlerts.push(`Latenz-Anstieg (z=+${temporal.latencyZScore.toFixed(2)}σ über Basislinie).`);
      if (hasEffortDrop) shiftAlerts.push(`Längenrückgang (${effort.tokenAsymmetry.toFixed(2)}x des üblichen Schnitts).`);
      return {
        shiftAlerts,
        summary: `Aktueller Zustand: ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)}) vs. Basis (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}). LSM bei ${lsmPct}%. Ziel: "${goalLabel}".`,
      };
    }
    case 'pt': {
      if (hasAnomaly) shiftAlerts.push(`Anomalia de humor (‖Δ‖=${normStr}): ${topAxis} variou ${deltaStr} frente à base.`);
      if (isEscalating) shiftAlerts.push(`Trajetória de escalada (dv/dt=${dvStr}, da/dt=${daStr}): tensão crescente.`);
      else if (isWithdrawing) shiftAlerts.push(`Tendência de afastamento (de/dt=${deStr}): redução de esforço.`);
      else if (isWarming) shiftAlerts.push(`Trajetória de reaproximação (dv/dt=+${dvStr}, dτ/dt=${dtStr}).`);
      if (hasLatencySpike) shiftAlerts.push(`Pico de latência (z=+${temporal.latencyZScore.toFixed(2)}σ acima da base).`);
      if (hasEffortDrop) shiftAlerts.push(`Contração de extensão (${effort.tokenAsymmetry.toFixed(2)}x do tamanho habitual).`);
      return {
        shiftAlerts,
        summary: `Participante em ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)}) vs. base (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}). LSM em ${lsmPct}%. Otimizando para "${goalLabel}".`,
      };
    }
    case 'it': {
      if (hasAnomaly) shiftAlerts.push(`Anomalia di umore (‖Δ‖=${normStr}): ${topAxis} variato di ${deltaStr} rispetto alla base.`);
      if (isEscalating) shiftAlerts.push(`Traiettoria di escalation (dv/dt=${dvStr}, da/dt=${daStr}): tensione in aumento.`);
      else if (isWithdrawing) shiftAlerts.push(`Deriva di ritiro (de/dt=${deStr}): calo di impegno nella risposta.`);
      else if (isWarming) shiftAlerts.push(`Traiettoria di riavvicinamento (dv/dt=+${dvStr}, dτ/dt=${dtStr}).`);
      if (hasLatencySpike) shiftAlerts.push(`Picco di latenza (z=+${temporal.latencyZScore.toFixed(2)}σ sopra la media).`);
      if (hasEffortDrop) shiftAlerts.push(`Contrazione della lunghezza (${effort.tokenAsymmetry.toFixed(2)}x della media).`);
      return {
        shiftAlerts,
        summary: `Partecipante in ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)}) vs. base (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}). LSM al ${lsmPct}%. Obiettivo: "${goalLabel}".`,
      };
    }
    case 'ja': {
      if (hasAnomaly) shiftAlerts.push(`通常との乖離検知 (‖Δ‖=${normStr}): ${topAxis} が基準から ${deltaStr} 変化しました。`);
      if (isEscalating) shiftAlerts.push(`緊張上昇トレンド (dv/dt=${dvStr}, da/dt=${daStr}): 対立方向へ加速しています。`);
      else if (isWithdrawing) shiftAlerts.push(`離脱・省エネ傾向 (de/dt=${deStr}): 返信の熱量と反応速度が低下しています。`);
      else if (isWarming) shiftAlerts.push(`関係修復トレンド (dv/dt=+${dvStr}, dτ/dt=${dtStr})。`);
      if (hasLatencySpike) shiftAlerts.push(`返信遅延スパイク (z=+${temporal.latencyZScore.toFixed(2)}σ)。`);
      if (hasEffortDrop) shiftAlerts.push(`文量縮小 (通常の ${effort.tokenAsymmetry.toFixed(2)}倍)。`);
      return {
        shiftAlerts,
        summary: `現在の状態は ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)})、基準線 (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}) と比較して文体同調率 LSM は ${lsmPct}% です。「${goalLabel}」を最適化しています。`,
      };
    }
    case 'zh': {
      if (hasAnomaly) shiftAlerts.push(`情绪偏离提醒 (‖Δ‖=${normStr})：${topAxis} 相对基线偏移 ${deltaStr}。`);
      if (isEscalating) shiftAlerts.push(`升级趋势 (dv/dt=${dvStr}, da/dt=${daStr})：对话正快速趋向冲突。`);
      else if (isWithdrawing) shiftAlerts.push(`退缩趋势 (de/dt=${deStr})：投入度与响应度下降。`);
      else if (isWarming) shiftAlerts.push(`缓和修复趋势 (dv/dt=+${dvStr}, dτ/dt=${dtStr})。`);
      if (hasLatencySpike) shiftAlerts.push(`回复延迟突增 (超出基线 z=+${temporal.latencyZScore.toFixed(2)}σ)。`);
      if (hasEffortDrop) shiftAlerts.push(`回复篇幅收缩 (仅为常规长度的 ${effort.tokenAsymmetry.toFixed(2)} 倍)。`);
      return {
        shiftAlerts,
        summary: `对方当前处于 ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)})，对比长期基线 (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)})，语言风格匹配度 LSM 为 ${lsmPct}%。当前优化目标：“${goalLabel}”。`,
      };
    }
    case 'ko': {
      if (hasAnomaly) shiftAlerts.push(`기분 이상치 감지 (‖Δ‖=${normStr}): ${topAxis} 지표가 기준선 대비 ${deltaStr} 이동했습니다.`);
      if (isEscalating) shiftAlerts.push(`갈등 고조 추세 (dv/dt=${dvStr}, da/dt=${daStr}): 긴장감이 빠르게 높아지고 있습니다.`);
      else if (isWithdrawing) shiftAlerts.push(`관여도 저하 추세 (de/dt=${deStr}): 답장 정성과 반응성이 낮아지고 있습니다.`);
      else if (isWarming) shiftAlerts.push(`관계 회복 추세 (dv/dt=+${dvStr}, dτ/dt=${dtStr}).`);
      if (hasLatencySpike) shiftAlerts.push(`응답 지연 급증 (기준선 대비 z=+${temporal.latencyZScore.toFixed(2)}σ).`);
      if (hasEffortDrop) shiftAlerts.push(`메시지 길이 축소 (평소 대비 ${effort.tokenAsymmetry.toFixed(2)}배).`);
      return {
        shiftAlerts,
        summary: `현재 상태는 ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)})이며 기준선(v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}) 대비 문체 동조율 LSM은 ${lsmPct}%입니다. 목표: "${goalLabel}".`,
      };
    }
    case 'ar': {
      if (hasAnomaly) shiftAlerts.push(`شذوذ ملحوظ في النبرة (‖Δ‖=${normStr}): تغير مؤشر ${topAxis} بمقدار ${deltaStr} عن المعتاد.`);
      if (isEscalating) shiftAlerts.push(`مسار تصاعدي (dv/dt=${dvStr}, da/dt=${daStr}): التوتر يتسارع نحو النزاع.`);
      else if (isWithdrawing) shiftAlerts.push(`اتجاه انسحاب (de/dt=${deStr}): تراجع في الجهد وسرعة الاستجابة.`);
      else if (isWarming) shiftAlerts.push(`مسار تحسن وتهدئة (dv/dt=+${dvStr}, dτ/dt=${dtStr}).`);
      if (hasLatencySpike) shiftAlerts.push(`ارتفاع مفاجئ في زمن التأخير (z=+${temporal.latencyZScore.toFixed(2)}σ فوق المتوسط).`);
      if (hasEffortDrop) shiftAlerts.push(`تقلص طول الرسائل (${effort.tokenAsymmetry.toFixed(2)}x من الطول المعتاد).`);
      return {
        shiftAlerts,
        summary: `يقع المشارك حالياً في نمط ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)}) مقارنة بالخط الأساسي (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}). تزامن الأسلوب LSM عند ${lsmPct}%. الهدف النشط: "${goalLabel}".`,
      };
    }
    default: {
      if (hasAnomaly) shiftAlerts.push(`Significant mood anomaly (‖Δ‖=${normStr}): ${topAxis} shifted ${deltaStr} vs. baseline.`);
      if (isEscalating) shiftAlerts.push(`Escalation trajectory detected (dv/dt=${dvStr}, da/dt=${daStr}): accelerating toward conflict.`);
      else if (isWithdrawing) shiftAlerts.push(`Withdrawal drift detected (de/dt=${deStr}): declining effort and responsiveness.`);
      else if (isWarming) shiftAlerts.push(`Repair/warming trajectory (dv/dt=+${dvStr}, dτ/dt=${dtStr}).`);
      if (hasLatencySpike) shiftAlerts.push(`Response latency spike (z=+${temporal.latencyZScore.toFixed(2)}σ above rolling baseline).`);
      if (hasEffortDrop) shiftAlerts.push(`Effort contraction (${effort.tokenAsymmetry.toFixed(2)}x rolling baseline token length).`);
      const vTrend = driftVelocity.valence > 0.05 ? 'warming' : driftVelocity.valence < -0.05 ? 'cooling' : 'steady';
      const eTrend = driftVelocity.engagement > 0.05 ? 'increasingly engaged' : driftVelocity.engagement < -0.05 ? 'pulling back bandwidth' : 'maintaining steady effort';
      return {
        shiftAlerts,
        summary: `Participant currently sits in ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)}) compared to long-term baseline (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}). Short-term trajectory is ${vTrend} and ${eTrend}, with Language Style Matching at ${lsmPct}%. Optimizing for "${goalLabel}".`,
      };
    }
  }
}
