export interface FeaturePageData {
  slug: string;
  path: string;
  navLabel: string;
  metaTitle: string;
  metaDescription: string;
  kicker: string;
  h1: string;
  directAnswer: string;
  highlights: { title: string; body: string }[];
  steps: { title: string; detail: string }[];
  comparisonRows: { aspect: string; ratri: string; typicalAlternative: string }[];
  faqs: { q: string; a: string }[];
  relatedPaths: { label: string; to: string; description: string }[];
}

export interface GuidePageData {
  slug: string;
  path: string;
  metaTitle: string;
  metaDescription: string;
  category: string;
  h1: string;
  summary: string;
  updatedAt: string;
  readTime: string;
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  comparison?: {
    caption: string;
    headers: string[];
    rows: string[][];
  };
  faqs: { q: string; a: string }[];
  relatedPaths: { label: string; to: string; description: string }[];
}

export const FEATURE_PAGES: FeaturePageData[] = [
  {
    slug: 'watch-together',
    path: '/features/watch-together',
    navLabel: 'Watch Together',
    metaTitle: 'Watch Together Online — Synchronized Video Rooms | Ratri',
    metaDescription:
      'Watch YouTube and MP4 videos together online in sync with friends. Open a free private browser room with chat, reactions, and WebRTC voice — no signup or extension.',
    kicker: 'Synchronized Video',
    h1: 'Watch videos together online, in sync',
    directAnswer:
      'Ratri Watch Together lets friends open a private browser room, paste a supported YouTube or direct MP4 link, and keep play, pause, and seek events synchronized over Socket.IO in real time. Everyone joins with a link — no accounts, browser extensions, or downloads required.',
    highlights: [
      {
        title: 'Real-time play, pause, and seek sync',
        body: 'Playback actions relay through Ratri’s WebSocket room server so late-night movie nights and YouTube queues stay aligned without manual countdowns.',
      },
      {
        title: 'Voice, camera, and live chat beside the screen',
        body: 'React with floating emojis, talk over WebRTC audio, or turn on cameras without juggling a separate voice app.',
      },
      {
        title: 'No account or extension required',
        body: 'Friends click your room link in Chrome, Edge, Firefox, or mobile browsers and join as guests immediately.',
      },
      {
        title: 'Bring your own link — not an OTT host',
        body: 'Ratri does not host copyrighted movies or require a subscription. You paste supported links (YouTube or MP4) or share your own screen.',
      },
    ],
    steps: [
      { title: 'Create a Watch room', detail: 'Pick Watch on the homepage and click Create a room to generate a unique private room URL.' },
      { title: 'Invite friends with the link', detail: 'Copy your room link or 6-character code and share it via chat. No login wall stands in their way.' },
      { title: 'Load a supported video link', detail: 'Paste a YouTube or direct MP4 URL (or pick a built-in demo stream) to start synchronized playback.' },
      { title: 'React, chat, and talk live', detail: 'Use live text chat, emoji reactions, microphone, or camera right next to the player.' },
    ],
    comparisonRows: [
      { aspect: 'Account required', ratri: 'No (guest-first rooms)', typicalAlternative: 'Often required for host or all viewers' },
      { aspect: 'Browser extension', ratri: 'None required', typicalAlternative: 'Required by DRM watch-party extensions' },
      { aspect: 'Built-in voice, video & games', ratri: 'All inside the same room', typicalAlternative: 'Usually chat-only or separate call app' },
      { aspect: 'Room cleanup', ratri: 'Auto-expires 5 minutes after empty', typicalAlternative: 'Persistent accounts & saved histories' },
    ],
    faqs: [
      {
        q: 'What video links work with Ratri Watch Together?',
        a: 'Ratri supports YouTube URLs and direct MP4/web video streams, plus built-in open sample videos for quick testing. For other apps or windows, you can use browser screen sharing inside the room.',
      },
      {
        q: 'Is Ratri the same as the ratri.app OTT streaming app?',
        a: 'No. Ratri (this site) is a free, open-source browser hangout and synchronized watch-room utility. It is not affiliated with the subscription OTT app ratri.app and does not host movies or TV shows.',
      },
      {
        q: 'Do my friends need to download anything?',
        a: 'No. Anyone with a modern desktop or mobile browser can join via the room link.',
      },
    ],
    relatedPaths: [
      { label: 'How to watch videos with friends online', to: '/guides/watch-videos-with-friends', description: 'Compare browser sync rooms, extensions, and screen sharing.' },
      { label: 'Screen Sharing', to: '/features/screen-sharing', description: 'Share any tab, app window, or desktop when links are not enough.' },
      { label: 'Voice & Video', to: '/features/voice-video', description: 'Add real-time WebRTC audio and camera tiles to your watch session.' },
    ],
  },
  {
    slug: 'listen-together',
    path: '/features/listen-together',
    navLabel: 'Listen Together',
    metaTitle: 'Listen to Music Together Online — Shared Rooms | Ratri',
    metaDescription:
      'Listen to music together with friends online inside a free, private browser room. Sync YouTube or web audio tracks alongside voice chat and live reactions.',
    kicker: 'Shared Listening',
    h1: 'Listen to music together online',
    directAnswer:
      'Ratri lets friends open a shared browser room to listen to synchronized YouTube music videos, live mixes, or direct audio/video streams together — even when everyone uses different devices or music apps. Add real-time voice chat and reactions without asking anyone to buy a matching streaming subscription.',
    highlights: [
      {
        title: 'Cross-device shared sessions',
        body: 'Unlike platform-locked jams that require every listener to hold the same paid plan, Ratri runs in any modern browser over a shared room link.',
      },
      {
        title: 'Real-time play, pause, and seek control',
        body: 'When the host skips, pauses, or jumps to a chorus, connected friends stay synced to the same timestamp.',
      },
      {
        title: 'Voice and text chat built in',
        body: 'Talk between tracks, drop messages in live chat, or send floating reactions while the session plays.',
      },
      {
        title: 'Private ephemeral rooms',
        body: 'Rooms are accessible by link and automatically expire five minutes after the last participant leaves.',
      },
    ],
    steps: [
      { title: 'Start a room', detail: 'Launch a Ratri room directly from the homepage in one click — no sign-up required.' },
      { title: 'Share the room URL', detail: 'Send the invite link to friends on mobile or desktop so everyone joins the same session.' },
      { title: 'Paste a music stream link', detail: 'Load a YouTube music video, lofi mix, or direct media URL to play in sync.' },
      { title: 'Hang out together', detail: 'Switch between chat, reactions, and voice as you listen through playlists together.' },
    ],
    comparisonRows: [
      { aspect: 'Paid subscription required', ratri: 'No — free browser rooms', typicalAlternative: 'Premium required per participant on native jams' },
      { aspect: 'Device compatibility', ratri: 'Any modern desktop/mobile browser', typicalAlternative: 'Ecosystem-locked on device-specific tools' },
      { aspect: 'Voice & video alongside audio', ratri: 'Included in the same room', typicalAlternative: 'Requires a separate calling app' },
    ],
    faqs: [
      {
        q: 'Can friends without Spotify Premium listen together in Ratri?',
        a: 'Yes. Ratri runs in the browser using supported YouTube or direct media links and does not require Spotify or Apple Music subscriptions.',
      },
      {
        q: 'Can we talk while listening to music?',
        a: 'Yes. Toggle your microphone inside the room for WebRTC voice chat alongside synchronized playback. Separate audio playback keeps voice and video controls independent.',
      },
    ],
    relatedPaths: [
      { label: 'How to listen to music together online', to: '/guides/listen-to-music-together', description: 'Compare Spotify Jam, SharePlay, and free browser listening rooms.' },
      { label: 'Watch Together', to: '/features/watch-together', description: 'Switch seamlessly from music mixes to synchronized video watching.' },
      { label: 'Multiplayer Games', to: '/features/games', description: 'Launch quick party games inside the same room between tracks.' },
    ],
  },
  {
    slug: 'voice-video',
    path: '/features/voice-video',
    navLabel: 'Voice & Video',
    metaTitle: 'Browser Voice & Video Rooms for Friends — Ratri',
    metaDescription:
      'Talk over WebRTC voice and video inside a private browser room with up to 10 participants, adaptive layouts, and LiveKit SFU support. Zero downloads or accounts.',
    kicker: 'WebRTC Communication',
    h1: 'Voice and video rooms built for hanging out',
    directAnswer:
      'Ratri includes real-time WebRTC voice and camera calling right inside every watch and hangout room. Rooms support an adaptive participant grid for 1 to 10 people, optional LiveKit SFU routing when configured on the server, muted-by-default entry, and automatic reconnection recovery.',
    highlights: [
      {
        title: 'Muted-by-default entry',
        body: 'Everyone joins with microphone and camera turned off until they explicitly click to enable them — no surprise audio bursts.',
      },
      {
        title: 'Adaptive 1–10 participant grid',
        body: 'The CSS Grid stage balances tiles automatically as friends join, leave, toggle cameras, or share a screen.',
      },
      {
        title: 'Dedicated audio & video pipelines',
        body: 'Remote audio renders through a dedicated audio-only element so browser autoplay policies never stall incoming camera frames.',
      },
      {
        title: 'Automatic error guidance & recovery',
        body: 'Clear inline alerts explain denied permissions, busy cameras, or disconnected devices with retry and camera-switch controls.',
      },
    ],
    steps: [
      { title: 'Open or join a room', detail: 'Click Create a room or paste a friend’s room code to enter in the browser.' },
      { title: 'Join quietly first', detail: 'Your mic and camera stay off by default until you decide to share them.' },
      { title: 'Enable voice or camera', detail: 'Click the mic or camera control in the bottom dock and approve the browser permission prompt.' },
      { title: 'Watch, play, or chat simultaneously', detail: 'Keep talking while switching between Watch Together, screen sharing, and multiplayer games.' },
    ],
    comparisonRows: [
      { aspect: 'Software install', ratri: 'None — standard browser WebRTC', typicalAlternative: 'Desktop apps often encouraged or required' },
      { aspect: 'Built-in watch & games', ratri: 'Native in the room', typicalAlternative: 'Separate tools or screen-share workarounds' },
      { aspect: 'Default mic state', ratri: 'Off on join for privacy', typicalAlternative: 'Sometimes hot-mic on join' },
    ],
    faqs: [
      {
        q: 'How many people can join a Ratri voice and video room?',
        a: 'The adaptive room grid is engineered for 1 to 10 participants. Larger multi-camera sessions perform best when the deployment runs with LiveKit SFU and TURN relay servers configured.',
      },
      {
        q: 'Does Ratri work on Firefox, Chrome, and Edge?',
        a: 'Yes. Ratri uses standard WebRTC APIs with sendrecv transceiver symmetry and separate audio/video playback elements for cross-browser compatibility.',
      },
    ],
    relatedPaths: [
      { label: 'Screen Sharing', to: '/features/screen-sharing', description: 'Present tabs, windows, or your desktop alongside voice and video.' },
      { label: 'Watch Together', to: '/features/watch-together', description: 'Keep talking while watching synchronized videos in the same tab.' },
      { label: 'Virtual hangout ideas', to: '/guides/virtual-hangout-ideas', description: 'Better ways to spend evenings online than staring at a call grid.' },
    ],
  },
  {
    slug: 'screen-sharing',
    path: '/features/screen-sharing',
    navLabel: 'Screen Sharing',
    metaTitle: 'Free Browser Screen Sharing With Friends — Ratri',
    metaDescription:
      'Share your screen, app window, or browser tab directly in your browser with friends using WebRTC. No extensions or desktop downloads required.',
    kicker: 'Live Screen Capture',
    h1: 'Share your screen directly in the browser',
    directAnswer:
      'Ratri provides built-in WebRTC screen sharing inside every room. Pick a full screen, an application window, or a single browser tab using native browser capture APIs — with zero plugins, extensions, or downloads. Tab audio sharing is supported on Chromium-based browsers such as Chrome and Edge.',
    highlights: [
      {
        title: 'Tab, window, or full-screen capture',
        body: 'Show design work, code, slides, photo albums, or live web pages straight inside the shared stage.',
      },
      {
        title: 'Tab audio on Chromium browsers',
        body: 'Chrome and Edge users can check “Share tab audio” so everyone hears the media playing in that tab alongside voice chat.',
      },
      {
        title: 'Isolated from camera streams',
        body: 'Screen share tracks run on dedicated senders/receivers so stopping a share returns cleanly to participant camera tiles.',
      },
      {
        title: 'One-click stop & return to lounge',
        body: 'Ending screen share immediately restores the adaptive participant grid for every viewer without refreshing.',
      },
    ],
    steps: [
      { title: 'Enter a Ratri room', detail: 'Create a new room or join your friend’s room code.' },
      { title: 'Click Share Screen', detail: 'Use the monitor icon in the bottom control dock to open your browser’s capture picker.' },
      { title: 'Select tab, window, or screen', detail: 'Optionally enable audio sharing when presenting a browser tab in Chrome or Edge.' },
      { title: 'Stop anytime', detail: 'Click Stop Sharing (or the browser banner) to restore the normal room view instantly.' },
    ],
    comparisonRows: [
      { aspect: 'Downloads / extensions', ratri: 'None required', typicalAlternative: 'Desktop clients or helper plugins common' },
      { aspect: 'Integrated chat & games', ratri: 'Right next to the shared screen', typicalAlternative: 'Barebones link-only share tools' },
      { aspect: 'Account requirement', ratri: 'Guest-first, zero signup', typicalAlternative: 'Host account required on major call tools' },
    ],
    faqs: [
      {
        q: 'Can friends hear audio when I share my screen?',
        a: 'On Chromium-based browsers (Chrome, Edge, Brave), sharing a single browser tab lets you include tab audio. Audio capture support varies by OS and browser outside tabs.',
      },
      {
        q: 'Why does a streaming site sometimes look black when screen shared?',
        a: 'Some subscription streaming sites apply DRM hardware protection that blocks browser screen capture. Ratri does not bypass DRM.',
      },
    ],
    relatedPaths: [
      { label: 'Watch Together', to: '/features/watch-together', description: 'Use synchronized video links for smoother playback without screen-share compression.' },
      { label: 'Voice & Video', to: '/features/voice-video', description: 'Keep talking while sharing your screen in real time.' },
      { label: 'How it works', to: '/how-it-works', description: 'See the full room lifecycle from creation to automatic expiry.' },
    ],
  },
  {
    slug: 'games',
    path: '/features/games',
    navLabel: 'Multiplayer Games',
    metaTitle: 'Multiplayer Browser Games With Friends — Ratri',
    metaDescription:
      'Play five built-in real-time multiplayer party games inside your Ratri room — Trivia Clash, Word Dash, Emoji Riddle, and more with zero downloads.',
    kicker: 'Built-In Party Games',
    h1: 'Play multiplayer games inside the same room',
    directAnswer:
      'Every Ratri room includes built-in real-time multiplayer games you can launch right beside voice chat and live reactions — including Trivia Clash, Word Dash, and Emoji Riddle — so friend groups can move effortlessly from watching a video to playing a quick round without leaving the tab.',
    highlights: [
      {
        title: 'Launch right from the control dock',
        body: 'Click the game controller button to open the selector modal and start a session for everyone in the room.',
      },
      {
        title: 'Zero downloads or extra accounts',
        body: 'Games run straight inside the browser synchronized over the room’s existing WebSocket connection.',
      },
      {
        title: 'Designed for live voice reactions',
        body: 'Fast countdown timers and bite-sized rounds keep group energy high between videos or late-night catch-ups.',
      },
      {
        title: 'Return to Watch mode cleanly',
        body: 'When a round ends, stop the game activity and drop right back into the participant grid or a video queue.',
      },
    ],
    steps: [
      { title: 'Open a room with friends', detail: 'Share your room link so everyone is connected in the same session.' },
      { title: 'Click Games in the dock or header', detail: 'Browse the built-in party games inside the room modal.' },
      { title: 'Pick a game to start', detail: 'Your room switches cleanly into the live game stage for all participants.' },
      { title: 'Talk and react live', detail: 'Use voice chat, live text, and emoji reactions throughout every round.' },
    ],
    comparisonRows: [
      { aspect: 'Switching apps', ratri: 'Same room, same tab', typicalAlternative: 'Separate website + separate call app' },
      { aspect: 'Guest access', ratri: 'Instant via room link', typicalAlternative: 'Accounts or installs often needed' },
      { aspect: 'Voice & reactions', ratri: 'Built in natively', typicalAlternative: 'Requires Discord or external call' },
    ],
    faqs: [
      {
        q: 'Do Ratri games work on phones?',
        a: 'Yes. The game stage uses responsive layouts inside the browser room across desktop, tablet, and mobile screens.',
      },
      {
        q: 'Are the games free?',
        a: 'Yes. All built-in party games inside Ratri are free with no accounts or paywalls.',
      },
    ],
    relatedPaths: [
      { label: 'Virtual hangout ideas', to: '/guides/virtual-hangout-ideas', description: 'Creative ideas for online nights with long-distance friends.' },
      { label: 'Watch Together', to: '/features/watch-together', description: 'Queue up a video before or after your game session.' },
      { label: 'Voice & Video', to: '/features/voice-video', description: 'Hear every reaction in real time while playing.' },
    ],
  },
];

