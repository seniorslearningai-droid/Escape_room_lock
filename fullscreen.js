// fullscreen.js — OWNED BY CLAUDE CODE
// Wires up the "FULLSCREEN" button (#fullscreen-btn) in the page header.
// The button starts hidden and only appears if this browser allows fullscreen
// (iPhone Safari doesn't, so it simply stays hidden there).

(function () {
  var btn  = document.getElementById('fullscreen-btn');
  var root = document.documentElement;
  if (!btn) return;

  var request = root.requestFullscreen || root.webkitRequestFullscreen;
  var exit    = document.exitFullscreen || document.webkitExitFullscreen;
  var allowed = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  if (!request || !exit || !allowed) return;

  function isFull() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function refresh() {
    btn.textContent = isFull() ? '✕ EXIT FULLSCREEN' : '⛶ FULLSCREEN';
  }

  // Some windows refuse fullscreen requests (e.g. an embedded preview pane).
  // Instead of doing nothing, tell the person the keyboard shortcut for a normal browser.
  var hintTimer = null;
  function showBlockedHint() {
    var isMac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent);
    btn.textContent = isMac ? 'BLOCKED HERE — TRY CTRL+⌘+F' : 'BLOCKED HERE — TRY F11';
    clearTimeout(hintTimer);
    hintTimer = setTimeout(refresh, 5000);
  }

  btn.addEventListener('click', function () {
    var wasFull = isFull();
    var p = wasFull ? exit.call(document) : request.call(root);
    if (p && p.catch) p.catch(showBlockedHint);

    // Some windows never answer a fullscreen request at all. A normal browser
    // switches within a fraction of a second, so if nothing has changed after
    // a couple of seconds, say so instead of looking broken.
    setTimeout(function () {
      if (isFull() === wasFull) showBlockedHint();
    }, 2500);
  });

  document.addEventListener('fullscreenchange', refresh);
  document.addEventListener('webkitfullscreenchange', refresh);

  btn.hidden = false;
  refresh();
})();
