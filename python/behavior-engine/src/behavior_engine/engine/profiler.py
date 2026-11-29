from __future__ import annotations

from typing import List

from behavior_engine.models.schemas import StateSnapshot


class BehavioralProfiler:
    """Detects statistically meaningful deviations between short-term mood and long-term baseline."""

    def detect_shifts(self, snapshot: StateSnapshot) -> List[str]:
        alerts: List[str] = []
        if snapshot.anomaly_norm > 0.45:
            alerts.append(
                f"Mood anomaly norm={snapshot.anomaly_norm:.2f} exceeds 0.45 baseline threshold."
            )
        dv = snapshot.drift_velocity
        if dv.valence < -0.08 and dv.arousal > 0.08:
            alerts.append(
                f"Escalation trajectory: dv/dt={dv.valence:.2f}, da/dt=+{dv.arousal:.2f}."
            )
        elif dv.engagement < -0.08:
            alerts.append(
                f"Withdrawal drift: de/dt={dv.engagement:.2f} over recent sliding window."
            )
        if snapshot.latency_z_score > 1.1:
            alerts.append(f"Latency spike: z=+{snapshot.latency_z_score:.2f} sigma.")
        if snapshot.token_asymmetry < 0.55:
            alerts.append(f"Effort contraction: {snapshot.token_asymmetry:.2f}x rolling baseline.")
        return alerts
