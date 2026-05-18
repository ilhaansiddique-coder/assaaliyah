# As-Saaliyah — Quran Hifz & Arabic AI App Business Guide

## Target Net Profit: 800,000,000 BDT

---

## 1. Revenue & Subscriber Calculations

These figures assume a **60% net profit margin** after deducting:
- 30% Apple/Google platform fees
- 10% AI server API costs, cloud hosting, and taxes

### Scenario A: Target is $800,000,000 USD (Global Market)

| Plan | Price | Net per User | Users Needed |
|------|-------|-------------|-------------|
| Monthly | $15 USD | $9.00/user/month | 88,888,889 active monthly learners (1 month) or ~7.4M users for a full year |
| Daily | $1 USD | $0.60/user/day | 1,333,333,334 daily passes sold total |

### Scenario B: Target is 800,000,000 BDT (Local Market)

| Plan | Price | Net per User | Users Needed |
|------|-------|-------------|-------------|
| Monthly | 300 BDT | 180 BDT/user/month | 4,444,444 active monthly learners (1 month) or ~370,000 users for a full year |
| Daily | 20 BDT | 12 BDT/user/day | 66,666,667 daily passes sold total |

### Required Subscriber Milestones (12-Month Period, 800M BDT Target)

| Plan | Net per User | Annual Subscribers Needed |
|------|-------------|--------------------------|
| Monthly (300 BDT) | 2,160 BDT/year | 370,371 consistent yearly subscribers |
| Daily (20 BDT) | 4,380 BDT/year (if bought daily) | 182,649 consistent daily buyers |
| One-time Daily Passes | — | 66,666,667 individual daily passes sold across the year |

---

## 2. Market Feasibility in Bangladesh

Achieving **370,000 active monthly paid subscribers** is highly realistic within Bangladesh:

- **Target Audience Size**: 170+ million population, overwhelmingly Muslim, deeply invested in Quranic education.
- **Affordability**: 300 BDT/month ≈ cost of one fast-food meal or basic mobile data pack. Accessible to the middle class.
- **Cost Advantage**: Traditional home tutors (Qaris) for Hifz cost 1,500–5,000 BDT/month. The app offers massive savings at 300 BDT.

---

## 3. Halal Ads Monetization

Standard unfiltered ad networks (e.g., Google AdMob) may serve ads for gambling, adult content, banking/interest (Riba), or inappropriate imagery. To keep ad revenue strictly Halal:

### Sharia-Compliant Ad Networks

- **Muslim Ad Network (MAN)**: Largest global advertising platform dedicated exclusively to Muslim consumers with clean, Halal ads.
- **Halal.Ad**: Self-serve ad network focusing on ethical, Islamic-compliant products and services.

### Strict Blocking on Traditional Networks (AdMob/Unity)

If using Google AdMob alongside niche networks to maximize fill rates:

- **Block Sensitive Categories**: Manually disable Gambling, Betting, Alcohol, Tobacco, Dating, Sexual Health, and Finance/Moneylending.
- **Maximum Ad Content Rating**: Set your app's digital content label rating to **G** (General) or **PG** (Parental Guidance) to block mature creatives automatically.

---

## 4. Architecture & Operational Blueprint

```
[User App: iOS / Android]
       │
       ▼ (Voice input / Recitation)
[Backend API Gateway] ──(Authentication & Subscription Check)
       │
       ├───────────► [AI Spoken Support / Speech-to-Text] (e.g., Whisper API / Custom Hifz Model)
       ├───────────► [Arabic LLM Tutor] (e.g., GPT-4o / Claude API for grammar & conversation)
       └───────────► [Halal Ad SDK] / [Google/Apple IAP Engine]
```

- **AI Voice Engine**: Standard speech-to-text falls short for Hifz verification. Leverage models fine-tuned for Tajweed and Quranic Arabic recitation to accurately track mistakes in pronunciation (Makhraj) and verse ordering.
- **Server Cost Mitigation**: AI tutors and real-time audio analysis are expensive. Use aggressive caching for repetitive AI tutor queries to protect profit margins.

---

## 5. The Reality Check — Where Plans Crashes

Your math works on paper, but operational assumptions are dangerously oversimplified.

### 5.1 The AI Cost Trap

