"""Local word-level transcription (faster-whisper) for the owner's answer clips -> <clip>.words.json"""
import sys, json, os, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("medium.en", device="cpu", compute_type="int8")
for f in sys.argv[1:]:
    audio = np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","1","-ar","16000","-"]), np.float32)
    segs, info = m.transcribe(audio, word_timestamps=True, vad_filter=True, beam_size=5,
        initial_prompt="Tessera, Solana wallet, Solflare, Phantom, MetaMask, presale, tier, T-tokens, Jupiter, Meteora, Chainlink Proof of Reserve, non-custodial, accredited, jurisdictions, the UK and the US.")
    words = [{"w": w.word.strip(), "t0": round(w.start, 3), "t1": round(w.end, 3)} for s in segs for w in s.words]
    json.dump(words, open(os.path.splitext(f)[0] + ".words.json", "w"), indent=0)
    print(f"== {f}: " + " ".join(w["w"] for w in words))
