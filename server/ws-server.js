/**
 * 세븐 원더스 듀얼 (7 Wonders Duel) 무의존성 Node.js HTTP + WebSocket(RFC 6455) 방 서버
 * - 실행: node server/ws-server.js (기본 포트 8080, 환경변수 PORT / HOST 지원)
 * - 정적 웹 앱 제공 + 실시간 방 생성/비밀번호 검증/턴 동기화/재접속 처리
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const Engine = require('../src/engine/engine');
const RoomSync = require('../src/network/roomSync');

const ROOT_DIR = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '0.0.0.0';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const rooms = new Map(); // roomCode -> room object
const roomSockets = new Map(); // roomCode -> Set<wsClient>

/* ============================================================
   RFC 6455 WebSocket 프레임 인코딩 / 디코딩
   ============================================================ */
function encodeWsFrame(text) {
  const payload = Buffer.from(text, 'utf8');
  const len = payload.length;
  let header = null;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x81;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

function sendJson(client, obj) {
  if (!client || client.closed || !client.socket.writable) return;
  client.socket.write(encodeWsFrame(JSON.stringify(obj)));
}

function broadcastRoom(roomCode, obj) {
  const set = roomSockets.get(roomCode);
  if (!set) return;
  for (const client of set) {
    sendJson(client, obj);
  }
}

function attachSocketToRoom(client, roomCode, playerIndex) {
  if (client.roomCode && client.roomCode !== roomCode) {
    detachSocket(client);
  }
  client.roomCode = roomCode;
  client.playerIndex = playerIndex;
  if (!roomSockets.has(roomCode)) roomSockets.set(roomCode, new Set());
  roomSockets.get(roomCode).add(client);
}

function detachSocket(client) {
  const code = client.roomCode;
  if (!code) return;
  const set = roomSockets.get(code);
  if (set) {
    set.delete(client);
    if (set.size === 0) roomSockets.delete(code);
  }
  const room = rooms.get(code);
  if (room && client.playerIndex !== null && client.playerIndex !== undefined) {
    const slot = room.players[client.playerIndex];
    if (slot) {
      slot.connected = false;
      slot.lastSeen = Date.now();
      broadcastRoom(code, { type: 'ROOM_STATE', room });
    }
  }
  client.roomCode = null;
  client.playerIndex = null;
}

function handleWsMessage(client, rawText) {
  let msg = null;
  try {
    msg = JSON.parse(rawText);
  } catch (_) {
    sendJson(client, { type: 'ERROR', message: '잘못된 JSON 메시지입니다.' });
    return;
  }

  const reqId = msg.requestId;
  const fail = (message) => sendJson(client, { type: 'ERROR', requestId: reqId, message });

  try {
    if (msg.type === 'CREATE_ROOM') {
      const code = RoomSync.normalizeRoomCode(msg.roomCode) || RoomSync.generateRoomCode();
      if (!msg.passwordHash) return fail('비밀번호가 필요합니다.');
      if (rooms.has(code)) return fail(`이미 사용 중인 방 코드(${code})입니다.`);

      const p1 = String(msg.playerName || '').trim() || '플레이어 1';
      const playerId = msg.playerId || RoomSync.generatePlayerId();
      const gameState = Engine.createInitialState({ mode: 'online', p1Name: p1, p2Name: '대기 중...' });
      const room = {
        roomCode: code,
        passwordHash: msg.passwordHash,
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
      rooms.set(code, room);
      attachSocketToRoom(client, code, 0);
      sendJson(client, { type: 'ROOM_STATE', requestId: reqId, room, playerIndex: 0 });
      return;
    }

    if (msg.type === 'JOIN_ROOM') {
      const code = RoomSync.normalizeRoomCode(msg.roomCode);
      const room = rooms.get(code);
      if (!room) return fail('존재하지 않는 방 코드입니다.');
      if (room.passwordHash !== msg.passwordHash) {
        return fail('비밀번호가 일치하지 않습니다. 다시 확인해 주세요.');
      }

      const playerId = msg.playerId || RoomSync.generatePlayerId();
      const existingSlot = room.players.findIndex((p) => p && p.playerId === playerId);
      if (existingSlot !== -1) {
        room.players[existingSlot].connected = true;
        room.players[existingSlot].lastSeen = Date.now();
        attachSocketToRoom(client, code, existingSlot);
        sendJson(client, { type: 'ROOM_STATE', requestId: reqId, room, playerIndex: existingSlot });
        broadcastRoom(code, { type: 'ROOM_STATE', room });
        return;
      }

      if (room.players[1]) return fail('이미 2명의 플레이어가 입장해 있는 방입니다.');

      const p2 = String(msg.playerName || '').trim() || '플레이어 2';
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
      attachSocketToRoom(client, code, 1);
      sendJson(client, { type: 'ROOM_STATE', requestId: reqId, room, playerIndex: 1 });
      broadcastRoom(code, { type: 'ROOM_STATE', room });
      return;
    }

    if (msg.type === 'REJOIN_ROOM') {
      const code = RoomSync.normalizeRoomCode(msg.roomCode);
      const room = rooms.get(code);
      if (!room) return fail('이전 방 정보를 찾을 수 없습니다.');
      const slotIdx = room.players.findIndex((p) => p && p.playerId === msg.playerId);
      if (slotIdx === -1) return fail('해당 방에 참여한 플레이어 정보가 없습니다.');

      room.players[slotIdx].connected = true;
      room.players[slotIdx].lastSeen = Date.now();
      room.updatedAt = Date.now();
      attachSocketToRoom(client, code, slotIdx);
      sendJson(client, { type: 'ROOM_STATE', requestId: reqId, room, playerIndex: slotIdx });
      broadcastRoom(code, { type: 'ROOM_STATE', room });
      return;
    }

    if (msg.type === 'PLAYER_ACTION') {
      const code = RoomSync.normalizeRoomCode(msg.roomCode);
      const room = rooms.get(code);
      if (!room) return fail('방을 찾을 수 없습니다.');
      if (room.status === 'WAITING') return fail('상대방이 입장할 때까지 기다려 주세요.');
      const slotIdx = room.players.findIndex((p) => p && p.playerId === msg.playerId);
      if (slotIdx === -1) return fail('방 참가 권한이 없습니다.');
      if (Engine.getActorIndex(room.gameState) !== slotIdx) {
        return fail('현재 상대방의 차례입니다.');
      }

      const nextState = Engine.applyDispatchAction(room.gameState, msg.payload);
      room.gameState = nextState;
      room.status = nextState.phase === 'GAME_OVER' ? 'FINISHED' : 'PLAYING';
      room.version += 1;
      room.updatedAt = Date.now();
      room.players[slotIdx].lastSeen = Date.now();
      sendJson(client, { type: 'ROOM_STATE', requestId: reqId, room });
      broadcastRoom(code, { type: 'ROOM_STATE', room });
      return;
    }

    fail(`지원하지 않는 메시지 타입입니다: ${msg.type}`);
  } catch (err) {
    fail(err.message || '서버 처리 중 오류가 발생했습니다.');
  }
}

/* ============================================================
   HTTP 정적 파일 서빙 + WebSocket 업그레이드 핸들러
   ============================================================ */
function createDuelServer() {
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    if (cleanUrl === '/src/config/realtime.js') {
      res.writeHead(200, { 'Content-Type': MIME_TYPES['.js'] });
      res.end('window.SWDUEL_REALTIME_CONFIG = { wsUrl: "auto", supabaseUrl: "", supabaseAnonKey: "", supabaseTable: "duel_rooms" };\n');
      return;
    }

    let relPath = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
    const absPath = path.resolve(ROOT_DIR, relPath);
    if (absPath !== ROOT_DIR && !absPath.startsWith(ROOT_DIR + path.sep)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.readFile(absPath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const ext = path.extname(absPath);
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(data);
    });
  });

  server.on('upgrade', (req, socket) => {
    const key = req.headers['sec-websocket-key'];
    if (!key) {
      socket.destroy();
      return;
    }
    const accept = crypto
      .createHash('sha1')
      .update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11')
      .digest('base64');

    socket.write(
      'HTTP/1.1 101 Switching Protocols\r\n' +
        'Upgrade: websocket\r\n' +
        'Connection: Upgrade\r\n' +
        `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
    );

    const client = { socket, roomCode: null, playerIndex: null, closed: false };
    let buffer = Buffer.alloc(0);

    socket.on('data', (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      while (buffer.length >= 2) {
        const first = buffer[0];
        const second = buffer[1];
        const opcode = first & 0x0f;
        const masked = (second & 0x80) !== 0;
        let payloadLen = second & 0x7f;
        let offset = 2;

        if (payloadLen === 126) {
          if (buffer.length < 4) return;
          payloadLen = buffer.readUInt16BE(2);
          offset = 4;
        } else if (payloadLen === 127) {
          if (buffer.length < 10) return;
          payloadLen = Number(buffer.readBigUInt64BE(2));
          offset = 10;
        }

        const maskLen = masked ? 4 : 0;
        if (buffer.length < offset + maskLen + payloadLen) return;

        const maskKey = masked ? buffer.subarray(offset, offset + 4) : null;
        const rawPayload = buffer.subarray(offset + maskLen, offset + maskLen + payloadLen);
        buffer = buffer.subarray(offset + maskLen + payloadLen);

        if (masked && maskKey) {
          for (let i = 0; i < rawPayload.length; i++) {
            rawPayload[i] ^= maskKey[i % 4];
          }
        }

        if (opcode === 0x8) {
          client.closed = true;
          detachSocket(client);
          socket.end();
          return;
        }
        if (opcode === 0x9) {
          // Ping -> Pong
          const pong = Buffer.concat([Buffer.from([0x8a, rawPayload.length]), rawPayload]);
          socket.write(pong);
          continue;
        }
        if (opcode === 0x1) {
          handleWsMessage(client, rawPayload.toString('utf8'));
        }
      }
    });

    socket.on('close', () => {
      client.closed = true;
      detachSocket(client);
    });
    socket.on('error', () => {
      client.closed = true;
      detachSocket(client);
    });
  });

  return server;
}

if (require.main === module) {
  const server = createDuelServer();
  server.listen(PORT, HOST, () => {
    console.log(`🏛️  세븐 원더스 듀얼 온라인 서버 실행 중: http://localhost:${PORT}`);
    console.log(`   WebSocket 엔드포인트: ws://localhost:${PORT}/ws`);
  });
}

module.exports = { createDuelServer, rooms };
