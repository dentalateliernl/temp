#!/usr/bin/env python3
"""AI Social Media Post Generator for Dental Atelier (LinkedIn).

Generates informative and educational Dutch LinkedIn posts with reusable templates.
"""

from __future__ import annotations

import argparse
import random
from dataclasses import dataclass


@dataclass(frozen=True)
class PostTheme:
    title: str
    intro: str
    insights: tuple[str, str, str]
    tip: str
    call_to_action: str


THEMES: tuple[PostTheme, ...] = (
    PostTheme(
        title="Waarom preventieve mondzorg je later veel kan besparen",
        intro=(
            "Wist je dat regelmatige controle bij de tandarts niet alleen goed is voor je glimlach, "
            "maar ook voor je algemene gezondheid?"
        ),
        insights=(
            "Tandplak en beginnende gaatjes kunnen vaak vroegtijdig worden opgespoord, nog vóór je klachten krijgt.",
            "Ontstekingen in het tandvlees kunnen invloed hebben op je algehele welzijn.",
            "Preventieve afspraken zijn meestal minder ingrijpend (en vaak minder kostbaar) dan uitgestelde behandelingen.",
        ),
        tip="Plan elke 6 maanden een controle en reiniging, ook als je nergens last van hebt.",
        call_to_action="Wanneer was jouw laatste controle? Deel je ervaring in de comments.",
    ),
    PostTheme(
        title="3 veelgemaakte fouten bij tandenpoetsen (en hoe je ze vermijdt)",
        intro="Een goede poetsroutine lijkt simpel, maar kleine fouten maken een groot verschil.",
        insights=(
            "Te hard poetsen kan je tandglazuur en tandvlees beschadigen.",
            "Korter dan 2 minuten poetsen laat vaak tandplak achter op moeilijk bereikbare plekken.",
            "Een versleten tandenborstel reinigt minder effectief; vervang deze elke 3 maanden.",
        ),
        tip="Gebruik een zachte borstel en poets 2x per dag gedurende 2 minuten met rustige, cirkelvormige bewegingen.",
        call_to_action="Welke poetsgewoonte heb jij recent verbeterd?",
    ),
    PostTheme(
        title="Waarom flossen (of ragers) geen extraatje is, maar een must",
        intro="Poetsen alleen reinigt niet alles: tussen je tanden blijft vaak plaque achter.",
        insights=(
            "Interdentale reiniging helpt om tandvleesproblemen te voorkomen.",
            "Dagelijks reinigen tussen tanden vermindert de kans op gaatjes op moeilijk bereikbare contactpunten.",
            "Ragers kunnen voor veel mensen effectiever zijn dan flosdraad, afhankelijk van de ruimte tussen tanden.",
        ),
        tip="Vraag je mondhygiënist welke maat rager het beste past bij jouw gebit.",
        call_to_action="Gebruik jij flosdraad of ragers? Laat het ons weten.",
    ),
)


def build_post(theme: PostTheme, include_hashtags: bool) -> str:
    bullet_points = "\n".join(f"• {insight}" for insight in theme.insights)

    hashtags = "\n\n#DentalAtelier #Mondzorg #Preventie #Gezondheid #LinkedInTips"
    post = (
        f"🦷 {theme.title}\n\n"
        f"{theme.intro}\n\n"
        f"Wat je moet weten:\n"
        f"{bullet_points}\n\n"
        f"Praktische tip van Dental Atelier:\n"
        f"✅ {theme.tip}\n\n"
        f"{theme.call_to_action}"
    )
    if include_hashtags:
        post += hashtags
    return post


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Genereer een informatieve en educatieve LinkedIn post voor Dental Atelier."
    )
    parser.add_argument(
        "--theme-index",
        type=int,
        default=None,
        help="Kies een specifiek thema (0, 1, 2, ...). Laat leeg voor een willekeurig thema.",
    )
    parser.add_argument(
        "--no-hashtags",
        action="store_true",
        help="Genereer de post zonder hashtags.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()

    if args.theme_index is None:
        theme = random.choice(THEMES)
    elif 0 <= args.theme_index < len(THEMES):
        theme = THEMES[args.theme_index]
    else:
        raise SystemExit(
            f"Ongeldige --theme-index {args.theme_index}. Kies een waarde tussen 0 en {len(THEMES) - 1}."
        )

    print(build_post(theme, include_hashtags=not args.no_hashtags))


if __name__ == "__main__":
    main()
