# scripts

## refresh-youtube.mjs

The يوتيوب page reads a static snapshot of each channel's latest videos
(`src/data/youtubeVideos.json`) because the browser cannot call youtube.com
cross-origin. Regenerate it with:

```bash
npm run refresh:youtube
```

What it does, per channel listed in `src/data/youtubeChannels.ts`:

1. opens the channel URL and reads its channel id (`UC...`) and avatar,
2. downloads the public feed `youtube.com/feeds/videos.xml?channel_id=...`,
3. keeps the latest 15 videos: id, title, publish date, view count, thumbnail
   (`i.ytimg.com/vi/<id>/hqdefault.jpg`).

Channels that fail are listed at the end of the run and stored under `failed`
in the JSON, so the page simply leaves them out instead of showing a broken
card. Fix the channel URL in `src/data/youtubeChannels.ts` and run it again.

Node 18 or newer, no dependencies. Commit the regenerated JSON.

## refresh-courses.mjs

The «كورسات» tab reads `src/data/youtubeCourses.json`: one entry per real
YouTube playlist, with the department and subject it serves.

```bash
npm run refresh:courses
```

For each source channel in the script it reads the channel's playlist shelves
(popular first, then newest), then opens every playlist to confirm it exists and
to read its real title, video count and owner. A playlist is kept only when it
belongs to that channel, its title matches one of the channel's subjects, and it
has at least five videos. Everything dropped is listed under `skipped` in the
JSON, with the reason.
