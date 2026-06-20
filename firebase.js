// firebase.js — OWNED BY CODEX
//
// This file is a localStorage placeholder so the app works before Firebase
// is wired up. Codex should replace each function body with real Firebase
// Firestore / Realtime Database calls.
//
// Data shape in localStorage (for reference when porting to Firestore):
//   er_room_{roomId}  → { codes: { [CODE]: { type, value } }, createdAt }
//   er_chat_{roomId}  → [{ username, text, timestamp }, ...]
//
// CONTRACT (do not change function signatures — lock.js and creator.js depend on them):
//   firebaseAPI.init()                         → Promise<void>
//   firebaseAPI.createRoom(roomId)             → Promise<void>
//   firebaseAPI.roomExists(roomId)             → Promise<boolean>
//   firebaseAPI.checkCode(roomId, code)        → Promise<{type,value}|null>
//   firebaseAPI.getCodes(roomId)               → Promise<[{code,type,value}]>
//   firebaseAPI.addCode(roomId,code,type,val)  → Promise<void>
//   firebaseAPI.deleteCode(roomId, code)       → Promise<void>
//   firebaseAPI.sendMessage(roomId,user,text)  → Promise<void>
//   firebaseAPI.onMessages(roomId, cb)         → unsubscribe Function
//     cb receives: { username, text, timestamp }

window.firebaseAPI = (function () {
  var ROOM_PREFIX = 'er_room_';
  var CHAT_PREFIX = 'er_chat_';

  function getRoomData(roomId) {
    var raw = localStorage.getItem(ROOM_PREFIX + roomId);
    return raw ? JSON.parse(raw) : null;
  }

  function setRoomData(roomId, data) {
    localStorage.setItem(ROOM_PREFIX + roomId, JSON.stringify(data));
  }

  function getChatData(roomId) {
    var raw = localStorage.getItem(CHAT_PREFIX + roomId);
    return raw ? JSON.parse(raw) : [];
  }

  function setChatData(roomId, messages) {
    localStorage.setItem(CHAT_PREFIX + roomId, JSON.stringify(messages));
  }

  return {

    // TODO (Codex): initialize Firebase app
    // import { initializeApp } from 'firebase/app';
    // const app = initializeApp({ apiKey, authDomain, projectId, ... });
    init: function () {
      return Promise.resolve();
    },

    // TODO (Codex): create Firestore document rooms/{roomId}
    createRoom: function (roomId) {
      if (!getRoomData(roomId)) {
        setRoomData(roomId, { codes: {}, createdAt: Date.now() });
      }
      return Promise.resolve();
    },

    // TODO (Codex): check if rooms/{roomId} exists in Firestore
    roomExists: function (roomId) {
      return Promise.resolve(getRoomData(roomId) !== null);
    },

    // TODO (Codex): read rooms/{roomId}/codes/{code} from Firestore
    checkCode: function (roomId, code) {
      var data = getRoomData(roomId);
      if (!data || !data.codes) return Promise.resolve(null);
      var reward = data.codes[code.toUpperCase()] || null;
      return Promise.resolve(reward);
    },

    // TODO (Codex): query rooms/{roomId}/codes collection in Firestore
    getCodes: function (roomId) {
      var data = getRoomData(roomId);
      if (!data || !data.codes) return Promise.resolve([]);
      var list = Object.entries(data.codes).map(function (entry) {
        return { code: entry[0], type: entry[1].type, value: entry[1].value };
      });
      return Promise.resolve(list);
    },

    // TODO (Codex): write to rooms/{roomId}/codes/{code} in Firestore
    addCode: function (roomId, code, type, value) {
      var data = getRoomData(roomId) || { codes: {}, createdAt: Date.now() };
      data.codes[code.toUpperCase()] = { type: type, value: value };
      setRoomData(roomId, data);
      return Promise.resolve();
    },

    // TODO (Codex): delete rooms/{roomId}/codes/{code} from Firestore
    deleteCode: function (roomId, code) {
      var data = getRoomData(roomId);
      if (!data) return Promise.resolve();
      delete data.codes[code.toUpperCase()];
      setRoomData(roomId, data);
      return Promise.resolve();
    },

    // TODO (Codex): add message to rooms/{roomId}/chat collection in Firestore
    sendMessage: function (roomId, username, text) {
      var messages = getChatData(roomId);
      messages.push({ username: username, text: text, timestamp: Date.now() });
      if (messages.length > 200) messages.splice(0, messages.length - 200);
      setChatData(roomId, messages);
      return Promise.resolve();
    },

    // TODO (Codex): replace polling with Firestore onSnapshot listener
    // onSnapshot(collection(db,'rooms',roomId,'chat'), snapshot => { ... })
    onMessages: function (roomId, callback) {
      var lastCount = 0;

      function poll() {
        var messages = getChatData(roomId);
        if (messages.length > lastCount) {
          var fresh = messages.slice(lastCount);
          lastCount = messages.length;
          fresh.forEach(function (msg) { callback(msg); });
        }
      }

      poll();
      var id = setInterval(poll, 2000);
      return function unsubscribe() { clearInterval(id); };
    }

  };
})();
