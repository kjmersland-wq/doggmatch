import { Link, createFileRoute } from "@tanstack/react-router";
import { LegalPage, LegalSection } from "@/components/dogmatch/legal";
import { useCopy } from "@/i18n";
import { localizedHead } from "@/lib/seo";
import { withLangPrefix } from "@/lib/localized-path";

const seoCopy = {
  en: {
    title: "Refund policy — DoggMatch",
    description:
      "How refunds and cancellations work for DoggMatch+: a 14-day money-back window, how to ask, and how long it takes.",
  },
  no: {
    title: "Refusjonspolicy — DoggMatch",
    description:
      "Slik fungerer refusjon og oppsigelse for DoggMatch+: 14 dagers pengene-tilbake, hvordan du ber om det, og hvor lang tid det tar.",
  },
  pl: {
    title: "Polityka zwrotów — DoggMatch",
    description:
      "Jak działają zwroty i anulowanie DoggMatch+: 14 dni na zwrot pieniędzy, jak o niego poprosić i ile to trwa.",
  },
  dk: {
    title: "Refusionspolitik — DoggMatch",
    description:
      "Sådan fungerer refusion og opsigelse for DoggMatch+: 14 dages penge-tilbage, hvordan du beder om det, og hvor lang tid det tager.",
  },
  se: {
    title: "Återbetalningspolicy — DoggMatch",
    description:
      "Så fungerar återbetalning och uppsägning för DoggMatch+: 14 dagars pengarna-tillbaka, hur du ber om det och hur lång tid det tar.",
  },
  fi: {
    title: "Palautuskäytäntö — DoggMatch",
    description:
      "Miten DoggMatch+:n palautukset ja peruutukset toimivat: 14 päivän rahat takaisin -aika, miten pyydät palautusta ja kuinka kauan se kestää.",
  },
  de: {
    title: "Rückerstattungsrichtlinie — DoggMatch",
    description:
      "So funktionieren Rückerstattung und Kündigung bei DoggMatch+: 14 Tage Geld-zurück, wie du sie beantragst und wie lange es dauert.",
  },
  fr: {
    title: "Politique de remboursement — DoggMatch",
    description:
      "Comment fonctionnent remboursements et résiliations pour DoggMatch+ : 14 jours satisfait ou remboursé, comment en faire la demande et les délais.",
  },
  nl: {
    title: "Terugbetalingsbeleid — DoggMatch",
    description:
      "Hoe terugbetalingen en opzeggen bij DoggMatch+ werken: 14 dagen geld-terug, hoe je dat aanvraagt en hoe lang het duurt.",
  },
};

export const Route = createFileRoute("/{-$lang}/refunds")({
  head: (ctx) => localizedHead(ctx, "/refunds", seoCopy),
  component: RefundsPage,
});

type Copy = {
  eyebrow: string;
  title: string;
  intro: string;
  updated: string;
  contactPage: string;
  termsPage: string;
  questions: string;
  sections: { title: string; paragraphs: string[] }[];
};

