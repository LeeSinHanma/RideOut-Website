import logo from '../assets/logo.webp';

export default function Footer({ onPrivacyClick, onTermsClick }) {
  return (
    <footer className="site-footer">
      <div className="page-container">
        <a href="#top" className="wordmark" aria-label="RideOut, back to top"><img src={logo} alt="" width="36" height="36" />RideOut</a>
        <p>© {new Date().getFullYear()} Saiken Studio. Ride as one.</p>
        <nav aria-label="Legal">
          <a href="/privacy" onClick={onPrivacyClick}>Privacy Policy</a>
          <a href="/terms" onClick={onTermsClick}>Terms of Service</a>
        </nav>
      </div>
    </footer>
  );
}
