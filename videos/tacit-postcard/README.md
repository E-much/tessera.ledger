# The postcard and the envelope (Tacit)

1920x1080, 30 fps, 58.5 s. In 1903 anyone handling a postcard could read it, so secrets went in envelopes. Most crypto is still a postcard; Tacit is the envelope.

`npm install`, then `bash render.sh "<song file>"`. Scenes are numbered in beats in `src/Film.tsx`; `mix.py` places the voice lines on the same beats and ducks the song under them. The song is Daryl Hall & John Oates, "Private Eyes" (remastered), from 12.06 s, so the chorus starts as the envelope appears. The song and the version that contains it are not in the repo. `node stills.mjs build/bundle build/sheet 45` makes a contact sheet.

## Sources
- `public/clips`: American Mutoscope & Biograph, 1903, Library of Congress: Collecting Mail (00564547), Cancelling Machine (00564539), Routing Mail (00564567), Carriers Leaving Building (00564541), Carriers at Work (00564540).
- `public/stock` (not committed): Mixkit clips 49000 (blinds), 49001 (hand), 13896 (photog), 49439 (binoc), trimmed 5 s from second 1, scaled to 1080p, black and white.
- `public/app`: screens of tacit.finance/starfish captured 1 January 2027. The 1.5 ETH amount and the wallet postcard are examples.
- `audio/voice.mp3`: ElevenLabs voice "George".
- Fonts: Instrument Serif, Schibsted Grotesk, Homemade Apple, Special Elite (Google Fonts).
