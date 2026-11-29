from __future__ import annotations

import math
from typing import Dict, Optional

from behavior_engine import _constants as C
from behavior_engine.engine.profiler import BehavioralProfiler
from behavior_engine.extractors.emotion import balanced_emotion
from behavior_engine.engine.transitions import ACTIONS, ARCHETYPES, TransitionModel
from behavior_engine.models.schemas import (
    ActionStrategy,
    Archetype,
    BehavioralRules,
    PolicyGoal,
    PolicyRecommendation,
    StateSnapshot,
)

REWARD_VECTORS: Dict[PolicyGoal, Dict[Archetype, float]] = {
    PolicyGoal(g): {Archetype(a): r for a, r in rewards.items()} for g, rewards in C.REWARD_VECTORS.items()
}

_RULES_LIBRARY: Dict[ActionStrategy, BehavioralRules] = {
    ActionStrategy.VALIDATE_EMPATHIZE: BehavioralRules(
        word_count_range=(22, 48),
        ask_question="yes_open",
        tone_calibration="Warm, grounded, slower cadence; acknowledge feeling before facts.",
        avoid=["Defending intent prematurely", "Multi-part interrogations", "Dismissive minimizers"],
        example_framing="I hear why that felt frustrating—thanks for flagging it directly. What felt most off?",
    ),
    ActionStrategy.DEESCALATE_ANCHOR: BehavioralRules(
        word_count_range=(15, 34),
        ask_question="yes_binary",
        tone_calibration="Low-arousal, non-defensive, steady, anchored on shared outcome.",
        avoid=["Exclamation marks or ALL CAPS", "Historical blame", "Walls of text >60 words"],
        example_framing="You are right this timeline is tight. Let us align on the top blocker—scope or handoff?",
    ),
    ActionStrategy.DIRECT_CLARIFY: BehavioralRules(
        word_count_range=(14, 32),
        ask_question="yes_binary",
        tone_calibration="Crisp, objective, zero hedging, respectful of bandwidth.",
        avoid=["Hedging stacks (maybe/kind of)", "Over-apologizing", "Bundling multiple questions"],
        example_framing="To unblock before 3 PM: should we ship option A as-is, or hold for revision?",
    ),
    ActionStrategy.STRATEGIC_SPACE: BehavioralRules(
        word_count_range=(8, 22),
        ask_question="no_statement",
        tone_calibration="Breezy, zero-demand, calm, non-chasing.",
        avoid=["Double-texting nudges", "Passive-aggressive one-word replies", "Demanding immediate timelines"],
        example_framing="No rush at all—take the space you need and ping me whenever your week opens up.",
    ),
    ActionStrategy.MIRROR_PACE: BehavioralRules(
        word_count_range=(18, 42),
        ask_question="yes_open",
        tone_calibration="Match sentence length, inclusive pronouns ('we'), and conversational energy.",
        avoid=["Abruptly dropping to one-word replies", "3x token asymmetry", "Topic hijacking"],
        example_framing="That tracks with what I noticed too. How are you thinking about the next step?",
    ),
    ActionStrategy.PLAYFUL_REFRAME: BehavioralRules(
        word_count_range=(10, 26),
        ask_question="yes_open",
        tone_calibration="Gentle warmth and low-stakes levity.",
        avoid=["Sarcasm when trust is negative", "Heavy meta-analysis", "Forced jokes"],
        example_framing="Fair enough—looks like we survived Monday unscathed. Coffee tomorrow?",
    ),
}

#: Documented context regularisers added to the one-step expected reward Q(s, a). They are the
#: same terms as the TypeScript engine applies (see docs/MATH_SPEC.md §4).
REGULARISERS = (
    "+0.14 strategic_space when withdrawn and latency z > 1",
    "+0.14 deescalate_anchor when arousal drift > 0.08 and valence < -0.2",
    "+0.12 direct_clarify when goal = extract_clarity and arousal < 0.4",
    "-0.20 playful_reframe when volatile or trust < -0.35",
)


def expected_utilities(
    snapshot: StateSnapshot,
    goal: PolicyGoal,
    transitions: TransitionModel,
    reward_overrides: Optional[Dict[Archetype, float]] = None,
) -> Dict[ActionStrategy, float]:
    rewards = {**REWARD_VECTORS[goal], **(reward_overrides or {})}
    s = snapshot.archetype
    out: Dict[ActionStrategy, float] = {}
    for act in ACTIONS:
        probs = transitions.transition_probabilities(s, act)
        q = 0.0
        for sp in ARCHETYPES:
            q += probs[sp] * rewards[sp]
        if act == ActionStrategy.STRATEGIC_SPACE and snapshot.latency_z_score > 1.0 and s == Archetype.WITHDRAWN_LOW_BANDWIDTH:
            q += 0.14
        if act == ActionStrategy.DEESCALATE_ANCHOR and snapshot.drift_velocity.arousal > 0.08 and snapshot.short_term.valence < -0.2:
            q += 0.14
        if act == ActionStrategy.DIRECT_CLARIFY and goal == PolicyGoal.EXTRACT_CLARITY and snapshot.short_term.arousal < 0.4:
            q += 0.12
        if act == ActionStrategy.PLAYFUL_REFRAME and (s == Archetype.VOLATILE_HIGH_AROUSAL or snapshot.short_term.trust < -0.35):
            q -= 0.2
        # Emotion-contingent helping-skills term: ζ · Σ_e q_e A[e][a]
        if snapshot.emotion_mix:
            bal = balanced_emotion(snapshot.emotion_mix)
            q += C.EMOTION_POLICY_WEIGHT * sum(
                bal[e] * C.EMOTION_RESPONSE_AFFINITY[e].get(act.value, 0.0) for e in bal
            )
        out[act] = q
    return out


class PolicyEngine:
    def __init__(self, transitions: TransitionModel) -> None:
        self.transitions = transitions
        self.profiler = BehavioralProfiler()

    def recommend(
        self,
        snapshot: StateSnapshot,
        goal: PolicyGoal,
        reward_overrides: Optional[Dict[Archetype, float]] = None,
    ) -> PolicyRecommendation:
        utilities = expected_utilities(snapshot, goal, self.transitions, reward_overrides)
        ranked = sorted(ACTIONS, key=lambda a: -utilities[a])  # stable, like Array.prototype.sort
        best = ranked[0]
        max_q = max(utilities.values())
        exps = {a: math.exp((q - max_q) * 5.0) for a, q in utilities.items()}
        conf = exps[best] / sum(exps.values())

        s = snapshot.archetype
        summary = (
            f"State={s.value} (v={snapshot.short_term.valence:.2f}, a={snapshot.short_term.arousal:.2f}, "
            f"e={snapshot.short_term.engagement:.2f}, d={snapshot.short_term.directness:.2f}, "
            f"tau={snapshot.short_term.trust:.2f}), LSM={snapshot.lsm_score:.2f}. "
            f"Recommended action={best.value} for goal={goal.value}."
        )
        return PolicyRecommendation(
            goal=goal,
            current_archetype=s,
            top_action=best,
            confidence=conf,
            expected_utility=utilities[best],
            action_utilities=utilities,
            empirical_share=self.transitions.empirical_share(s),
            preference_margin=utilities[best] - utilities[ranked[1]] if len(ranked) > 1 else 0.0,
            rules=_RULES_LIBRARY[best],
            diagnostic_summary=summary,
            shift_alerts=self.profiler.detect_shifts(snapshot),
        )
