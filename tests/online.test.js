/**
 * 세븐 원더스 듀얼 (7 Wonders Duel) 온라인 방/비밀번호/실시간 동기화 통합 테스트
 */
const assert = require('assert');
const crypto = require('crypto');

global.window = global;
require('../src/data/cards');
require('../src/data/wonders');
require('../src/data/tokens');
require('../src/data/layouts');
require('../src/engine/cost');
const Engine = require('../src/engine/engine');
const RoomSync = require('../src/network/roomSync');
require('../src/ui/icons');
require('../src/ui/cardArtworks');
require('../src/ui/render');
const { createDuelServer } = require('../server/ws-server');

async function testSha256AndLocalBus() {
  console.log('1. SHA-256 해시 및 local-bus 방 생성/비밀번호/턴제어/재합류 검증...');
  for (const sample of ['', '1234', '한글비밀번호!', 'swduel:ROOM99:pass']) {
    const got = RoomSync.sha256Hex(sample);
    const exp = crypto.createHash('sha256').update(sample, 'utf8').digest('hex');
    assert.strictEqual(got, exp, `SHA-256 불일치: ${sample}`);
  }

  const memoryStore = new Map();
  const c1 = RoomSync.createClient({ memoryStore });
  const c2 = RoomSync.createClient({ memoryStore });

  await assert.rejects(
    () => c1.createRoom({ roomCode: 'TEST01', password: '', playerName: 'P1', playerId: 'id_p1' }),
    /비밀번호/
  );

  const created = await c1.createRoom({
    roomCode: 'TEST01',
    password: 'secret',
    playerName: '알렉산더',
    playerId: 'id_p1',
  });
  assert.strictEqual(created.playerIndex, 0);
  assert.strictEqual(created.room.status, 'WAITING');
  assert.strictEqual(created.room.gameState.mode, 'online');

  await assert.rejects(
    () => c1.dispatchAction({ roomCode: 'TEST01', playerId: 'id_p1', payload: { kind: 'DRAFT_WONDER', wonderId: 'w_pyramids' } }),
    /대기|기다려/
  );

  await assert.rejects(
    () => c2.joinRoom({ roomCode: 'TEST01', password: 'wrong', playerName: '클레오파트라', playerId: 'id_p2' }),
    /비밀번호가 일치하지 않습니다/
  );

  const joined = await c2.joinRoom({
    roomCode: 'TEST01',
    password: 'secret',
    playerName: '클레오파트라',
    playerId: 'id_p2',
  });
  assert.strictEqual(joined.playerIndex, 1);
  assert.strictEqual(joined.room.status, 'PLAYING');

  const c3 = RoomSync.createClient({ memoryStore });
  await assert.rejects(
    () => c3.joinRoom({ roomCode: 'TEST01', password: 'secret', playerName: '제3자', playerId: 'id_p3' }),
    /2명의 플레이어/
  );

  // P2가 P1 차례에 행동 시도 시 차단
  await assert.rejects(
    () =>
      c2.dispatchAction({
        roomCode: 'TEST01',
        playerId: 'id_p2',
        payload: { kind: 'DRAFT_WONDER', wonderId: joined.room.gameState.draft.pool[0].id },
      }),
    /상대방의 차례/
  );

  // P1 정상 드래프트
  const afterDraft1 = await c1.dispatchAction({
    roomCode: 'TEST01',
    playerId: 'id_p1',
    payload: { kind: 'DRAFT_WONDER', wonderId: joined.room.gameState.draft.pool[0].id },
  });
  assert.strictEqual(afterDraft1.room.gameState.currentPlayer, 1);

  // 새로고침 가정 재합류
  const rejoined = await c2.rejoinRoom({ roomCode: 'TEST01', playerId: 'id_p2' });
  assert.strictEqual(rejoined.playerIndex, 1);
  assert.strictEqual(rejoined.room.version, afterDraft1.room.version);

  c1.disconnect();
  c2.disconnect();
  c3.disconnect();
}

