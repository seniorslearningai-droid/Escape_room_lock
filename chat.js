// chat.js — OWNED BY CODEX
//
// Renders and manages the real-time chat UI.
// Called from play.html and creator.html after firebaseAPI.init() resolves.
//
// SIGNATURE (do not change — HTML files call this directly):
//   initChat(containerEl, roomId, username, isCreator) → unsubscribe Function
//
//   containerEl : DOM element to render chat into
//   roomId      : string room identifier
//   username    : display name for the local user
//   isCreator   : boolean — true adds a [GM] badge to the local user's messages
//
// Uses:
//   window.firebaseAPI.sendMessage(roomId, username, text) → Promise<void>
//   window.firebaseAPI.onMessages(roomId, callback)        → unsubscribe fn

function initChat(containerEl, roomId, username, isCreator) {
  containerEl.innerHTML =
    '<div class="chat-messages" id="chat-messages">' +
      '<p class="chat-placeholder">Connecting to team channel…</p>' +
    '</div>' +
    '<form class="chat-input-row" id="chat-form">' +
      '<input type="text" id="chat-input" placeholder="Type a message…" autocomplete="off" maxlength="300">' +
      '<button type="submit" class="btn-send">SEND</button>' +
    '</form>';

  var messagesEl = document.getElementById('chat-messages');
  var form       = document.getElementById('chat-form');
  var input      = document.getElementById('chat-input');
  var seenFirst  = false;

  // Receive messages
  var unsubscribe = window.firebaseAPI.onMessages(roomId, function (msg) {
    if (!seenFirst) {
      messagesEl.innerHTML = '';
      seenFirst = true;
    }
    _appendMessage(messagesEl, msg, username, isCreator);
  });

  // Send messages
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    input.value = '';
    var displayName = isCreator ? 'GAME MASTER' : username;
    window.firebaseAPI.sendMessage(roomId, displayName, text);
  });

  return unsubscribe;
}

function _appendMessage(containerEl, msg, currentUser, isCreator) {
  var displayName = isCreator ? 'GAME MASTER' : currentUser;
  var isSelf = msg.username === displayName;

  var div = document.createElement('div');
  div.className = 'chat-message' + (isSelf ? ' self' : '');

  var time = new Date(msg.timestamp).toLocaleTimeString([], {
    hour: '2-digit', minute: '2-digit'
  });

  var userSpan = document.createElement('span');
  userSpan.className = 'chat-user';
  userSpan.textContent = msg.username;

  var textSpan = document.createElement('span');
  textSpan.className = 'chat-text';
  textSpan.textContent = msg.text;

  var timeSpan = document.createElement('span');
  timeSpan.className = 'chat-time';
  timeSpan.textContent = time;

  div.appendChild(userSpan);
  div.appendChild(textSpan);
  div.appendChild(timeSpan);
  containerEl.appendChild(div);
  containerEl.scrollTop = containerEl.scrollHeight;
}
