# Third-party notices

The distributed web application includes the following third-party dependencies
and content. These notices preserve their original terms and do not replace
the project's PolyForm Noncommercial license for original contributions.

## React, React DOM and Scheduler

MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Lucide React and Lab artwork

Hat's catalog icon uses the Lucide Lab
[`hat-top` SVG](https://github.com/lucide-icons/lucide/blob/44bfe3f3ba0ec3667e1d282aa639e9f1c9bfb975/lab/hat-top.svg),
adapted as local Lucide icon nodes in `src/games/hat/HatIcon.ts`. The source is
pinned to commit `44bfe3f3ba0ec3667e1d282aa639e9f1c9bfb975` and uses the same
ISC license below. No additional icon package is bundled.

ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY
SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

Some Lucide icons are derived from the Feather project and use the MIT License.

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Contributor Covenant

`CODE_OF_CONDUCT.md` is adapted from Contributor Covenant version 2.1. The
Contributor Covenant project distributes that text under the Creative Commons
Attribution 4.0 International License:
<https://creativecommons.org/licenses/by/4.0/>.

## ElevenLabs-generated Mafia narration

The MP3 files under `public/games/mafia/audio/` were generated with the
ElevenLabs service using the shared voice `Marco - Deep, Rich and Reflective`
(`13Cuh3NuYvWOVQtLbRN8`) on August 31, 2026, while the generating account had
an active paid/pay-as-you-go plan. Under the provider terms applicable at
generation time, the account holder retains rights in the resulting Output.

The project distributes only the checked-in generated audio files. It does not
distribute or purport to license the ElevenLabs service, its underlying models,
or the shared voice itself. ElevenLabs does not endorse this project. Use of the
generated media remains subject to the applicable
[ElevenLabs Terms of Service](https://elevenlabs.io/terms-of-use) and
[Voice Library Addendum](https://elevenlabs.io/vla).

## TheTrueHat vocabulary reference

The curated everyday, people/activity, nature, food, and harder word packs use
the vocabulary in `words/easy.json`, `words/med.json`, and `words/hard.json` from
<https://github.com/m20-sch57/thetruehat>, commit
`d1d13bf9334eb9dab4da8231d385fa2cc53bd602`, as a reference alongside original
editorial additions. Selection, spelling, ordering, and grouping were adapted
for this collection. See `docs/word-packs.md` in the source repository.

(The MIT License)

Copyright (c) 2020 Ivan Gaidai-Turlov
Copyright (c) 2020 Gleb Minaev
Copyright (c) 2020 Fedor Kuyanov
Copyright (c) 2020 Alexander Danyarkhodzhaev
Copyright (c) 2020 Yury Voronov
Copyright (c) 2020 Semyon Savkin

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
'Software'), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Sombrero / The Hat difficulty references and RuBERT regressor

Word difficulty aggregates reference numerical gameplay statistics published by
the Sombrero / The Hat project, retrieved November 29, 2026:
<https://the-hat.appspot.com/statistics/word_statistics> and
<https://the-hat.appspot.com/api/v2/dictionary/ru>.
Only scores for this collection's own existing vocabulary are retained in the
source audit. The third-party dictionary is not distributed in the application.

Model estimates use Nikolay Zinov's `nzinov/thehat-word-difficulty`, revision
`9d82fc729f1aff64475e12c4921d0e577868d05e`:
<https://huggingface.co/nzinov/thehat-word-difficulty>.
The model card declares the MIT license. The local inference helper adapts
its `modeling.py` architecture and preprocessing. Model weights and Python
dependencies are not distributed in the web build. No endorsement is implied.

MIT License — attribution: Nikolay Zinov (`nzinov`).

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