async function testWebSocketServer() {
  console.log('2. Node WebSocket 서버(ws-server.js) 실시간 브로드캐스트 & 재접속 검증...');
  const server = createDuelServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const wsUrl = `ws://127.0.0.1:${port}/ws`;

  // 정적 config 오버라이드 확인
  const cfgRes = await fetch(`http://127.0.0.1:${port}/src/config/realtime.js`);
  const cfgBody = await cfgRes.text();
  assert(cfgBody.includes('"auto"'), '서버에서 /src/config/realtime.js 제공 시 wsUrl: "auto" 활성화');

  const p1Client = RoomSync.createClient({ wsUrl });
  const p2Client = RoomSync.createClient({ wsUrl });

  const p1Events = [];
  const p2Events = [];
  p1Client.subscribe('WSROOM', (ev) => p1Events.push(ev));
  p2Client.subscribe('WSROOM', (ev) => p2Events.push(ev));

  const created = await p1Client.createRoom({
    roomCode: 'WSROOM',
    password: 'pw123',
    playerName: '방장',
    playerId: 'ws_p1',
  });
  assert.strictEqual(created.room.status, 'WAITING');

  await assert.rejects(
    () => p2Client.joinRoom({ roomCode: 'WSROOM', password: 'bad', playerName: '도전자', playerId: 'ws_p2' }),
    /비밀번호가 일치하지 않습니다/
  );

  const joined = await p2Client.joinRoom({
    roomCode: 'WSROOM',
    password: 'pw123',
    playerName: '도전자',
    playerId: 'ws_p2',
  });
  assert.strictEqual(joined.room.status, 'PLAYING');

  // P1에게 P2 입장 브로드캐스트 도달 확인
  await new Promise((r) => setTimeout(r, 80));
  assert(p1Events.some((e) => e.room && e.room.status === 'PLAYING'), 'P1에게 실시간 입장 상태가 브로드캐스트되어야 함');

  // P1 첫 드래프트 -> P2에게 실시간 반영 확인
  const firstWonderId = joined.room.gameState.draft.pool[0].id;
  await p1Client.dispatchAction({
    roomCode: 'WSROOM',
    playerId: 'ws_p1',
    payload: { kind: 'DRAFT_WONDER', wonderId: firstWonderId },
  });
  await new Promise((r) => setTimeout(r, 80));
  const latestP2 = p2Events[p2Events.length - 1];
  assert.strictEqual(latestP2.room.gameState.currentPlayer, 1, 'P2 화면에 턴 변경이 실시간 반영되어야 함');

  // P2 연결 종료 후 새 클라이언트로 재합류(새로고침 시뮬레이션)
  p2Client.disconnect();
  await new Promise((r) => setTimeout(r, 80));
  const p1AfterDrop = p1Events[p1Events.length - 1];
  assert.strictEqual(p1AfterDrop.room.players[1].connected, false, '연결 끊김 상태가 상대에게 전파되어야 함');

  const p2RejoinClient = RoomSync.createClient({ wsUrl });
  p2RejoinClient.subscribe('WSROOM', (ev) => p2Events.push(ev));
  const rejoined = await p2RejoinClient.rejoinRoom({ roomCode: 'WSROOM', playerId: 'ws_p2' });
  assert.strictEqual(rejoined.playerIndex, 1);
  assert.strictEqual(rejoined.room.players[1].connected, true);
  assert.strictEqual(rejoined.room.gameState.currentPlayer, 1);

  p1Client.disconnect();
  p2RejoinClient.disconnect();
  await new Promise((resolve) => server.close(resolve));
}

function testOnlineUiRendering() {
  console.log('3. 온라인 로비 / 대기실 / 턴 잠금 UI 렌더링 검증...');
  const container = { innerHTML: '' };

  // 로비 화면 (로컬/온라인 선택 및 방 만들기/참여 UI)
  global.SWDuel.UI.renderApp(container, Engine.createInitialState({ mode: 'local' }), {
    showNewGameModal: true,
    newGameMode: 'online',
    onlineTab: 'create',
    createRoomCode: 'ABC123',
  });
  assert(container.innerHTML.includes('한 기기 2인 (로컬)'));
  assert(container.innerHTML.includes('방 만들기 / 입장 (온라인)'));
  assert(container.innerHTML.includes('ABC123'));

  // 대기실 모달
  const waitingState = Engine.createInitialState({ mode: 'online', p1Name: '방장', p2Name: '대기 중...' });
  global.SWDuel.UI.renderApp(container, waitingState, {
    showNewGameModal: false,
    onlineRoom: {
      roomCode: 'WAIT99',
      status: 'WAITING',
      players: [{ slot: 0, playerId: 'a', name: '방장', connected: true }, null],
      gameState: waitingState,
    },
    onlineSession: { roomCode: 'WAIT99', playerId: 'a', playerIndex: 0 },
  });
  assert(container.innerHTML.includes('WAIT99'));
  assert(container.innerHTML.includes('상대방의 입장을 기다리는 중'));

  // P2 시점에서 P1 차례일 때 대기 문구 노출 확인
  const playingState = Engine.createInitialState({ mode: 'online', skipDraft: true, p1Name: 'P1', p2Name: 'P2' });
  global.SWDuel.UI.renderApp(container, playingState, {
    showNewGameModal: false,
    onlineRoom: {
      roomCode: 'PLAY88',
      status: 'PLAYING',
      players: [
        { slot: 0, playerId: 'a', name: 'P1', connected: true },
        { slot: 1, playerId: 'b', name: 'P2', connected: true },
      ],
      gameState: playingState,
    },
    onlineSession: { roomCode: 'PLAY88', playerId: 'b', playerIndex: 1 },
  });
  assert(container.innerHTML.includes('나 (P2)'));
  assert(container.innerHTML.includes('상대방의 행동을 기다리는 중'));
}

(async () => {
  await testSha256AndLocalBus();
  await testWebSocketServer();
  testOnlineUiRendering();
  console.log('✅ 모든 온라인 방·비밀번호·실시간 동기화·UI 테스트 통과!');
})().catch((err) => {
  console.error('❌ 테스트 실패:', err);
  process.exit(1);
});
