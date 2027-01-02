import sys,torch,soundfile as sf,re
sys.path.insert(0,'../v2')
from parler_tts import ParlerTTSForConditionalGeneration as P
from transformers import AutoTokenizer as A
torch.set_num_threads(3); R='parler-tts/parler-tts-mini-v1.1'
m=P.from_pretrained(R).eval(); t=A.from_pretrained(R); d=A.from_pretrained(m.config.text_encoder._name_or_path)
D="Gary's voice is very deep, low-pitched and resonant, a mature man speaking slowly and seriously with dramatic weight, like a movie trailer. The recording is very close up and very clear audio, with no background noise."
L=dict(b="They know what you own. They know who you paid.",d="And you never even notice. Until one day, you open Tacit. And every screen goes dark.",f="This is Tacit. Private money, for Bitcoin and Ethereum.",g="Pick a coin. Pick an amount. And send it.",h="Nobody sees how much. Nobody sees who.",i="Your money, private. And never idle. It's time to go quiet.")
N=6; e=d(D,return_tensors='pt'); torch.set_num_threads(2)
for k,T in [(k,L[k]) for k in sys.argv[1]]:
  torch.manual_seed(21); p=t(T,return_tensors='pt'); R=lambda x:x.repeat(N,1)
  with torch.no_grad(): a=m.generate(input_ids=R(e.input_ids),attention_mask=R(e.attention_mask),prompt_input_ids=R(p.input_ids),prompt_attention_mask=R(p.attention_mask),return_dict_in_generate=True,max_new_tokens={"b":430,"d":800,"f":560,"g":430,"h":430,"i":680}[k])
  for i in range(N): sf.write(f'r2/{k}{i}.wav',a.sequences[i,:a.audios_length[i]].cpu().numpy(),m.config.sampling_rate)
  print("DONE",k,flush=True)
