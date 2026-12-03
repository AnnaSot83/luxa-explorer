import { siGithub, siX, siTelegram, siDiscord, siYoutube, siFacebook } from 'simple-icons';

// Icons come from the "simple-icons" package (always up to date).
// An entry without "href" is hidden, so you can add Facebook later by filling in its link.
const LINKS = [
  { name: 'GitHub', icon: siGithub, href: 'https://github.com/luxaecosystem' },
  { name: 'X', icon: siX, href: 'https://x.com/luxaecosystem' },
  { name: 'Telegram', icon: siTelegram, href: 'https://t.me/LuxaCommunity' },
  { name: 'Discord', icon: siDiscord, href: 'https://discord.gg/d9sXkQ7g8a' },
  { name: 'YouTube', icon: siYoutube, href: 'https://www.youtube.com/@LuxaEcosystem' },
  { name: 'Facebook', icon: siFacebook, href: '' },
];

export default function Social() {
  return (
    <div className="social">
      {LINKS.filter(l => l.href).map(l => (
        <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.name} title={l.name}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d={l.icon.path} /></svg>
        </a>
      ))}
    </div>
  );
}