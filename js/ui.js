/* Rendering and controls. Works with any sport registered in Scoreboard.sports. */
(function () {
  var S = window.Scoreboard, T = function (k) { return window.I18n.t(k); };
  var LANG_KEY = 'scoreboard.lang';
  try { window.I18n.set(localStorage.getItem(LANG_KEY) || window.I18n.detect()); } catch (e) { /* ignore */ }

  var THEME_KEY = 'scoreboard.theme', THEMES = ['red', 'green', 'amber', 'cyan', 'white'];
  var THEME_COLORS = { red: ['#ff1a1a', '#2a0505'], green: ['#19ff3c', '#052a0b'], amber: ['#ffb000', '#2a1d00'], cyan: ['#19e6ff', '#052429'], white: ['#f5f5f5', '#262626'] };
  // Favicon: a black tile with a 7-segment "8" (lit) in the theme color, drawn as an inline SVG.
  function setFavicon(t) {
    var c = THEME_COLORS[t], link = document.getElementById('favicon');
    if (!c) return;
    if (!link) { link = document.createElement('link'); link.id = 'favicon'; link.rel = 'icon'; document.head.appendChild(link); }
    var seg = function (x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="' + c[0] + '"/>'; };
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#000"/>' +
      seg(20, 8, 24, 7) + seg(20, 28, 24, 7) + seg(20, 49, 24, 7) +
      seg(12, 14, 7, 15) + seg(45, 14, 7, 15) + seg(12, 35, 7, 15) + seg(45, 35, 7, 15) + '</svg>';
    link.type = 'image/svg+xml';
    link.href = 'data:image/svg+xml,' + encodeURIComponent(svg);
  }
  function applyTheme(t) {
    t = THEMES.indexOf(t) >= 0 ? t : 'red';
    document.documentElement.setAttribute('data-theme', t);
    setFavicon(t);
  }
  function currentTheme() { return document.documentElement.getAttribute('data-theme') || 'red'; }
  try { applyTheme(localStorage.getItem(THEME_KEY)); } catch (e) { applyTheme('red'); }

  var engine = S.createEngine({ sportId: 'volleyball', storage: safeStorage() });
  function safeStorage() { try { return window.localStorage || S.memoryStorage(); } catch (e) { return S.memoryStorage(); } }

  // ---- 7-segment digits (inline SVG) ----
  //  aaa
  // f   b
  //  ggg
  // e   c
  //  ddd
  var SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  var POLY = {
    a: '10,4 14,0 46,0 50,4 46,8 14,8', d: '10,76 14,72 46,72 50,76 46,80 14,80', g: '10,40 14,36 46,36 50,40 46,44 14,44',
    f: '6,8 10,12 10,36 6,40 2,36 2,12', b: '54,8 58,12 58,36 54,40 50,36 50,12',
    e: '6,40 10,44 10,68 6,72 2,68 2,44', c: '54,40 58,44 58,68 54,72 50,68 50,44'
  };
  function digit(n, x) {
    var on = SEG[n], out = '<g transform="translate(' + x + ',0)">';
    Object.keys(POLY).forEach(function (k) {
      out += '<polygon points="' + POLY[k] + '" class="' + (on.indexOf(k) >= 0 ? 'on' : 'off') + '"/>';
    });
    return out + '</g>';
  }
  function number(value, minDigits) {
    var str = String(value);
    while (str.length < minDigits) str = ' ' + str;
    var svg = '<svg viewBox="0 0 ' + (str.length * 66 - 8) + ' 80" role="img" aria-label="' + value + '">';
    for (var i = 0; i < str.length; i++) {
      var c = str.charAt(i);
      svg += c === ' ' ? digit(8, i * 66).replace(/class="on"/g, 'class="off"') : digit(+c, i * 66);
    }
    return svg + '</svg>';
  }

  // ---- DOM helpers ----
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function teamName(i) { return engine.names()[i] || (i === 0 ? T('home') : T('away')); }

  function render() {
    var v = engine.view();
    var order = engine.swapped() ? [1, 0] : [0, 1];
    var html = '';
    order.forEach(function (i, col) {
      var t = v.teams[i];
      var dots = '';
      for (var k = 0; k < t.timeoutsMax; k++) dots += '<span class="dot' + (k < t.timeoutsLeft ? ' full' : '') + '"></span>';
      html += '<section class="team" data-team="' + i + '">' +
        '<div class="name-row"><span class="serve' + (t.serve ? ' on' : '') + '"></span>' +
        '<button class="name" data-rename="' + i + '" title="' + esc(T('editName')) + '">' + esc(teamName(i)) + '</button></div>' +
        '<button class="main" data-point="' + i + '" aria-label="+1 ' + esc(teamName(i)) + '">' + number(t.main, 2) + '</button>' +
        '<div class="secondary"><span class="label">' + esc(T(v.secondaryLabel)) + '</span>' + number(t.secondary, 1) + '</div>' +
        '<div class="row"><button class="small" data-minus="' + i + '" title="' + esc(T('minus')) + '">−1</button>' +
        (t.timeoutsMax ? '<button class="small" data-timeout="' + i + '" title="' + esc(T('timeout')) + '">TO</button><span class="dots">' + dots + '</span>' : '') +
        '</div></section>';
    });
    $('teams').innerHTML = html;
    $('history').textContent = v.history.join('   ');
    var msg = v.winner !== null ? T('winner') + ' ' + teamName(v.winner) : v.notices.map(T).join(' · ');
    $('notice').textContent = msg;
    $('notice').className = v.winner !== null ? 'win' : '';
    $('undo').disabled = !engine.canUndo();
    $('redo').disabled = !engine.canRedo();
    document.title = teamName(0) + ' ' + v.teams[0].main + ' - ' + v.teams[1].main + ' ' + teamName(1);
  }

  function staticText() {
    [['undo', 'undo'], ['redo', 'redo'], ['swap', 'swap'], ['full', 'fullscreen'], ['new', 'newMatch'], ['helpBtn', 'help'], ['settingsBtn', 'settings']]
      .forEach(function (p) { $(p[0]).textContent = T(p[1]); });
    $('sportLabel').textContent = T('sport');
  }

  // ---- actions ----
  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
  }
  function newMatch() { if (window.confirm(T('confirmNew'))) engine.newMatch(); }
  function rename(i) {
    var n = window.prompt(T('editName'), engine.names()[i] || teamName(i));
    if (n !== null) engine.setName(i, n === teamName(i) && !engine.names()[i] ? '' : n);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var d = b.dataset;
    if (d.point !== undefined) engine.dispatch({ type: 'point', team: +d.point, value: 1 });
    else if (d.minus !== undefined) engine.dispatch({ type: 'point', team: +d.minus, value: -1 });
    else if (d.timeout !== undefined) engine.dispatch({ type: 'timeout', team: +d.timeout });
    else if (d.rename !== undefined) rename(+d.rename);
  });
  $('undo').onclick = function () { engine.undo(); };
  $('redo').onclick = function () { engine.redo(); };
  $('swap').onclick = function () { engine.swapSides(); };
  $('full').onclick = toggleFullscreen;
  $('new').onclick = newMatch;
  $('helpBtn').onclick = function () { openPanel('help'); };
  $('settingsBtn').onclick = function () { openPanel('settings'); };

  // ---- keyboard ----
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input, select, textarea')) return;
    if ($('panel').classList.contains('open')) { if (e.key === 'Escape') closePanel(); return; }
    var k = e.key;
    if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'Z')) { e.preventDefault(); e.shiftKey ? engine.redo() : engine.undo(); return; }
    if ((e.ctrlKey || e.metaKey) && (k === 'y' || k === 'Y')) { e.preventDefault(); engine.redo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var generic = { z: function () { engine.undo(); }, y: function () { engine.redo(); }, s: function () { engine.swapSides(); },
      f: toggleFullscreen, n: newMatch, h: function () { openPanel('help'); }, '?': function () { openPanel('help'); } }[k.toLowerCase()];
    if (generic && !e.shiftKey || k === '?') { e.preventDefault(); generic(); return; }
    var shortcuts = engine.sport().shortcuts;
    for (var i = 0; i < shortcuts.length; i++) {
      if (shortcuts[i].keys.indexOf(k) >= 0) {
        e.preventDefault();
        engine.dispatch(shortcuts[i].action);
        return;
      }
    }
  });

  // ---- help and settings panels ----
  function openPanel(which) {
    var p = $('panel'), html = '<button id="closePanel" class="small">' + esc(T('close')) + '</button>';
    if (which === 'help') {
      var rows = [['Z / Ctrl+Z', 'shortcutUndo'], ['Y / Ctrl+Y', 'shortcutRedo'], ['S', 'shortcutSwap'], ['F', 'shortcutFull'], ['N', 'shortcutNew'], ['H / ?', 'shortcutHelp']];
      engine.sport().shortcuts.forEach(function (s) {
        rows.push([s.keys.map(function (k) { return k.length === 1 && k !== k.toLowerCase() ? 'Shift+' + k.toLowerCase() : k.replace('Arrow', '').replace('Left', '←').replace('Right', '→'); }).join(' / '), s.label]);
      });
      html += '<h2>' + esc(T('help')) + '</h2><dl>' + rows.map(function (r) { return '<dt>' + esc(r[0].toUpperCase().replace('SHIFT+', 'Shift+')) + '</dt><dd>' + esc(T(r[1])) + '</dd>'; }).join('') + '</dl>';
    } else {
      var sp = engine.sport(), cfg = engine.config();
      html += '<h2>' + esc(T('settings')) + '</h2><form id="cfgForm">';
      html += '<label>' + esc(T('sport')) + '<select name="__sport">' + Object.keys(S.sports).map(function (id) {
        return '<option value="' + id + '"' + (id === sp.id ? ' selected' : '') + '>' + esc(S.sports[id].name) + '</option>'; }).join('') + '</select></label>';
      html += '<label>' + esc(T('language')) + '<select name="__lang">' + window.I18n.languages.map(function (l) {
        return '<option' + (l === window.I18n.get() ? ' selected' : '') + ' value="' + l + '">' + esc(window.I18n.name(l)) + '</option>'; }).join('') + '</select></label>';
      html += '<label>' + esc(T('theme')) + '<select name="__theme">' + THEMES.map(function (t) {
        return '<option value="' + t + '"' + (t === currentTheme() ? ' selected' : '') + '>' + esc(T('theme' + t.charAt(0).toUpperCase() + t.slice(1))) + '</option>'; }).join('') + '</select></label>';
      sp.configFields.forEach(function (f) {
        html += '<label>' + esc(T(f.label));
        if (f.type === 'select') html += '<select name="' + f.key + '">' + f.options.map(function (o) { return '<option' + (o === cfg[f.key] ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select>';
        else html += '<input type="number" name="' + f.key + '" min="' + f.min + '" max="' + f.max + '" value="' + cfg[f.key] + '">';
        html += '</label>';
      });
      html += '<button type="submit" class="small">' + esc(T('apply')) + '</button></form>';
    }
    p.innerHTML = html;
    p.classList.add('open');
    $('closePanel').onclick = closePanel;
    var form = $('cfgForm');
    if (form) form.onsubmit = function (e) {
      e.preventDefault();
      var fd = new FormData(form), sp = engine.sport();
      window.I18n.set(fd.get('__lang'));
      try { localStorage.setItem(LANG_KEY, fd.get('__lang')); } catch (x) { /* ignore */ }
      applyTheme(fd.get('__theme'));
      try { localStorage.setItem(THEME_KEY, currentTheme()); } catch (x) { /* ignore */ }
      if (fd.get('__sport') !== sp.id) { engine.setSport(fd.get('__sport')); }
      else {
        var next = JSON.parse(JSON.stringify(engine.config()));
        sp.configFields.forEach(function (f) {
          var raw = fd.get(f.key), val = Number(raw);
          if (f.type === 'number') val = Math.min(f.max, Math.max(f.min, val || f.min));
          next[f.key] = val;
        });
        if (JSON.stringify(next) !== JSON.stringify(engine.config())) { if (!window.confirm(T('confirmSettings'))) return; engine.setConfig(next); }
      }
      closePanel(); staticText(); render();
    };
  }
  function closePanel() { $('panel').classList.remove('open'); }

  engine.subscribe(render);
  staticText();
  render();
  window.scoreboardEngine = engine; // handy for debugging

  if (/[?&]selftest/.test(location.search)) {
    var s = document.createElement('script');
    s.src = 'tests/checks.js';
    s.onload = function () {
      var out = window.ScoreboardChecks.map(function (c) {
        try { c.fn(); return 'PASS ' + c.name; } catch (err) { return 'FAIL ' + c.name + ' (' + err.message + ')'; }
      });
      var pre = document.createElement('pre'); pre.id = 'selftest'; pre.textContent = out.join('\n'); document.body.appendChild(pre);
    };
    document.body.appendChild(s);
  }
})();