const copy: Record<"en" | "no" | "pl" | "dk" | "se" | "fi" | "de" | "fr" | "nl", Copy> = {
  en: {
    eyebrow: "Refunds",
    title: "Refund policy, in plain language",
    intro:
      "If DoggMatch+ isn't right for you, getting your money back should be simple. This is how it works.",
    updated: "1 December 2026",
    contactPage: "contact page",
    termsPage: "terms",
    questions: "Questions? Reach us through our",
    sections: [
      {
        title: "14-day money-back",
        paragraphs: [
          "You can ask for a full refund of your DoggMatch+ purchase within 14 days of buying it, whatever the reason. This applies to both the monthly and the yearly plan, and it applies on top of the statutory right of withdrawal described in our terms.",
        ],
      },
      {
        title: "How to ask",
        paragraphs: [
          "Send us a message through the contact page, or use the link in your Paddle receipt email. Paddle.com is the Merchant of Record for all our orders, so Paddle processes the refund and returns the money to the payment method you used.",
        ],
      },
      {
        title: "How long it takes",
        paragraphs: [
          "We answer refund requests within a few working days. Once a refund is issued, it usually shows up on your statement within 5–10 working days, depending on your bank.",
        ],
      },
      {
        title: "Cancelling",
        paragraphs: [
          "You can cancel at any time from your account. Cancelling stops future renewals; your membership stays active until the end of the period you've already paid for. Cancelling on its own doesn't refund the current period — ask for a refund if you're within the 14 days.",
        ],
      },
      {
        title: "After 14 days",
        paragraphs: [
          "After the first 14 days we don't normally refund the current period. We make exceptions where the law requires it, where you were charged by mistake, or where a paid feature stopped working and we couldn't fix it. If we ever shut down a paid feature you're subscribed to, we refund the unused part of your period.",
        ],
      },
    ],
  },
  no: {
    eyebrow: "Refusjon",
    title: "Refusjonspolicyen, på vanlig norsk",
    intro:
      "Hvis DoggMatch+ ikke passer for deg, skal det være enkelt å få pengene tilbake. Slik fungerer det.",
    updated: "1. desember 2026",
    contactPage: "kontaktsiden",
    termsPage: "vilkårene",
    questions: "Spørsmål? Ta kontakt via",
    sections: [
      {
        title: "14 dagers pengene-tilbake",
        paragraphs: [
          "Du kan be om full refusjon av DoggMatch+ innen 14 dager etter kjøpet, uansett grunn. Det gjelder både månedlig og årlig abonnement, og kommer i tillegg til den lovbestemte angreretten som er beskrevet i vilkårene våre.",
        ],
      },
      {
        title: "Slik ber du om det",
        paragraphs: [
          "Send oss en melding via kontaktsiden, eller bruk lenken i kvitteringen fra Paddle. Paddle.com er «Merchant of Record» for alle bestillingene våre, så Paddle behandler refusjonen og sender pengene tilbake til betalingsmåten du brukte.",
        ],
      },
      {
        title: "Hvor lang tid det tar",
        paragraphs: [
          "Vi svarer på refusjonsforespørsler innen noen få arbeidsdager. Når refusjonen er utbetalt, dukker den som regel opp på kontoutskriften innen 5–10 arbeidsdager, avhengig av banken din.",
        ],
      },
      {
        title: "Si opp",
        paragraphs: [
          "Du kan si opp når som helst fra kontoen din. Oppsigelsen stopper fremtidige fornyelser, og medlemskapet er aktivt ut perioden du allerede har betalt for. Oppsigelse alene refunderer ikke inneværende periode — be om refusjon hvis du er innenfor de 14 dagene.",
        ],
      },
      {
        title: "Etter 14 dager",
        paragraphs: [
          "Etter de første 14 dagene refunderer vi normalt ikke inneværende periode. Vi gjør unntak der loven krever det, der du ble belastet ved en feil, eller der en betalt funksjon sluttet å virke og vi ikke fikk rettet den. Hvis vi noen gang legger ned en betalt funksjon du abonnerer på, refunderer vi den ubrukte delen av perioden.",
        ],
      },
    ],
  },
  pl: {
    eyebrow: "Zwroty",
    title: "Polityka zwrotów, po ludzku",
    intro:
      "Jeśli DoggMatch+ nie jest dla ciebie, odzyskanie pieniędzy powinno być proste. Oto jak to działa.",
    updated: "1 grudnia 2026",
    contactPage: "stronę kontaktową",
    termsPage: "regulamin",
    questions: "Pytania? Napisz do nas przez",
    sections: [
      {
        title: "14 dni na zwrot pieniędzy",
        paragraphs: [
          "Możesz poprosić o pełny zwrot za DoggMatch+ w ciągu 14 dni od zakupu, bez względu na powód. Dotyczy to planu miesięcznego i rocznego i obowiązuje dodatkowo do ustawowego prawa do odstąpienia opisanego w regulaminie.",
        ],
      },
      {
        title: "Jak poprosić o zwrot",
        paragraphs: [
          "Napisz do nas przez stronę kontaktową albo skorzystaj z linku w potwierdzeniu e-mail od Paddle. Paddle.com jest sprzedawcą rozliczeniowym (Merchant of Record) wszystkich naszych zamówień, więc to Paddle realizuje zwrot i oddaje pieniądze na metodę płatności, której użyłeś.",
        ],
      },
      {
        title: "Ile to trwa",
        paragraphs: [
          "Na prośby o zwrot odpowiadamy w ciągu kilku dni roboczych. Po wystawieniu zwrotu pieniądze zwykle pojawiają się na wyciągu w ciągu 5–10 dni roboczych, zależnie od banku.",
        ],
      },
      {
        title: "Anulowanie",
        paragraphs: [
          "Możesz anulować w dowolnym momencie ze swojego konta. Anulowanie zatrzymuje kolejne odnowienia, a członkostwo pozostaje aktywne do końca opłaconego okresu. Samo anulowanie nie zwraca pieniędzy za bieżący okres — jeśli jesteś w ciągu 14 dni, poproś o zwrot.",
        ],
      },
      {
        title: "Po 14 dniach",
        paragraphs: [
          "Po pierwszych 14 dniach zwykle nie zwracamy opłaty za bieżący okres. Robimy wyjątki, gdy wymaga tego prawo, gdy opłata została pobrana omyłkowo albo gdy płatna funkcja przestała działać i nie udało się jej naprawić. Jeśli kiedykolwiek wyłączymy płatną funkcję, z której korzystasz w ramach subskrypcji, zwrócimy niewykorzystaną część okresu.",
        ],
      },
    ],
  },
  dk: {
    eyebrow: "Refusion",
    title: "Refusionspolitikken, i almindeligt sprog",
    intro:
      "Hvis DoggMatch+ ikke passer til dig, skal det være nemt at få pengene tilbage. Sådan fungerer det.",
    updated: "1. december 2026",
    contactPage: "kontaktsiden",
    termsPage: "vilkårene",
    questions: "Spørgsmål? Kontakt os via",
    sections: [
      {
        title: "14 dages penge-tilbage",
        paragraphs: [
          "Du kan bede om fuld refusion af DoggMatch+ inden for 14 dage efter købet, uanset årsag. Det gælder både månedligt og årligt abonnement, og kommer oven i den lovbestemte fortrydelsesret, der er beskrevet i vores vilkår.",
        ],
      },
      {
        title: "Sådan beder du om det",
        paragraphs: [
          "Send os en besked via kontaktsiden, eller brug linket i din kvittering fra Paddle. Paddle.com er «Merchant of Record» for alle vores bestillinger, så Paddle behandler refusionen og sender pengene tilbage til den betalingsmetode, du brugte.",
        ],
      },
      {
        title: "Hvor lang tid det tager",
        paragraphs: [
          "Vi svarer på refusionsanmodninger inden for få hverdage. Når en refusion er udbetalt, dukker den som regel op på dit kontoudtog inden for 5–10 hverdage, afhængigt af din bank.",
        ],
      },
      {
        title: "Opsigelse",
        paragraphs: [
          "Du kan opsige når som helst fra din konto. Opsigelsen stopper fremtidige fornyelser, og dit medlemskab er aktivt til udgangen af den periode, du allerede har betalt for. Opsigelse alene refunderer ikke den igangværende periode — bed om refusion, hvis du er inden for de 14 dage.",
        ],
      },
      {
        title: "Efter 14 dage",
        paragraphs: [
          "Efter de første 14 dage refunderer vi normalt ikke den igangværende periode. Vi gør undtagelser, hvor loven kræver det, hvor du er blevet trukket ved en fejl, eller hvor en betalt funktion holdt op med at virke, og vi ikke kunne rette den. Hvis vi nogensinde lukker en betalt funktion, du abonnerer på, refunderer vi den ubrugte del af perioden.",
        ],
      },
    ],
  },
  se: {
    eyebrow: "Återbetalning",
    title: "Återbetalningspolicyn, på vanlig svenska",
    intro:
      "Om DoggMatch+ inte passar dig ska det vara enkelt att få pengarna tillbaka. Så här fungerar det.",
    updated: "1 december 2026",
    contactPage: "kontaktsidan",
    termsPage: "villkoren",
    questions: "Frågor? Hör av dig via",
    sections: [
      {
        title: "14 dagars pengarna-tillbaka",
        paragraphs: [
          "Du kan begära full återbetalning av DoggMatch+ inom 14 dagar efter köpet, oavsett anledning. Det gäller både månads- och årsplanen och gäller utöver den lagstadgade ångerrätten som beskrivs i våra villkor.",
        ],
      },
      {
        title: "Så ber du om det",
        paragraphs: [
          "Skicka ett meddelande via kontaktsidan eller använd länken i ditt kvitto från Paddle. Paddle.com är «Merchant of Record» för alla våra beställningar, så Paddle hanterar återbetalningen och skickar tillbaka pengarna till den betalningsmetod du använde.",
        ],
      },
      {
        title: "Hur lång tid det tar",
        paragraphs: [
          "Vi svarar på återbetalningsförfrågningar inom några arbetsdagar. När en återbetalning är gjord syns den vanligtvis på ditt kontoutdrag inom 5–10 arbetsdagar, beroende på din bank.",
        ],
      },
      {
        title: "Avsluta",
        paragraphs: [
          "Du kan avsluta när som helst från ditt konto. Uppsägningen stoppar framtida förnyelser, och ditt medlemskap är aktivt till slutet av perioden du redan har betalat för. Uppsägning i sig ger inte pengarna tillbaka för den pågående perioden — begär återbetalning om du är inom de 14 dagarna.",
        ],
      },
      {
        title: "Efter 14 dagar",
        paragraphs: [
          "Efter de första 14 dagarna återbetalar vi normalt inte den pågående perioden. Vi gör undantag där lagen kräver det, där du har debiterats av misstag, eller där en betald funktion slutat fungera och vi inte kunnat åtgärda det. Om vi någonsin lägger ned en betald funktion du prenumererar på återbetalar vi den oanvända delen av perioden.",
        ],
      },
    ],
  },
  fi: {
    eyebrow: "Palautukset",
    title: "Palautuskäytäntö selkeästi",
    intro:
      "Jos DoggMatch+ ei sovi sinulle, rahojen saamisen takaisin pitäisi olla helppoa. Näin se toimii.",
    updated: "1. joulukuuta 2026",
    contactPage: "yhteydenottosivun",
    termsPage: "ehdot",
    questions: "Kysyttävää? Ota yhteyttä",
    sections: [
      {
        title: "14 päivän rahat takaisin",
        paragraphs: [
          "Voit pyytää DoggMatch+:n ostosta täyden palautuksen 14 päivän kuluessa ostosta, syystä riippumatta. Tämä koskee sekä kuukausi- että vuosisuunnitelmaa, ja se on lisänä ehdoissamme kuvattuun lakisääteiseen peruuttamisoikeuteen.",
        ],
      },
      {
        title: "Näin pyydät palautusta",
        paragraphs: [
          "Lähetä meille viesti yhteydenottosivun kautta tai käytä Paddlen kuittisähköpostin linkkiä. Paddle.com on kaikkien tilaustemme myyntiyhteisö (Merchant of Record), joten Paddle käsittelee palautuksen ja palauttaa rahat käyttämääsi maksutapaan.",
        ],
      },
      {
        title: "Kuinka kauan se kestää",
        paragraphs: [
          "Vastaamme palautuspyyntöihin muutaman arkipäivän kuluessa. Kun palautus on tehty, se näkyy yleensä tiliotteellasi 5–10 arkipäivässä pankistasi riippuen.",
        ],
      },
      {
        title: "Peruuttaminen",
        paragraphs: [
          "Voit peruuttaa milloin tahansa tililtäsi. Peruutus pysäyttää tulevat uusiutumiset, ja jäsenyytesi pysyy aktiivisena jo maksamasi jakson loppuun. Pelkkä peruutus ei palauta käynnissä olevan jakson maksua — pyydä palautusta, jos olet 14 päivän sisällä.",
        ],
      },
      {
        title: "14 päivän jälkeen",
        paragraphs: [
          "Ensimmäisten 14 päivän jälkeen emme yleensä palauta käynnissä olevaa jaksoa. Teemme poikkeuksia, kun laki sitä vaatii, kun sinulta on veloitettu virheellisesti tai kun maksullinen ominaisuus lakkasi toimimasta emmekä saaneet sitä korjattua. Jos joskus lopetamme maksullisen ominaisuuden, jonka tilaaja olet, palautamme jakson käyttämättömän osan.",
        ],
      },
    ],
  },
  de: {
    eyebrow: "Rückerstattung",
    title: "Rückerstattungsrichtlinie, einfach erklärt",
    intro:
      "Wenn DoggMatch+ nichts für dich ist, sollte es einfach sein, dein Geld zurückzubekommen. So funktioniert es.",
    updated: "1. Dezember 2026",
    contactPage: "Kontaktseite",
    termsPage: "Bedingungen",
    questions: "Fragen? Schreib uns über die",
    sections: [
      {
        title: "14 Tage Geld-zurück",
        paragraphs: [
          "Du kannst innerhalb von 14 Tagen nach dem Kauf aus beliebigem Grund die volle Rückerstattung von DoggMatch+ verlangen. Das gilt für den Monats- und den Jahresplan und gilt zusätzlich zum gesetzlichen Widerrufsrecht, das in unseren Bedingungen beschrieben ist.",
        ],
      },
      {
        title: "So beantragst du es",
        paragraphs: [
          "Schick uns eine Nachricht über die Kontaktseite oder nutze den Link in deiner Paddle-Quittung. Paddle.com ist der Merchant of Record für alle unsere Bestellungen, daher wickelt Paddle die Rückerstattung ab und erstattet das Geld auf die von dir genutzte Zahlungsart.",
        ],
      },
      {
        title: "Wie lange es dauert",
        paragraphs: [
          "Wir beantworten Rückerstattungsanfragen innerhalb weniger Werktage. Nach der Auszahlung erscheint die Rückerstattung je nach Bank meist innerhalb von 5–10 Werktagen auf deinem Kontoauszug.",
        ],
      },
      {
        title: "Kündigen",
        paragraphs: [
          "Du kannst jederzeit in deinem Konto kündigen. Die Kündigung stoppt künftige Verlängerungen; deine Mitgliedschaft bleibt bis zum Ende des bereits bezahlten Zeitraums aktiv. Die Kündigung allein erstattet den laufenden Zeitraum nicht — bitte um Rückerstattung, wenn du innerhalb der 14 Tage bist.",
        ],
      },
      {
        title: "Nach 14 Tagen",
        paragraphs: [
          "Nach den ersten 14 Tagen erstatten wir den laufenden Zeitraum normalerweise nicht. Ausnahmen machen wir, wo das Gesetz es verlangt, wenn dir etwas irrtümlich berechnet wurde oder wenn eine bezahlte Funktion nicht mehr funktionierte und wir sie nicht reparieren konnten. Stellen wir eine bezahlte Funktion ein, die du abonniert hast, erstatten wir den ungenutzten Teil deines Zeitraums.",
        ],
      },
    ],
  },
  fr: {
    eyebrow: "Remboursements",
    title: "Politique de remboursement, en langage clair",
    intro:
      "Si DoggMatch+ ne vous convient pas, récupérer votre argent doit être simple. Voici comment cela fonctionne.",
    updated: "1er décembre 2026",
    contactPage: "page de contact",
    termsPage: "conditions",
    questions: "Des questions ? Écrivez-nous via la",
    sections: [
      {
        title: "14 jours satisfait ou remboursé",
        paragraphs: [
          "Vous pouvez demander le remboursement intégral de DoggMatch+ dans les 14 jours suivant l'achat, quel qu'en soit le motif. Cela vaut pour la formule mensuelle comme annuelle, en plus du droit de rétractation légal décrit dans nos conditions.",
        ],
      },
      {
        title: "Comment en faire la demande",
        paragraphs: [
          "Envoyez-nous un message via la page de contact ou utilisez le lien présent dans votre reçu Paddle. Paddle.com est le marchand officiel (Merchant of Record) de toutes nos commandes : c'est donc Paddle qui traite le remboursement et renvoie l'argent sur le moyen de paiement utilisé.",
        ],
      },
      {
        title: "Combien de temps cela prend",
        paragraphs: [
          "Nous répondons aux demandes de remboursement sous quelques jours ouvrés. Une fois le remboursement effectué, il apparaît généralement sur votre relevé sous 5 à 10 jours ouvrés, selon votre banque.",
        ],
      },
      {
        title: "Résilier",
        paragraphs: [
          "Vous pouvez résilier à tout moment depuis votre compte. La résiliation arrête les renouvellements futurs ; votre adhésion reste active jusqu'à la fin de la période déjà payée. La résiliation seule ne rembourse pas la période en cours — demandez un remboursement si vous êtes dans les 14 jours.",
        ],
      },
      {
        title: "Après 14 jours",
        paragraphs: [
          "Passés les 14 premiers jours, nous ne remboursons normalement pas la période en cours. Nous faisons des exceptions lorsque la loi l'exige, en cas de prélèvement par erreur, ou lorsqu'une fonctionnalité payante a cessé de fonctionner sans que nous puissions la réparer. Si nous arrêtons une fonctionnalité payante à laquelle vous êtes abonné, nous remboursons la part inutilisée de la période.",
        ],
      },
    ],
  },
  nl: {
    eyebrow: "Terugbetalingen",
    title: "Terugbetalingsbeleid, in gewone taal",
    intro:
      "Als DoggMatch+ niets voor je is, moet je geld terugkrijgen eenvoudig zijn. Zo werkt het.",
    updated: "1 december 2026",
    contactPage: "contactpagina",
    termsPage: "voorwaarden",
    questions: "Vragen? Neem contact op via de",
    sections: [
      {
        title: "14 dagen geld-terug",
        paragraphs: [
          "Je kunt binnen 14 dagen na aankoop, om welke reden dan ook, om volledige terugbetaling van DoggMatch+ vragen. Dit geldt voor het maand- en het jaarplan en komt bovenop het wettelijke herroepingsrecht dat in onze voorwaarden staat.",
        ],
      },
      {
        title: "Zo vraag je het aan",
        paragraphs: [
          "Stuur ons een bericht via de contactpagina of gebruik de link in je Paddle-ontvangstbevestiging. Paddle.com is de Merchant of Record voor al onze bestellingen, dus Paddle verwerkt de terugbetaling en stort het geld terug op de betaalmethode die je hebt gebruikt.",
        ],
      },
      {
        title: "Hoe lang het duurt",
        paragraphs: [
          "We beantwoorden terugbetalingsverzoeken binnen enkele werkdagen. Is de terugbetaling gedaan, dan staat die meestal binnen 5–10 werkdagen op je afschrift, afhankelijk van je bank.",
        ],
      },
      {
        title: "Opzeggen",
        paragraphs: [
          "Je kunt op elk moment opzeggen via je account. Opzeggen stopt toekomstige verlengingen; je lidmaatschap blijft actief tot het einde van de periode die je al hebt betaald. Opzeggen alleen betaalt de lopende periode niet terug — vraag om terugbetaling als je binnen de 14 dagen zit.",
        ],
      },
      {
        title: "Na 14 dagen",
        paragraphs: [
          "Na de eerste 14 dagen betalen we de lopende periode normaal niet terug. We maken uitzonderingen waar de wet dat vereist, als je per ongeluk bent belast, of als een betaalde functie niet meer werkte en we dat niet konden herstellen. Als we ooit een betaalde functie stopzetten waarop je geabonneerd bent, betalen we het ongebruikte deel van je periode terug.",
        ],
      },
    ],
  },
};

function RefundsPage() {
  const c = useCopy(copy);
  return (
    <LegalPage eyebrow={c.eyebrow} title={c.title} intro={c.intro} updated={c.updated}>
      {c.sections.map((section) => (
        <LegalSection key={section.title} title={section.title}>
          {section.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </LegalSection>
      ))}
      <p>
        {c.questions}{" "}
        <Link
          to={withLangPrefix("/contact")}
          className="text-foreground underline underline-offset-4"
        >
          {c.contactPage}
        </Link>
        {" · "}
        <Link
          to={withLangPrefix("/terms")}
          className="text-foreground underline underline-offset-4"
        >
          {c.termsPage}
        </Link>
      </p>
    </LegalPage>
  );
}
