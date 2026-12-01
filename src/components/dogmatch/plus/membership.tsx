import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useMembership } from "@/hooks/use-membership";
import { openBillingPortal } from "@/lib/plus/plus.functions";
import { getPaymentsEnvironment } from "@/lib/paddle";
import { Panel } from "@/components/dogmatch/care/parts";
import { Button, ButtonLink } from "@/components/dogmatch/ui";
import { useCopy, useLocale, INTL_LOCALE } from "@/i18n";
import { withLangPrefix } from "@/lib/localized-path";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-border/60 py-3 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-right text-[0.9375rem]">{value}</span>
    </div>
  );
}

const copy = {
  en: {
    you: "You",
    email: "Email",
    notSignedIn: "Not signed in",
    language: "Language",
    languageValue: "English",
    signedInBody: "You're signed in. Everything you've filled in about your dog is still saved on this device.",
    signOut: "Sign out",
    guestBody: "You don't need an account to use DoggMatch. You only need one for DoggMatch+.",
    signIn: "Sign in",
    membership: "Membership",
    plan: "Plan",
    checking: "Checking…",
    planYearly: "DoggMatch+ yearly",
    planMonthly: "DoggMatch+ monthly",
    planLifetime: "DoggMatch+ Lifetime",
    free: "Free",
    ends: "Ends",
    renews: "Renews",
    dash: "—",
    never: "Never",
    endingBody: "Your membership is set to end, and you'll keep everything until then.",
    activeBody: "Thank you for being a member. You can change or cancel this yourself at any time.",
    lifetimeBody: "You have lifetime DoggMatch+ access. Thank you for building this.",
    printCard: "Print my member card",
    manage: "Manage my membership",
    manageBusy: "One moment…",
    freeBodyPrefix: "Everything you can see today is free.",
    freeBodySuffix: "adds the tools for daily life with your dog.",
    portalError: "We couldn't open your billing page just then. Please try again.",
  },
  no: {
    you: "Deg",
    email: "E-post",
    notSignedIn: "Ikke logget inn",
    language: "Språk",
    languageValue: "Norsk",
    signedInBody: "Du er logget inn. Alt du har fylt inn om hunden din er fortsatt lagret på denne enheten.",
    signOut: "Logg ut",
    guestBody: "Du trenger ikke konto for å bruke DoggMatch. Du trenger bare en for DoggMatch+.",
    signIn: "Logg inn",
    membership: "Medlemskap",
    plan: "Plan",
    checking: "Sjekker …",
    planYearly: "DoggMatch+ årlig",
    planMonthly: "DoggMatch+ månedlig",
    planLifetime: "DoggMatch+ livstid",
    free: "Gratis",
    ends: "Avsluttes",
    renews: "Fornyes",
    dash: "—",
    endingBody: "Medlemskapet ditt er satt til å avsluttes, og du beholder alt fram til da.",
    activeBody: "Takk for at du er medlem. Du kan endre eller si opp dette selv når som helst.",
    never: "Aldri",
    lifetimeBody: "Du har livstids DoggMatch+-tilgang. Takk for at du bygger dette.",
    printCard: "Skriv ut medlemskortet mitt",
    manage: "Administrer medlemskapet mitt",
    manageBusy: "Ett øyeblikk …",
    freeBodyPrefix: "Alt du kan se i dag er gratis.",
    freeBodySuffix: "gir deg verktøyene for hverdagen med hunden din.",
    portalError: "Vi klarte ikke å åpne fakturasiden din akkurat nå. Prøv gjerne igjen.",
  },
  pl: {
    you: "Ty",
    email: "E-mail",
    notSignedIn: "Niezalogowany",
    language: "Język",
    languageValue: "Polski",
    signedInBody: "Jesteś zalogowany. Wszystko, co wpisałeś o swoim psie, nadal jest zapisane na tym urządzeniu.",
    signOut: "Wyloguj się",
    guestBody: "Nie potrzebujesz konta, by korzystać z DoggMatch. Potrzebujesz go tylko dla DoggMatch+.",
    signIn: "Zaloguj się",
    membership: "Członkostwo",
    plan: "Plan",
    checking: "Sprawdzanie…",
    planYearly: "DoggMatch+ roczny",
    planMonthly: "DoggMatch+ miesięczny",
    planLifetime: "DoggMatch+ dożywotni",
    free: "Bezpłatny",
    ends: "Kończy się",
    renews: "Odnawia się",
    dash: "—",
    endingBody: "Twoje członkostwo ma się zakończyć, a do tego czasu zachowujesz wszystko.",
    activeBody: "Dziękujemy, że jesteś z nami. W każdej chwili możesz to zmienić lub anulować samodzielnie.",
    never: "Nigdy",
    lifetimeBody: "Masz dożywotni dostęp do DoggMatch+. Dziękujemy, że to budujesz.",
    printCard: "Wydrukuj moją kartę członkowską",
    manage: "Zarządzaj moim członkostwem",
    manageBusy: "Chwileczkę…",
    freeBodyPrefix: "Wszystko, co widzisz dziś, jest bezpłatne.",
    freeBodySuffix: "dodaje narzędzia do codziennego życia z psem.",
    portalError: "Nie udało się teraz otworzyć strony rozliczeń. Spróbuj ponownie.",
  },
  dk: {
    you: "Dig",
    email: "E-mail",
    notSignedIn: "Ikke logget ind",
    language: "Sprog",
    languageValue: "Dansk",
    signedInBody: "Du er logget ind. Alt, du har udfyldt om din hund, er stadig gemt på denne enhed.",
    signOut: "Log ud",
    guestBody: "Du behøver ikke en konto for at bruge DoggMatch. Du skal kun bruge en til DoggMatch+.",
    signIn: "Log ind",
    membership: "Medlemskab",
    plan: "Plan",
    checking: "Tjekker …",
    planYearly: "DoggMatch+ årligt",
    planMonthly: "DoggMatch+ månedligt",
    planLifetime: "DoggMatch+ livstid",
    free: "Gratis",
    ends: "Ophører",
    renews: "Fornyes",
    dash: "—",
    endingBody: "Dit medlemskab er sat til at ophøre, og du beholder alt indtil da.",
    activeBody: "Tak, fordi du er medlem. Du kan selv ændre eller opsige det når som helst.",
    never: "Aldrig",
    lifetimeBody: "Du har livstids DoggMatch+-adgang. Tak, fordi du bygger dette.",
    printCard: "Print mit medlemskort",
    manage: "Administrer mit medlemskab",
    manageBusy: "Et øjeblik …",
    freeBodyPrefix: "Alt, du kan se i dag, er gratis.",
    freeBodySuffix: "tilføjer værktøjerne til hverdagen med din hund.",
    portalError: "Vi kunne ikke åbne din faktureringsside lige nu. Prøv venligst igen.",
  },
  se: {
    you: "Du",
    email: "E-post",
    notSignedIn: "Inte inloggad",
    language: "Språk",
    languageValue: "Svenska",
    signedInBody: "Du är inloggad. Allt du har fyllt i om din hund finns fortfarande sparat på den här enheten.",
    signOut: "Logga ut",
    guestBody: "Du behöver inget konto för att använda DoggMatch. Du behöver bara ett för DoggMatch+.",
    signIn: "Logga in",
    membership: "Medlemskap",
    plan: "Plan",
    checking: "Kontrollerar …",
    planYearly: "DoggMatch+ årsvis",
    planMonthly: "DoggMatch+ månadsvis",
    planLifetime: "DoggMatch+ livstid",
    free: "Gratis",
    ends: "Upphör",
    renews: "Förnyas",
    dash: "—",
    endingBody: "Ditt medlemskap är inställt på att upphöra, och du behåller allt fram till dess.",
    activeBody: "Tack för att du är medlem. Du kan själv ändra eller säga upp det när som helst.",
    never: "Aldrig",
    lifetimeBody: "Du har livstids DoggMatch+-åtkomst. Tack för att du bygger det här.",
    printCard: "Skriv ut mitt medlemskort",
    manage: "Hantera mitt medlemskap",
    manageBusy: "Ett ögonblick …",
    freeBodyPrefix: "Allt du kan se idag är gratis.",
    freeBodySuffix: "lägger till verktygen för vardagen med din hund.",
    portalError: "Vi kunde inte öppna din faktureringssida just nu. Försök gärna igen.",
  },
  fi: {
    you: "Sinä",
    email: "Sähköposti",
    notSignedIn: "Ei kirjautunut sisään",
    language: "Kieli",
    languageValue: "Suomi",
    signedInBody: "Olet kirjautunut sisään. Kaikki koirastasi antamasi tiedot on yhä tallennettu tälle laitteelle.",
    signOut: "Kirjaudu ulos",
    guestBody: "DoggMatchin käyttöön ei tarvita tiliä. Tarvitset sen vain DoggMatch+:aa varten.",
    signIn: "Kirjaudu sisään",
    membership: "Jäsenyys",
    plan: "Paketti",
    checking: "Tarkistetaan…",
    planYearly: "DoggMatch+ vuosittain",
    planMonthly: "DoggMatch+ kuukausittain",
    planLifetime: "DoggMatch+ elinikäinen",
    free: "Ilmainen",
    ends: "Päättyy",
    renews: "Uusiutuu",
    dash: "—",
    endingBody: "Jäsenyytesi on määrätty päättymään, ja säilytät kaiken siihen asti.",
    activeBody: "Kiitos, että olet jäsen. Voit muuttaa tai peruuttaa sen itse milloin tahansa.",
    never: "Ei koskaan",
    lifetimeBody: "Sinulla on elinikäinen DoggMatch+-käyttöoikeus. Kiitos, että rakennat tätä.",
    printCard: "Tulosta jäsenkorttini",
    manage: "Hallinnoi jäsenyyttäni",
    manageBusy: "Hetkinen…",
    freeBodyPrefix: "Kaikki, mitä näet tänään, on ilmaista.",
    freeBodySuffix: "tuo työkalut koirasi kanssa elettävään arkeen.",
    portalError: "Emme juuri nyt saaneet avattua laskutussivuasi. Yritä uudelleen.",
  },
  de: {
    you: "Sie",
    email: "E-Mail",
    notSignedIn: "Nicht angemeldet",
    language: "Sprache",
    languageValue: "Deutsch",
    signedInBody: "Sie sind angemeldet. Alles, was Sie über Ihren Hund eingetragen haben, ist weiterhin auf diesem Gerät gespeichert.",
    signOut: "Abmelden",
    guestBody: "Sie brauchen kein Konto, um DoggMatch zu nutzen. Nur für DoggMatch+ benötigen Sie eines.",
    signIn: "Anmelden",
    membership: "Mitgliedschaft",
    plan: "Tarif",
    checking: "Wird geprüft…",
    planYearly: "DoggMatch+ jährlich",
    planMonthly: "DoggMatch+ monatlich",
    planLifetime: "DoggMatch+ lebenslang",
    free: "Kostenlos",
    ends: "Endet",
    renews: "Verlängert sich",
    dash: "—",
    endingBody: "Ihre Mitgliedschaft ist auf ein Ende eingestellt, und Sie behalten bis dahin alles.",
    activeBody: "Danke, dass Sie Mitglied sind. Sie können dies jederzeit selbst ändern oder kündigen.",
    never: "Nie",
    lifetimeBody: "Sie haben lebenslangen DoggMatch+-Zugang. Danke, dass Sie das hier aufbauen.",
    printCard: "Meine Mitgliedskarte drucken",
    manage: "Meine Mitgliedschaft verwalten",
    manageBusy: "Einen Moment …",
    freeBodyPrefix: "Alles, was Sie heute sehen können, ist kostenlos.",
    freeBodySuffix: "fügt die Werkzeuge für den Alltag mit Ihrem Hund hinzu.",
    portalError: "Wir konnten Ihre Abrechnungsseite gerade nicht öffnen. Bitte versuchen Sie es erneut.",
  },
  fr: {
    you: "Vous",
    email: "E-mail",
    notSignedIn: "Non connecté",
    language: "Langue",
    languageValue: "Français",
    signedInBody: "Vous êtes connecté. Tout ce que vous avez renseigné sur votre chien est toujours enregistré sur cet appareil.",
    signOut: "Se déconnecter",
    guestBody: "Vous n'avez pas besoin de compte pour utiliser DoggMatch. Vous n'en avez besoin d'un que pour DoggMatch+.",
    signIn: "Se connecter",
    membership: "Adhésion",
    plan: "Formule",
    checking: "Vérification…",
    planYearly: "DoggMatch+ annuel",
    planMonthly: "DoggMatch+ mensuel",
    planLifetime: "DoggMatch+ à vie",
    free: "Gratuit",
    ends: "Se termine",
    renews: "Se renouvelle",
    dash: "—",
    endingBody: "Votre adhésion est programmée pour se terminer, et vous gardez tout jusque-là.",
    activeBody: "Merci d'être membre. Vous pouvez modifier ou résilier cela vous-même à tout moment.",
    never: "Jamais",
    lifetimeBody: "Vous avez un accès DoggMatch+ à vie. Merci de construire tout ceci.",
    printCard: "Imprimer ma carte de membre",
    manage: "Gérer mon adhésion",
    manageBusy: "Un instant…",
    freeBodyPrefix: "Tout ce que vous pouvez voir aujourd'hui est gratuit.",
    freeBodySuffix: "ajoute les outils pour la vie quotidienne avec votre chien.",
    portalError: "Nous n'avons pas pu ouvrir votre page de facturation à l'instant. Veuillez réessayer.",
  },
  nl: {
    you: "U",
    email: "E-mail",
    notSignedIn: "Niet aangemeld",
    language: "Taal",
    languageValue: "Nederlands",
    signedInBody: "U bent aangemeld. Alles wat u over uw hond heeft ingevuld, staat nog steeds opgeslagen op dit apparaat.",
    signOut: "Afmelden",
    guestBody: "U heeft geen account nodig om DoggMatch te gebruiken. Alleen voor DoggMatch+ heeft u er een nodig.",
    signIn: "Aanmelden",
    membership: "Lidmaatschap",
    plan: "Abonnement",
    checking: "Controleren…",
    planYearly: "DoggMatch+ jaarlijks",
    planMonthly: "DoggMatch+ maandelijks",
    planLifetime: "DoggMatch+ levenslang",
    free: "Gratis",
    ends: "Eindigt",
    renews: "Verlengt",
    dash: "—",
    endingBody: "Uw lidmaatschap staat ingesteld om te eindigen, en u behoudt alles tot die tijd.",
    activeBody: "Bedankt dat u lid bent. U kunt dit zelf op elk moment wijzigen of opzeggen.",
    never: "Nooit",
    lifetimeBody: "U heeft levenslange DoggMatch+-toegang. Bedankt dat u dit bouwt.",
    printCard: "Mijn ledenpas printen",
    manage: "Mijn lidmaatschap beheren",
    manageBusy: "Een moment …",
    freeBodyPrefix: "Alles wat u vandaag kunt zien is gratis.",
    freeBodySuffix: "voegt de tools voor het dagelijks leven met uw hond toe.",
    portalError: "We konden uw factureringspagina zojuist niet openen. Probeer het opnieuw.",
  },
} as const;

