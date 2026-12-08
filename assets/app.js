/* Lockhart Foundation — client app: router, views, menu, search, forms. */
(function () {
  'use strict';
  var D = window.LF_DATA;
  var CONFIG = Object.assign({ formEndpoint: '', newsletterEndpoint: '', firebase: null }, window.LF_CONFIG || {});
  var INLINE = window.LF_INLINE || null;
  var script = document.currentScript;
  var ROOT = script && script.src ? new URL('..', script.src).href : new URL('./', location.href).href;
  var ROOTPATH = new URL(ROOT).pathname;
  var MODE = document.documentElement.getAttribute('data-routing') === 'path' ? 'path' : 'hash';
  // Pin relative asset URLs so they survive pushState navigation to deeper paths.
  document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]').forEach(function (l) { l.setAttribute('href', l.href); });
  document.querySelectorAll('img[src]').forEach(function (i) { i.setAttribute('src', i.src); });
  var SECTIONS = ['research', 'initiatives', 'insights', 'topics'];
  var PREDARK = ['initiatives-hero', 'insights-hero', 'research-hero']; // photos supplied already darkened
  var TYPE = { research: 'Research', insights: 'Insights', initiatives: 'Initiative' };
  var main = document.getElementById('main');
  var html = document.documentElement;

  /* ---------------------------------------------------------- helpers -- */
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function norm(r) {
    r = String(r || '').replace(/^[#/]+|\/+$/g, '').replace(/index\.html$/, '').replace(/\/+$/, '');
    if (r === 'home') r = '';
    for (var i = 0; i < SECTIONS.length; i++) {
      var s = SECTIONS[i];
      if (r.indexOf(s + '-') === 0) return s + '/' + r.slice(s.length + 1);
    }
    return r;
  }
  function L(r) {
    r = norm(r);
    if (MODE === 'hash') return r ? '#' + r.replace('/', '-') : '#home';
    return ROOTPATH + (r ? r + '/' : '');
  }
  function current() {
    if (MODE === 'hash') return norm(decodeURIComponent(location.hash.slice(1)));
    var p = location.pathname;
    if (p.indexOf(ROOTPATH) === 0) p = p.slice(ROOTPATH.length);
    return norm(p);
  }
  function byslug(list, slug) { for (var i = 0; i < list.length; i++) if (list[i].slug === slug) return list[i]; return null; }
  var R = function (s) { return byslug(D.research, s); };
  var I = function (s) { return byslug(D.insights, s); };
  var N = function (s) { return byslug(D.initiatives, s); };
  var LISTS = D.lists;
  function src(key, size) {
    if (INLINE && INLINE[key]) return INLINE[key];
    return ROOT + 'assets/img/' + key + '-' + size + '.webp';
  }
  function pic(key, opt) {
    opt = opt || {};
    var dims = D.images[key];
    if (!dims) return '';
    var w = dims[0], h = dims[1], mw = Math.min(w, 800), mh = Math.round(h * mw / w);
    var set = !INLINE && dims[2] ? ' srcset="' + src(key, 'md') + ' 800w, ' + src(key, 'lg') + ' ' + Math.min(w, 1600) + 'w" sizes="' + (opt.sizes || '100vw') + '"' : '';
    return '<img src="' + src(key, 'md') + '"' + set + ' alt="' + esc(opt.alt || '') + '" width="' + mw + '" height="' + mh + '"' +
      (opt.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }
  function mins(it) { return Math.max(1, Math.ceil((it.words || 0) / 200)) + ' min read'; }
  function cat(it) { return '<a class="cat" href="' + L('topics/' + it.topic) + '">' + esc(it.cat) + '</a>'; }
  function topicName(t) { return D.topics[t] ? D.topics[t].name : t; }
  function pill(type, it) { return '<span class="pill-row"><span class="pill">' + TYPE[type] + '</span>' + (it && it.dateLabel ? '<time datetime="' + it.date + '">' + it.dateLabel + '</time>' : '') + '</span>'; }
  function dataTopic(it) { return ' data-topic="' + it.topic + '"'; }

  /* ----------------------------------------------------------- pieces -- */
  function tcard(it, type) {
    return '<article class="card tcard"' + dataTopic(it) + '>' + cat(it) +
      '<h3><a class="title-link" href="' + L(type + '/' + it.slug) + '">' + esc(it.title) + '</a></h3>' + pill(type, it) + '</article>';
  }
  function icard(it, type, sizes) {
    return '<article class="card"' + dataTopic(it) + '><div class="media notch-r">' + pic(it.img, { sizes: sizes || '(max-width:640px) 120px, (max-width:1024px) 50vw, 300px' }) + '</div>' +
      cat(it) + '<h3><a class="title-link" href="' + L(type + '/' + it.slug) + '">' + esc(it.title) + '</a></h3>' + pill(type, it) + '</article>';
  }
  function sitem(it, type) {
    return '<article class="card sitem"' + dataTopic(it) + '><div>' + cat(it) +
      '<h3><a class="title-link" href="' + L(type + '/' + it.slug) + '">' + esc(it.title) + '</a></h3>' + pill(type, it) + '</div>' +
      '<div class="media">' + pic(it.img, { sizes: '120px' }) + '</div></article>';
  }
  function feature(it, type) {
    return '<article class="card feature"' + dataTopic(it) + '><div class="media notch-r">' + pic(it.img, { sizes: '(max-width:900px) 100vw, 700px' }) + '</div>' +
      cat(it) + '<h3><a class="title-link" href="' + L(type + '/' + it.slug) + '">' + esc(it.title) + '</a></h3>' + pill(type, it) + '</article>';
  }
  function partof(it) { return '<div class="partof"><em>Part of</em> <a href="' + L('topics/' + it.topic) + '">' + esc(topicName(it.topic)) + '</a></div>'; }
  function initCard(it) {
    var u = L('initiatives/' + it.slug);
    return '<article class="card icard-init"' + dataTopic(it) + '><div class="media notch-r">' + pic(it.img, { sizes: '(max-width:640px) 100vw, (max-width:1024px) 50vw, 300px' }) + '</div>' +
      '<h3><a class="title-link" href="' + u + '">' + esc(it.title) + '</a></h3><p>' + esc(it.desc) + '</p>' +
      '<a class="btn" href="' + u + '" tabindex="-1" aria-hidden="true">Visit Project</a>' + partof(it) + '</article>';
  }
  function projCard(it) {
    var u = L('initiatives/' + it.slug);
    return '<article class="card"' + dataTopic(it) + '><div class="media notch">' + pic(it.img, { sizes: '(max-width:640px) 100vw, 600px' }) + '</div>' +
      '<h3><a class="title-link" href="' + u + '">' + esc(it.title) + '</a></h3><p>' + esc(it.desc) + '</p>' +
      '<a class="btn" href="' + u + '" tabindex="-1" aria-hidden="true">View Project <span class="arrow">→</span></a>' + partof(it) + '</article>';
  }
  function sectionHead(title, link, linkText) {
    return '<div class="section-head"><h2>' + title + '</h2>' + (link ? '<a href="' + link + '">' + linkText + ' →</a>' : '') + '</div>';
  }
  function split(label, inner) { return '<div class="split"><h2 class="label">' + label + '</h2><div>' + inner + '</div></div>'; }
  function heroBg(img, h1, lead, extra, cls) {
    if (PREDARK.indexOf(img) > -1) cls = (cls || '') + ' predark';
    return '<section class="hero-bg ' + (cls || '') + '"><div class="bg">' + pic(img, { eager: true }) + '</div><div class="wrap">' +
      (extra && extra.before || '') + '<h1>' + h1 + '</h1>' + (lead ? '<p class="lead">' + lead + '</p>' : '') + (extra && extra.after || '') + '</div></section>';
  }
  function happening(items, type, stack) {
    return '<div class="happening' + (stack ? ' stack' : '') + '"><span class="eyebrow">Happening Now</span><ul>' +
      items.map(function (it) { return '<li><a href="' + L(type + '/' + it.slug) + '">' + esc(it.title) + '</a></li>'; }).join('') + '</ul></div>';
  }
  function ctaBand(route, text) {
    return '<a class="cta-band" href="' + L(route) + '"><span class="wrap">' + text + ' <span class="arrow" aria-hidden="true">→</span></span></a>';
  }
  function filters(items, group) {
    var counts = {};
    items.forEach(function (it) { counts[it.topic] = (counts[it.topic] || 0) + 1; });
    var keys = Object.keys(counts).sort(function (a, b) { return topicName(a).localeCompare(topicName(b)); });
    return '<div class="filters" role="group" aria-label="Filter by topic" data-filter="' + group + '">' +
      '<button class="chip" type="button" data-topic="" aria-pressed="true">All <em>' + items.length + '</em></button>' +
      keys.map(function (k) { return '<button class="chip" type="button" data-topic="' + k + '" aria-pressed="false">' + esc(topicName(k)) + ' <em>' + counts[k] + '</em></button>'; }).join('') + '</div>';
  }
  function rows(items, type) {
    return '<ul class="list-rows">' + items.map(function (it) {
      return '<li' + dataTopic(it) + '><a class="row" href="' + L(type + '/' + it.slug) + '"><span class="cat">' + esc(it.cat) + '</span><b>' + esc(it.title) + '</b><i>' + mins(it) + '</i></a></li>';
    }).join('') + '</ul>';
  }
  function metaRow(it) {
    return '<div class="meta-row"><span><em>Topic</em>' + cat(it) + '</span>' + (it.dateLabel ? '<time class="sep" datetime="' + it.date + '">' + it.dateLabel + '</time>' : '') + '<span class="sep">' + mins(it) + '</span>' +
      '<button class="copy-link" type="button" data-copy><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>Copy link</button></div>';
  }
  function related(list, it, n) {
    var same = list.filter(function (x) { return x.slug !== it.slug && x.topic === it.topic; });
    var rest = list.filter(function (x) { return x.slug !== it.slug && x.topic !== it.topic; });
    return same.concat(rest).slice(0, n);
  }
  var navCount = 0; // in-site navigations since the page loaded
  function backLink(route, label, light) {
    var text = navCount > 0 ? 'Back' : label;
    return '<a class="back' + (light ? ' back-light' : '') + '" href="' + L(route) + '" data-back>← ' + esc(text) + '</a>';
  }




  /* Hero chart: global renewable capacity vs the COP28 tripling pledge.
     Actuals: IRENA (2022 baseline 3,382 GW; 3,865; 4,448; 5,149 GW). Pledge path: 16.1%/yr from 2022 to 11,174 GW in 2030 (IRENA).
     "Current pace": illustrative straight-line extension of 2025's record 692 GW of additions. */
  var CAP = {
    years: [2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030],
    actual: [3382, 3865, 4448, 5149],
    pledge: [3382, 3927, 4560, 5294, 6147, 7138, 8288, 9623, 11174],
    pace: [null, null, null, 5149, 5841, 6533, 7225, 7917, 8609]
  };
  var CAPC = { actual: '#2e7d46', pledge: '#b97f0a', pace: '#2a76d2' };
  function heroArt() {
    var W = 520, H = 400, L = 46, Rr = 100, T = 26, B = 40, pw = W - L - Rr, ph = H - T - B, max = 12000;
    var X = function (i) { return L + i / 8 * pw; }, Y = function (v) { return T + ph - v / max * ph; };
    function path(arr) { var d = '', s = false; arr.forEach(function (v, i) { if (v == null) return; d += (s ? ' L' : 'M') + X(i).toFixed(1) + ',' + Y(v).toFixed(1); s = true; }); return d; }
    var grid = '';
    [0, 3000, 6000, 9000, 12000].forEach(function (v) {
      grid += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + (v ? '#eceeea' : '#cfd4cd') + '" stroke-width="1"/>' +
        '<text x="' + (L - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end" class="cc-axis">' + (v / 1000) + (v ? ' TW' : '') + '</text>';
    });
    var xl = CAP.years.map(function (y, i) { return (i % 2 === 0 || i === 3) ? '<text x="' + X(i) + '" y="' + (H - B + 20) + '" text-anchor="middle" class="cc-axis' + ([0, 3, 8].indexOf(i) < 0 ? ' cc-minor' : '') + '">' + y + '</text>' : ''; }).join('');
    var area = path(CAP.actual) + ' L' + X(3) + ',' + Y(0) + ' L' + X(0) + ',' + Y(0) + 'Z';
    var dots = CAP.actual.map(function (v, i) { return '<circle class="cc-dot" style="animation-delay:' + (0.4 + i * 0.25) + 's" cx="' + X(i) + '" cy="' + Y(v) + '" r="4.5" fill="#fff" stroke="' + CAPC.actual + '" stroke-width="2.5"/>'; }).join('');
    var gx = X(8) + 14, gTop = Y(11174), gBot = Y(8609);
    var svg = '<svg class="cc-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="ccTitle ccDesc">' +
      '<title id="ccTitle">Global renewable power capacity versus the COP28 tripling pledge</title>' +
      '<desc id="ccDesc">Installed renewable capacity grew from 3.4 terawatts in 2022 to 5.1 terawatts in 2025. Tripling requires 11.2 terawatts by 2030. At 2025\'s pace, capacity would reach about 8.6 terawatts, a gap of about 2.6 terawatts.</desc>' +
      '<defs><linearGradient id="ccArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + CAPC.actual + '" stop-opacity=".28"/><stop offset="1" stop-color="' + CAPC.actual + '" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="ccGap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + CAPC.pledge + '" stop-opacity=".16"/><stop offset="1" stop-color="' + CAPC.pace + '" stop-opacity=".10"/></linearGradient></defs>' +
      grid + xl +
      '<path class="cc-gapfill" d="M' + X(3) + ',' + Y(5294) + CAP.pledge.slice(4).map(function (v, i) { return ' L' + X(i + 4) + ',' + Y(v); }).join('') + CAP.pace.slice(3).reverse().map(function (v, i) { return ' L' + X(8 - i) + ',' + Y(v); }).join('') + 'Z" fill="url(#ccGap)"/>' +
      '<path class="cc-area" d="' + area + '" fill="url(#ccArea)"/>' +
      '<path class="cc-line cc-pledge" d="' + path(CAP.pledge) + '" fill="none" stroke="' + CAPC.pledge + '" stroke-width="2" stroke-dasharray="6 5" stroke-linecap="round"/>' +
      '<path class="cc-line cc-pace" d="' + path(CAP.pace) + '" fill="none" stroke="' + CAPC.pace + '" stroke-width="2" stroke-dasharray="1.5 5" stroke-linecap="round"/>' +
      '<path class="cc-line cc-actual" pathLength="100" d="' + path(CAP.actual) + '" fill="none" stroke="' + CAPC.actual + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      dots +
      '<g class="cc-end"><circle cx="' + X(8) + '" cy="' + Y(11174) + '" r="5" fill="' + CAPC.pledge + '"/><circle cx="' + X(8) + '" cy="' + Y(8609) + '" r="5" fill="' + CAPC.pace + '"/>' +
      '<path d="M' + gx + ',' + (gTop + 2) + ' l5,0 l0,' + (gBot - gTop - 4) + ' l-5,0" fill="none" stroke="#8a8f88" stroke-width="1.2"/>' +
      '<text x="' + (gx + 10) + '" y="' + (gTop + 4) + '" class="cc-lab"><tspan font-weight="800">11.2 TW</tspan><tspan x="' + (gx + 10) + '" dy="13" class="cc-sub">2030 pledge</tspan></text>' +
      '<text x="' + (gx + 10) + '" y="' + ((gTop + gBot) / 2 + 4) + '" class="cc-gaplab">2.6 TW gap</text>' +
      '<text x="' + (gx + 10) + '" y="' + (gBot + 4) + '" class="cc-lab"><tspan font-weight="800">8.6 TW</tspan><tspan x="' + (gx + 10) + '" dy="13" class="cc-sub">at 2025 pace</tspan></text></g>' +
      '<g class="cc-hover" style="opacity:0"><line class="cc-cross" y1="' + T + '" y2="' + (T + ph) + '" stroke="#9aa199" stroke-width="1" stroke-dasharray="3 3"/></g>' +
      '<rect class="cc-hit" x="' + L + '" y="' + T + '" width="' + pw + '" height="' + ph + '" fill="transparent"/></svg>';
    return '<div class="cc">' +
      '<div class="cc-head"><span class="cc-k">Renewable power capacity · 2022–2030</span>' +
      '<div class="cc-big"><b>5.1 TW</b><span>installed in 2025, up from 3.4 TW in 2022. Tripling needs 11.2 TW by 2030.</span></div></div>' +
      '<div class="cc-plot">' + svg + '<div class="cc-tip" role="status" aria-live="polite"></div></div>' +
      '<ul class="cc-legend"><li><i style="background:' + CAPC.actual + '"></i>Installed capacity</li><li><i class="dash" style="--c:' + CAPC.pledge + '"></i>Path to tripling</li><li><i class="dot" style="--c:' + CAPC.pace + '"></i>At 2025 pace</li></ul>' +
      '<p class="pv-src">Source: IRENA Renewable Capacity Statistics. “At 2025 pace” extends 2025’s record 692 GW of additions.</p></div>';
  }
  var stopHeroArt = null;
  function initHeroArt() {
    var root = main.querySelector('.cc'); if (!root) return;
    var svg = root.querySelector('.cc-svg'), hit = root.querySelector('.cc-hit'), hov = root.querySelector('.cc-hover'), cross = root.querySelector('.cc-cross'), tip = root.querySelector('.cc-tip');
    var W = 520, L = 46, pw = 520 - 46 - 100, T = 26, ph = 400 - 26 - 40, max = 12000;
    var X = function (i) { return L + i / 8 * pw; }, Y = function (v) { return T + ph - v / max * ph; };
    var marks = [];
    ['actual', 'pledge', 'pace'].forEach(function (k) {
      var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('r', '5.5'); c.setAttribute('fill', '#fff'); c.setAttribute('stroke', CAPC[k]); c.setAttribute('stroke-width', '2.5'); c.style.opacity = 0;
      hov.appendChild(c); marks.push([k, c]);
    });
    function fmt(v) { return (v / 1000).toFixed(1) + ' TW'; }
    function show(i) {
      var x = X(i); cross.setAttribute('x1', x); cross.setAttribute('x2', x); hov.style.opacity = 1;
      var rows = '';
      marks.forEach(function (m) {
        var v = CAP[m[0]][i];
        if (v == null) { m[1].style.opacity = 0; return; }
        m[1].setAttribute('cx', x); m[1].setAttribute('cy', Y(v)); m[1].style.opacity = 1;
        rows += '<span><i style="background:' + CAPC[m[0]] + '"></i>' + ({ actual: 'Installed', pledge: 'Tripling path', pace: 'At 2025 pace' })[m[0]] + '<b>' + fmt(v) + '</b></span>';
      });
      tip.innerHTML = '<strong>' + CAP.years[i] + (i > 3 ? ' (projected)' : '') + '</strong>' + rows;
      var box = svg.getBoundingClientRect(), px = x / W * box.width;
      var tw = tip.offsetWidth, plot = tip.parentNode.getBoundingClientRect().width;
      var lx = px + 14; if (lx + tw > plot) lx = px - tw - 14; lx = Math.max(0, Math.min(lx, plot - tw));
      tip.style.left = lx + 'px'; tip.classList.add('on');
    }
    function hide() { hov.style.opacity = 0; tip.classList.remove('on'); }
    function onMove(e) {
      var box = svg.getBoundingClientRect(), x = (e.clientX - box.left) / box.width * W;
      show(Math.max(0, Math.min(8, Math.round((x - L) / pw * 8))));
    }
    hit.addEventListener('pointermove', onMove); hit.addEventListener('pointerdown', onMove); hit.addEventListener('pointerleave', hide);
    root.querySelector('.cc-plot').setAttribute('tabindex', '0');
    var ki = 3;
    root.querySelector('.cc-plot').addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { ki = Math.min(8, ki + 1); show(ki); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { ki = Math.max(0, ki - 1); show(ki); e.preventDefault(); }
      if (e.key === 'Escape') hide();
    });
    root.querySelector('.cc-plot').addEventListener('blur', hide);
    stopHeroArt = function () { stopHeroArt = null; };
  }

  /* Home hero copy. 'outcome' = after COP31; 'evergreen' = year-round. Switch with HERO_VARIANT. */
  var HERO_VARIANT = 'outcome';
  function heroCopy() {
    var v = window.LF_HERO || HERO_VARIANT;
    function link(type, slug, label) {
      var it = type === 'insights' ? I(slug) : R(slug);
      return '<a href="' + L(type + '/' + slug) + '"><small>' + label + '</small><b>' + esc(it.title) + '</b></a>';
    }
    if (v === 'evergreen') {
      return '<p class="hero-tag">Tracking Climate Progress</p>' +
        '<h1>From Pledges to <em>Progress</em></h1>' +
        '<p class="hero-lede">Clean power is being built faster than ever. But at today’s pace, the world will miss its promise to triple renewables by 2030. Our research tracks the gap — and what it takes to close it.</p>' +
        '<div class="hero-ctas"><a class="btn" href="' + L('insights/renewables-record-692-gw') + '">Read the renewables analysis <span class="arrow">→</span></a>' +
        '<a class="btn btn-ghost" href="' + L('research/climate-action-report-2026') + '">Climate Action Report 2026</a></div>' +
        '<div class="links">' + link('research', 'grids-first-renewables', 'Research') + link('insights', 'tropical-forest-loss-2025', 'Insights') + '</div></div>';
    }
    return '<p class="hero-tag">After COP31 · Antalya</p>' +
      '<h1>No Pact. Still a Path <em>Forward</em>.</h1>' +
      '<p class="hero-lede">The Antalya talks ended without a deal on fossil fuels or new finance. But the work doesn’t wait for consensus: clean power keeps breaking records, and the gap to our 2030 goals is now clearer than ever.</p>' +
      '<div class="hero-ctas"><a class="btn" href="' + L('insights/cop31-antalya-implementation') + '">Read our COP31 analysis <span class="arrow">→</span></a>' +
      '<a class="btn btn-ghost" href="' + L('research/climate-action-report-2026') + '">Climate Action Report 2026</a></div>' +
      '<div class="links">' + link('insights', 'explainer-tripling-adaptation-finance', 'Insights') + link('research', 'local-adaptation-finance', 'Research') + '</div></div>';
  }
  function view(title, body, after, desc) { return { title: title, html: body, after: after, desc: desc }; }

  /* ------------------------------------------------------------ views -- */
  function Home() {
    var tiles = ['cities', 'climate', 'energy', 'food', 'forests', 'freshwater', 'ocean', 'finance'];
    var tileImg = { cities: 'tile-cities', climate: 'tile-climate', energy: 'tile-energy', food: 'tile-food', forests: 'tile-forests', freshwater: 'tile-freshwater', ocean: 'tile-ocean', finance: 'p4g-rooftop-solar' };
    var fr = LISTS.insights;
    var countries = ['Brazil', 'China', 'Colombia', 'Democratic Republic of the Congo', 'Ethiopia', 'India', 'Indonesia', 'Kenya', 'Mexico', 'Republic of the Congo', 'Rwanda', 'United States'];
    var b = '' +
      '<section class="home-hero"><div class="wrap hero-grid"><div class="copy">' +
      heroCopy() +
      '<div class="pv-media"><div class="hero-card">' + heroArt() + '</div></div></div>' +
      '<div class="wrap"><ul class="hero-stats">' +
        '<li><b>692 GW</b><span>renewables added in 2025, a record</span></li>' +
        '<li><b>86%</b><span>of all new power capacity was renewable</span></li>' +
        '<li><b>1 in 4</b><span>new cars sold worldwide was electric</span></li>' +
        '<li><b>2.6 TW</b><span>short of the 2030 tripling goal at today’s pace</span></li>' +
      '</ul></div></section>' +
      '<section class="statement"><div class="wrap"><p class="eyebrow">Featured Statement</p><blockquote>' +
      '<h2>The Decade of Delivery</h2>' +
      '<p>The plans are written. The technology is ready. What happens between now and 2035 will decide whether the world stays within reach of its climate goals.</p></blockquote></div></section>' +
      '<section class="section"><div class="wrap">' + split('What We Do',
        '<p class="intro-text">The Lockhart Foundation stands as a trusted catalyst for transformative change. Utilizing rigorous, research-driven methodologies, we operate on a global scale and within specific target nations to address fundamental human requirements, safeguard and rehabilitate the environment, and enhance climate stability, fostering stronger and more resilient communities. Our goal is to bring about a fundamental shift in the world’s approach to food production, energy utilization, and urban planning, envisioning a brighter future for everyone. We engage in various areas that impact people, the environment, and the climate.</p>' +
        '<div class="tiles">' + tiles.map(function (t) {
          return '<div class="tile">' + pic(tileImg[t], { alt: '', sizes: '(max-width:900px) 50vw, 240px' }) + '<span>' + esc(topicName(t)) + '</span></div>';
        }).join('') + '</div>') + '</div></section>' +
      '<section class="section"><div class="wrap"><p class="big-statement">At the heart of our approach to driving change is the idea of building strong partnerships. We believe in collaborating with governments, businesses, research organizations, civil society groups, and others to bring together the right mix of change-makers. Discover more about Lockhart Foundation by exploring our diverse range of 100+ projects, coalitions, and initiatives – each a testament to our commitment to making meaningful and positive impacts.</p>' +
      '<div class="icards">' + LISTS.initiatives.home.map(function (s) { return initCard(N(s)); }).join('') + '</div>' +
      '<div class="more-row"><a class="btn" href="' + L('initiatives') + '">View all initiatives <span class="arrow">→</span></a></div></div></section>' +
      '<section class="section"><div class="wrap">' + split('Our Grant Program',
        '<p class="intro-text">At the Lockhart Foundation, we recognize that transformative change requires a collective effort, and we are dedicated to empowering NGOs and social ventures around the world that are actively working to address critical social issues within their communities. Through our impactful grant program, we strive to be a catalyst for positive and sustainable change.</p>' +
        '<p style="margin-top:20px"><a class="btn" href="' + L('apply') + '">Apply <span class="arrow">→</span></a></p>') +
      '<div class="media wide-img notch">' + pic('rice-planting', { alt: 'Farmers planting rice seedlings in a flooded field' }) + '</div></div></section>' +
      '<section class="section"><div class="wrap">' + split('Our Global Reach',
        '<p class="intro-text">The Lockhart Foundation boasts a team of nearly 1,800 professionals situated globally. While actively engaged in worldwide initiatives and maintaining a well-coordinated regional footprint in Africa and Europe, our primary focus is directed towards 12 specific countries.</p>' +
        '<div class="stats"><div class="stat"><b>~1,800</b><span>professionals worldwide</span></div><div class="stat"><b>12</b><span>focus countries</span></div><div class="stat"><b>150+</b><span>projects, coalitions &amp; initiatives</span></div></div>' +
        '<ul class="countries" aria-label="Focus countries">' + countries.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul>') +
      '<div class="media wide-img">' + pic('globe', { alt: 'A desk globe', sizes: '(max-width:1200px) 100vw, 1120px' }) + '</div></div></section>' +
      '<section class="section"><div class="wrap">' + sectionHead('Featured Resources', L('insights'), 'All insights') +
      '<div class="feature-grid">' + feature(I(fr.featured_resources_main), 'insights') + '<div>' +
      fr.featured_resources.map(function (s) { return sitem(I(s), 'insights'); }).join('') + '</div></div></div></section>' +
      '<section class="section"><div class="wrap">' + split('Recently Published', '<div class="tcards">' + fr.recent.slice(0, 3).map(function (s) { return tcard(I(s), 'insights'); }).join('') + '</div>') +
      '<div class="more-row"><a class="btn" href="' + L('insights') + '">View more <span class="arrow">→</span></a></div></div></section>' +
      '<section class="signup"><div class="bg">' + pic('signup-rice') + '</div><div class="wrap">' +
      '<h2>Stay informed about upcoming events hosted by the Lockhart Foundation and receive in-depth analyses of our latest research findings, data, and other valuable resources.</h2>' +
      '<form data-newsletter novalidate><label class="sr-only" for="nl-email">Email address</label><input id="nl-email" name="email" type="email" placeholder="Your email address" autocomplete="email" required>' +
      '<button class="btn" type="submit">Subscribe</button><input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="form-note" aria-live="polite"></p>' +
      '<p class="consent consent-light">We’ll only use your email to send updates. Unsubscribe any time. <a href="' + L('privacy') + '">Privacy Policy</a></p></form></div></section>';
    return view('', b, function () { bindNewsletter(); initHeroArt(); });
  }

  function Research() {
    var l = LISTS.research, main = R(l.main), grr = R(l.flagship);
    var all = D.research.filter(function (x) { return x.slug !== l.flagship; });
    var b = heroBg('research-hero', 'Research',
      'At the core of the Lockhart Foundation’s efforts lies the creation of top-tier research, encompassing reports, issue briefs, working papers, guidebooks, and various other forms. Our publications undergo thorough peer review and adhere to academic standards of excellence, ensuring objectivity, rigor, and quality. The outcomes of our research serve as a foundation for our projects and implementation endeavors on a global scale and in targeted focus countries.',
      { after: happening(l.recent.map(R), 'research') }) +
      '<section class="section"><div class="wrap"><div class="lead-feature"><div class="media notch">' + pic(main.img, { eager: false }) + '</div>' +
      '<div>' + cat(main) + '<h2><a href="' + L('research/' + main.slug) + '">' + esc(main.title) + '</a></h2></div>' +
      '<div><p>' + esc(l.main_summary) + '</p><a class="btn" href="' + L('research/' + main.slug) + '">Read the report <span class="arrow">→</span></a></div></div></div></section>' +
      '<section class="section"><div class="wrap">' + split('Most Recent', '<div class="tcards">' + l.recent.map(function (s) { return tcard(R(s), 'research'); }).join('') + '</div>') + '</div></section>' +
      '<section class="section"><div class="wrap"><div class="lead-feature"><div class="media notch">' + pic(grr.img) + '</div>' +
      '<div><h2><a href="' + L('research/' + grr.slug) + '">Global Resource Report</a></h2><a class="btn" href="' + L('research/' + grr.slug) + '">View Report <span class="arrow">→</span></a></div>' +
      '<div><p style="padding-top:8px">' + esc(grr.lead) + '</p></div></div></div></section>' +
      '<section class="section"><div class="wrap">' + split('Featured', '<div class="tcards">' + l.featured.map(function (s) { return tcard(R(s), 'research'); }).join('') + '</div>') + '</div></section>' +
      '<section class="standards" id="standards"><div class="copy"><h2>Our Standards</h2><p>Our research publications undergo rigorous peer review and adhere to conventional academic standards of excellence. We guarantee that all our research outputs are timely, focused, and aligned with a <a href="' + L('initiatives') + '">strategic framework</a> for fostering positive change in the world.</p></div>' +
      '<div class="media">' + pic('standards-hat', { sizes: '(max-width:900px) 100vw, 50vw' }) + '</div></section>' +
      '<section class="section"><div class="wrap">' + split('Most Read Research', '<div class="tcards">' + l.most_read.map(function (s) { return tcard(R(s), 'research'); }).join('') + '</div>') + '</div></section>' +
      '<section class="section"><div class="wrap">' + sectionHead('All Research') + filters(all, 'research') + '<div class="grid-all" data-filter-items="research">' + rows(all, 'research') + '</div></div></section>' +
      ctaBand('initiatives', 'Explore Initiatives at Lockhart');
    return view('Research', b, bindFilters);
  }

  function Insights() {
    var l = LISTS.insights, f = I(l.featured);
    var all = l.order.map(I);
    var b = heroBg('insights-hero', 'Insights',
      'Insights serves as the flagship publication for the Lockhart Foundation, focusing on narratives that explore the interconnection of humanity, the environment, and climate. By presenting analyses, commentaries, and data-driven pieces, researchers from the Lockhart Foundation share their knowledge and spotlight remedies for ensuring a sustainable future.',
      { after: happening(l.happening.map(I), 'insights') }) +
      '<section class="section"><div class="wrap"><div class="lead-feature"><div class="media notch">' + pic(f.img) + '</div>' +
      '<div>' + cat(f) + '<h2><a href="' + L('insights/' + f.slug) + '">' + esc(f.title) + '</a></h2></div>' +
      '<div><p>' + esc(f.excerpt) + '</p><a class="btn" href="' + L('insights/' + f.slug) + '">Read more <span class="arrow">→</span></a></div></div></div></section>' +
      '<section class="section"><div class="wrap">' + sectionHead('Most Read') + '<div class="icards">' + l.most_read.map(function (s) { return icard(I(s), 'insights'); }).join('') + '</div></div></section>' +
      '<section class="section"><div class="wrap">' + sectionHead('After COP31') + '<div class="cop-grid">' + feature(I(l.cop28_main), 'insights') +
      '<div>' + l.cop28.map(function (s) { return sitem(I(s), 'insights'); }).join('') + '</div></div></div></section>' +
      '<section class="section"><div class="wrap">' + sectionHead('Most Recent') + '<div class="icards">' + l.recent.map(function (s) { return icard(I(s), 'insights'); }).join('') + '</div></div></section>' +
      '<section class="section"><div class="wrap">' + split('Explainers', '<div class="tcards">' + l.explainers.map(function (s) {
        var it = I(s); return '<article class="card box"' + dataTopic(it) + '>' + cat(it) + '<h3><a class="title-link" href="' + L('insights/' + it.slug) + '">' + esc(it.title) + '</a></h3></article>';
      }).join('') + '</div>') + '</div></section>' +
      '<section class="section"><div class="wrap">' + sectionHead('All Insights') + filters(all, 'insights') +
      '<div class="icards grid-all" data-filter-items="insights">' + all.map(function (it) { return icard(it, 'insights'); }).join('') + '</div></div></section>' +
      ctaBand('research', 'Explore Research at Lockhart');
    return view('Insights', b, bindFilters);
  }

  function Initiatives() {
    var l = LISTS.initiatives, f = N(l.featured), all = l.order.map(N);
    var b = heroBg('initiatives-hero', 'Initiatives',
      'Lockhart Foundation is currently engaged in over 150 ongoing projects, coalitions, and initiatives. Collaborating closely with partners on a global scale and in specific focus countries, our aim is to contribute to a more sustainable world for people, nature, and the climate.',
      { after: happening(l.happening.map(N), 'initiatives', true) }) +
      '<section class="section"><div class="wrap"><p class="init-intro">We collaborate with governments, businesses, civil society groups, and various stakeholders to revolutionize global approaches to food and energy production, as well as urban design. Our extensive portfolio of 100+ projects includes diverse endeavors, such as advising city leaders on reducing traffic-related fatalities, partnering with restaurant chains to minimize food waste, and providing clean energy solutions to power rural healthcare facilities. Additionally, we actively engage in mobilizing global and regional initiatives to drive international climate action, promote sustainable ocean management, combat tropical deforestation, restore degraded landscapes, and address various other critical issues.</p></div></section>' +
      '<section class="section"><div class="wrap"><div class="lead-feature"><div class="media notch">' + pic(f.img) + '</div>' +
      '<div><h2><a href="' + L('initiatives/' + f.slug) + '">' + esc(f.title) + '</a></h2><a class="btn" href="' + L('initiatives/' + f.slug) + '">View Project <span class="arrow">→</span></a></div>' +
      '<div><p style="padding-top:8px">' + esc(f.desc) + '</p></div></div></div></section>' +
      '<section class="section"><div class="wrap"><p class="quote-block">In every instance, we underpin our projects with theories of change grounded in evidence, consistently monitoring and evaluating progress, and adapting as necessary. Our <a href="' + L('research') + '" data-scroll="standards">definition of success</a> is rooted in achieving tangible and positive impacts on individuals, the environment, and the climate.</p></div></section>' +
      '<section class="section"><div class="wrap">' + sectionHead('Explore Our Projects') + filters(all, 'initiatives') +
      '<div class="proj-grid grid-all" data-filter-items="initiatives">' + all.map(projCard).join('') + '</div></div></section>' +
      ctaBand('research', 'Explore Research at Lockhart');
    return view('Initiatives', b, bindFilters);
  }

  function ResearchDetail(slug) {
    var it = R(slug); if (!it) return NotFound();
    var b = '<article><div class="wrap detail-head">' + backLink('research', 'Research') + '<div class="report-bar">' + esc(it.type || 'Report') + '</div>' +
      '<h1 class="' + (it.title.length > 70 ? 'long' : '') + '">' + esc(it.title) + '</h1>' +
      (it.lead ? '<p class="detail-lead">' + esc(it.lead) + '</p>' : '') + metaRow(it) + '</div>' +
      '<div class="wrap"><div class="prose narrow">' + it.html + '</div></div></article>' +
      '<section class="related"><div class="wrap">' + sectionHead('More Research', L('research'), 'All research') +
      '<div class="tcards">' + related(D.research, it, 3).map(function (x) { return tcard(x, 'research'); }).join('') + '</div></div></section>' +
      ctaBand('initiatives', 'Explore Initiatives at Lockhart');
    return view(it.title, b, bindCopy, it.excerpt);
  }

  function InsightDetail(slug) {
    var it = I(slug); if (!it) return NotFound();
    var b = '<article>' +
      '<div class="wrap detail-head">' + backLink('insights', 'Insights') +
      '<h1 class="' + (it.title.length > 70 ? 'long' : '') + '">' + esc(it.title) + '</h1>' + metaRow(it) + '</div>' +
      '<div class="wrap"><div class="prose narrow">' + it.html + '</div></div></article>' +
      '<section class="related"><div class="wrap">' + sectionHead('Keep Reading', L('insights'), 'All insights') +
      '<div class="icards">' + related(LISTS.insights.order.map(I), it, 4).map(function (x) { return icard(x, 'insights'); }).join('') + '</div></div></section>' +
      ctaBand('research', 'Explore Research at Lockhart');
    return view(it.title, b, bindCopy, it.excerpt);
  }

  function InitiativeDetail(slug) {
    var it = N(slug); if (!it) return NotFound();
    var b = '<article><div class="wrap detail-head">' + backLink('initiatives', 'Initiatives') +
      '<h1 class="' + (it.title.length > 70 ? 'long' : '') + '">' + esc(it.title) + '</h1>' +
      '<p class="detail-lead">' + esc(it.lead) + '</p>' + metaRow(it) + '</div>' +
      '<div class="wrap"><div class="prose narrow">' + it.html + '</div></div></article>' +
      '<section class="related"><div class="wrap">' + sectionHead('More Initiatives', L('initiatives'), 'All initiatives') +
      '<div class="icards">' + related(LISTS.initiatives.order.map(N), it, 4).map(initCard).join('') + '</div></div></section>' +
      ctaBand('apply', 'Have a project that fits our mission? Apply to our Grant Program');
    return view(it.title, b, bindCopy, it.desc);
  }

  function Topic(slug) {
    var t = D.topics[slug]; if (!t) return NotFound();
    var ini = LISTS.initiatives.order.map(N).filter(function (x) { return x.topic === slug; });
    var res = D.research.filter(function (x) { return x.topic === slug; });
    var ins = LISTS.insights.order.map(I).filter(function (x) { return x.topic === slug; });
    var others = Object.keys(D.topics).filter(function (k) { return k !== slug; });
    var b = heroBg(t.img, esc(t.name), esc(t.desc), {
      before: backLink('', 'Home', true) + '<span class="eyebrow" style="color:#fff;opacity:.85;display:block;margin-bottom:10px">Topic</span>',
      after: '<p style="margin-top:22px;font-size:14px;opacity:.9">' + [ini.length && ini.length + ' initiative' + (ini.length > 1 ? 's' : ''), res.length && res.length + ' research publication' + (res.length > 1 ? 's' : ''), ins.length && ins.length + ' insight' + (ins.length > 1 ? 's' : '')].filter(Boolean).join(' · ') + '</p>'
    }) +
      (ini.length ? '<section class="section"><div class="wrap">' + sectionHead('Initiatives') + '<div class="icards">' + ini.map(initCard).join('') + '</div></div></section>' : '') +
      (res.length ? '<section class="section"><div class="wrap">' + split('Research', '<div class="tcards">' + res.map(function (x) { return tcard(x, 'research'); }).join('') + '</div>') + '</div></section>' : '') +
      (ins.length ? '<section class="section"><div class="wrap">' + sectionHead('Insights') + '<div class="icards">' + ins.map(function (x) { return icard(x, 'insights'); }).join('') + '</div></div></section>' : '') +
      '<section class="section"><div class="wrap">' + sectionHead('Other Topics') + '<div class="topic-nav">' + others.map(function (k) { return '<a class="chip" href="' + L('topics/' + k) + '">' + esc(D.topics[k].name) + '</a>'; }).join('') + '</div></div></section>';
    return view(t.name, b, null, t.desc);
  }

  function Apply() {
    function f(id, label, type, req, full, extra) {
      var input = type === 'textarea' ? '<textarea id="' + id + '" name="' + id + '"' + (req ? ' required' : '') + ' rows="4"></textarea>'
        : '<input id="' + id + '" name="' + id + '" type="' + type + '"' + (req ? ' required' : '') + (extra || '') + '>';
      return '<div class="field' + (full ? ' full' : '') + '"><label for="' + id + '">' + label + (req ? ' <span class="req" aria-hidden="true">*</span>' : '') + '</label>' + input + '<span class="err" aria-live="polite"></span></div>';
    }
    var b = '<section class="apply-page"><div class="wrap">' + backLink('', 'Home') + '<div class="apply-card"><h1>Apply to our Grant Program</h1><div class="intro">' +
      '<p>At Lockhart Foundation, we believe in supporting innovative and impactful projects that make a positive difference in our community. If you have a project that aligns with our mission and vision, we invite you to apply for project funding through our Grant Program.</p>' +
      '<p>To initiate the application process, please fill out the <a href="#" data-to-form>Project Funding Application</a> below. Be sure to provide comprehensive details about your project.</p>' +
      '<p>Our grant program aims to empower initiatives dedicated to creating meaningful change. We look forward to reviewing your application.</p></div>' +
      '<p style="margin-top:32px"><button class="btn btn-block" type="button" data-to-form>Project Funding Application</button></p><hr>' +
      '<form class="form" id="application" data-apply novalidate><h2>Your Information</h2><div class="fields">' +
      f('first_name', 'First Name', 'text', true, false, ' autocomplete="given-name"') + f('last_name', 'Last Name', 'text', true, false, ' autocomplete="family-name"') +
      f('email', 'Email', 'email', true, true, ' autocomplete="email"') + f('phone', 'Phone Number', 'tel', false, true, ' autocomplete="tel"') +
      '</div><hr><div class="fields">' + f('organization', 'Organization Name', 'text', true, true, ' autocomplete="organization"') +
      f('summary', 'Summary of Project (1-2 sentences)', 'textarea', true, true) +
      '<label class="upload"><input type="file" name="application" accept=".pdf,.doc,.docx"><span data-file-label>Click to upload application</span><small>PDF or Word, up to 10 MB — or drop the file here</small></label>' +
      '<div class="hp" aria-hidden="true"><label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
      '</div><p style="margin-top:28px"><button class="btn btn-block" type="submit">Apply</button></p>' +
      '<p class="consent">By applying, you agree that we may use your details to review your application, as described in our <a href="' + L('privacy') + '">Privacy Policy</a>.</p><div data-form-msg></div></form></div></div></section>';
    return view('Apply to our Grant Program', b, bindApply);
  }


  var CONTACT_EMAIL = 'apply.lockhartfoundation@gmail.com';
  function Privacy() {
    var mail = '<a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a>';
    var b = '<article><div class="wrap detail-head">' + backLink('', 'Home') +
      '<h1>Privacy Policy</h1><p class="detail-lead">How the Lockhart Foundation collects, uses and protects the information you share through this website.</p>' +
      '<div class="meta-row"><span><em>Last updated</em>December 8, 2026</span></div></div>' +
      '<div class="wrap"><div class="prose narrow">' +
      '<p>We collect only the information we need to review grant applications and to send updates you have asked for. We do not sell your information, and we do not use advertising or tracking cookies on this website.</p>' +
      '<h2>What we collect</h2>' +
      '<h3>Grant applications</h3><p>When you apply through our Grant Program form, we collect your first and last name, email address, phone number (optional), organization name, a short summary of your project, and any application file you upload.</p>' +
      '<h3>Newsletter sign-ups</h3><p>When you subscribe to updates, we collect your email address, the date you signed up and the page you signed up from.</p>' +
      '<h3>Information collected automatically</h3><p>Like most websites, our hosting provider may record basic technical information when you visit, such as your IP address, browser type and the pages you request, for security and to keep the site running. We do not use this information to identify you. Our pages load fonts from Google Fonts, which means your browser connects to Google’s servers when you visit.</p>' +
      '<h2>How we use your information</h2><ul>' +
      '<li>To review and assess grant applications, and to contact you about your application.</li>' +
      '<li>To send newsletters and event updates if you have subscribed.</li>' +
      '<li>To keep this website secure and working properly.</li></ul>' +
      '<p>We will not use your application details for marketing unless you have also subscribed to our newsletter.</p>' +
      '<h2>Where your information is stored</h2>' +
      '<p>Grant applications and uploaded files are stored in Google Workspace (Google Sheets and Google Drive). Newsletter email addresses are stored in Google Firebase. These services are provided by Google and may store data on servers outside your country. Access is limited to Lockhart Foundation staff who need it.</p>' +
      '<h2>Sharing</h2><p>We do not sell or rent your information. We may share application details with external reviewers or advisers who help us assess applications, under an obligation to keep them confidential. We may also disclose information if the law requires it.</p>' +
      '<h2>How long we keep it</h2><p>We keep grant applications for up to three years after a funding decision, so that we can manage grants and answer questions about past applications. We keep newsletter addresses until you unsubscribe.</p>' +
      '<h2>Your choices and rights</h2><p>You can ask us to show you the information we hold about you, correct it, or delete it, and you can unsubscribe from updates at any time. Depending on where you live, you may have further rights under data protection law, including the right to complain to your local data protection authority. To make a request, email ' + mail + '.</p>' +
      '<h2>Children</h2><p>This website is not directed at children under 16, and we do not knowingly collect their information.</p>' +
      '<h2>Changes to this policy</h2><p>We may update this policy from time to time. We will post the new version on this page with a new “last updated” date.</p>' +
      '<h2>Contact</h2><p>Questions about this policy or your information? Email ' + mail + '.</p>' +
      '</div></div></article>';
    return view('Privacy Policy', b, null, 'How the Lockhart Foundation collects, uses and protects the information you share through this website.');
  }
  function NotFound() {
    return view('Page not found', '<section class="wrap empty"><h1>404</h1><p style="margin-bottom:24px;color:var(--muted)">We couldn’t find that page. It may have moved.</p><a class="btn" href="' + L('') + '">Back to home</a></section>');
  }

  /* ---------------------------------------------------------- behaviour -- */
  function bindFilters() {
    main.querySelectorAll('[data-filter]').forEach(function (group) {
      var items = main.querySelector('[data-filter-items="' + group.getAttribute('data-filter') + '"]');
      group.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-topic]'); if (!btn) return;
        var t = btn.getAttribute('data-topic');
        group.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        items.querySelectorAll('[data-topic]').forEach(function (el) { el.classList.toggle('is-hidden', !!t && el.getAttribute('data-topic') !== t); });
      });
    });
  }
  function toast(msg) {
    var t = document.querySelector('.toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function bindCopy() {
    var btn = main.querySelector('[data-copy]'); if (!btn) return;
    btn.addEventListener('click', function () {
      var url = location.href;
      try {
        navigator.clipboard.writeText(url).then(function () { toast('Link copied'); }, function () { toast(url); });
      } catch (e) { toast(url); }
    });
  }
  function post(endpoint, payload) {
    // JSON sent as text/plain avoids a CORS preflight, which Google Apps Script web apps don't answer.
    return fetch(endpoint, { method: 'POST', body: JSON.stringify(payload), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json().catch(function () { return { ok: true }; }); })
      .then(function (res) { if (res && res.ok === false) throw new Error(res.error || 'Rejected'); return res; });
  }
  function readFile(f) {
    return new Promise(function (resolve, reject) {
      if (!f) return resolve(null);
      var rd = new FileReader();
      rd.onload = function () { resolve({ name: f.name, type: f.type || 'application/octet-stream', data: String(rd.result).split(',')[1] }); };
      rd.onerror = function () { reject(rd.error); };
      rd.readAsDataURL(f);
    });
  }
  function subscribeFirebase(email) {
    var fb = CONFIG.firebase || {}, id = email.toLowerCase();
    var url = 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(fb.projectId) +
      '/databases/(default)/documents/subscribers?documentId=' + encodeURIComponent(id) + '&key=' + encodeURIComponent(fb.apiKey);
    return fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { email: { stringValue: id }, createdAt: { timestampValue: new Date().toISOString() }, source: { stringValue: location.pathname.slice(0, 200) } } })
    }).then(function (r) { if (r.ok || r.status === 409) return; throw new Error(r.status); }); // 409 = already subscribed
  }
  function bindNewsletter() {
    var form = main.querySelector('[data-newsletter]'); if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = form.querySelector('input[type=email]'), note = form.querySelector('.form-note');
      if (!input.checkValidity()) { note.textContent = 'Please enter a valid email address.'; input.focus(); return; }
      if (form.website && form.website.value) return; // spam trap
      var useFb = CONFIG.firebase && CONFIG.firebase.apiKey && CONFIG.firebase.projectId;
      if (!useFb && !CONFIG.newsletterEndpoint) { note.textContent = 'Newsletter sign-up isn’t switched on yet — nothing was sent.'; return; }
      note.textContent = 'Subscribing…';
      (useFb ? subscribeFirebase(input.value.trim()) : post(CONFIG.newsletterEndpoint, { type: 'newsletter', email: input.value.trim(), page: location.href })).then(function () { note.textContent = 'Thanks — you’re subscribed.'; form.reset(); },
        function () { note.textContent = 'Something went wrong. Please try again.'; });
    });
  }
  function bindApply() {
    var form = main.querySelector('[data-apply]'); if (!form) return;
    main.querySelectorAll('[data-to-form]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); form.scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(function () { form.querySelector('input').focus({ preventScroll: true }); }, 450); });
    });
    var up = form.querySelector('.upload'), file = up.querySelector('input'), lab = up.querySelector('[data-file-label]');
    function showFile() {
      var f = file.files && file.files[0];
      if (f && f.size > 10 * 1024 * 1024) { file.value = ''; lab.textContent = 'That file is over 10 MB — please choose a smaller one'; up.classList.remove('has-file'); return; }
      lab.textContent = f ? '✓ ' + f.name : 'Click to upload application'; up.classList.toggle('has-file', !!f);
    }
    file.addEventListener('change', showFile);
    ['dragenter', 'dragover'].forEach(function (ev) { up.addEventListener(ev, function () { up.classList.add('drag'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { up.addEventListener(ev, function () { up.classList.remove('drag'); }); });
    function check(el) {
      var field = el.closest('.field'), err = field.querySelector('.err'), msg = '';
      if (el.validity.valueMissing) msg = 'This field is required.';
      else if (el.validity.typeMismatch) msg = 'Please enter a valid email address.';
      field.classList.toggle('invalid', !!msg); err.textContent = msg; return !msg;
    }
    form.querySelectorAll('.field input, .field textarea').forEach(function (el) {
      el.addEventListener('blur', function () { if (el.value) check(el); });
      el.addEventListener('input', function () { if (el.closest('.field').classList.contains('invalid')) check(el); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      form.querySelectorAll('.field input, .field textarea').forEach(function (el) { if (!check(el) && !firstBad) firstBad = el; });
      var msg = form.querySelector('[data-form-msg]');
      if (firstBad) { firstBad.focus(); msg.innerHTML = ''; return; }
      var name = esc(form.first_name.value.trim());
      if (!CONFIG.formEndpoint) {
        msg.innerHTML = '<div class="notice info"><b>Thanks, ' + name + '.</b> Online applications aren’t switched on yet, so this application has not been sent. Your details are still in the form.</div>';
        return;
      }
      if (form.website && form.website.value) return; // spam trap
      var submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true; submitBtn.textContent = 'Sending…';
      msg.innerHTML = '<div class="notice info">Sending your application…</div>';
      readFile(file.files && file.files[0]).then(function (fileData) {
        return post(CONFIG.formEndpoint, {
          type: 'application',
          first_name: form.first_name.value.trim(), last_name: form.last_name.value.trim(),
          email: form.email.value.trim(), phone: form.phone.value.trim(),
          organization: form.organization.value.trim(), summary: form.summary.value.trim(),
          file: fileData
        });
      }).finally(function () { submitBtn.disabled = false; submitBtn.textContent = 'Apply'; }).then(function () {
        msg.innerHTML = '<div class="notice ok"><b>Thank you, ' + name + '.</b> Your application has been received. We’ll be in touch by email.</div>'; form.reset(); showFile();
      }, function () { msg.innerHTML = '<div class="notice info">We couldn’t send your application. Please try again in a moment.</div>'; });
    });
  }

  /* ---------------------------------------------------------- menu ---- */
  var burger = document.querySelector('.burger'), menu = document.getElementById('menu');
  var searchInput = document.getElementById('site-search'), results = document.querySelector('[data-results]');
  menu.hidden = false; menu.inert = true;
  function openMenu() {
    html.classList.add('menu-open'); burger.setAttribute('aria-expanded', 'true'); burger.setAttribute('aria-label', 'Close menu'); menu.inert = false;
    setTimeout(function () { var a = menu.querySelector('.menu-main a'); a && a.focus({ preventScroll: true }); }, 50);
  }
  function closeMenu(restore) {
    if (!html.classList.contains('menu-open')) return;
    html.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); menu.inert = true;
    if (restore) burger.focus();
  }
  burger.addEventListener('click', function () { html.classList.contains('menu-open') ? closeMenu(true) : openMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(true); });
  menu.querySelector('[data-topics]').innerHTML = Object.keys(D.topics).map(function (k) { return '<a class="chip" href="' + L('topics/' + k) + '">' + esc(D.topics[k].name) + '</a>'; }).join('');
  document.querySelectorAll('[data-route]').forEach(function (a) { a.setAttribute('href', L(a.getAttribute('data-route'))); });
  document.querySelector('[data-year]').textContent = new Date().getFullYear();

  var INDEX = [].concat(
    D.research.map(function (x) { return { t: 'research', it: x }; }),
    D.initiatives.map(function (x) { return { t: 'initiatives', it: x }; }),
    D.insights.map(function (x) { return { t: 'insights', it: x }; })
  ).map(function (e) { e.hay = (e.it.title + ' ' + e.it.cat + ' ' + (e.it.excerpt || e.it.desc || '')).toLowerCase(); e.tl = e.it.title.toLowerCase(); return e; });
  searchInput.addEventListener('input', function () {
    var q = searchInput.value.trim().toLowerCase();
    if (!q) { results.innerHTML = ''; return; }
    var terms = q.split(/\s+/);
    var hits = INDEX.filter(function (e) { return terms.every(function (t) { return e.hay.indexOf(t) > -1; }); })
      .sort(function (a, b) { var sa = terms.filter(function (t) { return a.tl.indexOf(t) > -1; }).length, sb = terms.filter(function (t) { return b.tl.indexOf(t) > -1; }).length; return sb - sa; })
      .slice(0, 8);
    results.innerHTML = hits.length ? hits.map(function (e) {
      return '<li><a href="' + L(e.t + '/' + e.it.slug) + '"><span>' + TYPE[e.t] + ' · ' + esc(e.it.cat) + '</span><b>' + esc(e.it.title) + '</b></a></li>';
    }).join('') : '<li class="search-empty">No results for “' + esc(searchInput.value) + '”.</li>';
  });

  /* ---------------------------------------------------------- router -- */
  var first = true, pendingScroll = null;
  function setMeta(desc) {
    var m = document.querySelector('meta[name="description"]');
    if (!setMeta.def) setMeta.def = m.getAttribute('content');
    m.setAttribute('content', desc || setMeta.def);
  }
  function render() {
    if (!first) navCount++;
    var r = current(), parts = r.split('/'), sec = parts[0], slug = parts[1], v;
    if (sec === '' && !slug) v = Home();
    else if (sec === 'research') v = slug ? ResearchDetail(slug) : Research();
    else if (sec === 'insights') v = slug ? InsightDetail(slug) : Insights();
    else if (sec === 'initiatives') v = slug ? InitiativeDetail(slug) : Initiatives();
    else if (sec === 'topics' && slug) v = Topic(slug);
    else if (sec === 'apply' && !slug) v = Apply();
    else if (sec === 'privacy' && !slug) v = Privacy();
    else v = NotFound();
    if (stopHeroArt) stopHeroArt();
    main.innerHTML = '<div class="view">' + v.html + '</div>';
    document.title = v.title ? v.title + ' | Lockhart Foundation' : 'Lockhart Foundation — Research, Initiatives & Insights';
    setMeta(v.desc);
    document.querySelectorAll('.nav a').forEach(function (a) {
      var on = norm(a.getAttribute('data-route')) === sec; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
    if (v.after) v.after();
    closeMenu(false);
    searchInput.value = ''; results.innerHTML = '';
    if (pendingScroll) {
      var target = document.getElementById(pendingScroll); pendingScroll = null;
      if (target) { setTimeout(function () { target.scrollIntoView({ block: 'start' }); }, 30); }
    } else if (!first) { window.scrollTo(0, 0); }
    if (!first) main.focus({ preventScroll: true });
    first = false;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    if (a.closest('#menu') && !a.hasAttribute('data-skip')) closeMenu(false);
    if (a.hasAttribute('data-skip')) { e.preventDefault(); main.focus(); main.scrollIntoView(); return; }
    if (a.hasAttribute('data-totop')) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (a.hasAttribute('data-back') && navCount > 0) { e.preventDefault(); history.back(); return; }
    if (a.hasAttribute('data-scroll')) pendingScroll = a.getAttribute('data-scroll');
    if (MODE !== 'path') return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname.indexOf(ROOTPATH) !== 0 || /\.[a-z0-9]+$/i.test(url.pathname)) return;
    e.preventDefault();
    if (url.pathname !== location.pathname) history.pushState(null, '', url.pathname);
    render();
  });
  window.addEventListener(MODE === 'path' ? 'popstate' : 'hashchange', render);
  var header = document.querySelector('.site-header');
  window.addEventListener('scroll', function () { header.classList.toggle('scrolled', window.scrollY > 4); }, { passive: true });
  render();
})();
