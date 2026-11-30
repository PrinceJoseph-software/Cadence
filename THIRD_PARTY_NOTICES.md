# Third-party notices

## VADER sentiment lexicon
`lib/behavior-engine/lexicon-vader.ts` (and the generated Python constants) contain word valences
derived from the VADER lexicon, rescaled from [-4, 4] to [-1, 1].
Source: https://github.com/cjhutto/vaderSentiment — Hutto, C.J. & Gilbert, E.E. (2014). VADER: A
Parsimonious Rule-based Model for Sentiment Analysis of Social Media Text. ICWSM-14.

The MIT License (MIT)

Copyright (c) 2016 C.J. Hutto

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
associated documentation files (the "Software"), to deal in the Software without restriction,
including without limitation the rights to use, copy, modify, merge, publish, distribute,
sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or
substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT
NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES
OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## GoEmotions-derived emotion model
`lib/behavior-engine/emotion-model.ts` (and the generated Python constants) contain per-word emotion
log-likelihood ratios computed from the GoEmotions dataset (Demszky et al., 2020, "GoEmotions: A
Dataset of Fine-Grained Emotions", ACL). No comment text is included.
Source: https://github.com/google-research/google-research/tree/master/goemotions
Licensed under the Apache License, Version 2.0 — Copyright Google LLC.

## Evaluation datasets (not redistributed)
`scripts/validation/fetch-datasets.sh` downloads these at evaluation time; they are not part of
this repository:
- MELD (Poria et al., 2019), https://github.com/declare-lab/MELD — GPL-3.0.
- ESConv (Liu et al., 2021), https://huggingface.co/datasets/thu-coai/esconv — CC BY-NC 4.0.

## Fonts
The site serves these fonts from its own domain (via `next/font`). All three are licensed under the
SIL Open Font License 1.1 (https://openfontlicense.org):
- Plus Jakarta Sans — Copyright the Plus Jakarta Sans Project Authors.
- DM Sans — Copyright the DM Sans Project Authors.
- JetBrains Mono — Copyright the JetBrains Mono Project Authors.

## Libraries included in the web app
The JavaScript sent to browsers includes code from these packages, under their own licences:
React and React DOM (MIT, Meta Platforms, Inc.), Next.js (MIT, Vercel, Inc.), D3 (ISC, Mike Bostock),
Lucide icons (ISC, Lucide Contributors). Their licence texts are in each package under
`node_modules/<package>/LICENSE` after `npm ci`.

