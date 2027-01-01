const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '../dist');
const indexHtmlPath = path.join(distDir, 'index.html');
const SITE_URL = (process.env.VITE_SITE_URL || 'https://ratri-silk.vercel.app').replace(/\/+$/, '');

if (!fs.existsSync(indexHtmlPath)) {
  console.error('[prerender] dist/index.html not found. Please build first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');

const sharedNav = `
<header style="padding:16px 24px;border-bottom:1px solid #1f2430;">
  <a href="/">Ratri</a>
  <nav aria-label="Main navigation">
    <a href="/features">Features</a>
    <a href="/guides">Guides</a>
    <a href="/how-it-works">How it works</a>
    <a href="/about">About</a>
  </nav>
</header>`;

const sharedFooter = `
<footer style="padding:24px;border-top:1px solid #1f2430;">
  <p>Ratri — Free, open-source browser rooms for watching videos, listening to music, voice and video chat, screen sharing, and multiplayer games. Not affiliated with ratri.app.</p>
  <nav aria-label="Footer navigation">
    <a href="/features">Features</a>
    <a href="/features/watch-together">Watch Together</a>
    <a href="/features/listen-together">Listen Together</a>
    <a href="/features/voice-video">Voice &amp; Video</a>
    <a href="/features/screen-sharing">Screen Sharing</a>
    <a href="/features/games">Multiplayer Games</a>
    <a href="/how-it-works">How it works</a>
    <a href="/guides">Guides</a>
    <a href="/about">About</a>
    <a href="/contact">Contact</a>
    <a href="/privacy">Privacy</a>
    <a href="/terms">Terms</a>
  </nav>
</footer>`;

function breadcrumb(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

const routes = [
  {
    path: '',
    title: 'Ratri — Watch Together Online | Social Video Chat & Watch Parties',
    description:
      'Ratri is a free, open-source social platform where friends watch videos together, video chat, share screens, listen together, and play games in browser rooms.',
    body: `<main><h1>Good nights don’t need the same room.</h1><p>Ratri is a free, open-source social room platform where friends watch synchronized YouTube and MP4 videos, listen to music, talk over WebRTC voice and video, share screens, chat, and play multiplayer games directly in the browser. Not affiliated with the ratri.app OTT streaming app.</p><p><a href="/features">Explore all features</a> · <a href="/guides">Read guides</a> · <a href="/how-it-works">See how it works</a> · <a href="https://github.com/Akashcodev001/Ratri">GitHub source code</a></p></main>`,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Ratri',
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/favicon.svg`,
        description:
          'Independent open-source real-time social room platform for synchronized video watching, voice/video chat, screen sharing, and party games. Not affiliated with the ratri.app OTT streaming service.',
        sameAs: ['https://github.com/Akashcodev001/Ratri', 'https://github.com/Akashcodev001'],
        founder: { '@type': 'Person', name: 'Akash', url: 'https://github.com/Akashcodev001' },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: 'Ratri',
        alternateName: 'Ratri Social Rooms',
        inLanguage: 'en',
        description:
          'Free, open-source real-time social platform for synchronized watch parties, WebRTC voice and video chat, screen sharing, shared listening, and browser party games.',
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': `${SITE_URL}/#application`,
        name: 'Ratri',
        url: `${SITE_URL}/`,
        description:
          'Browser-based real-time social room platform where friends watch synchronized videos, talk over voice and video, share screens, listen together, and play multiplayer games without signups or downloads. Not an OTT streaming service.',
        image: `${SITE_URL}/hero_showcase.jpg`,
        applicationCategory: 'SocialNetworkingApplication',
        operatingSystem: 'Web Browser (Windows, macOS, Linux, Android, iOS)',
        isAccessibleForFree: true,
        license: 'https://github.com/Akashcodev001/Ratri/blob/main/LICENSE',
        publisher: { '@id': `${SITE_URL}/#organization` },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        featureList: [
          'Synchronized YouTube and MP4 video playback',
          'Shared browser music listening sessions',
          'WebRTC voice and video rooms (up to 10 participants)',
          'Browser screen, window, and tab sharing',
          'Built-in real-time multiplayer party games',
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareSourceCode',
        '@id': `${SITE_URL}/#sourcecode`,
        name: 'Ratri',
        url: 'https://github.com/Akashcodev001/Ratri',
        codeRepository: 'https://github.com/Akashcodev001/Ratri',
        license: 'https://github.com/Akashcodev001/Ratri/blob/main/LICENSE',
        author: { '@id': `${SITE_URL}/#organization` },
        programmingLanguage: ['TypeScript', 'React', 'NestJS', 'JavaScript'],
        runtimePlatform: 'Node.js, Web Browser',
        description:
          'Open-source real-time social platform built with React 19, Vite, NestJS 12, Mongoose 9, Socket.IO, LiveKit, and WebRTC.',
      },
    ],
  },
  {
    path: 'features',
    title: 'Ratri Features — Watch, Share, Listen and Hang Out Together',
    description:
      'Explore everything Ratri offers: synchronized video watching, shared music rooms, WebRTC voice and video, screen sharing, and five built-in party games.',
    body: `<main><h1>Everything you can do with Ratri</h1><p>One private browser room for Watch Together, Listen Together, WebRTC Voice &amp; Video, Screen Sharing, and built-in Multiplayer Games.</p><ul><li><a href="/features/watch-together">Watch Together</a></li><li><a href="/features/listen-together">Listen Together</a></li><li><a href="/features/voice-video">Voice &amp; Video</a></li><li><a href="/features/screen-sharing">Screen Sharing</a></li><li><a href="/features/games">Multiplayer Games</a></li></ul></main>`,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Ratri Features',
        url: `${SITE_URL}/features`,
      },
      breadcrumb([
        { name: 'Home', path: '/' },
        { name: 'Features', path: '/features' },
      ]),
    ],
  },
  {
    path: 'features/watch-together',
    title: 'Watch Together Online — Synchronized Video Rooms | Ratri',
    description:
      'Watch YouTube and MP4 videos together online in sync with friends. Open a free private browser room with chat, reactions, and WebRTC voice — no signup or extension.',
    body: `<main><h1>Watch videos together online, in sync</h1><p>Create a free private room on Ratri, paste a supported YouTube or direct MP4 URL, and keep play, pause, and seek events aligned in real time over Socket.IO with live chat, reactions, and WebRTC voice.</p></main>`,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Watch Together — Ratri', url: `${SITE_URL}/features/watch-together` },
      breadcrumb([
        { name: 'Home', path: '/' },
        { name: 'Features', path: '/features' },
        { name: 'Watch Together', path: '/features/watch-together' },
      ]),
    ],
  },
  {
    path: 'features/listen-together',
    title: 'Listen to Music Together Online — Shared Rooms | Ratri',
    description:
      'Listen to music together with friends online inside a free, private browser room. Sync YouTube or web audio tracks alongside voice chat and live reactions.',
    body: `<main><h1>Listen to music together online</h1><p>Open a free browser room to listen to synchronized YouTube music videos, live mixes, and web audio with friends across mixed devices without requiring paid streaming subscriptions.</p></main>`,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Listen Together — Ratri', url: `${SITE_URL}/features/listen-together` },
      breadcrumb([
        { name: 'Home', path: '/' },
        { name: 'Features', path: '/features' },
        { name: 'Listen Together', path: '/features/listen-together' },
      ]),
    ],
  },
  {
    path: 'features/voice-video',
    title: 'Browser Voice & Video Rooms for Friends — Ratri',
    description:
      'Talk over WebRTC voice and video inside a private browser room with up to 10 participants, adaptive layouts, and LiveKit SFU support. Zero downloads or accounts.',
    body: `<main><h1>Voice and video rooms built for hanging out</h1><p>Real-time WebRTC voice and camera calling for 1 to 10 participants with muted-by-default entry, adaptive layouts, dedicated audio/video playback elements, and optional LiveKit SFU support.</p></main>`,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Voice & Video — Ratri', url: `${SITE_URL}/features/voice-video` },
      breadcrumb([
        { name: 'Home', path: '/' },
        { name: 'Features', path: '/features' },
        { name: 'Voice & Video', path: '/features/voice-video' },
      ]),
    ],
  },
  {
    path: 'features/screen-sharing',
    title: 'Free Browser Screen Sharing With Friends — Ratri',
    description:
      'Share your screen, app window, or browser tab directly in your browser with friends using WebRTC. No extensions or desktop downloads required.',
    body: `<main><h1>Share your screen directly in the browser</h1><p>Use native browser capture APIs to share a full screen, window, or browser tab with friends over WebRTC. Tab audio sharing is supported on Chromium browsers.</p></main>`,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Screen Sharing — Ratri', url: `${SITE_URL}/features/screen-sharing` },
      breadcrumb([
        { name: 'Home', path: '/' },
        { name: 'Features', path: '/features' },
        { name: 'Screen Sharing', path: '/features/screen-sharing' },
      ]),
    ],
  },
  {
    path: 'features/games',
    title: 'Multiplayer Browser Games With Friends — Ratri',
    description:
      'Play five built-in real-time multiplayer party games inside your Ratri room — Trivia Clash, Word Dash, Emoji Riddle, and more with zero downloads.',
    body: `<main><h1>Play multiplayer games inside the same room</h1><p>Launch real-time party games including Trivia Clash, Word Dash, and Emoji Riddle right beside voice chat and reactions without leaving your browser room.</p></main>`,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Multiplayer Games — Ratri', url: `${SITE_URL}/features/games` },
      breadcrumb([
        { name: 'Home', path: '/' },
        { name: 'Features', path: '/features' },
        { name: 'Multiplayer Games', path: '/features/games' },
      ]),
    ],
  },
  {
    path: 'how-it-works',
    title: 'How Ratri Works — Private Browser Rooms in Seconds',
    description:
      'Learn how to create a Ratri room, invite friends with a link, watch videos or listen to music in sync, use WebRTC voice/video, and auto-expire rooms.',
    body: `<main><h1>From an idea to a shared room in four steps</h1><ol><li>Create a room</li><li>Share your invite link</li><li>Pick an activity</li><li>Close and auto-expire five minutes after everyone leaves</li></ol></main>`,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'WebPage', name: 'How Ratri Works', url: `${SITE_URL}/how-it-works` },
      breadcrumb([
        { name: 'Home', path: '/' },
        { name: 'How it works', path: '/how-it-works' },
      ]),
    ],
  },
  {
    path: 'guides',
    title: 'Guides — Watch Together, Music Rooms & Hangouts | Ratri',
    description:
      'Straightforward guides to watching videos together online, listening to music across different devices, and planning better remote hangouts with friends.',
    body: `<main><h1>Practical guides for hanging out online</h1><ul><li><a href="/guides/watch-videos-with-friends">How to watch videos with friends online</a></li><li><a href="/guides/listen-to-music-together">How to listen to music together online</a></li><li><a href="/guides/virtual-hangout-ideas">Virtual hangout ideas for long-distance friends</a></li></ul></main>`,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Ratri Guides', url: `${SITE_URL}/guides` },
      breadcrumb([
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
      ]),
    ],
  },
  {
    path: 'guides/watch-videos-with-friends',
    title: 'How to Watch Videos With Friends Online (2027 Guide) | Ratri',
    description:
      'A practical comparison of the best ways to watch YouTube and web videos with friends online: free browser sync rooms, extensions, and screen sharing.',
    ogType: 'article',
    body: `<main><article><h1>How to watch videos with friends online without counting down 3-2-1</h1><p>Compare free browser sync rooms like Ratri and Watch2Gether, DRM streaming extensions like Teleparty, and native browser screen sharing so your group picks the lowest-friction setup.</p></article></main>`,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: 'How to watch videos with friends online without counting down 3-2-1',
        datePublished: '2027-01-01',
        dateModified: '2027-01-01',
        author: { '@type': 'Organization', name: 'Ratri', url: `${SITE_URL}/` },
        publisher: { '@type': 'Organization', name: 'Ratri', url: `${SITE_URL}/` },
      },
      breadcrumb([
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
        { name: 'Watch Videos With Friends', path: '/guides/watch-videos-with-friends' },
      ]),
    ],
  },
  {
    path: 'guides/listen-to-music-together',
    title: 'How to Listen to Music Together Online (Mixed Devices) | Ratri',
    description:
      'Compare Spotify Jam, Apple Music SharePlay, and free browser listening rooms so friends on different apps and devices can listen in sync.',
    ogType: 'article',
    body: `<main><article><h1>How to listen to music together online with friends</h1><p>When friends use different devices or free accounts, browser-based sync rooms like Ratri let everyone listen together without paid streaming subscriptions.</p></article></main>`,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: 'How to listen to music together online with friends',
        datePublished: '2027-01-01',
        dateModified: '2027-01-01',
        author: { '@type': 'Organization', name: 'Ratri', url: `${SITE_URL}/` },
        publisher: { '@type': 'Organization', name: 'Ratri', url: `${SITE_URL}/` },
      },
      breadcrumb([
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
        { name: 'Listen to Music Together', path: '/guides/listen-to-music-together' },
      ]),
    ],
  },
  {
    path: 'guides/virtual-hangout-ideas',
    title: 'Virtual Hangout Ideas for Long-Distance Friends | Ratri',
    description:
      'Skip awkward video calls. Practical online hangout ideas — synced watch nights, shared music lounges, screen-share show-and-tell, and browser party games.',
    ogType: 'article',
    body: `<main><article><h1>Virtual hangout ideas that beat another plain video call</h1><p>Pair live voice chat with short-film watch nights, album listening clubs, screen-share show-and-tell, and quick browser party games.</p></article></main>`,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: 'Virtual hangout ideas that beat another plain video call',
        datePublished: '2027-01-01',
        dateModified: '2027-01-01',
        author: { '@type': 'Organization', name: 'Ratri', url: `${SITE_URL}/` },
        publisher: { '@type': 'Organization', name: 'Ratri', url: `${SITE_URL}/` },
      },
      breadcrumb([
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
        { name: 'Virtual Hangout Ideas', path: '/guides/virtual-hangout-ideas' },
      ]),
    ],
  },
  {
    path: 'about',
    title: 'About Ratri — Open-Source Social Hangout Rooms',
    description:
      'Ratri is an open-source real-time social room platform built with React, NestJS, Socket.IO, and WebRTC. Not affiliated with the ratri.app OTT streaming app.',
    body: `<main><h1>Built for quiet, unhurried nights with friends</h1><p>Ratri is an independent, open-source browser room utility built with React 19, NestJS, Socket.IO, and WebRTC. It is not affiliated with ratri.app (Flowing Water Films Private Limited).</p></main>`,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'WebPage', name: 'About Ratri', url: `${SITE_URL}/about` },
      breadcrumb([
        { name: 'Home', path: '/' },
        { name: 'About', path: '/about' },
      ]),
    ],
  },
  {
    path: 'contact',
    title: 'Contact & Support — Ratri',
    description:
      'Report bugs, request features, or reach the open-source Ratri maintainer on GitHub.',
    body: `<main><h1>Questions, bugs, or feedback</h1><p>Open an issue at <a href="https://github.com/Akashcodev001/Ratri/issues">GitHub Issues</a> to reach the Ratri project.</p></main>`,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact Ratri', url: `${SITE_URL}/contact` },
      breadcrumb([
        { name: 'Home', path: '/' },
        { name: 'Contact', path: '/contact' },
      ]),
    ],
  },
  {
    path: 'privacy',
    title: 'Privacy Policy — Ratri',
    description:
      'How Ratri handles guest display names, ephemeral rooms, real-time media streams, and privacy.',
    body: `<main><h1>Privacy Policy</h1><p>Guest-first ephemeral rooms expire five minutes after everyone leaves. Private room routes under /r/ are excluded from indexing.</p></main>`,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Privacy Policy — Ratri', url: `${SITE_URL}/privacy` },
    ],
  },
  {
    path: 'terms',
    title: 'Terms of Use — Ratri',
    description:
      'Acceptable use and user-provided media guidelines for Ratri browser rooms.',
    body: `<main><h1>Terms of Use</h1><p>Ratri does not host or claim ownership of copyrighted movies or music. Participants are responsible for links and screen shares they provide. Independent from ratri.app.</p></main>`,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Terms of Use — Ratri', url: `${SITE_URL}/terms` },
    ],
  },
];