/** Who you are, and where your DoggMatch+ membership stands. */
export function AccountMembership() {
  const c = useCopy(copy);
  const { locale } = useLocale();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { membership, loading } = useMembership();
  const toPortal = useServerFn(openBillingPortal);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function manage() {
    setError(null);
    setBusy(true);
    try {
      const result = await toPortal({
        data: { environment: getPaymentsEnvironment(), returnUrl: window.location.href },
      });
      if ("error" in result) throw new Error(result.error);
      window.open(result.url, "_blank", "noopener");
      setBusy(false);
    } catch {
      setError(c.portalError);
      setBusy(false);
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
    void navigate({ to: withLangPrefix("/") });
  }

  const renews = membership.renewsAt
    ? new Date(membership.renewsAt).toLocaleDateString(INTL_LOCALE[locale], {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : c.dash;

  return (
    <>
      <Panel title={c.you}>
        <Row label={c.email} value={user?.email ?? c.notSignedIn} />
        <Row label={c.language} value={c.languageValue} />
        {user ? (
          <>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{c.signedInBody}</p>
            <Button tone="outline" onClick={signOut} className="mt-5">
              {c.signOut}
            </Button>
          </>
        ) : (
          <>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{c.guestBody}</p>
            <Button onClick={() => void navigate({ to: withLangPrefix("/auth") })} className="mt-5">
              {c.signIn}
            </Button>
          </>
        )}
      </Panel>

      <Panel title={c.membership}>
        <Row
          label={c.plan}
          value={
            loading
              ? c.checking
              : membership.lifetime
                ? c.planLifetime
                : membership.subscribed
                  ? membership.plan === "yearly"
                    ? c.planYearly
                    : c.planMonthly
                  : c.free
          }
        />
        <Row
          label={membership.cancelsAtPeriodEnd ? c.ends : c.renews}
          value={membership.lifetime ? c.never : membership.subscribed ? renews : c.dash}
        />
        {membership.subscribed ? (
          <>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {membership.lifetime
                ? c.lifetimeBody
                : membership.cancelsAtPeriodEnd
                  ? c.endingBody
                  : c.activeBody}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink to={withLangPrefix("/member-card")}>{c.printCard}</ButtonLink>
              {!membership.lifetime && (
                <Button tone="outline" onClick={manage} disabled={busy}>
                  {busy ? c.manageBusy : c.manage}
                </Button>
              )}
            </div>
          </>
        ) : (
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {c.freeBodyPrefix}{" "}
            <Link to={withLangPrefix("/plus")} className="text-accent underline-offset-4 hover:underline">
              DoggMatch+
            </Link>{" "}
            {c.freeBodySuffix}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 text-sm leading-relaxed text-accent">
            {error}
          </p>
        )}
      </Panel>
    </>
  );
}
