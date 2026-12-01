import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useParams,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useRef, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { LocaleProvider, useCopy } from "@/i18n";
import { HTML_LANG, localeFromParam } from "@/i18n/locale";
import { SiteHeader } from "@/components/dogmatch/site-header";
import { SiteFooter } from "@/components/dogmatch/site-footer";
import { MobileTabs } from "@/components/dogmatch/mobile-tabs";
import { withLangPrefix } from "@/lib/localized-path";
import { COMPANY } from "@/lib/company";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";

const shellCopy = {
  en: {
    notFound: "This page seems to have wandered off.",
    notFoundBody: "No harm done — let's get you back on track.",
    back: "Back to DoggMatch",
    errorTitle: "Something went wrong on our side.",
    errorBody: "Sorry about that. Your answers are safe — give it another go.",
    retry: "Try again",
    home: "Go home",
  },
  no: {
    notFound: "Denne siden ser ut til å ha stukket av.",
    notFoundBody: "Ingen skade skjedd — la oss få deg på rett spor igjen.",
    back: "Tilbake til DoggMatch",
    errorTitle: "Noe gikk galt hos oss.",
    errorBody: "Beklager det. Svarene dine er trygge — prøv en gang til.",
    retry: "Prøv igjen",
    home: "Til forsiden",
  },
  pl: {
    notFound: "Wygląda na to, że ta strona gdzieś się zawieruszyła.",
    notFoundBody: "Nic straconego — wracamy na właściwy trop.",
    back: "Wróć do DoggMatch",
    errorTitle: "Coś poszło nie tak po naszej stronie.",
    errorBody: "Przepraszamy za to. Twoje odpowiedzi są bezpieczne — spróbuj jeszcze raz.",
    retry: "Spróbuj ponownie",
    home: "Strona główna",
  },
  dk: {
    notFound: "Den her side ser ud til at være løbet bort.",
    notFoundBody: "Ingen skade sket — lad os få dig tilbage på sporet.",
    back: "Tilbage til DoggMatch",
    errorTitle: "Noget gik galt hos os.",
    errorBody: "Beklager det. Dine svar er trygge — prøv igen.",
    retry: "Prøv igen",
    home: "Til forsiden",
  },
  se: {
    notFound: "Den här sidan verkar ha strulat bort.",
    notFoundBody: "Ingen skada skedd — vi hjälper dig tillbaka på rätt spår.",
    back: "Tillbaka till DoggMatch",
    errorTitle: "Något gick fel hos oss.",
    errorBody: "Förlåt för det. Dina svar är trygga — försök igen.",
    retry: "Försök igen",
    home: "Till startsidan",
  },
  fi: {
    notFound: "Tämä sivu näyttää eksyneen.",
    notFoundBody: "Ei hätää — palataan takaisin oikealle polulle.",
    back: "Takaisin DoggMatchiin",
    errorTitle: "Jokin meni pieleen meidän päässämme.",
    errorBody: "Pahoittelut siitä. Vastauksesi ovat tallessa — kokeile uudelleen.",
    retry: "Yritä uudelleen",
    home: "Etusivulle",
  },
  de: {
    notFound: "Diese Seite scheint sich verlaufen zu haben.",
    notFoundBody: "Kein Problem — wir bringen dich wieder auf den richtigen Weg.",
    back: "Zurück zu DoggMatch",
    errorTitle: "Bei uns ist etwas schiefgelaufen.",
    errorBody: "Tut uns leid. Deine Antworten sind sicher — versuch es noch einmal.",
    retry: "Erneut versuchen",
    home: "Zur Startseite",
  },
  fr: {
    notFound: "Il semble que cette page se soit égarée.",
    notFoundBody: "Aucun mal fait — remettons-vous sur la bonne voie.",
    back: "Retour à DoggMatch",
    errorTitle: "Quelque chose s'est mal passé de notre côté.",
    errorBody: "Désolé pour ça. Vos réponses sont en sécurité — réessayez.",
    retry: "Réessayer",
    home: "Accueil",
  },
  nl: {
    notFound: "Deze pagina lijkt te zijn afgedwaald.",
    notFoundBody: "Geen probleem — we brengen je weer op het juiste spoor.",
    back: "Terug naar DoggMatch",
    errorTitle: "Er is iets misgegaan aan onze kant.",
    errorBody: "Sorry daarvoor. Je antwoorden zijn veilig — probeer het nog eens.",
    retry: "Opnieuw proberen",
    home: "Naar home",
  },
};

