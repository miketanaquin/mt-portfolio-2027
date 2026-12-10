'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUp, ArrowUpRight, Command, Menu, Search, X } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { profile } from '@/content/profile';
import { generalProjects, projects } from '@/content/projects';
import { ExternalLink } from '@/components/external-link';

const nav = [
  ['Home', 'home'], ['Work', 'work'], ['About', 'about'], ['Stack', 'stack'],
  ['Experience', 'experience'], ['Playground', 'playground'], ['Contact', 'contact'],
];
const anchor = (id: string) => id === 'home' ? '/' : `/#${id}`;

export async function copyEmail() {
  try {
    await navigator.clipboard.writeText(profile.email);
    return 'Email address copied.';
  } catch {
    return `Copy unavailable. Email ${profile.email}.`;
  }
}

const subscribeToPlatform = () => () => {};
const isApplePlatform = () => /Mac|iPhone|iPad/.test(navigator.platform);
function motionPreference() {
  return document.documentElement.dataset.motion === 'reduced' || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function fuzzy(label: string, query: string) {
  const value = label.toLowerCase();
  let cursor = 0;
  return [...query.toLowerCase().trim().replace(/\s+/g, '')].every((letter) => {
    const next = value.indexOf(letter, cursor);
    cursor = next + 1;
    return next !== -1;
  });
}

export function Navigation() {
  const pathname = usePathname();
  const [active, setActive] = useState('home');
  const [compact, setCompact] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const mac = useSyncExternalStore(subscribeToPlatform, isApplePlatform, () => false);
  const [message, setMessage] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {

    try {
      if (localStorage.getItem('mike-motion') === 'reduced') document.documentElement.setAttribute('data-motion', 'reduced');
    } catch { /* Browser storage may be disabled. */ }
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else {
          menu.current?.close();
          setQuery('');
          setSelected(0);
          setPaletteOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, []);

  useEffect(() => {
    if (!paletteOpen) return;
    dialog.current?.showModal();
    input.current?.focus();
  }, [paletteOpen]);

  useEffect(() => {
    const update = () => {
      setCompact(window.scrollY > 24);
      if (pathname !== '/') return;
      if (window.scrollY < 90) { setActive('home'); return; }
      const cutoff = Math.min(window.innerHeight * 0.48, 300);
      const current = nav.filter(([, id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= cutoff);
      setActive(current.at(-1)?.[1] ?? 'home');
    };
    const hideMenu = () => { if (innerWidth > 960) menu.current?.close(); };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', hideMenu);
    update();
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', hideMenu);
    };
  }, [pathname]);

  const current = pathname.startsWith('/work') ? 'work' : pathname.startsWith('/playground') ? 'playground' : active;
  const openPalette = () => {
    setQuery('');
    setSelected(0);
    setPaletteOpen(true);
  };
  const commands: Array<{ label: string; category: string; href?: string; download?: boolean; external?: boolean; action?: () => void }> = paletteOpen ? [
    ...nav.filter(([, id]) => id !== 'playground').map(([label, id]) => ({
      label: id === 'work' ? 'View selected work' : label, category: 'Navigate', href: anchor(id),
    })),
    { label: 'Explore all projects', category: 'Navigate', href: '/work' },
    { label: 'Engineering playground', category: 'Navigate', href: '/playground' },
    ...(pathname === '/work' || pathname.startsWith('/work/') ? projects : generalProjects)
      .map((project) => ({ label: project.title, category: 'Projects', href: `/work/${project.slug}` })),
    { label: 'Download résumé', category: 'Actions', href: profile.resume, download: true },
    { label: 'Copy email address', category: 'Actions', action: async () => setMessage(await copyEmail()) },
    { label: 'Open GitHub', category: 'Actions', href: profile.github, external: true },
    { label: 'Open LinkedIn', category: 'Actions', href: profile.linkedin, external: true },
    { label: 'Toggle reduced motion', category: 'Preferences', action: () => {
      const preference = document.documentElement.dataset.motion === 'reduced' ? '' : 'reduced';
      document.documentElement.setAttribute('data-motion', preference);
      try { localStorage.setItem('mike-motion', preference); } catch { /* Preference still applies for this visit. */ }
      window.dispatchEvent(new Event('portfolio-motion'));
      setMessage(motionPreference() ? 'Reduced motion is on.' : 'Reduced motion is off.');
    } },
    { label: 'Toggle developer grid', category: 'Preferences', action: () => {
      const enabled = document.documentElement.classList.toggle('developer-grid');
      setMessage(enabled ? 'Developer layout grid enabled.' : 'Developer layout grid disabled.');
    } },
  ] : [];
  const matches = commands.filter((command) => (command.label !== 'Toggle developer grid' || /dev|grid/i.test(query)) && fuzzy(command.label, query));
  const hint = mac ? '⌘ K' : 'Ctrl K';

  return (
    <>
      <header className={`site-header ${compact ? 'is-compact' : ''}`}>
        <div className="dock shell">
          <Link href="/" className="brand" aria-label="MIKE. home"><Image src="/branding/wordmark.svg" alt="" width={80} height={22} priority /></Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {nav.map(([label, id]) => <Link key={id} href={anchor(id)} aria-current={current === id ? (pathname === '/' ? 'location' : 'page') : undefined}>{label}</Link>)}
          </nav>
          <div className="nav-actions">
            <button type="button" onClick={openPalette} className="command-button" aria-keyshortcuts="Control+k Meta+k" title={`Command palette (${hint})`}><Command size={16} aria-hidden="true" /><kbd>{hint}</kbd><span className="visually-hidden"> Open command palette</span></button>
            <button type="button" className="menu-button" aria-label="Open menu" aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => { menu.current?.showModal(); setMenuOpen(true); }}><Menu size={22} aria-hidden="true" /></button>
          </div>
        </div>
      </header>
      <dialog id="mobile-menu" ref={menu} className="mobile-dialog" aria-label="Mobile menu" onClose={() => setMenuOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) menu.current?.close(); }}>
        <div className="mobile-menu">
          <div className="dialog-heading"><span className="mono">Menu</span><button type="button" aria-label="Close menu" onClick={() => menu.current?.close()}><X size={22} /></button></div>
          <nav aria-label="Mobile navigation">
            {nav.map(([label, id]) => <Link key={id} href={anchor(id)} aria-current={current === id ? 'location' : undefined} onClick={() => menu.current?.close()}>{label}<ArrowUpRight size={17} aria-hidden="true" /></Link>)}
          </nav>
        </div>
      </dialog>
      <dialog ref={dialog} className="palette" aria-label="Command palette" onClose={() => setPaletteOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        {paletteOpen && <div className="palette-inner">
          <div className="palette-search">
            <Search size={20} aria-hidden="true" />
            <input ref={input} aria-label="Find a command or project" placeholder="Find a command or project…" value={query} onChange={(event) => { setQuery(event.target.value); setSelected(0); }} onKeyDown={(event) => {
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                if (!matches.length) return;
                const next = (selected + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length;
                setSelected(next);
                document.getElementById(`command-${next}`)?.scrollIntoView({ block: 'nearest' });
              } else if (event.key === 'Enter') {
                event.preventDefault();
                document.getElementById(`command-${selected}`)?.click();
              }
            }} />
            <button type="button" className="escape" aria-label="Close command palette" onClick={() => dialog.current?.close()}>Esc</button>
          </div>
          <div className="palette-results">
            {matches.length === 0 && <p className="empty" role="status">No commands or projects found.</p>}
            {matches.map((command, index) => {
              const close = () => dialog.current?.close();
              const id = `command-${index}`;
              const activeClass = index === selected ? 'command-active' : undefined;
              const CommandLink = command.external ? ExternalLink : 'a';
              return <div key={command.label}>
                {command.category !== matches[index - 1]?.category && <p className="mono command-category">{command.category}</p>}
                {command.href ?
                  <CommandLink id={id} className={activeClass} href={command.href} download={command.download || undefined} onClick={close} onFocus={() => setSelected(index)}>{command.label}<ArrowUpRight size={16} aria-hidden="true" /></CommandLink> :
                  <button id={id} className={activeClass} type="button" onFocus={() => setSelected(index)} onClick={() => { close(); command.action?.(); }}>{command.label}<span aria-hidden="true">↵</span></button>}
              </div>;
            })}
          </div>
          <span className="visually-hidden" role="status">{matches[selected]?.label}</span><p className="palette-footer mono"><span>↑ ↓ Navigate</span><span>↵ Select</span></p>
        </div>}
      </dialog>
      <div className={message ? 'site-status' : 'visually-hidden'} role="status" aria-live="polite">
        {message}{message && <button type="button" aria-label="Dismiss message" onClick={() => setMessage('')}><X size={16} /></button>}
      </div>
    </>
  );
}

export function Footer() {
  return (
    <footer className="site-footer shell">
      <div className="footer-brand">
        <Link href="/" aria-label="MIKE. home"><Image src="/branding/wordmark.svg" alt="" width={73} height={20} /></Link>
        <p>© {new Date().getFullYear()} Mike Tañaquin</p>
      </div>
      <div className="footer-links">
        <ExternalLink href={profile.github}>GitHub</ExternalLink><ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink>
        <a href="#top" className="back-top">Back to top <ArrowUp size={16} aria-hidden="true" /></a>
      </div>
    </footer>
  );
}
