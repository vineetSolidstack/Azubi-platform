'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { updateProgress, useProgress, useT } from '@/lib/progress';

export const LEGAL = [
  { slug: 'impressum', de: 'Impressum', en: 'Legal notice (Impressum)' },
  { slug: 'datenschutz', de: 'Datenschutz', en: 'Privacy' },
  { slug: 'agb', de: 'AGB', en: 'Terms' },
  { slug: 'widerruf', de: 'Widerruf', en: 'Withdrawal' },
  { slug: 'kuendigen', de: 'Abo kündigen', en: 'Cancel subscription' },
];

const ICONS: Record<string, string> = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10',
  book: 'M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14',
  cpu: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
  pencil: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  cube: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5',
  ruler: 'M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2',
  quiz: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
  bolt: 'M13 2L5 14h6l-1 8 8-12h-6z',
};

export function Icon({ name, size = 22 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const { lang, t } = useT();
  const { theme } = useProgress();
  const path = usePathname();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    if (theme) document.documentElement.dataset.theme = theme;
    else delete document.documentElement.dataset.theme;
  }, [theme]);
  const toggleTheme = () => {
    const dark = theme ? theme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    updateProgress((p) => ({ ...p, theme: dark ? 'light' : 'dark' }));
  };
  const nav = [
    { href: '/', icon: 'home', label: t({ de: 'Start', en: 'Home' }), active: path === '/' },
    { href: '/theorie', icon: 'book', label: t({ de: 'Theorie', en: 'Theory' }), active: path.startsWith('/theorie') },
    { href: '/uebungen', icon: 'pencil', label: t({ de: 'Übungen', en: 'Exercises' }), active: path.startsWith('/uebungen') },
    { href: '/sps', icon: 'cpu', label: t({ de: 'SPS-Trainer', en: 'PLC trainer' }), active: path.startsWith('/sps') },
    { href: '/zeichnen', icon: 'cube', label: t({ de: 'Zeichnen', en: 'Drawing' }), active: path.startsWith('/zeichnen') },
    { href: '/messen', icon: 'ruler', label: t({ de: 'Messen', en: 'Measuring' }), active: path.startsWith('/messen') },
    { href: '/quiz', icon: 'quiz', label: 'Quiz', active: path.startsWith('/quiz') },
  ];
  return (
    <div className="app">
      <aside className="side">
        <nav className="side-inner" aria-label={t({ de: 'Hauptnavigation', en: 'Main navigation' })}>
          <Link href="/" className="side-logo" aria-label="Azubi-Trainer">
            <Icon name="bolt" />
          </Link>
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={n.active ? 'nav-item active' : 'nav-item'} aria-current={n.active ? 'page' : undefined}>
              <span className="ico">
                <Icon name={n.icon} />
              </span>
              {n.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="content">
        <header className="topbar">
          <Link href="/" className="brand">
            Azubi-Trainer
          </Link>
          <div className="tools">
            <div className="lang" role="group" aria-label={t({ de: 'Sprache', en: 'Language' })}>
              {(['de', 'en'] as const).map((l) => (
                <button key={l} className={lang === l ? 'on' : ''} aria-pressed={lang === l} onClick={() => updateProgress((p) => ({ ...p, lang: l }))}>
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <button className="icon-btn" onClick={toggleTheme} aria-label={t({ de: 'Hell oder dunkel umschalten', en: 'Switch between light and dark' })} title={t({ de: 'Hell / Dunkel', en: 'Light / dark' })}>
              <span className="only-light">
                <Icon name="moon" size={20} />
              </span>
              <span className="only-dark">
                <Icon name="sun" size={20} />
              </span>
            </button>
          </div>
        </header>
        <main>{children}</main>
        <footer className="foot">
          <p>
            {t({
              de: 'Unabhängiges Übungswerkzeug. Keine Verbindung zu Herstellern von Steuerungen oder zu Prüfungsstellen. Alle Inhalte sind Entwürfe und noch nicht fachlich geprüft.',
              en: 'Independent practice tool. Not affiliated with any controller manufacturer or examination body. All content is in draft state and has not been reviewed by a qualified person yet.',
            })}
          </p>
          <p className="foot-links">
            {LEGAL.map((l) => (
              <Link key={l.slug} href={`/rechtliches/${l.slug}`}>
                {l[lang]}
              </Link>
            ))}
          </p>
        </footer>
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const { t } = useT();
  const label =
    status === 'verified'
      ? t({ de: 'fachlich geprüft', en: 'verified' })
      : status === 'self_checked'
        ? t({ de: 'selbst geprüft', en: 'self-checked' })
        : t({ de: 'Entwurf, noch nicht fachlich geprüft', en: 'draft, not reviewed yet' });
  return <span className={`badge status-${status}`}>{label}</span>;
}

const LEVELS = [
  { de: 'leicht', en: 'easy' },
  { de: 'mittel', en: 'medium' },
  { de: 'anspruchsvoll', en: 'demanding' },
  { de: 'schwer', en: 'hard' },
  { de: 'sehr schwer', en: 'very hard' },
];

export function Dots({ n, max = 5 }: { n: number; max?: number }) {
  const { t } = useT();
  return (
    <span className="dots" title={t({ de: `Schwierigkeit ${n} von ${max}`, en: `Difficulty ${n} of ${max}` })}>
      {Array.from({ length: max }, (_, i) => (
        <i key={i} className={i < n ? 'on' : ''} />
      ))}
      <span className="sr">{t({ de: `Schwierigkeit ${n} von ${max}`, en: `Difficulty ${n} of ${max}` })}</span>
      <span className="dots-label">{t(LEVELS[Math.min(Math.max(n, 1), 5) - 1])}</span>
    </span>
  );
}

export function Bar({ done, total }: { done: number; total: number }) {
  return (
    <span className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
      <i style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
    </span>
  );
}
