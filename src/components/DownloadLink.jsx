export default function DownloadLink({ compact = false }) {
  return (
    <a
      href="https://play.google.com/store/apps/details?id=com.rideout.app"
      target="_blank"
      rel="noopener noreferrer"
      className={`download-link ${compact ? 'download-link-compact' : ''}`}
      aria-label="Get RideOut on Google Play (opens in a new tab)"
    >
      <span className="material-symbols-outlined" aria-hidden="true">download</span>
      <span>{compact ? 'Google Play' : 'Get it on Google Play'}</span>
    </a>
  );
}
