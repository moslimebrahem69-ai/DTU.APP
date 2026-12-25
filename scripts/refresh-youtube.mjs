#!/usr/bin/env node
/**
 * Refresh the static YouTube data used by the يوتيوب page.
 *
 *   npm run refresh:youtube
 *
 * For every channel in src/data/youtubeChannels.ts this script:
 *   1. opens the channel page and reads its channel id (UC...) plus avatar,
 *   2. downloads the channel's public feed (youtube.com/feeds/videos.xml),
 *   3. keeps the latest videos (id, title, publish date, view count, thumbnail).
 *
 * The result is written to src/data/youtubeVideos.json and committed, because the
 * browser cannot call youtube.com cross-origin. Re-run it whenever the channel
 * list changes or the video list feels stale.
 *
 * No dependencies: node 18+ (built-in fetch) only.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = join(ROOT, 'src/data/youtubeChannels.ts');
const OUTPUT = join(ROOT, 'src/data/youtubeVideos.json');
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const CONCURRENCY = 4;
const MAX_VIDEOS = 15;

/** Read the channel list straight out of the TS data file (no build step needed). */
async function readChannels() {
  const source = await readFile(SOURCE, 'utf8');
  const body = source.slice(source.indexOf('youtubeChannelsData'));
  const blocks = body.split(/\n  \{\n/).slice(1);
  return blocks
    .map((block) => {
      const field = (key) => (block.match(new RegExp(`${key}:\\s*'([^']*)'`)) || [])[1] ?? '';
      return {
        id: field('id'),
        name: field('name'),
        url: field('url'),
        category: field('category'),
        language: field('language'),
      };
    })
    .filter((channel) => channel.url.startsWith('https://www.youtube.com/'));
}

/**
 * YouTube renders every thumbnail at 16:9, so the video's real shape is not in
 * the feed. A Shorts page answers 200 while a normal video redirects to /watch,
 * which is a cheap and reliable way to tell a vertical video from a landscape one.
 */
async function isVertical(videoId) {
  try {
    const response = await fetch(`https://www.youtube.com/shorts/${videoId}`, {
      method: 'HEAD',
      headers: { 'user-agent': UA },
      redirect: 'manual',
    });
    return response.status === 200;
  } catch {
    return false;
  }
}

async function get(url) {
  const response = await fetch(url, {
    headers: { 'user-agent': UA, 'accept-language': 'ar,en;q=0.8' },
    redirect: 'follow',
  });
  return { status: response.status, text: await response.text() };
}

function decodeEntities(value) {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

/** Channel id + avatar from the channel page. */
function readChannelPage(html) {
  const channelId =
    (html.match(/"externalId":"(UC[\w-]{22})"/) || html.match(/"channelId":"(UC[\w-]{22})"/) || [])[1] ?? '';
  const avatar =
    (html.match(/"avatar":\{"thumbnails":\[\{"url":"(https:\/\/yt3[^"]+)"/) ||
      html.match(/(https:\/\/yt3\.googleusercontent\.com\/[^"\\]+)/) ||
      [])[1] ?? '';
  const title = (html.match(/<meta property="og:title" content="([^"]*)"/) || [])[1] ?? '';
  return { channelId, avatar: avatar.replace(/=s\d+.*$/, '=s88'), title: decodeEntities(title) };
}

/** Latest videos from the public RSS feed. */
function readFeed(xml) {
  const entries = xml.split('<entry>').slice(1);
  const videos = [];
  for (const entry of entries) {
    const videoId = (entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/) || [])[1];
    const title = (entry.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
    const published = (entry.match(/<published>([^<]+)<\/published>/) || [])[1];
    const views = (entry.match(/<media:statistics views="(\d+)"/) || [])[1];
    if (!videoId || !title) continue;
    videos.push({
      videoId,
      title: decodeEntities(title).trim(),
      published,
      views: views ? Number(views) : null,
      thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      vertical: false,
    });
    if (videos.length >= MAX_VIDEOS) break;
  }
  return videos;
}

async function refreshChannel(channel) {
  const page = await get(channel.url);
  if (page.status !== 200) {
    return { ok: false, reason: `channel page returned ${page.status}` };
  }
  const { channelId, avatar, title } = readChannelPage(page.text);
  if (!channelId) return { ok: false, reason: 'channel id not found on the channel page' };

  const feed = await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`);
  if (feed.status !== 200) return { ok: false, reason: `feed returned ${feed.status}` };
  const videos = readFeed(feed.text);
  if (videos.length === 0) return { ok: false, reason: 'feed has no videos' };
  for (const video of videos) video.vertical = await isVertical(video.videoId);

  return {
    ok: true,
    channel: {
      id: channel.id,
      name: title || channel.name,
      url: channel.url,
      channelId,
      avatar,
      category: channel.category,
      language: channel.language,
      videos,
    },
  };
}

async function main() {
  const channels = await readChannels();
  const done = [];
  const failed = [];

  const queue = [...channels];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (queue.length) {
        const channel = queue.shift();
        try {
          const result = await refreshChannel(channel);
          if (result.ok) done.push(result.channel);
          else failed.push({ id: channel.id, name: channel.name, url: channel.url, reason: result.reason });
        } catch (error) {
          failed.push({ id: channel.id, name: channel.name, url: channel.url, reason: error.message });
        }
      }
    })
  );

  done.sort((a, b) => Number(a.id) - Number(b.id));
  const payload = {
    generatedAt: new Date().toISOString(),
    source: 'scripts/refresh-youtube.mjs',
    channels: done,
    failed,
  };
  await writeFile(OUTPUT, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

  const videoCount = done.reduce((total, channel) => total + channel.videos.length, 0);
  console.log(`${done.length}/${channels.length} channels, ${videoCount} videos -> ${OUTPUT}`);
  for (const item of failed) console.log(`  failed: ${item.name} (${item.url}) - ${item.reason}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
