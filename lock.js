// lock.js — OWNED BY CLAUDE CODE
// Handles code entry and reward display on the player (play.html) page.
// Depends on: window.firebaseAPI.checkCode(roomId, code) → Promise<{type,value}|null>

function initLock(roomId) {
  var form      = document.getElementById('lock-form');
  var codeInput = document.getElementById('code-input');
  var submitBtn = document.getElementById('lock-submit');
  var resultEl  = document.getElementById('lock-result');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var code = codeInput.value.trim().toUpperCase();
    if (!code) return;

    _setLockBusy(submitBtn, true);
    resultEl.className = 'lock-result';

    window.firebaseAPI.checkCode(roomId, code).then(function (reward) {
      if (reward) {
        _showReward(reward, resultEl);
        codeInput.value = '';
      } else {
        _showError(resultEl, '✗ Incorrect code. Try again.');
        codeInput.select();
      }
      _setLockBusy(submitBtn, false);
    }).catch(function () {
      _showError(resultEl, 'Connection error. Please try again.');
      _setLockBusy(submitBtn, false);
    });
  });
}

function _setLockBusy(btn, busy) {
  btn.textContent = busy ? 'CHECKING…' : 'UNLOCK';
  btn.disabled    = busy;
}

function _showReward(reward, el) {
  el.innerHTML = '';
  el.className = 'lock-result visible success';

  var label = document.createElement('span');
  label.className   = 'reward-label';
  label.textContent = '✓ CODE ACCEPTED';
  el.appendChild(label);

  if (reward.type === 'message') {
    var msg = document.createElement('div');
    msg.className   = 'reward-content';
    msg.textContent = reward.value;
    el.appendChild(msg);

  } else if (reward.type === 'url') {
    label.textContent = '✓ LINK UNLOCKED';
    var a = document.createElement('a');
    a.href      = _safeUrl(reward.value);
    a.target    = '_blank';
    a.rel       = 'noopener noreferrer';
    a.className = 'reward-link';
    a.textContent = reward.value;
    el.appendChild(a);

  } else if (reward.type === 'image') {
    label.textContent = '✓ IMAGE UNLOCKED';
    var img = document.createElement('img');
    img.src       = _safeUrl(reward.value);
    img.alt       = 'Unlocked content';
    img.className = 'reward-image';
    img.onerror   = function () { img.alt = '(image failed to load)'; };
    el.appendChild(img);
  }
}

function _showError(el, message) {
  el.className  = 'lock-result visible error';
  el.textContent = message;
}

function _safeUrl(url) {
  try {
    var p = new URL(url);
    if (p.protocol === 'http:' || p.protocol === 'https:') return url;
  } catch (e) { /* fall through */ }
  return '#';
}
