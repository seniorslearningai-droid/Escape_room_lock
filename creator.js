// creator.js — OWNED BY CLAUDE CODE
// Handles the game-master UI: room creation, adding/removing codes & rewards.
// Depends on: window.firebaseAPI (init, createRoom, getCodes, addCode, deleteCode)

var CREATOR_ROOM_KEY = 'er_creator_room_id';

var REWARD_HINTS = {
  message: ['REWARD MESSAGE',  'e.g. The next clue is under the desk…'],
  url:     ['REWARD URL',      'e.g. https://example.com/secret-page'],
  image:   ['IMAGE URL',       'e.g. https://example.com/clue-image.jpg']
};

async function initCreator() {
  var roomId = _getOrCreateRoomId();
  _displayRoom(roomId);
  await window.firebaseAPI.createRoom(roomId);
  await _renderCodeList(roomId);
  _bindRoomButtons(roomId);
  _bindAddForm(roomId);
}

// ── Room ID helpers ───────────────────────────────────────────────────────────

function _getOrCreateRoomId() {
  var id = localStorage.getItem(CREATOR_ROOM_KEY);
  if (!id) {
    id = _generateRoomId();
    localStorage.setItem(CREATOR_ROOM_KEY, id);
  }
  return id;
}

function _generateRoomId() {
  var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var id = '';
  for (var i = 0; i < 4; i++) id += chars[Math.floor(Math.random() * chars.length)];
  id += '-';
  for (var j = 0; j < 4; j++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

function _displayRoom(roomId) {
  document.getElementById('room-id-display').textContent = roomId;
  var link = new URL('play.html?room=' + encodeURIComponent(roomId), window.location.href).href;
  document.getElementById('room-link').textContent = link;
}

// ── Button bindings ───────────────────────────────────────────────────────────

function _bindRoomButtons(roomId) {
  document.getElementById('copy-room-id').addEventListener('click', function () {
    navigator.clipboard.writeText(roomId).then(function () {
      _flashBtn('copy-room-id', '✓ COPIED');
    });
  });

  document.getElementById('copy-room-link').addEventListener('click', function () {
    var link = new URL('play.html?room=' + encodeURIComponent(roomId), window.location.href).href;
    navigator.clipboard.writeText(link).then(function () {
      _flashBtn('copy-room-link', '✓ COPIED');
    });
  });

  document.getElementById('new-room-btn').addEventListener('click', function () {
    if (!confirm('Create a brand-new room? Your current codes will stay saved under the old room ID.')) return;
    var newId = _generateRoomId();
    localStorage.setItem(CREATOR_ROOM_KEY, newId);
    _displayRoom(newId);
    window.firebaseAPI.createRoom(newId).then(function () {
      _renderCodeList(newId);
      // Re-bind with new room ID
      _bindRoomButtons(newId);
      _bindAddForm(newId);
      // Re-init chat with new room
      var chatEl = document.getElementById('chat-container');
      chatEl.innerHTML = '';
      initChat(chatEl, newId, 'GAME MASTER', true);
    });
  });
}

// ── Add-code form ─────────────────────────────────────────────────────────────

function _bindAddForm(roomId) {
  var form         = document.getElementById('add-code-form');
  var typeSelect   = document.getElementById('reward-type');
  var valueLabel   = document.getElementById('reward-value-label');
  var valueInput   = document.getElementById('reward-value');
  var errorEl      = document.getElementById('add-code-error');
  var codeInput    = document.getElementById('code-input');

  // Auto-uppercase code field
  codeInput.addEventListener('input', function () {
    var pos = this.selectionStart;
    this.value = this.value.toUpperCase();
    this.setSelectionRange(pos, pos);
  });

  // Update label/placeholder when reward type changes
  typeSelect.addEventListener('change', function () {
    var hints = REWARD_HINTS[typeSelect.value];
    valueLabel.textContent    = hints[0];
    valueInput.placeholder    = hints[1];
    document.getElementById('reward-value-hint').textContent = '';
  });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var code  = codeInput.value.trim().toUpperCase();
    var type  = typeSelect.value;
    var value = valueInput.value.trim();

    if (!code || !value) {
      errorEl.textContent = 'Both fields are required.';
      return;
    }

    errorEl.textContent = '';
    await window.firebaseAPI.addCode(roomId, code, type, value);
    form.reset();
    await _renderCodeList(roomId);
  });
}

// ── Code list rendering ───────────────────────────────────────────────────────

async function _renderCodeList(roomId) {
  var listEl = document.getElementById('code-list');
  var codes  = await window.firebaseAPI.getCodes(roomId);

  if (codes.length === 0) {
    listEl.innerHTML = '<p class="no-codes">No codes yet. Add one above.</p>';
    return;
  }

  listEl.innerHTML = '';
  codes.forEach(function (item) {
    var row = document.createElement('div');
    row.className = 'code-row';

    var main = document.createElement('div');
    main.className = 'code-row-main';

    var tag = document.createElement('span');
    tag.className   = 'code-tag';
    tag.textContent = item.code;

    var badges = document.createElement('div');
    badges.className = 'code-badges';

    var typeBadge = document.createElement('span');
    typeBadge.className   = 'code-type';
    typeBadge.textContent = item.type;

    var delBtn = document.createElement('button');
    delBtn.className   = 'btn-danger';
    delBtn.textContent = 'DELETE';
    delBtn.dataset.code = item.code;

    badges.appendChild(typeBadge);
    badges.appendChild(delBtn);
    main.appendChild(tag);
    main.appendChild(badges);

    var val = document.createElement('div');
    val.className   = 'code-row-value';
    val.textContent = item.value;

    row.appendChild(main);
    row.appendChild(val);
    listEl.appendChild(row);

    delBtn.addEventListener('click', async function () {
      if (!confirm('Delete code "' + item.code + '"?')) return;
      await window.firebaseAPI.deleteCode(roomId, item.code);
      await _renderCodeList(roomId);
    });
  });
}

// ── Utility ───────────────────────────────────────────────────────────────────

function _flashBtn(id, label) {
  var btn  = document.getElementById(id);
  var orig = btn.textContent;
  btn.textContent = label;
  setTimeout(function () { btn.textContent = orig; }, 1600);
}
