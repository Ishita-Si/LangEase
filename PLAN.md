# LangEase plan

A free website that helps people learn American Sign Language (ASL) fingerspelling,
practice it with camera feedback, and turn signed letters into English text.

## Version 1
| Page | Does |
|---|---|
| Learn | 26 letters with drawings and tips, plus everyday signs described in words |
| Practice | Shows a letter or word, checks the hand through the camera, saves progress on the device |
| Translate | Signed letters to English text, read aloud; typed English to fingerspelling |

## Decisions
- **Runs in the browser.** Hosting is free and video never leaves the device.
- **MediaPipe finds 21 hand points; a small model we trained names the letter.** Points, not
  pixels, so skin tone, clothes and background matter less and the model stays tiny.
- **24 letters.** J and Z are movements, so a single frame cannot confirm them.
- **Tested on a different dataset** from the one used for training. Frames from one recording
  look alike, so a random split would give a falsely high score.
- **Not claimed:** translating full ASL sentences. ASL has its own grammar and uses the face and body.

## Next
1. Review by a Deaf ASL signer (before promoting the site).
2. J and Z from movement.
3. A first set of whole-word signs, with data whose licence allows it.
