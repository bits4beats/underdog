/* Sport-independent core: sport registry, state, undo/redo, persistence.
   UMD: works as a <script> (global Scoreboard) and with require() in Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Scoreboard = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var MAX_HISTORY = 500;
  var STORAGE_KEY = 'scoreboard.v1';
  var sports = {};

  function registerSport(sport) { sports[sport.id] = sport; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function memoryStorage() {
    var d = {};
    return {
      getItem: function (k) { return k in d ? d[k] : null; },
      setItem: function (k, v) { d[k] = String(v); },
      removeItem: function (k) { delete d[k]; }
    };
  }

  /* options: { sportId, storage, key } */
  function createEngine(options) {
    options = options || {};
    var storage = options.storage || memoryStorage();
    var key = options.key || STORAGE_KEY;
    var listeners = [];
    var m; // { sportId, config, state, names, swapped, past, future }

    function fresh(sportId, keep) {
      var sport = sports[sportId];
      if (!sport) throw new Error('Unknown sport: ' + sportId);
      var config = keep && keep.config && keep.sportId === sportId
        ? keep.config : clone(sport.defaultConfig);
      return {
        sportId: sportId,
        config: config,
        state: sport.initialState(config),
        names: keep && keep.names ? keep.names : [null, null],
        swapped: keep ? !!keep.swapped : false,
        past: [], future: []
      };
    }

    function load() {
      try {
        var raw = storage.getItem(key);
        if (!raw) return null;
        var d = JSON.parse(raw);
        if (!d || !sports[d.sportId] || !d.state || !d.config) return null;
        if (!Array.isArray(d.past)) d.past = [];
        if (!Array.isArray(d.future)) d.future = [];
        if (!Array.isArray(d.names)) d.names = [null, null];
        sports[d.sportId].view(d.state, d.config); // throws on a malformed state
        return d;
      } catch (e) { return null; }
    }

    function save() {
      try { storage.setItem(key, JSON.stringify(m)); } catch (e) { /* quota / private mode */ }
    }
    function changed() { save(); listeners.forEach(function (f) { f(); }); }

    m = load() || fresh(options.sportId || Object.keys(sports)[0]);

    return {
      sport: function () { return sports[m.sportId]; },
      sportId: function () { return m.sportId; },
      config: function () { return m.config; },
      state: function () { return m.state; },
      view: function () { return sports[m.sportId].view(m.state, m.config); },
      names: function () { return m.names; },
      swapped: function () { return m.swapped; },
      canUndo: function () { return m.past.length > 0; },
      canRedo: function () { return m.future.length > 0; },
      subscribe: function (f) { listeners.push(f); },

      dispatch: function (action) {
        var next = sports[m.sportId].reduce(m.state, action, m.config);
        if (next === m.state || JSON.stringify(next) === JSON.stringify(m.state)) return false;
        m.past.push(m.state);
        if (m.past.length > MAX_HISTORY) m.past.shift();
        m.future = [];
        m.state = next;
        changed();
        return true;
      },
      undo: function () {
        if (!m.past.length) return false;
        m.future.push(m.state);
        m.state = m.past.pop();
        changed();
        return true;
      },
      redo: function () {
        if (!m.future.length) return false;
        m.past.push(m.state);
        m.state = m.future.pop();
        changed();
        return true;
      },
      newMatch: function () { m = fresh(m.sportId, m); changed(); },
      setSport: function (id) {
        if (id === m.sportId) return;
        m = fresh(id, { names: m.names, swapped: false });
        changed();
      },
      setConfig: function (config) {
        m.config = config;
        m.state = sports[m.sportId].initialState(config);
        m.past = []; m.future = [];
        changed();
      },
      setName: function (index, name) {
        m.names[index] = name && name.trim() ? name.trim() : null;
        changed();
      },
      swapSides: function () { m.swapped = !m.swapped; changed(); }
    };
  }

  return { sports: sports, registerSport: registerSport, createEngine: createEngine,
           STORAGE_KEY: STORAGE_KEY, memoryStorage: memoryStorage };
});