function escapeAttr(str) {
  return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

for (const route of routes) {
  const canonical = route.path === '' ? `${SITE_URL}/` : `${SITE_URL}/${route.path}`;
  let html = baseHtml;

  html = html.replace(/<title>.*?<\/title>/i, `<title>${route.title}</title>`);
  html = html.replace(/<meta\s+name=["']title["']\s+content=["'][^"']*["']/i, `<meta name="title" content="${escapeAttr(route.title)}"`);
  html = html.replace(/<meta\s+name=["']description["']\s+content=["'][^"']*["']/i, `<meta name="description" content="${escapeAttr(route.description)}"`);
  html = html.replace(/<link\s+rel=["']canonical["']\s+href=["'][^"']*["']/i, `<link rel="canonical" href="${canonical}"`);

  html = html.replace(/<meta\s+property=["']og:type["']\s+content=["'][^"']*["']/i, `<meta property="og:type" content="${route.ogType || 'website'}"`);
  html = html.replace(/<meta\s+property=["']og:title["']\s+content=["'][^"']*["']/i, `<meta property="og:title" content="${escapeAttr(route.title)}"`);
  html = html.replace(/<meta\s+property=["']og:description["']\s+content=["'][^"']*["']/i, `<meta property="og:description" content="${escapeAttr(route.description)}"`);
  html = html.replace(/<meta\s+property=["']og:url["']\s+content=["'][^"']*["']/i, `<meta property="og:url" content="${canonical}"`);

  html = html.replace(/<meta\s+name=["']twitter:title["']\s+content=["'][^"']*["']/i, `<meta name="twitter:title" content="${escapeAttr(route.title)}"`);
  html = html.replace(/<meta\s+name=["']twitter:description["']\s+content=["'][^"']*["']/i, `<meta name="twitter:description" content="${escapeAttr(route.description)}"`);
  html = html.replace(/<meta\s+name=["']twitter:url["']\s+content=["'][^"']*["']/i, `<meta name="twitter:url" content="${canonical}"`);

  const jsonLdScript = `<script type="application/ld+json">\n${JSON.stringify(route.jsonLd, null, 2)}\n    </script>`;
  html = html.replace(/<script type=["']application\/ld\+json["']>[\s\S]*?<\/script>/i, jsonLdScript);

  html = html.replace(/<div id=["']root["']>[\s\S]*?<\/div>/i, `<div id="root">\n${sharedNav}\n${route.body}\n${sharedFooter}\n    </div>`);

  if (route.path === '') {
    fs.writeFileSync(indexHtmlPath, html, 'utf8');
  } else {
    const outDir = path.join(distDir, route.path);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  }
}

console.log(`[prerender] Successfully generated clean static SEO HTML for ${routes.length} canonical public routes.`);
