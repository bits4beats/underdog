/* Skeleton for a new sport (e.g. table tennis, basketball).
   1. Copy this file to js/sports/<sport>.js and change `id` / `name`.
   2. Add <script src="js/sports/<sport>.js"></script> to index.html (after engine.js).
   3. Add its UI strings to js/i18n.js. No core change is needed.
   This file is NOT loaded by the page. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../engine.js'));
  else factory(root.Scoreboard);
})(typeof self !== 'undefined' ? self : this, function (Scoreboard) {
  var sport = {
    id: 'mysport',
    name: 'My sport',
    // Values edited by the settings panel (see configFields).
    defaultConfig: { pointsToWin: 11 },

    // Own state; must be plain JSON (it is saved in localStorage).
    initialState: function (config) { return { points: [0, 0] }; },

    // PURE: never mutate `state`. Return a new object, or the same object
    // when the action is ignored. Actions look like { type, team, value }.
    reduce: function (state, action, config) {
      if (action.type !== 'point') return state;
      var s = JSON.parse(JSON.stringify(state));
      s.points[action.team] = Math.max(0, s.points[action.team] + (action.value || 1));
      return s;
    },

    // Neutral model rendered by the UI for every sport.
    view: function (state, config) {
      return {
        teams: [0, 1].map(function (i) {
          return { main: state.points[i], secondary: 0, serve: false, timeoutsLeft: 0, timeoutsMax: 0 };
        }),
        history: [],   // small strings such as "11-8"
        notices: [],   // i18n keys
        winner: null,  // 0, 1 or null; reduce() must itself ignore actions once decided
        mainLabel: 'points', secondaryLabel: 'sets'
      };
    },

    // key -> action, shown in the help overlay. Uppercase key = Shift held.
    shortcuts: [
      { keys: ['a'], action: { type: 'point', team: 0, value: 1 }, label: 'shortcutHomePoint' },
      { keys: ['l'], action: { type: 'point', team: 1, value: 1 }, label: 'shortcutAwayPoint' }
    ],

    configFields: [
      { key: 'pointsToWin', label: 'cfgSetPoints', type: 'number', min: 1, max: 50 }
    ]
  };
  Scoreboard.registerSport(sport);
  return sport;
});
