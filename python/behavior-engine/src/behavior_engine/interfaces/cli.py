from __future__ import annotations

import argparse
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import List

from rich.console import Console
from rich.panel import Panel
from rich.table import Table

from behavior_engine.config import EngineSettings
from behavior_engine.engine.pipeline import run_pipeline
from behavior_engine.ingestion.whatsapp import WhatsAppParser
from behavior_engine.models.schemas import ContextType, MessageEvent, PolicyGoal

console = Console()


def _demo_messages() -> List[MessageEvent]:
    t0 = datetime(2026, 11, 28, 9, 0, tzinfo=timezone.utc)
    raw = [
        ("other", "Elena", 0, "Morning! The API schema looks super clean and ready for Friday."),
        ("self", "You", 5, "Great! Are we still holding webhooks out of this sprint?"),
        ("other", "Elena", 9, "Yes, keeping it focused on core stability."),
        ("self", "You", 180, "Heads up—I bundled the webhook adapter into the same PR."),
        ("other", "Elena", 215, "Wait, I guess I thought we agreed not to touch webhooks? That kind of complicates QA."),
        ("other", "Elena", 222, "Honestly this is really frustrating!! We locked scope and now QA is blocked!"),
    ]
    return [
        MessageEvent(
            id=f"demo_{i}",
            participant_id="elena",
            sender_role=role,  # type: ignore[arg-type]
            sender_name=name,
            timestamp=t0 + timedelta(minutes=mins),
            text=txt,
            context=ContextType.WORK,
        )
        for i, (role, name, mins, txt) in enumerate(raw)
    ]


def analyze_and_render(events: List[MessageEvent], goal: PolicyGoal) -> None:
    settings = EngineSettings()
    result = run_pipeline(
        events,
        goal=goal,
        alpha_short=settings.alpha_short,
        alpha_base=settings.alpha_base,
        drift_window=settings.drift_window,
        laplace_lambda=settings.laplace_lambda,
    )
    if not result.snapshots or result.recommendation is None:
        console.print("[red]No participant messages found to analyze.[/red]")
        return

    latest = result.snapshots[-1]
    rec = result.recommendation

    table = Table(title="BehaviorEngine 5D State Telemetry (Baseline vs. Short-Term)")
    table.add_column("Dimension")
    table.add_column("Baseline S_base", justify="right")
    table.add_column("Short-Term S_short", justify="right")
    table.add_column("Anomaly Delta", justify="right")
    table.add_column("Drift dS/dt", justify="right")

    for dim in ("valence", "arousal", "engagement", "directness", "trust"):
        b = getattr(latest.baseline, dim)
        s = getattr(latest.short_term, dim)
        d = getattr(latest.anomaly, dim)
        v = getattr(latest.drift_velocity, dim)
        table.add_row(dim.capitalize(), f"{b:+.3f}", f"{s:+.3f}", f"{d:+.3f}", f"{v:+.3f}")

    console.print(table)
    console.print(
        Panel(
            f"[bold]Archetype:[/bold] {rec.current_archetype.value} ({latest.archetype_confidence:.0%})\n"
            f"[bold]Recommended Strategy:[/bold] {rec.top_action.value} (Q={rec.expected_utility:+.3f}, "
            f"preference={rec.confidence:.0%}, observed-data share={rec.empirical_share:.0%})\n"
            f"[bold]Word Count Target:[/bold] {rec.rules.word_count_range[0]}–{rec.rules.word_count_range[1]} words | Question: {rec.rules.ask_question}\n"
            f"[bold]Diagnostic:[/bold] {rec.diagnostic_summary}",
            title="Reaction Policy Recommendation",
        )
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="BehaviorEngine CLI")
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("demo", help="Run built-in behavioral escalation demo")
    wa = sub.add_parser("analyze-whatsapp", help="Analyze a WhatsApp .txt export")
    wa.add_argument("path", type=Path)
    wa.add_argument("--self-name", required=True)
    wa.add_argument("--context", default="casual", choices=[c.value for c in ContextType])
    wa.add_argument("--goal", default="build_rapport", choices=[g.value for g in PolicyGoal])
    wa.add_argument("--date-order", default="auto", choices=["auto", "DMY", "MDY", "YMD"])

    args = parser.parse_args()
    if args.cmd == "demo":
        analyze_and_render(_demo_messages(), PolicyGoal.DE_ESCALATE)
    elif args.cmd == "analyze-whatsapp":
        raw = args.path.read_text(encoding="utf-8")
        events = WhatsAppParser(date_order=args.date_order).parse(
            raw, "participant", args.self_name, ContextType(args.context)
        )
        analyze_and_render(events, PolicyGoal(args.goal))


if __name__ == "__main__":
    main()
