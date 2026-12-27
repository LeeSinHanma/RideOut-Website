# Website pictures

App screens show version 38 of the RideOut app. The riders (Maya, Jun, Leo, Rina), the ride code and the ride details are made up.

| Files | What they are |
| --- | --- |
| `v38/screen_*.webp` | Full app screens |
| `v38/mk_*.webp` | Rider labels, drawn on the live map by `src/ride/map.js` |
| `v38/story_card.webp` | The app's own ride story card (`convoy_story_card.dart`), filled in with a drawn picture instead of a real photo |
| Other `v38/*.webp` | Headers, alerts and sheets, cropped from 1170 x 2532 screens. `src/ride/LivePhone.jsx` puts them back in place, so its numbers must change if a picture is cropped differently |
| `ryder/*.webp` | Web-sized copies of the mascot |
| `videoPoster.webp` | Frame of `public/video/rideout.mp4` at 10.3 seconds |

The street map is drawn in code and is not a real place. The sounds in `public/audio` are copies of the app's own `notification.mp3` and `alertSound.mp3`.
