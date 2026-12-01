/**
 * Single switch for all new payments (DoggMatch+ subscriptions).
 * PAUSED UNTIL PADDLE APPROVES THE SITE AND LIVE PRICES EXIST: set ONLY this flag
 * to true to remove the site-wide notice and re-enable checkout. No automatic
 * date-based reopening. Webhooks, billing portal and existing access are
 * unaffected.
 */
export const PURCHASES_ENABLED = false;

export const PURCHASES_PAUSED_ERROR =
  "New purchases and subscriptions are temporarily paused while we finish setting up our payment provider. Existing users continue as normal. Thank you for your patience.";

export const purchasesPausedCopy = {
  en: { paused: PURCHASES_PAUSED_ERROR },
  no: {
    paused:
      "Nye kjøp og abonnementer er midlertidig satt på pause mens vi gjør ferdig oppsettet av betalingsløsningen vår. Eksisterende brukere fortsetter som normalt. Takk for tålmodigheten.",
  },
  pl: {
    paused:
      "Nowe zakupy i subskrypcje są tymczasowo wstrzymane, dopóki nie dokończymy konfiguracji operatora płatności. Obecni użytkownicy korzystają ze strony jak dotychczas. Dziękujemy za cierpliwość.",
  },
  dk: {
    paused:
      "Nye køb og abonnementer er midlertidigt sat på pause, mens vi gør vores betalingsløsning færdig. Eksisterende brugere fortsætter som normalt. Tak for din tålmodighed.",
  },
  se: {
    paused:
      "Nya köp och prenumerationer är tillfälligt pausade medan vi slutför konfigurationen av vår betalningsleverantör. Befintliga användare fortsätter som vanligt. Tack för ditt tålamod.",
  },
  fi: {
    paused:
      "Uudet ostot ja tilaukset ovat tilapäisesti tauolla, kunnes saamme maksupalvelumme käyttöön. Nykyiset käyttäjät voivat jatkaa tavalliseen tapaan. Kiitos kärsivällisyydestä.",
  },
  de: {
    paused:
      "Neue Käufe und Abonnements sind vorübergehend pausiert, bis wir die Einrichtung unseres Zahlungsanbieters abgeschlossen haben. Bestehende Nutzer können alles wie gewohnt weiter nutzen. Danke für deine Geduld.",
  },
  fr: {
    paused:
      "Les nouveaux achats et abonnements sont temporairement suspendus le temps de finaliser la mise en place de notre prestataire de paiement. Les utilisateurs actuels continuent comme d’habitude. Merci de votre patience.",
  },
  nl: {
    paused:
      "Nieuwe aankopen en abonnementen zijn tijdelijk gepauzeerd terwijl we onze betaalprovider instellen. Bestaande gebruikers kunnen gewoon doorgaan. Bedankt voor je geduld.",
  },
} as const;
