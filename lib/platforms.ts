// Single source of truth for supported platforms.
// Same shape for the editor (input list) and the viewer (link rendering).

const clean = (v: string) => v.trim();
const strip = (v: string, p: string) => {
  const next = clean(v);
  return next.startsWith(p) ? next.slice(p.length) : next;
};
const isHttpUrl = (v: string) => /^https?:\/\//i.test(clean(v));
const asUrl = (v: string, fallback: (value: string) => string) => {
  const next = clean(v);
  return isHttpUrl(next) ? next : fallback(next);
};
const atHandle = (v: string) => strip(clean(v), "@");
const slugifySpaces = (v: string) => clean(v).replace(/\s+/g, "-");

export type Platform = {
  id: string;
  name: string;
  ph: string;
  keywords?: string[];
  url: (v: string) => string;
};

export const PLATFORMS: Platform[] = [
  // Major social networks
  { id:'ig', name:'Instagram',       ph:'username',                     url:v => `https://instagram.com/${atHandle(v)}` },
  { id:'tt', name:'TikTok',          ph:'username',                     url:v => `https://tiktok.com/@${atHandle(v)}` },
  { id:'yt', name:'YouTube',         ph:'@channel',                     url:v => `https://youtube.com/@${atHandle(v)}` },
  { id:'tw', name:'X / Twitter',     ph:'username',                     keywords:['twitter', 'tweet'], url:v => `https://x.com/${atHandle(v)}` },
  { id:'fb', name:'Facebook',        ph:'username or page',             url:v => `https://facebook.com/${clean(v)}` },
  { id:'li', name:'LinkedIn',        ph:'in/username',                  keywords:['company', 'resume'], url:v => `https://linkedin.com/${/^(in|company)\//.test(clean(v)) ? clean(v) : 'in/' + atHandle(v)}` },
  { id:'th', name:'Threads',         ph:'username',                     url:v => `https://threads.net/@${atHandle(v)}` },
  { id:'sn', name:'Snapchat',        ph:'username',                     url:v => `https://snapchat.com/add/${clean(v)}` },
  { id:'pi', name:'Pinterest',       ph:'username',                     url:v => `https://pinterest.com/${clean(v)}` },
  { id:'tu', name:'Tumblr',          ph:'blog name or URL',            keywords:['blog'], url:v => asUrl(v, value => `https://${value}.tumblr.com`) },
  { id:'bs', name:'Bluesky',         ph:'handle.bsky.social',           keywords:['bsky'], url:v => `https://bsky.app/profile/${atHandle(v)}` },
  { id:'fc', name:'Farcaster',       ph:'@username',                    keywords:['warpcast'], url:v => `https://warpcast.com/${atHandle(v)}` },
  { id:'mt', name:'Mastodon',        ph:'@user@instance',               keywords:['fediverse'], url:v => {
      if (isHttpUrl(v)) return clean(v);
      const m = clean(v).match(/^@?([^@]+)@(.+)$/);
      return m ? `https://${m[2]}/@${m[1]}` : `https://mastodon.social/@${atHandle(v)}`;
    }
  },
  { id:'ch', name:'Clubhouse',       ph:'@username',                    keywords:['audio'], url:v => `https://www.clubhouse.com/@${atHandle(v)}` },
  { id:'vk', name:'VK',              ph:'username or id',               url:v => `https://vk.com/${clean(v)}` },
  { id:'ok', name:'Odnoklassniki',   ph:'username or group',            keywords:['ok.ru'], url:v => `https://ok.ru/${clean(v)}` },
  { id:'wb', name:'Weibo',           ph:'username or profile id',       keywords:['sina weibo'], url:v => `https://weibo.com/${clean(v)}` },
  { id:'rd', name:'Reddit',          ph:'username',                     url:v => `https://reddit.com/user/${strip(atHandle(v), 'u/')}` },
  { id:'qr', name:'Quora',           ph:'profile slug or full URL',     url:v => asUrl(v, value => `https://www.quora.com/profile/${slugifySpaces(value)}`) },
  { id:'me', name:'Medium',          ph:'@username',                    url:v => `https://medium.com/@${atHandle(v)}` },
  { id:'ss', name:'Substack',        ph:'subdomain',                    keywords:['newsletter'], url:v => asUrl(v, value => `https://${value}.substack.com`) },
  { id:'mb', name:'Micro.blog',      ph:'@username',                    keywords:['microblog'], url:v => `https://micro.blog/${atHandle(v)}` },

  // Messaging and community
  { id:'wa', name:'WhatsApp',        ph:'+12025550123',                 keywords:['chat', 'message'], url:v => `https://wa.me/${clean(v).replace(/[^0-9]/g, '')}` },
  { id:'tg', name:'Telegram',        ph:'username',                     url:v => `https://t.me/${atHandle(v)}` },
  { id:'sg', name:'Signal',          ph:'signal.me link or code',       url:v => asUrl(v, value => `https://signal.me/#p/${value}`) },
  { id:'dc', name:'Discord',         ph:'invite code or link',          keywords:['server'], url:v => asUrl(v, value => `https://discord.gg/${value}`) },
  { id:'ms', name:'Messenger',       ph:'username or page',             keywords:['facebook messenger'], url:v => `https://m.me/${clean(v)}` },
  { id:'ln', name:'LINE',            ph:'@id or share URL',             keywords:['line app'], url:v => asUrl(v, value => `https://line.me/ti/p/~${atHandle(value)}`) },
  { id:'mx', name:'Matrix',          ph:'@user:server.tld',             keywords:['matrix.to'], url:v => asUrl(v, value => `https://matrix.to/#/${value.startsWith('@') ? value : '@' + value}`) },

  // Video, streaming, and music
  { id:'tv', name:'Twitch',          ph:'username',                     url:v => `https://twitch.tv/${clean(v)}` },
  { id:'kk', name:'Kick',            ph:'username',                     url:v => `https://kick.com/${clean(v)}` },
  { id:'vm', name:'Vimeo',           ph:'username',                     url:v => `https://vimeo.com/${clean(v)}` },
  { id:'sp', name:'Spotify',         ph:'profile URL or id',            url:v => asUrl(v, value => `https://open.spotify.com/user/${value}`) },
  { id:'am', name:'Apple Music',     ph:'profile URL',                  url:v => asUrl(v, value => `https://music.apple.com/profile/${value}`) },
  { id:'sc', name:'SoundCloud',      ph:'username',                     url:v => `https://soundcloud.com/${clean(v)}` },
  { id:'bd', name:'Bandcamp',        ph:'artist subdomain or full URL', keywords:['music'], url:v => asUrl(v, value => `https://${value}.bandcamp.com`) },
  { id:'lf', name:'Last.fm',         ph:'username',                     url:v => `https://www.last.fm/user/${clean(v)}` },
  { id:'dz', name:'Deezer',          ph:'profile id or URL',            url:v => asUrl(v, value => `https://www.deezer.com/profile/${value}`) },
  { id:'mc', name:'Mixcloud',        ph:'username',                     url:v => `https://www.mixcloud.com/${clean(v)}` },

  // Creator, developer, and portfolio platforms
  { id:'gh', name:'GitHub',          ph:'username',                     keywords:['code'], url:v => `https://github.com/${clean(v)}` },
  { id:'gl', name:'GitLab',          ph:'username',                     keywords:['code'], url:v => `https://gitlab.com/${clean(v)}` },
  { id:'pr', name:'Product Hunt',    ph:'@username',                    keywords:['startup'], url:v => `https://www.producthunt.com/@${atHandle(v)}` },
  { id:'dv', name:'Dev.to',          ph:'@username',                    keywords:['developer', 'blog'], url:v => `https://dev.to/${atHandle(v)}` },
  { id:'hn', name:'Hashnode',        ph:'@username',                    keywords:['developer', 'blog'], url:v => `https://hashnode.com/@${atHandle(v)}` },
  { id:'so', name:'Stack Overflow',  ph:'user id or full URL',          keywords:['developer', 'programming'], url:v => asUrl(v, value => `https://stackoverflow.com/users/${value}`) },
  { id:'sx', name:'Stack Exchange',  ph:'user id or full URL',          keywords:['developer', 'programming'], url:v => asUrl(v, value => `https://stackexchange.com/users/${value}`) },
  { id:'cp', name:'CodePen',         ph:'username',                     keywords:['frontend'], url:v => `https://codepen.io/${clean(v)}` },
  { id:'rp', name:'Replit',          ph:'@username',                    keywords:['developer'], url:v => `https://replit.com/@${atHandle(v)}` },
  { id:'lc', name:'LeetCode',        ph:'username',                     keywords:['coding interview'], url:v => `https://leetcode.com/u/${clean(v)}` },
  { id:'kg', name:'Kaggle',          ph:'username',                     keywords:['data science'], url:v => `https://www.kaggle.com/${clean(v)}` },
  { id:'hf', name:'Hugging Face',    ph:'username or org',              keywords:['ai', 'machine learning'], url:v => `https://huggingface.co/${clean(v)}` },
  { id:'pl', name:'Peerlist',        ph:'username',                     keywords:['professional'], url:v => `https://peerlist.io/${clean(v)}` },
  { id:'xg', name:'Xing',            ph:'profile slug',                 keywords:['professional'], url:v => `https://www.xing.com/profile/${clean(v)}` },
  { id:'bh', name:'Behance',         ph:'username',                     keywords:['design'], url:v => `https://behance.net/${clean(v)}` },
  { id:'dr', name:'Dribbble',        ph:'username',                     keywords:['design'], url:v => `https://dribbble.com/${clean(v)}` },
  { id:'as', name:'ArtStation',      ph:'username',                     keywords:['art', 'portfolio'], url:v => `https://www.artstation.com/${clean(v)}` },
  { id:'da', name:'DeviantArt',      ph:'username',                     keywords:['art', 'portfolio'], url:v => `https://www.deviantart.com/${clean(v)}` },
  { id:'px', name:'Pixiv',           ph:'user id or full URL',          keywords:['art', 'illustration'], url:v => asUrl(v, value => `https://www.pixiv.net/en/users/${value}`) },
  { id:'fp', name:'500px',           ph:'username',                     keywords:['photography'], url:v => `https://500px.com/p/${clean(v)}` },
  { id:'fl', name:'Flickr',          ph:'username, NSID, or URL',       keywords:['photography'], url:v => asUrl(v, value => `https://www.flickr.com/people/${value}`) },
  { id:'un', name:'Unsplash',        ph:'@username',                    keywords:['photography'], url:v => `https://unsplash.com/@${atHandle(v)}` },
  { id:'vs', name:'VSCO',            ph:'username',                     keywords:['photography'], url:v => `https://vsco.co/${clean(v)}` },
  { id:'lb', name:'Letterboxd',      ph:'username',                     keywords:['film'], url:v => `https://letterboxd.com/${clean(v)}` },
  { id:'gr', name:'Goodreads',       ph:'username',                     keywords:['books'], url:v => `https://goodreads.com/${clean(v)}` },

  // Research and education
  { id:'oc', name:'ORCID',           ph:'0000-0002-1825-0097',          keywords:['researcher'], url:v => `https://orcid.org/${clean(v)}` },
  { id:'rg', name:'ResearchGate',    ph:'profile slug or full URL',     keywords:['researcher'], url:v => asUrl(v, value => `https://www.researchgate.net/profile/${slugifySpaces(value)}`) },
  { id:'gs', name:'Google Scholar',  ph:'scholar user id',              keywords:['researcher', 'citations'], url:v => `https://scholar.google.com/citations?user=${clean(v)}` },

  // Gaming and hobby platforms
  { id:'sm', name:'Steam',           ph:'custom id or full URL',        keywords:['gaming'], url:v => asUrl(v, value => `https://steamcommunity.com/id/${value}`) },
  { id:'cc', name:'Chess.com',       ph:'username',                     keywords:['chess'], url:v => `https://www.chess.com/member/${clean(v)}` },
  { id:'lh', name:'Lichess',         ph:'username',                     keywords:['chess'], url:v => `https://lichess.org/@/${clean(v)}` },
  { id:'ou', name:'osu!',            ph:'user id or full URL',          keywords:['gaming', 'rhythm'], url:v => asUrl(v, value => `https://osu.ppy.sh/users/${value}`) },
  { id:'ps', name:'PlayStation',     ph:'PSN ID',                       keywords:['gaming', 'psn'], url:v => `https://my.playstation.com/profile/${clean(v)}` },
  { id:'rb', name:'Roblox',          ph:'user id or full URL',          keywords:['gaming'], url:v => asUrl(v, value => `https://www.roblox.com/users/${value}/profile`) },
  { id:'st', name:'Strava',          ph:'athlete id',                   keywords:['fitness'], url:v => `https://strava.com/athletes/${clean(v)}` },

  // Monetization and link hubs
  { id:'pa', name:'Patreon',         ph:'username',                     keywords:['membership'], url:v => `https://patreon.com/${clean(v)}` },
  { id:'kf', name:'Ko-fi',           ph:'username',                     keywords:['donations'], url:v => `https://ko-fi.com/${clean(v)}` },
  { id:'bc', name:'Buy Me a Coffee', ph:'username',                     keywords:['donations'], url:v => `https://buymeacoffee.com/${clean(v)}` },
  { id:'pp', name:'PayPal.me',       ph:'username',                     keywords:['payments'], url:v => `https://paypal.me/${clean(v)}` },
  { id:'cv', name:'Cash App',        ph:'$cashtag',                     keywords:['payments'], url:v => `https://cash.app/${clean(v).startsWith('$') ? clean(v) : '$' + clean(v)}` },
  { id:'vn', name:'Venmo',           ph:'@username',                    keywords:['payments'], url:v => `https://venmo.com/${atHandle(v)}` },
  { id:'lt', name:'Linktree',        ph:'username',                     keywords:['bio link'], url:v => `https://linktr.ee/${clean(v)}` },
  { id:'gd', name:'Gumroad',         ph:'creator name or full URL',     keywords:['digital products'], url:v => asUrl(v, value => `https://${value}.gumroad.com`) },
  { id:'et', name:'Etsy',            ph:'shop name',                    keywords:['shop'], url:v => `https://www.etsy.com/shop/${clean(v)}` },
  { id:'fv', name:'Fiverr',          ph:'username',                     keywords:['freelance'], url:v => `https://www.fiverr.com/${clean(v)}` },
  { id:'le', name:'Lens',            ph:'@handle',                      keywords:['web3'], url:v => `https://hey.xyz/u/${atHandle(v)}` },
  { id:'os', name:'OpenSea',         ph:'username or profile slug',     keywords:['nft', 'web3'], url:v => `https://opensea.io/${clean(v)}` },

  // Personal sites and general profile pages
  { id:'cd', name:'Carrd',           ph:'site name or URL',             keywords:['landing page'], url:v => asUrl(v, value => `https://${value}.carrd.co`) },
  { id:'ab', name:'About.me',        ph:'username',                     keywords:['bio'], url:v => `https://about.me/${clean(v)}` },
  { id:'wp', name:'WordPress',       ph:'site slug or URL',             keywords:['blog'], url:v => asUrl(v, value => `https://${value}.wordpress.com`) },
  { id:'bg', name:'Blogger',         ph:'site slug or URL',             keywords:['blog'], url:v => asUrl(v, value => `https://${value}.blogspot.com`) },
  { id:'go', name:'Ghost',           ph:'site slug or URL',             keywords:['blog', 'newsletter'], url:v => asUrl(v, value => `https://${value}.ghost.io`) },
  { id:'em', name:'Email',           ph:'you@example.com',              keywords:['mail', 'contact'], url:v => `mailto:${clean(v)}` },
  { id:'ph', name:'Phone',           ph:'+12025550123',                 keywords:['call', 'telephone'], url:v => `tel:${clean(v).replace(/[^+0-9]/g, '')}` },
  { id:'ws', name:'Website',         ph:'https://example.com',          keywords:['site', 'homepage'], url:v => asUrl(v, value => `https://${value}`) },
  { id:'lk', name:'Custom link',     ph:'https://example.com/work',                  keywords:['link', 'url'], url:v => asUrl(v, value => `https://${value}`) },
];

export function displayHandle(p: Platform, value: string): string {
  if (p.id === 'em' || p.id === 'ph' || p.id === 'ws' || p.id === 'lk') return value;
  if (/^https?:/.test(value)) return value;
  const handles = ['ig','tt','yt','tw','th','tg','bs','fc','mt','ch','rd','qr','me','mb','dv','hn','rp','un','vn','le'];
  if (handles.includes(p.id)) return '@' + strip(value, '@');
  return value;
}

export function matchesPlatformSearch(platform: Platform, query: string): boolean {
  const needle = clean(query).toLowerCase();
  if (!needle) return true;
  return [platform.name, platform.ph, ...(platform.keywords ?? [])].some((value) =>
    value.toLowerCase().includes(needle)
  );
}

const PLATFORM_MAP = new Map(PLATFORMS.map((platform) => [platform.id, platform]));

export const PLATFORM_KEYS = new Set(PLATFORMS.map(p => p.id));

export function getPlatformById(id: string): Platform | undefined {
  return PLATFORM_MAP.get(id);
}
