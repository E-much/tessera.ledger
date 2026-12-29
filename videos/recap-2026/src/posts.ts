// Tessera's own X posts, word for word, with the counts they showed on 28 December 2026. Images go in build/public/x/<key>.jpg
export type P = {t:string; at:string; views:string; re:string; rp:string; li:string; tall?:boolean};
export const POSTS:Record<string,P> = {
  spacex: {t:"SpaceX is now live on Solana\n\nTSPXcLV76s6V2zDiZQ18kBfcbnjaE2ZzNT3ga2Pd99v", at:'9:14 AM · Feb 12, 2026', views:'10K', re:'26', rp:'18', li:'96'},
  press: {t:"The conversation around tokenized private equity is building momentum.\nWe’re excited to share Tessera’s first wave of press coverage below.🧵\nAccess to private companies should not be gated by high minimums, long lockups, and closed networks.\nA new market is emerging.", at:'6:41 PM · Mar 9, 2026', views:'1.2K', re:'10', rp:'8', li:'29'},
  press2: {t:"More coverage is rolling in:\n• MSN\n• Binance\n• Cryptopolitan\n• Chainwire\n\nPrivate equity on-chain is moving further into focus 🧵", at:'8:05 PM · Mar 12, 2026', views:'1.1K', re:'6', rp:'7', li:'29'},
  kalshi: {t:"Kalshi is now live on Solana\n\nTKLSidmLVt3cqGaaodG8tyRzoANfQwoh67AccjmubeZ", at:'3:31 PM · May 13, 2026', views:'17.2K', re:'18', rp:'13', li:'84'},
  openai: {t:"OpenAI is now live on Solana\n\noPAiAikWTaFj9RYoRFD35ccfwhnMcB3ThgBZRHSkjTZ", at:'4:05 PM · Jun 25, 2026', views:'48K', re:'28', rp:'13', li:'78'},
  drop: {t:"Private Equity Summer Drop 🌞\n💸 Tessera's creating 1,000 new private equity holders this summer\n1,000 wallets will receive $500, $200, $100, $30, or $1 in T-SpaceX, T-Kalshi, or T-OpenAI\n👇Want your wallet on the list? https://tally.so/r/PdNABb\nEnds soon", at:'4:40 PM · Aug 4, 2026', views:'8K', re:'284', rp:'153', li:'236'},
  record: {t:"Tessera set ATHs this week, with just two assets. We are taking the Pre-IPO stock space to the next level:\n$65M+ in volume\ntOpenAI holders doubled to 18,000+\nAn all-time high: $25M in 24 hours\nTwo pre-IPO assets, tOpenAI and tKalshi, accounted for 13% of tokenized stock volume on Solana.", at:'5:47 PM · Oct 2, 2026', views:'144K', re:'23', rp:'14', li:'71'},
  stock: {t:"private equities are open source now.\n\n3 Days. $6,000. https://hackathons.solana.com/hackathons/stocklana", at:'4:06 PM · Sep 22, 2026', views:'3.3K', re:'13', rp:'9', li:'41'},
};
