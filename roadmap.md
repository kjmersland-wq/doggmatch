# Roadmap: Stripe → Paddle (merchant of record)

- [x] Selger mot Paddle er fortsatt norsk ENK (org.nr. 934 044 029); eier bor i Polen (juridisk tekst uendret, Norge/Kristiansand)
- [x] Stripe-kode fjernet; Paddle.js-checkout, webhook (Paddle-Signature), kundeportal
- [x] Priser: 9,99 € / mnd og 69,99 € / år (over Paddles 10 USD-grense for «lavprisprodukter»)
- [x] Vilkår og personvern oppdatert for Paddle (merchant of record), ny refusjonsside (/refunds), alle 9 språk
- [ ] Bruker: avklar skattebosted/mva/trygd med regnskapsfører (Norge + Polen); oppdater src/lib/company.ts hvis selger endres
- [ ] Bruker: Paddle-konto (sandbox + live), domenegodkjenning, produkter/priser, webhook-destinasjon, env-variabler
- [ ] Bruker: sett PURCHASES_ENABLED = true når Paddle har godkjent siden
