/* Volleyball rules. Pure functions only: no DOM, no storage. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../engine.js'));
  else factory(root.Scoreboard);
})(typeof self !== 'undefined' ? self : this, function (Scoreboard) {
  function setsToWin(config) { return Math.ceil(config.bestOf / 2); }
  function isDecidingSet(state, config) { return state.sets[0] + state.sets[1] === config.bestOf - 1; }
  function setTarget(state, config) { return isDecidingSet(state, config) ? config.decidingPoints : config.setPoints; }
  function copy(s) { return JSON.parse(JSON.stringify(s)); }

  var volleyball = {
    id: 'volleyball',
    name: 'Volleyball',
    defaultConfig: { bestOf: 5, setPoints: 25, decidingPoints: 15, lead: 2, timeoutsPerSet: 2 },

    initialState: function () {
      return { points: [0, 0], sets: [0, 0], history: [], timeouts: [0, 0],
               serve: null, winner: null, changeEnds: false, endsDone: false };
    },

    reduce: function (state, action, config) {
      var s = copy(state);
      var t = action.team;
      if (action.type === 'point') {
        if (s.winner !== null) return state; // match over: scoring locked
        if ((action.value || 1) < 0) {
          if (s.points[t] === 0) return state; // never below 0
          s.points[t] -= 1;
          s.changeEnds = false;
          return s;
        }
        s.points[t] += 1;
        s.serve = t;
        s.changeEnds = false;
        if (isDecidingSet(s, config) && !s.endsDone &&
            Math.max(s.points[0], s.points[1]) >= Math.floor(config.decidingPoints / 2) + 1) {
          s.changeEnds = true; s.endsDone = true; // 8 in a set to 15
        }
        var p = s.points[t], q = s.points[1 - t];
        if (p >= setTarget(s, config) && p - q >= config.lead) {
          s.history.push([s.points[0], s.points[1]]);
          s.sets[t] += 1;
          s.points = [0, 0];
          s.timeouts = [0, 0];
          s.endsDone = false;
          s.changeEnds = false;
          if (s.sets[t] >= setsToWin(config)) s.winner = t;
        }
        return s;
      }
      if (action.type === 'timeout') {
        if (s.winner !== null || s.timeouts[t] >= config.timeoutsPerSet) return state;
        s.timeouts[t] += 1;
        return s;
      }
      return state;
    },

    view: function (state, config) {
      return {
        teams: [0, 1].map(function (i) {
          return { main: state.points[i], secondary: state.sets[i],
                   serve: state.serve === i && state.winner === null,
                   timeoutsLeft: config.timeoutsPerSet - state.timeouts[i],
                   timeoutsMax: config.timeoutsPerSet };
        }),
        history: state.history.map(function (h) { return h[0] + '-' + h[1]; }),
        notices: (state.changeEnds ? ['changeEnds'] : [])
          .concat(isDecidingSet(state, config) && state.winner === null ? ['decidingSet'] : []),
        winner: state.winner,
        mainLabel: 'points', secondaryLabel: 'sets'
      };
    },

    // Uppercase key = Shift held.
    shortcuts: [
      { keys: ['a', 'ArrowLeft'], action: { type: 'point', team: 0, value: 1 }, label: 'shortcutHomePoint' },
      { keys: ['l', 'ArrowRight'], action: { type: 'point', team: 1, value: 1 }, label: 'shortcutAwayPoint' },
      { keys: ['A'], action: { type: 'point', team: 0, value: -1 }, label: 'shortcutHomeMinus' },
      { keys: ['L'], action: { type: 'point', team: 1, value: -1 }, label: 'shortcutAwayMinus' },
      { keys: ['t'], action: { type: 'timeout', team: 0 }, label: 'shortcutHomeTimeout' },
      { keys: ['T'], action: { type: 'timeout', team: 1 }, label: 'shortcutAwayTimeout' }
    ],

    configFields: [
      { key: 'bestOf', label: 'cfgBestOf', type: 'select', options: [3, 5] },
      { key: 'setPoints', label: 'cfgSetPoints', type: 'number', min: 5, max: 50 },
      { key: 'decidingPoints', label: 'cfgDecidingPoints', type: 'number', min: 5, max: 50 },
      { key: 'timeoutsPerSet', label: 'cfgTimeouts', type: 'number', min: 0, max: 5 }
    ]
  };

  Scoreboard.registerSport(volleyball);
  return volleyball;
});
