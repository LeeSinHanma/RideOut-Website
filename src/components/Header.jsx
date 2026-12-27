import logo from '../assets/logo.webp';
import useScrollSection from '../hooks/useScrollSection';
import DownloadLink from './DownloadLink';

const links = [['#try-it', 'See it work'], ['#start', 'Get started'], ['#after', 'After the ride'], ['#plans', 'Free and Pro'], ['#faq', 'Questions']];
const sections = ['.hero', ...links.map(([href]) => href)];

export default function Header() {
  const active = useScrollSection(sections) - 1;
  return (
    <header className="site-header">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <div className="page-container">
        <a href="#top" className="wordmark" aria-label="RideOut, back to top"><img src={logo} alt="" width="36" height="36" />RideOut</a>
        <nav aria-label="Main navigation">
          {links.map(([href, label], index) => <a key={href} href={href} aria-current={index === active ? 'true' : undefined}>{label}</a>)}
        </nav>
        <DownloadLink compact />
      </div>
    </header>
  );
}
