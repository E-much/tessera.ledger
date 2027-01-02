import sys,torch,soundfile as sf
from parler_tts import ParlerTTSForConditionalGeneration as P
from transformers import AutoTokenizer as A
torch.set_num_threads(2); R='parler-tts/parler-tts-mini-v1.1'
m=P.from_pretrained(R).eval(); t=A.from_pretrained(R); d=A.from_pretrained(m.config.text_encoder._name_or_path)
D="Gary's voice is deep, warm and natural, a mature man speaking slowly and calmly with clear pauses between sentences. The recording is very close up and very clear audio, with no background noise."
L=dict(p=("This is Tacit. Private money, for Bitcoin and Ethereum.",560),q=("The watchers? Inside Tacit, they lose the trail.",480),r=("Hidden amounts. Hidden balances. Hidden payments.",520),u=("With Tacit, you pick a coin. You pick an amount. And you send it, without showing the world.",720),v=("Your payments, private. Your money, never idle. It's time to go quiet.",700))
N=6; e=d(D,return_tensors='pt')
for k in sys.argv[1]:
  T,mx=L[k]; torch.manual_seed(33); p=t(T,return_tensors='pt'); R=lambda x:x.repeat(N,1)
  with torch.no_grad(): a=m.generate(input_ids=R(e.input_ids),attention_mask=R(e.attention_mask),prompt_input_ids=R(p.input_ids),prompt_attention_mask=R(p.attention_mask),return_dict_in_generate=True,max_new_tokens=mx)
  for i in range(N): sf.write(f'r3/{k}{i}.wav',a.sequences[i,:a.audios_length[i]].cpu().numpy(),m.config.sampling_rate)
  print('DONE',k,flush=True)
