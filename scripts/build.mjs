import { access, copyFile, cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const src = new URL('../src/', import.meta.url);
const output = new URL('../dist/', import.meta.url);
const pages = 'https://remixjc.github.io/';
const catalogUrl = new URL('games-nav/', pages).href;
const games = JSON.parse(await readFile(new URL('games.json', src), 'utf8'));
const categories = new Map([
  ['all', '全部'],
  ['action', '街机与动作'],
  ['puzzle', '益智'],
  ['rpg', '角色扮演'],
  ['simulation', '模拟经营'],
]);
const dateFormat = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const repos = new Set();
for (const game of games) {
  if (!/^[a-z\d][a-z\d._-]*$/i.test(game.repo) || repos.has(game.repo.toLowerCase())) {
    throw new Error(`无效或重复的仓库名：${game.repo}`);
  }
  if (game.category === 'all' || !categories.has(game.category)) {
    throw new Error(`未知游戏分类：${game.category}`);
  }
  if (!/^[a-z\d-]+\.webp$/.test(game.cover) || !Number.isFinite(Date.parse(game.createdAt))) {
    throw new Error(`无效的封面文件名或创建时间：${game.repo}`);
  }
  if (!game.title?.trim() || !game.genre?.trim() || !game.description?.trim()) {
    throw new Error(`游戏资料不完整：${game.repo}`);
  }
  repos.add(game.repo.toLowerCase());
  await access(new URL(`covers/${game.cover}`, src));
}
if (games.length === 0) throw new Error('游戏目录至少需要一个游戏。');
games.sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt));

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function gameUrl(game) {
  return new URL(`${game.repo}/`, pages).href;
}

function card(game, index) {
  const titleId = `game-title-${index}`;
  const subtitle = game.subtitle
    ? `<span class="card-subtitle" lang="en">${escapeHtml(game.subtitle)}</span>`
    : '';
  return `
          <li class="game" data-category="${game.category}">
            <a class="game-card" href="${gameUrl(game)}" aria-labelledby="${titleId}">
              <div class="card-cover">
                <img src="./covers/${game.cover}" alt="" ${index > 2 ? 'loading="lazy" ' : ''}decoding="async">
                <span class="card-genre">${escapeHtml(game.genre)}</span>
              </div>
              <div class="card-body">
                <h3 id="${titleId}">${escapeHtml(game.title)}</h3>
                ${subtitle}
                <p>${escapeHtml(game.description)}</p>
                <div class="card-footer">
                  <time datetime="${escapeHtml(game.createdAt)}">${dateFormat.format(new Date(game.createdAt))}</time>
                  <span class="card-play" aria-hidden="true">↗</span>
                </div>
              </div>
            </a>
          </li>`;
}

const latest = games[0];
const activeCategories = new Set(games.map(game => game.category));
const filters = [...categories]
  .filter(([id]) => id === 'all' || activeCategories.has(id))
  .map(([id, label]) =>
    `<button type="button" data-filter="${id}" aria-pressed="${id === 'all'}" aria-controls="game-list">${label}</button>`,
  ).join('\n            ');
const latestSubtitle = latest.subtitle
  ? `<p class="featured-subtitle" lang="en">${escapeHtml(latest.subtitle)}</p>`
  : '';

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await Promise.all([
  cp(new URL('covers/', src), new URL('covers/', output), { recursive: true }),
  ...['styles.css', 'catalog.js', 'icon.png'].map(file =>
    copyFile(new URL(file, src), new URL(file, output)),
  ),
  writeFile(new URL('.nojekyll', output), ''),
  writeFile(new URL('index.html', output), `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#101210">
  <meta name="description" content="remixjc 的浏览器游戏目录。探索街机动作、经典益智、角色扮演和模拟经营游戏，点击即可在线游玩。">
  <meta property="og:type" content="website">
  <meta property="og:title" content="游戏中心 · remixjc">
  <meta property="og:description" content="按新到旧浏览 remixjc 的网页游戏，点击即可在线游玩。">
  <meta property="og:url" content="${catalogUrl}">
  <meta property="og:image" content="${catalogUrl}covers/${latest.cover}">
  <title>游戏中心 · remixjc</title>
  <link rel="icon" type="image/png" href="./icon.png">
  <link rel="canonical" href="${catalogUrl}">
  <link rel="stylesheet" href="./styles.css">
  <script type="module" src="./catalog.js"></script>
</head>
<body>
  <a class="skip-link" href="#directory">跳到游戏目录</a>
  <header class="site-header">
    <div class="shell header-inner">
      <h1 class="brand"><span class="brand-mark" aria-hidden="true"><span></span></span><span>游戏中心<small lang="en">REMIXJC ARCADE</small></span></h1>
      <a class="github-link" href="https://github.com/remixjc/games-nav">GitHub <span aria-hidden="true">↗</span></a>
    </div>
  </header>

  <main class="shell">
    <section class="featured" aria-labelledby="featured-title">
      <img class="featured-art" src="./covers/${latest.cover}" alt="" fetchpriority="high">
      <div class="featured-content">
        <p class="featured-meta"><span class="status-dot" aria-hidden="true"></span>最新上架 <span class="meta-divider" aria-hidden="true"></span> ${escapeHtml(latest.genre)}</p>
        <h2 id="featured-title">${escapeHtml(latest.title)}</h2>
        ${latestSubtitle}
        <p class="featured-description">${escapeHtml(latest.description)}</p>
        <a class="play-button" href="${gameUrl(latest)}" aria-label="立即游玩 ${escapeHtml(latest.title)}"><span class="play-icon" aria-hidden="true"></span>立即游玩</a>
      </div>
    </section>

    <section class="directory" id="directory" aria-labelledby="directory-title">
      <div class="directory-heading">
        <h2 id="directory-title">游戏目录</h2>
        <p>按仓库创建时间 · 从新到旧</p>
      </div>
      <div class="directory-toolbar">
        <div class="filters" role="group" aria-label="按游戏类型筛选" hidden>
            ${filters}
        </div>
        <p class="game-count" role="status"><span id="game-count">${games.length}</span> 款游戏</p>
      </div>
      <ul class="game-list" id="game-list" role="list">${games.map(card).join('')}
      </ul>
    </section>
  </main>

  <footer class="shell site-footer">
    <span>remixjc <span class="footer-divider">/</span> 游戏中心</span>
    <a href="https://github.com/remixjc">作者主页 <span aria-hidden="true">↗</span></a>
  </footer>
</body>
</html>
`),
]);
console.log(`已生成 ${games.length} 张游戏卡片。`);