export const GUIDE_PAGES: GuidePageData[] = [
  {
    slug: 'watch-videos-with-friends',
    path: '/guides/watch-videos-with-friends',
    metaTitle: 'How to Watch Videos With Friends Online (2027 Guide) | Ratri',
    metaDescription:
      'A practical comparison of the best ways to watch YouTube and web videos with friends online: free browser sync rooms, extensions, and screen sharing.',
    category: 'Watch Together Guide',
    h1: 'How to watch videos with friends online without counting down 3-2-1',
    summary:
      'Three reliable methods cover almost every remote watch night — synced browser rooms, streaming extensions, and screen sharing. Here is how to pick the right one for your group.',
    updatedAt: '2027-01-01',
    readTime: '5 min read',
    sections: [
      {
        heading: 'Option 1: Free browser sync rooms (best for YouTube & web videos)',
        paragraphs: [
          'If your group wants to watch YouTube videos, trailers, talks, or direct MP4 files together without asking everyone to install extensions or create accounts, a browser sync room is the fastest choice. You create a temporary link, paste a video URL, and play/pause/seek commands stay aligned across every device.',
          'Platforms in this category include Ratri (combines synced YouTube/MP4 playback with WebRTC voice, video, screen share, and built-in games), Watch2Gether (fast temporary link queues), GroupTube, and open-source OpenTogetherTube.',
        ],
        bullets: [
          'No browser extension or desktop app required for guests.',
          'Works across desktop, laptop, and mobile browsers.',
          'Minimal setup: send one link and press play together.',
        ],
      },
      {
        heading: 'Option 2: Browser extensions (best for DRM subscription services)',
        paragraphs: [
          'When everyone already subscribes to Netflix, Disney+, Hulu, Max, or Prime Video, an extension like Teleparty synchronizes each viewer’s native video player directly on that site. Because it uses the official player, video quality stays high and DRM is respected.',
          'The trade-off is setup friction: every participant must install the extension on a supported desktop browser and hold an active account on that streaming service.',
        ],
      },
      {
        heading: 'Option 3: Screen sharing (best for local files, slides, and web apps)',
        paragraphs: [
          'When there is no shareable link — for example, reviewing a design deck, showing a personal recording, or browsing together — WebRTC screen sharing works straight from the browser. Tools like Ratri and Kosmi let you share a tab, window, or full screen alongside live voice chat.',
          'Keep upload bandwidth in mind: screen sharing encodes live video from the presenter’s device, whereas synced video links stream natively to each viewer.',
        ],
      },
      {
        heading: 'How to start a watch session on Ratri in under a minute',
        paragraphs: [
          'Open Ratri, select Watch, and click Create a room. Copy the room link from the Share button and send it to your friends. Paste any supported YouTube or direct MP4 link to start synchronized playback, then optionally turn on your microphone, camera, or emoji reactions.',
        ],
      },
    ],
    comparison: {
      caption: 'Comparison of remote watch-together methods',
      headers: ['Method', 'Best for', 'Extensions needed?', 'Voice & video built in?'],
      rows: [
        ['Ratri browser room', 'YouTube, MP4s, hangouts & games', 'No', 'Yes (WebRTC)'],
        ['Watch2Gether', 'Quick YouTube/web link queues', 'No', 'Limited'],
        ['Teleparty', 'Netflix, Disney+, Prime Video', 'Yes (desktop)', 'Chat sidebar'],
        ['Browser screen share', 'Slides, local files, demos', 'No', 'Yes (in room tools)'],
      ],
    },
    faqs: [
      {
        q: 'What is the easiest free way to watch YouTube together without signing up?',
        a: 'Create a guest-first browser room on Ratri or Watch2Gether, share the generated link, and paste the YouTube URL inside the room.',
      },
      {
        q: 'Does watching together work on phones?',
        a: 'Yes for browser-based sync rooms like Ratri. Extension-based tools generally require a desktop browser.',
      },
    ],
    relatedPaths: [
      { label: 'Watch Together feature', to: '/features/watch-together', description: 'See everything inside Ratri’s synchronized video room.' },
      { label: 'Listen to music together guide', to: '/guides/listen-to-music-together', description: 'How to share playlists and mixes across mixed devices.' },
      { label: 'Virtual hangout ideas', to: '/guides/virtual-hangout-ideas', description: 'Plan better nights with long-distance friends.' },
    ],
  },
  {
    slug: 'listen-to-music-together',
    path: '/guides/listen-to-music-together',
    metaTitle: 'How to Listen to Music Together Online (Mixed Devices) | Ratri',
    metaDescription:
      'Compare Spotify Jam, Apple Music SharePlay, and free browser listening rooms so friends on different apps and devices can listen in sync.',
    category: 'Listen Together Guide',
    h1: 'How to listen to music together online with friends',
    summary:
      'Native streaming features work great when everyone pays for the same app. When your friend group uses mixed devices or free accounts, browser-based listening rooms remove the subscription wall.',
    updatedAt: '2027-01-01',
    readTime: '4 min read',
    sections: [
      {
        heading: 'When everyone uses the same streaming service',
        paragraphs: [
          'Spotify Jam works smoothly when every participant holds Spotify Premium, letting listeners add tracks to a shared queue from their own phones. Apple Music SharePlay offers a similarly tight experience for groups exclusively inside the Apple ecosystem on FaceTime.',
        ],
      },
      {
        heading: 'When your group uses mixed devices or no paid plan',
        paragraphs: [
          'Real friend groups rarely share the exact same subscription. Free browser-based rooms solve this immediately: open a room link on Ratri, GroupTube, or Watch2Gether, drop in a YouTube music video, album stream, or lofi mix, and listen together in real time.',
          'On Ratri, voice chat, text chat, emoji reactions, and casual party games sit right inside the same tab, so a listening session can turn into a full evening hangout without jumping apps.',
        ],
      },
      {
        heading: 'Tips for a smooth remote listening session',
        paragraphs: [
          'Use headphones whenever combining music playback with live voice chat so your microphone does not echo the track back to the room. Mute your mic by default between comments (Ratri starts all participants muted for this exact reason).',
        ],
        bullets: [
          'Wear headphones to avoid acoustic feedback during voice chat.',
          'Use a single host tab for play/pause/skip decisions to prevent tug-of-war.',
          'Share the room URL instead of a screenshot so latecomers jump straight to the current timestamp.',
        ],
      },
    ],
    comparison: {
      caption: 'Music listening together options at a glance',
      headers: ['Option', 'Requires paid plan?', 'Cross-platform?', 'Built-in voice chat?'],
      rows: [
        ['Ratri room', 'No', 'Yes (browser)', 'Yes (WebRTC)'],
        ['Spotify Jam', 'Yes (Premium)', 'Yes (app)', 'No'],
        ['Apple SharePlay', 'Yes (Apple Music)', 'Apple devices only', 'Via FaceTime'],
        ['Watch2Gether', 'No', 'Yes (browser)', 'Limited'],
      ],
    },
    faqs: [
      {
        q: 'Can I listen to music with friends on iPhone and Android at the same time?',
        a: 'Yes. Browser-based sync rooms like Ratri work on both iOS and Android browsers as well as desktop.',
      },
    ],
    relatedPaths: [
      { label: 'Listen Together feature', to: '/features/listen-together', description: 'Open a shared listening room directly in your browser.' },
      { label: 'How to watch videos together', to: '/guides/watch-videos-with-friends', description: 'Combine synced video nights with voice and chat.' },
      { label: 'Multiplayer games', to: '/features/games', description: 'Keep the energy going with quick browser party games.' },
    ],
  },
  {
    slug: 'virtual-hangout-ideas',
    path: '/guides/virtual-hangout-ideas',
    metaTitle: 'Virtual Hangout Ideas for Long-Distance Friends | Ratri',
    metaDescription:
      'Skip awkward video calls. Practical online hangout ideas — synced watch nights, shared music lounges, screen-share show-and-tell, and browser party games.',
    category: 'Virtual Hangouts',
    h1: 'Virtual hangout ideas that beat another plain video call',
    summary:
      'Standard video calls put pressure on everyone to fill silence. Giving the room a shared activity — a video, a playlist, a screen, or a quick game — makes long-distance nights feel natural again.',
    updatedAt: '2027-01-01',
    readTime: '4 min read',
    sections: [
      {
        heading: '1. Short-film or documentary watch night',
        paragraphs: [
          'Instead of committing to a three-hour movie, queue two or three short films, trailers, or video essays in a synchronized Watch Together room. Talk during credits and react live with emojis while everyone watches the same frame.',
        ],
      },
      {
        heading: '2. Album listening club',
        paragraphs: [
          'Pick one album or live concert recording per week and listen front-to-back inside a shared room. Drop quick reactions in chat when a beat switches and hop on voice between tracks.',
        ],
      },
      {
        heading: '3. Five-minute screen-share show-and-tell',
        paragraphs: [
          'Have each friend share their browser tab for five minutes: a trip photo folder, a side project, a playlist breakdown, or a funny internet rabbit hole.',
        ],
      },
      {
        heading: '4. Quick browser party-game tournament',
        paragraphs: [
          'Close out the evening with fast rounds of Trivia Clash, Word Dash, or Emoji Riddle directly inside your room — zero downloads or extra links needed.',
        ],
      },
    ],
    faqs: [
      {
        q: 'What is a good free site for an all-in-one virtual hangout?',
        a: 'Ratri lets you combine synchronized video/audio watching, WebRTC voice and video, screen sharing, live chat, and multiplayer party games in one free browser room with no signup.',
      },
    ],
    relatedPaths: [
      { label: 'Multiplayer Games', to: '/features/games', description: 'Launch quick party rounds inside your hangout room.' },
      { label: 'Screen Sharing', to: '/features/screen-sharing', description: 'Present tabs, projects, or photos live in the browser.' },
      { label: 'How it works', to: '/how-it-works', description: 'Create a private room in one second with zero accounts.' },
    ],
  },
];

export function getFeatureBySlug(slug: string): FeaturePageData | undefined {
  return FEATURE_PAGES.find((f) => f.slug === slug);
}

export function getGuideBySlug(slug: string): GuidePageData | undefined {
  return GUIDE_PAGES.find((g) => g.slug === slug);
}
