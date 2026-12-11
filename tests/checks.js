/* Shared checks: run by `node --test tests/` and in the browser with index.html?selftest.
   Each check is { name, fn }; fn throws on failure. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../js/engine.js'), require('../js/sports/volleyball.js'));
  else root.ScoreboardChecks = factory(root.Scoreboard, root.Scoreboard.sports.volleyball);
})(typeof self !== 'undefined' ? self : this, function (Scoreboard, volleyball) {
  function eq(a, b, msg) {
    if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((msg || 'not equal') + ': ' + JSON.stringify(a) + ' vs ' + JSON.stringify(b));
  }
  function make(config, storage) {
    var e = Scoreboard.createEngine({ sportId: 'volleyball', storage: storage || Scoreboard.memoryStorage() });
    if (config) e.setConfig(Object.assign({}, e.config(), config));
    return e;
  }
  function score(e, team, n) { for (var i = 0; i < n; i++) e.dispatch({ type: 'point', team: team, value: 1 }); }
  // Play a set: team 0 gets `a` points, team 1 gets `b`, interleaved so nobody wins early.
  function playSet(e, a, b) {
    var i = 0, j = 0;
    while (i < a || j < b) {
      if (i < a && (i <= j || j >= b)) { score(e, 0, 1); i++; } else { score(e, 1, 1); j++; }
    }
  }
  function winSet(e, team) { score(e, team, 25); }

  var checks = [
    { name: '25-23 closes the set', fn: function () {
      var e = make(); playSet(e, 25, 23);
      eq(e.state().sets, [1, 0]); eq(e.state().history, [[25, 23]]); eq(e.state().points, [0, 0]);
    } },
    { name: '25-24 does not close the set', fn: function () {
      var e = make(); playSet(e, 25, 24);
      eq(e.state().sets, [0, 0]); eq(e.state().points, [25, 24]);
    } },
    { name: 'deuce: 30-28 closes the set', fn: function () {
      var e = make(); playSet(e, 30, 28);
      eq(e.state().sets, [1, 0]); eq(e.state().history, [[30, 28]]);
    } },
    { name: 'deciding set closes at 15-13, not at 15-14', fn: function () {
      var e = make({ bestOf: 3 });
      winSet(e, 0); winSet(e, 1);
      playSet(e, 15, 14); eq(e.state().winner, null);
      score(e, 1, 1); eq(e.state().winner, null); // 15-15
      score(e, 0, 2); eq(e.state().winner, 0); eq(e.state().history[2], [17, 15]);
      var f = make({ bestOf: 3 }); winSet(f, 0); winSet(f, 1); playSet(f, 15, 13);
      eq(f.state().winner, 0);
    } },
    { name: 'match ends at 3 sets (best of 5) and locks scoring', fn: function () {
      var e = make(); winSet(e, 0); winSet(e, 0); winSet(e, 0);
      eq(e.state().winner, 0); eq(e.state().sets, [3, 0]);
      eq(e.dispatch({ type: 'point', team: 1, value: 1 }), false);
      eq(e.dispatch({ type: 'point', team: 0, value: -1 }), false);
    } },
    { name: 'match ends at 2 sets in best of 3', fn: function () {
      var e = make({ bestOf: 3 }); winSet(e, 1); winSet(e, 1);
      eq(e.state().winner, 1);
    } },
    { name: 'undo/redo across set end and match end restores exact state', fn: function () {
      var e = make({ bestOf: 3 }); score(e, 0, 24);
      var before = JSON.stringify(e.state());
      score(e, 0, 1); // closes set
      eq(e.state().sets, [1, 0]);
      e.undo(); eq(JSON.stringify(e.state()), before);
      e.redo(); eq(e.state().sets, [1, 0]);
      score(e, 0, 25); eq(e.state().winner, 0);
      e.undo(); eq(e.state().winner, null); eq(e.state().points, [24, 0]);
    } },
    { name: 'manual -1 never goes below 0', fn: function () {
      var e = make(); e.dispatch({ type: 'point', team: 0, value: -1 });
      eq(e.state().points, [0, 0]); score(e, 0, 2);
      e.dispatch({ type: 'point', team: 0, value: -1 }); eq(e.state().points, [1, 0]);
    } },
    { name: 'serve follows the last point', fn: function () {
      var e = make(); eq(e.state().serve, null);
      score(e, 1, 1); eq(e.state().serve, 1); score(e, 0, 1); eq(e.state().serve, 0);
      eq(e.view().teams[0].serve, true);
    } },
    { name: 'timeouts: limit of 2 per set, reset at new set', fn: function () {
      var e = make();
      e.dispatch({ type: 'timeout', team: 0 }); e.dispatch({ type: 'timeout', team: 0 });
      eq(e.dispatch({ type: 'timeout', team: 0 }), false); eq(e.state().timeouts, [2, 0]);
      winSet(e, 1); eq(e.state().timeouts, [0, 0]);
    } },
    { name: 'change ends notice at 8 in the deciding set', fn: function () {
      var e = make({ bestOf: 3 }); winSet(e, 0); winSet(e, 1);
      score(e, 0, 7); eq(e.view().notices.indexOf('changeEnds'), -1);
      score(e, 0, 1); eq(e.view().notices.indexOf('changeEnds') >= 0, true);
      score(e, 1, 1); eq(e.view().notices.indexOf('changeEnds'), -1);
    } },
    { name: 'save/load round trip', fn: function () {
      var st = Scoreboard.memoryStorage();
      var e = make(null, st); score(e, 0, 5); e.setName(0, 'Lions');
      var f = Scoreboard.createEngine({ sportId: 'volleyball', storage: st });
      eq(f.state().points, [5, 0]); eq(f.names()[0], 'Lions'); eq(f.canUndo(), true);
    } },
    { name: 'corrupt saved data falls back to a new match', fn: function () {
      var st = Scoreboard.memoryStorage();
      st.setItem(Scoreboard.STORAGE_KEY, '{not json');
      eq(Scoreboard.createEngine({ sportId: 'volleyball', storage: st }).state().points, [0, 0]);
      st.setItem(Scoreboard.STORAGE_KEY, JSON.stringify({ sportId: 'volleyball', config: {}, state: { bad: 1 } }));
      eq(Scoreboard.createEngine({ sportId: 'volleyball', storage: st }).state().points, [0, 0]);
    } },
    { name: 'engine works with a dummy second sport', fn: function () {
      Scoreboard.registerSport({
        id: 'dummy', name: 'Dummy', defaultConfig: { n: 3 },
        initialState: function () { return { p: [0, 0] }; },
        reduce: function (s, a) { var c = JSON.parse(JSON.stringify(s)); c.p[a.team] += a.value || 1; return c; },
        view: function (s) { return { teams: [{ main: s.p[0] }, { main: s.p[1] }], history: [], notices: [], winner: null }; },
        shortcuts: [], configFields: []
      });
      var e = Scoreboard.createEngine({ sportId: 'dummy' });
      e.dispatch({ type: 'point', team: 1, value: 2 }); eq(e.view().teams[1].main, 2);
      e.undo(); eq(e.view().teams[1].main, 0);
      e.setSport('volleyball'); eq(e.sportId(), 'volleyball');
    } },
    { name: 'every language has the same keys as English', fn: function () {
      var I = (typeof module === 'object' && module.exports) ? require('../js/i18n.js') : window.I18n;
      var ref = Object.keys(I._strings.en).sort();
      I.languages.forEach(function (l) { eq(Object.keys(I._strings[l]).sort(), ref, l); });
    } }
  ];
  return checks;
});
