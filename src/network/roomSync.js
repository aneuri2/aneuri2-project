/**
 * 세븐 원더스 듀얼 (7 Wonders Duel) 온라인 방 관리 및 실시간 상태 동기화 모듈
 * - 3가지 전송 계층 어댑터 지원:
 *   1) WebSocket 서버 ('websocket') : Node WebSocket 서버(server/ws-server.js) 연동
 *   2) Supabase Realtime ('supabase') : 정적 호스팅용 서버리스 REST + Realtime WebSocket 연동
 *   3) 로컬 브로드캐스트 ('local-bus') : 환경변수/서버 미설정 시 같은 브라우저 탭 간 실시간 테스트
 */
(function (root) {
  const SWDuel = (root.SWDuel = root.SWDuel || {});

  const SESSION_KEY = 'swduel_online_session_v1';
  const CONFIG_STORAGE_KEY = 'swduel_realtime_config_v1';
  const LOCAL_ROOM_PREFIX = 'swduel_room_v1:';
  const LOCAL_CHANNEL_NAME = 'swduel_rooms_v1';

  function getEngine() {
    if (typeof require === 'function' && typeof module !== 'undefined' && module.exports) {
      return SWDuel.Engine || require('../engine/engine');
    }
    return SWDuel.Engine;
  }

  /* ============================================================
     순수 JS SHA-256 해시 (HTTP/HTTPS/Node 환경 모두 동일 해시 보장)
     ============================================================ */
  function sha256Hex(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    const maxWord = Math.pow(2, 32);
    let result = '';
    const words = [];
    const asciiBitLength = ascii.length * 8;

    let hash = sha256Hex.h || [];
    const k = sha256Hex.k || [];
    let primeCounter = k.length;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) {
          isComposite[i] = candidate;
        }
        hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    sha256Hex.h = hash;
    sha256Hex.k = k;
    hash = hash.slice(0, 8);

    const bytes = unescape(encodeURIComponent(ascii));
    const byteLen = bytes.length;
    const bitLen = byteLen * 8;
    const totalWords = (((bitLen + 64) >> 9) << 4) + 16;
    for (let i = 0; i < totalWords; i++) words[i] = 0;
    for (let i = 0; i < byteLen; i++) {
      const j = bytes.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[bitLen >> 5] |= 0x80 << (24 - (bitLen % 32));
    words[totalWords - 1] = bitLen;

    for (let j = 0; j < words.length; j += 16) {
      const w = words.slice(j, j + 16);
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15];
        const w2 = w[i - 2];
        const a = hash[0];
        const e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) {
        hash[i] = (hash[i] + oldHash[i]) | 0;
      }
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  function normalizeRoomCode(code) {
    return String(code || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 8);
  }

  function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 6; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  function generatePlayerId() {
    return 'p_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  function hashRoomPassword(roomCode, password) {
    const code = normalizeRoomCode(roomCode);
    return sha256Hex(`swduel:${code}:${String(password || '')}`);
  }

  /* ============================================================
     세션 / 설정 저장소 (새로고침 재합류 지원)
     ============================================================ */
  function saveSession(session) {
    try {
      if (typeof sessionStorage !== 'undefined' && session) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      }
    } catch (_) {}
  }

  function loadSession() {
    try {
      if (typeof sessionStorage !== 'undefined') {
        const raw = sessionStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
      }
    } catch (_) {}
    return null;
  }

  function clearSession() {
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem(SESSION_KEY);
      }
    } catch (_) {}
  }

  function getDefaultConfig() {
    const globalCfg = (typeof root !== 'undefined' && root.SWDUEL_REALTIME_CONFIG) || {};
    return {
      wsUrl: globalCfg.wsUrl || '',
      supabaseUrl: globalCfg.supabaseUrl || '',
      supabaseAnonKey: globalCfg.supabaseAnonKey || '',
      supabaseTable: globalCfg.supabaseTable || 'duel_rooms',
    };
  }

  function resolveConfig(override = {}) {
    let stored = {};
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
        if (raw) stored = JSON.parse(raw);
      }
    } catch (_) {}

    let queryWs = '';
    try {
      if (typeof window !== 'undefined' && window.location && window.location.search) {
        const params = new URLSearchParams(window.location.search);
        queryWs = params.get('ws') || '';
      }
    } catch (_) {}

    const globalCfg = getDefaultConfig();
    const merged = {
      wsUrl: override.wsUrl ?? (queryWs || stored.wsUrl || globalCfg.wsUrl || ''),
      supabaseUrl: override.supabaseUrl ?? (stored.supabaseUrl || globalCfg.supabaseUrl || ''),
      supabaseAnonKey: override.supabaseAnonKey ?? (stored.supabaseAnonKey || globalCfg.supabaseAnonKey || ''),
      supabaseTable: override.supabaseTable ?? (stored.supabaseTable || globalCfg.supabaseTable || 'duel_rooms'),
    };

    if (merged.wsUrl === 'auto' && typeof window !== 'undefined' && window.location) {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      merged.wsUrl = `${proto}//${window.location.host}/ws`;
    }

    let mode = 'local-bus';
    if (merged.wsUrl) mode = 'websocket';
    else if (merged.supabaseUrl && merged.supabaseAnonKey) mode = 'supabase';

    return { ...merged, mode };
  }

  function saveRuntimeConfig(cfg) {
    try {
      if (typeof localStorage !== 'undefined') {
        if (!cfg || Object.keys(cfg).length === 0) {
          localStorage.removeItem(CONFIG_STORAGE_KEY);
        } else {
          localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(cfg));
        }
      }
    } catch (_) {}
  }

  /* ============================================================
     어댑터 1: 로컬 브로드캐스트 + localStorage (무설정 로컬 테스트용)
     ============================================================ */
  function createLocalBusTransport(opts = {}) {
    const store = opts.memoryStore || null; // Node 테스트 시 메모리 맵 주입 가능
    const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(LOCAL_CHANNEL_NAME) : null;
    let listener = null;
    let activeRoomCode = null;

    function readRoom(roomCode) {
      const code = normalizeRoomCode(roomCode);
      if (store) return store.has(code) ? JSON.parse(JSON.stringify(store.get(code))) : null;
      try {
        const raw = localStorage.getItem(LOCAL_ROOM_PREFIX + code);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return null;
      }
    }

    function writeRoom(room) {
      const code = normalizeRoomCode(room.roomCode);
      if (store) {
        store.set(code, JSON.parse(JSON.stringify(room)));
      } else {
        localStorage.setItem(LOCAL_ROOM_PREFIX + code, JSON.stringify(room));
      }
      if (bc) {
        bc.postMessage({ type: 'ROOM_UPDATED', roomCode: code, room });
      }
    }

    function handleStorage(ev) {
      if (!activeRoomCode || !listener) return;
      if (ev.key === LOCAL_ROOM_PREFIX + activeRoomCode && ev.newValue) {
        try {
          listener({ type: 'ROOM_STATE', room: JSON.parse(ev.newValue) });
        } catch (_) {}
      }
    }

    if (bc) {
      bc.onmessage = (ev) => {
        if (!activeRoomCode || !listener || !ev.data) return;
        if (ev.data.type === 'ROOM_UPDATED' && ev.data.roomCode === activeRoomCode) {
          listener({ type: 'ROOM_STATE', room: ev.data.room });
        }
      };
    }
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('storage', handleStorage);
    }

    return {
      mode: 'local-bus',
      subscribe(roomCode, cb) {
        activeRoomCode = normalizeRoomCode(roomCode);
        listener = cb;
      },
      async createRoom({ roomCode, password, playerName, playerId }) {
        const Engine = getEngine();
        const code = normalizeRoomCode(roomCode) || generateRoomCode();
        if (!password || String(password).trim().length < 1) {
          throw new Error('방 비밀번호를 입력해 주세요.');
        }
        const existing = readRoom(code);
        if (existing) {
          throw new Error(`이미 사용 중인 방 코드(${code})입니다. 새 코드를 생성해 주세요.`);
        }
        const p1 = (playerName || '').trim() || '플레이어 1';
        const gameState = Engine.createInitialState({ mode: 'online', p1Name: p1, p2Name: '대기 중...' });
        const room = {
          roomCode: code,
          passwordHash: hashRoomPassword(code, password),
          status: 'WAITING',
          version: 1,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          players: [
            { slot: 0, playerId, name: p1, connected: true, lastSeen: Date.now() },
            null,
          ],
          gameState,
        };
        writeRoom(room);
        return { room, playerIndex: 0 };
      },
      async joinRoom({ roomCode, password, playerName, playerId }) {
        const code = normalizeRoomCode(roomCode);
        if (!code) {
          throw new Error('참여할 방 코드를 입력해 주세요.');
        }
        if (!password || String(password).trim().length < 1) {
          throw new Error('방 비밀번호를 입력해 주세요.');
        }
        const room = readRoom(code);
        if (!room) {
          throw new Error('존재하지 않는 방 코드입니다.');
        }
        const pwHash = hashRoomPassword(code, password);
        if (room.passwordHash !== pwHash) {
          throw new Error('비밀번호가 일치하지 않습니다. 다시 확인해 주세요.');
        }

        const existingSlot = room.players.findIndex((p) => p && p.playerId === playerId);
        if (existingSlot !== -1) {
          room.players[existingSlot].connected = true;
          room.players[existingSlot].lastSeen = Date.now();
          if (playerName && playerName.trim()) {
            room.players[existingSlot].name = playerName.trim();
            room.gameState.players[existingSlot].name = playerName.trim();
          }
          room.updatedAt = Date.now();
          room.version += 1;
          writeRoom(room);
          return { room, playerIndex: existingSlot };
        }

        if (room.players[1]) {
          throw new Error('이미 2명의 플레이어가 입장해 있는 방입니다.');
        }

        const p2 = (playerName || '').trim() || '플레이어 2';
        room.players[1] = { slot: 1, playerId, name: p2, connected: true, lastSeen: Date.now() };
        room.gameState.players[1].name = p2;
        room.status = 'PLAYING';
        room.version += 1;
        room.updatedAt = Date.now();
        room.gameState.log.push({
          id: room.gameState.log.length + 1,
          age: room.gameState.age,
          turn: room.gameState.turnNumber,
          playerIndex: 1,
          type: 'phase',
          message: `${p2}님이 온라인 방에 입장했습니다! 대전을 시작합니다.`,
        });
        writeRoom(room);
        return { room, playerIndex: 1 };
      },
      async rejoinRoom({ roomCode, playerId }) {
        const code = normalizeRoomCode(roomCode);
        const room = readRoom(code);
        if (!room) throw new Error('이전 방 정보를 찾을 수 없습니다.');
        const slotIdx = room.players.findIndex((p) => p && p.playerId === playerId);
        if (slotIdx === -1) throw new Error('해당 방에 참여한 플레이어 정보가 없습니다.');
        room.players[slotIdx].connected = true;
        room.players[slotIdx].lastSeen = Date.now();
        room.updatedAt = Date.now();
        writeRoom(room);
        return { room, playerIndex: slotIdx };
      },
      async dispatchAction({ roomCode, playerId, payload }) {
        const Engine = getEngine();
        const code = normalizeRoomCode(roomCode);
        const room = readRoom(code);
        if (!room) throw new Error('방을 찾을 수 없습니다.');
        if (room.status === 'WAITING') throw new Error('상대방이 입장할 때까지 기다려 주세요.');
        const slotIdx = room.players.findIndex((p) => p && p.playerId === playerId);
        if (slotIdx === -1) throw new Error('방 참가 권한이 없습니다.');
        const expectedActor = Engine.getActorIndex(room.gameState);
        if (expectedActor !== slotIdx) {
          throw new Error('현재 상대방의 차례입니다.');
        }

        const nextState = Engine.applyDispatchAction(room.gameState, payload);
        room.gameState = nextState;
        room.status = nextState.phase === 'GAME_OVER' ? 'FINISHED' : 'PLAYING';
        room.version += 1;
        room.updatedAt = Date.now();
        room.players[slotIdx].lastSeen = Date.now();
        writeRoom(room);
        return { room };
      },
      async setConnected({ roomCode, playerId, connected }) {
        const code = normalizeRoomCode(roomCode);
        const room = readRoom(code);
        if (!room) return;
        const slotIdx = room.players.findIndex((p) => p && p.playerId === playerId);
        if (slotIdx === -1) return;
        room.players[slotIdx].connected = !!connected;
        room.players[slotIdx].lastSeen = Date.now();
        room.updatedAt = Date.now();
        writeRoom(room);
      },
      disconnect() {
        if (typeof window !== 'undefined' && window.removeEventListener) {
          window.removeEventListener('storage', handleStorage);
        }
        if (bc) bc.close();
      },
    };
  }

  /* ============================================================
     어댑터 2: WebSocket 방 서버 (server/ws-server.js 연동)
     ============================================================ */
  function createWebSocketTransport(wsUrl) {
    let ws = null;
    let connectPromise = null;
    let listener = null;
    let statusListener = null;
    let activeSession = null;
    let shouldAutoRejoin = false;
    let reconnectTimer = null;
    let closedByUser = false;
    let reqSeq = 0;
    const pendingRequests = new Map();

    function ensureSocket() {
      if (ws && ws.readyState === 1) return Promise.resolve(ws);
      if (connectPromise) return connectPromise;
      connectPromise = new Promise((resolve, reject) => {
        try {
          ws = new WebSocket(wsUrl);
        } catch (err) {
          connectPromise = null;
          reject(new Error(`WebSocket 연결 실패: ${err.message}`));
          return;
        }
        let settled = false;
        ws.onopen = () => {
          settled = true;
          connectPromise = null;
          if (statusListener) statusListener('connected');
          if (shouldAutoRejoin && activeSession) {
            shouldAutoRejoin = false;
            ws.send(
              JSON.stringify({
                type: 'REJOIN_ROOM',
                requestId: `auto_${++reqSeq}`,
                roomCode: activeSession.roomCode,
                playerId: activeSession.playerId,
              })
            );
          }
          resolve(ws);
        };
        ws.onerror = () => {
          if (!settled) {
            settled = true;
            connectPromise = null;
            reject(new Error('WebSocket 방 서버에 연결할 수 없습니다. 서버가 실행 중인지 확인해 주세요.'));
          }
        };
        ws.onclose = () => {
          connectPromise = null;
          ws = null;
          if (activeSession && !closedByUser) {
            shouldAutoRejoin = true;
          }
          if (statusListener) statusListener(closedByUser ? 'disconnected' : 'reconnecting');
          for (const [, p] of pendingRequests) {
            p.reject(new Error('서버와의 연결이 끊어졌습니다.'));
          }
          pendingRequests.clear();
          if (!closedByUser && activeSession && !reconnectTimer) {
            reconnectTimer = setTimeout(() => {
              reconnectTimer = null;
              ensureSocket().catch(() => {});
            }, 1800);
          }
        };
        ws.onmessage = (ev) => {
          let msg = null;
          try {
            msg = JSON.parse(ev.data);
          } catch (_) {
            return;
          }
          if (msg.requestId && pendingRequests.has(msg.requestId)) {
            const p = pendingRequests.get(msg.requestId);
            pendingRequests.delete(msg.requestId);
            if (msg.type === 'ERROR') p.reject(new Error(msg.message || '요청 처리 실패'));
            else p.resolve(msg);
          }
          if (msg.type === 'ROOM_STATE' && listener && msg.room) {
            listener({ type: 'ROOM_STATE', room: msg.room });
          } else if (msg.type === 'ERROR' && !msg.requestId && listener) {
            listener({ type: 'ERROR', message: msg.message });
          }
        };
      });
      return connectPromise;
    }

    async function sendRequest(type, body) {
      const socket = await ensureSocket();
      const requestId = `req_${++reqSeq}`;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pendingRequests.delete(requestId);
          reject(new Error('서버 응답 시간이 초과되었습니다.'));
        }, 8000);
        pendingRequests.set(requestId, {
          resolve: (res) => {
            clearTimeout(timer);
            resolve(res);
          },
          reject: (err) => {
            clearTimeout(timer);
            reject(err);
          },
        });
        socket.send(JSON.stringify({ type, requestId, ...body }));
      });
    }

    return {
      mode: 'websocket',
      subscribe(roomCode, cb, onStatus) {
        listener = cb;
        statusListener = onStatus;
        if (roomCode && activeSession) activeSession.roomCode = normalizeRoomCode(roomCode);
      },
      async createRoom({ roomCode, password, playerName, playerId }) {
        if (!password || String(password).trim().length < 1) {
          throw new Error('방 비밀번호를 입력해 주세요.');
        }
        const code = normalizeRoomCode(roomCode) || generateRoomCode();
        const res = await sendRequest('CREATE_ROOM', {
          roomCode: code,
          passwordHash: hashRoomPassword(code, password),
          playerName,
          playerId,
        });
        activeSession = { roomCode: res.room.roomCode, playerId };
        return { room: res.room, playerIndex: res.playerIndex };
      },
      async joinRoom({ roomCode, password, playerName, playerId }) {
        const code = normalizeRoomCode(roomCode);
        if (!code) {
          throw new Error('참여할 방 코드를 입력해 주세요.');
        }
        if (!password || String(password).trim().length < 1) {
          throw new Error('방 비밀번호를 입력해 주세요.');
        }
        const res = await sendRequest('JOIN_ROOM', {
          roomCode: code,
          passwordHash: hashRoomPassword(code, password),
          playerName,
          playerId,
        });
        activeSession = { roomCode: res.room.roomCode, playerId };
        return { room: res.room, playerIndex: res.playerIndex };
      },
      async rejoinRoom({ roomCode, playerId }) {
        const code = normalizeRoomCode(roomCode);
        activeSession = { roomCode: code, playerId };
        const res = await sendRequest('REJOIN_ROOM', { roomCode: code, playerId });
        return { room: res.room, playerIndex: res.playerIndex };
      },
      async dispatchAction({ roomCode, playerId, payload }) {
        const res = await sendRequest('PLAYER_ACTION', {
          roomCode: normalizeRoomCode(roomCode),
          playerId,
          payload,
        });
        return { room: res.room };
      },
      async setConnected() {},
      disconnect() {
        closedByUser = true;
        activeSession = null;
        if (reconnectTimer) clearTimeout(reconnectTimer);
        if (ws) ws.close();
      },
    };
  }

  /* ============================================================
     어댑터 3: Supabase REST + Realtime WebSocket (정적 호스팅용)
     - 테이블 스키마: duel_rooms(room_code text PK, password_hash text, status text, version int, players jsonb, game_state jsonb, updated_at timestamptz)
     ============================================================ */
  function createSupabaseTransport(cfg) {
    const baseUrl = cfg.supabaseUrl.replace(/\/+$/, '');
    const apiKey = cfg.supabaseAnonKey;
    const table = cfg.supabaseTable || 'duel_rooms';
    let listener = null;
    let statusListener = null;
    let rtWs = null;
    let hbTimer = null;
    let reconnectTimer = null;
    let closedByUser = false;
    let activeRoomCode = null;

    async function restFetch(path, options = {}) {
      const res = await fetch(`${baseUrl}/rest/v1/${path}`, {
        ...options,
        headers: {
          apikey: apiKey,
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          ...(options.headers || {}),
        },
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Supabase 오류 (${res.status}): ${errText}`);
      }
      const text = await res.text();
      return text ? JSON.parse(text) : null;
    }

    function rowToRoom(row) {
      return {
        roomCode: row.room_code,
        passwordHash: row.password_hash,
        status: row.status,
        version: row.version,
        players: row.players,
        gameState: row.game_state,
        updatedAt: Date.now(),
      };
    }

    async function getRoom(code) {
      const rows = await restFetch(`${table}?room_code=eq.${encodeURIComponent(code)}&select=*`);
      return rows && rows.length ? rowToRoom(rows[0]) : null;
    }

    function connectRealtime(roomCode) {
      if (rtWs) {
        try { rtWs.close(); } catch (_) {}
      }
      if (hbTimer) clearInterval(hbTimer);
      const wsBase = baseUrl.replace(/^http/, 'ws');
      const rtUrl = `${wsBase}/realtime/v1/websocket?apikey=${encodeURIComponent(apiKey)}&vsn=1.0.0`;
      rtWs = new WebSocket(rtUrl);
      rtWs.onopen = () => {
        if (statusListener) statusListener('connected');
        rtWs.send(
          JSON.stringify({
            topic: `realtime:public:${table}:room_code=eq.${roomCode}`,
            event: 'phx_join',
            payload: {
              config: {
                postgres_changes: [{ event: '*', schema: 'public', table, filter: `room_code=eq.${roomCode}` }],
              },
            },
            ref: '1',
          })
        );
        hbTimer = setInterval(() => {
          if (rtWs && rtWs.readyState === 1) {
            rtWs.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: 'hb' }));
          }
        }, 25000);
      };
      rtWs.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          const rec = msg.payload && msg.payload.data && msg.payload.data.record;
          if (rec && listener) {
            listener({ type: 'ROOM_STATE', room: rowToRoom(rec) });
          }
        } catch (_) {}
      };
      rtWs.onclose = () => {
        if (hbTimer) {
          clearInterval(hbTimer);
          hbTimer = null;
        }
        if (closedByUser) {
          if (statusListener) statusListener('disconnected');
          return;
        }
        if (statusListener) statusListener('reconnecting');
        if (activeRoomCode && !reconnectTimer) {
          reconnectTimer = setTimeout(async () => {
            reconnectTimer = null;
            if (closedByUser || !activeRoomCode) return;
            connectRealtime(activeRoomCode);
            try {
              const latest = await getRoom(activeRoomCode);
              if (latest && listener) listener({ type: 'ROOM_STATE', room: latest });
            } catch (_) {}
          }, 2000);
        }
      };
    }

    return {
      mode: 'supabase',
      subscribe(roomCode, cb, onStatus) {
        listener = cb;
        statusListener = onStatus;
        activeRoomCode = normalizeRoomCode(roomCode);
        connectRealtime(activeRoomCode);
      },
      async createRoom({ roomCode, password, playerName, playerId }) {
        if (!password || String(password).trim().length < 1) {
          throw new Error('방 비밀번호를 입력해 주세요.');
        }
        const Engine = getEngine();
        const code = normalizeRoomCode(roomCode) || generateRoomCode();
        const p1 = (playerName || '').trim() || '플레이어 1';
        const gameState = Engine.createInitialState({ mode: 'online', p1Name: p1, p2Name: '대기 중...' });
        const row = {
          room_code: code,
          password_hash: hashRoomPassword(code, password),
          status: 'WAITING',
          version: 1,
          players: [{ slot: 0, playerId, name: p1, connected: true, lastSeen: Date.now() }, null],
          game_state: gameState,
        };
        let created = null;
        try {
          created = await restFetch(table, {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify(row),
          });
        } catch (err) {
          if (String(err.message).includes('(409)')) {
            throw new Error(`이미 사용 중인 방 코드(${code})입니다. 새 코드를 생성해 주세요.`);
          }
          throw err;
        }
        return { room: rowToRoom(created[0]), playerIndex: 0 };
      },
      async joinRoom({ roomCode, password, playerName, playerId }) {
        const code = normalizeRoomCode(roomCode);
        if (!code) throw new Error('참여할 방 코드를 입력해 주세요.');
        if (!password || String(password).trim().length < 1) {
          throw new Error('방 비밀번호를 입력해 주세요.');
        }
        const room = await getRoom(code);
        if (!room) throw new Error('존재하지 않는 방 코드입니다.');
        if (room.passwordHash !== hashRoomPassword(code, password)) {
          throw new Error('비밀번호가 일치하지 않습니다. 다시 확인해 주세요.');
        }
        const existingSlot = room.players.findIndex((p) => p && p.playerId === playerId);
        if (existingSlot !== -1) return { room, playerIndex: existingSlot };
        if (room.players[1]) throw new Error('이미 2명의 플레이어가 입장해 있는 방입니다.');

        const p2 = (playerName || '').trim() || '플레이어 2';
        room.players[1] = { slot: 1, playerId, name: p2, connected: true, lastSeen: Date.now() };
        room.gameState.players[1].name = p2;
        room.status = 'PLAYING';
        room.gameState.log.push({
          id: room.gameState.log.length + 1,
          age: room.gameState.age,
          turn: room.gameState.turnNumber,
          playerIndex: 1,
          type: 'phase',
          message: `${p2}님이 온라인 방에 입장했습니다! 대전을 시작합니다.`,
        });
        const updated = await restFetch(`${table}?room_code=eq.${encodeURIComponent(code)}&version=eq.${room.version}`, {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({
            status: room.status,
            version: room.version + 1,
            players: room.players,
            game_state: room.gameState,
          }),
        });
        if (!updated || !updated.length) throw new Error('방 상태가 변경되었습니다. 다시 시도해 주세요.');
        return { room: rowToRoom(updated[0]), playerIndex: 1 };
      },
      async rejoinRoom({ roomCode, playerId }) {
        const room = await getRoom(normalizeRoomCode(roomCode));
        if (!room) throw new Error('이전 방 정보를 찾을 수 없습니다.');
        const slotIdx = room.players.findIndex((p) => p && p.playerId === playerId);
        if (slotIdx === -1) throw new Error('해당 방에 참여한 플레이어 정보가 없습니다.');
        return { room, playerIndex: slotIdx };
      },
      async dispatchAction({ roomCode, playerId, payload }) {
        const Engine = getEngine();
        const code = normalizeRoomCode(roomCode);
        const room = await getRoom(code);
        if (!room) throw new Error('방을 찾을 수 없습니다.');
        if (room.status === 'WAITING') throw new Error('상대방이 입장할 때까지 기다려 주세요.');
        const slotIdx = room.players.findIndex((p) => p && p.playerId === playerId);
        if (slotIdx === -1) throw new Error('방 참가 권한이 없습니다.');
        if (Engine.getActorIndex(room.gameState) !== slotIdx) throw new Error('현재 상대방의 차례입니다.');

        const nextState = Engine.applyDispatchAction(room.gameState, payload);
        const nextStatus = nextState.phase === 'GAME_OVER' ? 'FINISHED' : 'PLAYING';
        const updated = await restFetch(`${table}?room_code=eq.${encodeURIComponent(code)}&version=eq.${room.version}`, {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({
            status: nextStatus,
            version: room.version + 1,
            game_state: nextState,
          }),
        });
        if (!updated || !updated.length) throw new Error('상태 충돌이 발생했습니다. 최신 상태를 다시 불러옵니다.');
        return { room: rowToRoom(updated[0]) };
      },
      async setConnected() {},
      disconnect() {
        closedByUser = true;
        activeRoomCode = null;
        if (reconnectTimer) clearTimeout(reconnectTimer);
        if (hbTimer) clearInterval(hbTimer);
        if (rtWs) rtWs.close();
      },
    };
  }

  function createClient(options = {}) {
    const cfg = resolveConfig(options);
    if (cfg.mode === 'websocket') return createWebSocketTransport(cfg.wsUrl);
    if (cfg.mode === 'supabase') return createSupabaseTransport(cfg);
    return createLocalBusTransport(options);
  }

  SWDuel.RoomSync = {
    sha256Hex,
    normalizeRoomCode,
    generateRoomCode,
    generatePlayerId,
    hashRoomPassword,
    getDefaultConfig,
    resolveConfig,
    saveRuntimeConfig,
    saveSession,
    loadSession,
    clearSession,
    createClient,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SWDuel.RoomSync;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
