#!/usr/bin/env bash
# Downloads the external evaluation datasets into .cache/validation (git-ignored).
# The datasets are NOT redistributed with Cadence: MELD is GPL-3.0 and ESConv is CC BY-NC 4.0,
# so they are fetched at evaluation time and only aggregate metrics are committed.
set -euo pipefail
DIR="$(cd "$(dirname "$0")/../.." && pwd)/.cache/validation"
mkdir -p "$DIR"
MELD="https://raw.githubusercontent.com/declare-lab/MELD/master/data/MELD_Dyadic"
for split in train dev test; do
  curl -fsSL -o "$DIR/meld_dyadic_${split}.csv" "$MELD/${split}_sent_emo_dya.csv"
done
GOEMO="https://raw.githubusercontent.com/google-research/google-research/master/goemotions/data"
for f in train.tsv dev.tsv test.tsv emotions.txt ekman_mapping.json sentiment_mapping.json; do
  curl -fsSL -o "$DIR/goemotions_$f" "$GOEMO/$f"
done
curl -fsSL -o "$DIR/ESConv.json" "https://huggingface.co/datasets/thu-coai/esconv/resolve/main/ESConv.json"
ls -la "$DIR"