function NotFoundComponent() {
  const c = useCopy(shellCopy);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <meta name="robots" content="noindex, follow" />
      <div className="max-w-md text-center">
        <p className="eyebrow justify-center">404</p>
        <h1 className="display-lg mt-5">{c.notFound}</h1>
        <p className="mt-4 text-muted-foreground">
          {c.notFoundBody}
        </p>
        <div className="mt-8">
          <Link
            to={withLangPrefix("/")}
            className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90"
          >
            {c.back}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  const c = useCopy(shellCopy);
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-md text-center">
        <h1 className="display-md">{c.errorTitle}</h1>
        <p className="mt-3 text-muted-foreground">
          {c.errorBody}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90"
          >
            {c.retry}
          </button>
          <a
            href="/"
            className="inline-flex h-12 items-center justify-center rounded-full border border-border-strong px-7 text-sm font-medium text-foreground transition-colors hover:bg-surface"
          >
            {c.home}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#071A2F" },
      { name: "google-site-verification", content: "jghla50W5K9mWZC2Qq-8_zhGyp4aBg4y1e6hEyHJHxw" },
      { title: "DoggMatch — breed matching, training and everyday dog care" },
      {
        name: "description",
        content:
          "DoggMatch helps you choose a breed, train your dog and look after it day to day, with the reasoning behind every answer shown openly.",
      },
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
      { property: "og:site_name", content: "DoggMatch" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@400;500;600;700&display=swap",
      },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16.png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
    scripts: [
      {
        // Cookie-free traffic counter, hosted by us and reported to KM TECH LABS.
        src: "/tracker.js",
        defer: true,
        "data-site": "doggmatch.com",
      },
      {
        // DoggMatch is always night mode — keep the class in place even if a
        // stale stored preference lingers in someone's browser.
        children:
          "document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';try{localStorage.removeItem('doggmatch.theme');}catch(e){}",
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "DoggMatch",
          url: "https://www.doggmatch.com/",
          inLanguage: ["en", "nb-NO", "pl-PL", "da-DK", "sv-SE", "fi-FI", "de-DE", "fr-FR", "nl-NL"],
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: "https://www.doggmatch.com/breeds?q={search_term_string}",
            },
            "query-input": "required name=search_term_string",
          },
          description:
            "A friendly, honest way to work out which dog would really suit your life.",
          publisher: {
            "@type": "Organization",
            name: COMPANY.name,
            legalName: COMPANY.name,
            url: "https://www.doggmatch.com/",
            logo: "https://www.doggmatch.com/icon-192.png",
            address: {
              "@type": "PostalAddress",
              ...(COMPANY.city ? { addressLocality: COMPANY.city } : {}),
              ...(COMPANY.address ? { streetAddress: COMPANY.address } : {}),
              addressCountry: COMPANY.countryCode,
            },
            ...(COMPANY.registration ? { identifier: COMPANY.registration } : {}),
          },
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: (props) => (
    <ErrorComponent
      error={props.error instanceof Error ? props.error : new Error(String(props.error))}
      reset={props.reset}
    />
  ),
});

function RootShell({ children }: { children: ReactNode }) {
  const langParam = useParams({ strict: false, select: (p) => (p as { lang?: string }).lang });
  const lang = HTML_LANG[localeFromParam(langParam) ?? "en"];
  // Literal default so static checks see a lang attribute; the spread below
  // overrides it with the request's language when it isn't English.
  const langOverride = lang === "en" ? {} : { lang };
  return (
    <html lang="en" {...langOverride} className="dark" style={{ colorScheme: "dark" }} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}


function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <RootBody queryClient={queryClient} />
  );
}

/** Records one page view per navigation in the cookie-free counter. */
function AnalyticsBridge() {
  const href = useRouterState({ select: (s) => s.location.href });
  const first = useRef(true);
  useEffect(() => {
    // The tracker script already sent the initial pageview; only report navigations.
    if (first.current) {
      first.current = false;
      return;
    }
    (window as unknown as { __doggmatchTrack?: () => void }).__doggmatchTrack?.();
  }, [href]);
  return null;
}

/** Keyboard users get straight to the content, ahead of the navigation. */
function SkipLink() {
  const c = useCopy({
    en: { skip: "Skip to content" },
    no: { skip: "Hopp til innhold" },
    pl: { skip: "Przejdź do treści" },
    dk: { skip: "Spring til indhold" },
    se: { skip: "Hoppa till innehåll" },
    fi: { skip: "Siirry sisältöön" },
    de: { skip: "Zum Inhalt springen" },
    fr: { skip: "Passer au contenu" },
    nl: { skip: "Naar de inhoud" },
  });
  return (
    <a href="#main" className="skip-link">
      {c.skip}
    </a>
  );
}

function RootBody({ queryClient }: { queryClient: QueryClient }) {
  // The language is the /no or /pl path segment, known on the server as well,
  // so the first paint already matches what the URL asks for.
  const langParam = useParams({ strict: false, select: (p) => (p as { lang?: string }).lang });
  const initialLocale = localeFromParam(langParam) ?? undefined;

  return (
    <QueryClientProvider client={queryClient}>
      <LocaleProvider initialLocale={initialLocale}>
        <SkipLink />
        <PaymentTestModeBanner />
        <SiteHeader />
        <main id="main" className="pb-20 pt-[72px] print:p-0 lg:pb-0">
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
        </main>
        <SiteFooter />
        <MobileTabs />
        <AnalyticsBridge />
      </LocaleProvider>
    </QueryClientProvider>
  );
}
