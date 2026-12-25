# LangEase

A free website for learning the American Sign Language (ASL) alphabet, practicing it with
your camera, and turning fingerspelled letters into English text.

Everything runs in the browser: no account, no server, and video never leaves the device.

## How it works
1. Google MediaPipe finds 21 points on the hand.
2. `src/lib/features.ts` turns them into 252 numbers: point positions, and the distance between
   every pair of points, both scaled to hand size.
3. A small neural network trained in `ml/train.py` names the letter.
4. `src/lib/hold.ts` accepts a letter only after it is held for 0.9 seconds.

## How well it works
| Test | Accuracy |
|---|---|
| Held-out samples from the training collection | 95% |
| **Photos from a separate collection (298 photos)** | **81%** (95% interval 76–85%) |
| Same photos, when the model is at least 70% confident (79% of them) | 92% |

The separate collection is the number that matters: samples from one collection look alike, so
they flatter the model. These scores count photos where a hand was found (595 of 652). Half of
the separate photos were used to choose the input design and the other half for this score, but
both halves show similar hands, so expect different results for other people.

Weakest letters: T, U, N and S, where the thumb is hidden or the fingers touch. J and Z are
movements, so they are taught but not checked.

## Limits
LangEase does not translate ASL sentences and is not a substitute for an interpreter. The sign
descriptions have not yet been reviewed by a Deaf ASL signer.

## Run it
```bash
npm install
npm run dev
npm test
```

## Retrain
Needs Python 3.11 with `mediapipe`, `pillow`, `numpy` and `torch`. Put these in `ml/data/`:
- `train_src/`: https://huggingface.co/datasets/sid220/asl-now-fingerspelling (MIT)
- `test_src/asl_letters.zip`: https://huggingface.co/datasets/EitanG98/asl_letters_zip (Unlicense)
- `hand_landmarker.task`: copy from `public/tracker/`

Then, inside `ml/`: `python extract_test.py`, and `python train.py --save`.

## Credits
Letter drawings by wpclipart.com (public domain) through Wikimedia Commons. Hand tracking by
Google MediaPipe (Apache 2.0).
