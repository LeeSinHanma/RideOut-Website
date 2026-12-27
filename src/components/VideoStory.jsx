import poster from '../assets/videoPoster.webp';

export default function VideoStory() {
  return (
    <section id="video" className="video-story">
      <div className="page-container">
        <div className="section-copy">
          <h2>Isang red light lang, <span className="is-red">hiwa-hiwalay na kayo.</span></h2>
          <p>One red light is all it takes to split a group. Then everyone asks “Where are you?” in a chat that nobody can answer, because everyone is driving.</p>
          <p>Watch how the next ride goes with RideOut. It takes 48 seconds.</p>
        </div>
        <video controls playsInline preload="none" poster={poster} width="720" height="1280" aria-label="RideOut video, 48 seconds, in Taglish with English captions available">
          <source src="/video/rideout.mp4" type="video/mp4" />
          <track kind="captions" src="/video/rideout.vtt" srcLang="en" label="English" />
          <a href="/video/rideout.mp4">Watch the RideOut video</a>
        </video>
      </div>
    </section>
  );
}