Budgeting 10% for operational and AI costs is a **massive underestimation**.

- Standard text AI (e.g., ChatGPT) is relatively cheap.
- **Audio-to-audio AI with real-time Tajweed and pronunciation correction is incredibly expensive.**
- If a user practices Hifz for 1 hour/day, your API costs for voice processing and LLM tutoring could easily exceed **20 BDT ($0.16 USD) per day**. On the daily plan, you would **lose money on every active user**.

### 5.2 The Local Payment Hurdle

In Bangladesh, you cannot rely entirely on Google Play and Apple App Store IAP. Most of your target market does not have an international credit card linked to their phones.

- You **must** integrate **bKash, Nagad, and Rocket**.
- This requires a local commercial license, merchant accounts, and a local backend system.

### 5.3 Churn and Customer Acquisition

To keep 370,000 active subscribers, you must constantly acquire new users. People download apps, use them for three days, and delete them (churn). To hit your target, you will need **millions of downloads**, which requires a heavy budget for marketing and user acquisition.

---

## 6. The No-Nonsense Roadmap to Success

### Phase 1: Re-engineer the Tech to Save Margins

Do **not** route every single second of audio to an expensive global AI cloud.

- **Hybrid Learning**: Use high-quality, pre-recorded audio files for standard Arabic language learning and basic Hifz listening.
- **Edge Processing**: Use on-device, open-source speech recognition models (e.g., a lightweight, fine-tuned Whisper model running locally on the user's phone) to check basic recitation.
- **Premium AI Cloud**: Only route to the expensive "AI Tutor" server for advanced spoken conversation or final Hifz testing. This keeps server costs under control.

### Phase 2: Fix the Pricing Model

- **Kill the 20 BDT Daily Plan**: Transaction fees from mobile wallets (bKash/Nagad cash-out/payment fees ~1.5–2%) and App Stores eat too much of a 20 BDT micro-transaction. It is mathematically inefficient.
- **Enforce a Weekly or Monthly Minimum**: Make the lowest entry point a Weekly Pass (100 BDT) or Monthly (300 BDT). This ensures transaction margins are viable.
- **Global Tiered Pricing**:
  - 300 BDT (~$2.50 USD) in Bangladesh
  - $15 USD for users downloading the app in the USA, UK, and UAE
  - The diaspora Western Muslim market will easily pay $15/month, allowing you to subsidize local costs and hit the 800M BDT goal much faster with fewer total users.

### Phase 3: Build a Minimum Viable Product (MVP)

Do **not** try to build the entire global platform on day one.

- **Scope Down**: Build an app that does just one thing flawlessly first—e.g., Arabic letters and basic pronunciation (Makhraj) tracking using a simple AI engine.
- **Local Pilot**: Launch it quietly in Bangladesh using bKash/Nagad integration.
- **Turn on Halal Ads**: Use Muslim Ad Network from day one for the free tier users to see if ad revenue offsets the server hosting costs for free tiers.

### Immediate Action Plan

```
[Phase 1: MVP] ──► [Phase 2: Local Launch] ──► [Phase 3: Scale & Ads]
Build Tajweed AI    Integrate bKash/Nagad       Activate Halal Ads
```

1. **Build the Tajweed AI Core**: Focus first on an MVP that can accurately listen to audio and correct basic Arabic pronunciation (Makhraj).
2. **Local Payment Integration**: Integrate local MFS wallets like bKash, Nagad, and Rocket alongside Google/Apple Pay. Most local users do not have international credit cards linked to their app stores.
3. **Setup the Ad Stack**: Integrate the Muslim Ad Network SDK early so free users still generate ethical revenue while your paid subscriber base grows toward the 370,000 user target.

---

## 7. Next Steps & Open Questions

1. Do you want to explore which AI models are best for Tajweed voice recognition?
2. Do you want to see a detailed breakdown of App Store regional pricing tiers?
3. Do you want to map out a marketing strategy to acquire your first 10,000 users in Bangladesh?
4. Do you want to discuss how to source a dataset of Quranic audio to train your AI cheaply?
5. Do you want to explore how a Western subscription tier changes your mathematical goal?

---

> **Disclaimer**: This document is for business planning purposes. For financial, legal, or religious (fiqh) advice, consult a qualified professional.
