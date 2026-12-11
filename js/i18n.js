/* UI strings. Italian is the default; add a language by adding a key to `strings`. */
(function (root) {
  var strings = {
    it: {
      langName: 'Italiano',
      home: 'LOCALI', away: 'OSPITI', sets: 'SET', points: 'PUNTI',
      undo: 'Annulla', redo: 'Ripeti', swap: 'Scambia lati', fullscreen: 'Schermo intero',
      newMatch: 'Nuova partita', help: 'Aiuto', settings: 'Impostazioni', close: 'Chiudi', apply: 'Applica e riparti',
      confirmNew: 'Iniziare una nuova partita? Il punteggio attuale andrà perso.',
      confirmSettings: 'Cambiare le impostazioni azzera la partita. Continuare?',
      minus: 'Togli 1 punto', timeout: 'Time-out', sport: 'Sport', language: 'Lingua', theme: 'Colore', themeRed: 'Rosso', themeGreen: 'Verde', themeAmber: 'Ambra', themeCyan: 'Azzurro', themeWhite: 'Bianco',
      changeEnds: 'CAMBIO CAMPO', decidingSet: 'SET DECISIVO', winner: 'VINCE',
      editName: 'Clicca per cambiare il nome',
      shortcutHomePoint: '+1 punto locali', shortcutAwayPoint: '+1 punto ospiti',
      shortcutHomeMinus: '−1 punto locali', shortcutAwayMinus: '−1 punto ospiti',
      shortcutHomeTimeout: 'Time-out locali', shortcutAwayTimeout: 'Time-out ospiti',
      shortcutUndo: 'Annulla', shortcutRedo: 'Ripeti', shortcutSwap: 'Scambia lati',
      shortcutFull: 'Schermo intero', shortcutNew: 'Nuova partita', shortcutHelp: 'Questo aiuto',
      cfgBestOf: 'Partita al meglio di (set)', cfgSetPoints: 'Punti per set',
      cfgDecidingPoints: 'Punti set decisivo', cfgTimeouts: 'Time-out per set'
    },
    en: {
      langName: 'English',
      home: 'HOME', away: 'AWAY', sets: 'SETS', points: 'POINTS',
      undo: 'Undo', redo: 'Redo', swap: 'Swap sides', fullscreen: 'Fullscreen',
      newMatch: 'New match', help: 'Help', settings: 'Settings', close: 'Close', apply: 'Apply and restart',
      confirmNew: 'Start a new match? The current score will be lost.',
      confirmSettings: 'Changing settings resets the match. Continue?',
      minus: 'Remove 1 point', timeout: 'Timeout', sport: 'Sport', language: 'Language', theme: 'Color', themeRed: 'Red', themeGreen: 'Green', themeAmber: 'Amber', themeCyan: 'Cyan', themeWhite: 'White',
      changeEnds: 'CHANGE ENDS', decidingSet: 'DECIDING SET', winner: 'WINS',
      editName: 'Click to rename',
      shortcutHomePoint: '+1 home point', shortcutAwayPoint: '+1 away point',
      shortcutHomeMinus: '−1 home point', shortcutAwayMinus: '−1 away point',
      shortcutHomeTimeout: 'Home timeout', shortcutAwayTimeout: 'Away timeout',
      shortcutUndo: 'Undo', shortcutRedo: 'Redo', shortcutSwap: 'Swap sides',
      shortcutFull: 'Fullscreen', shortcutNew: 'New match', shortcutHelp: 'This help',
      cfgBestOf: 'Match is best of (sets)', cfgSetPoints: 'Points per set',
      cfgDecidingPoints: 'Deciding set points', cfgTimeouts: 'Timeouts per set'
    }
  };
  var current = 'it';
  function detect() {
    var n = (typeof navigator !== 'undefined' && (navigator.language || '')).slice(0, 2).toLowerCase();
    return strings[n] ? n : 'it';
  }
  var api = {
    languages: Object.keys(strings), _strings: strings,
    detect: detect,
    name: function (l) { return (strings[l] && strings[l].langName) || l; },
    get: function () { return current; },
    set: function (l) { if (strings[l]) current = l; },
    t: function (k) { return (strings[current] && strings[current][k]) || strings.en[k] || k; }
  };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.I18n = api;
})(typeof self !== 'undefined' ? self : this);
