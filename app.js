/**
 * 세븐 원더스 듀얼 (7 Wonders Duel) 애플리케이션 컨트롤러
 * - 로컬 2인 / 스마트 AI / 온라인(방 만들기·비밀번호 입장·실시간 동기화) 통합 관리
 */
(function () {
  const { Engine, AI, UI, RoomSync, Cards } = window.SWDuel;

  const rootEl = document.getElementById('app');

  let gameState = Engine.createInitialState({ mode: 'local' });
  let roomClient = null;
  let aiTimer = null;
  let copyTimer = null;
  let previewEl = null;
  let activePreviewChip = null;
  let touchLockedChip = null;
  let lastPointerType = 'mouse';

  const uiState = {
    selectedSlot: null,
    showNewGameModal: true,
    newGameMode: 'local',
    showRulesModal: false,
    showDiscardModal: false,
    onlineTab: 'create',
    onlineName: '',
    createRoomCode: RoomSync ? RoomSync.generateRoomCode() : '',
    joinRoomCode: '',
    onlinePassword: '',
    onlineError: '',
    onlineBusy: false,
    onlineRoom: null,
    onlineSession: null,
    connectionStatus: 'connected',
    copyNotice: '',
    showSyncConfig: false,
    cfgWsUrl: null,
    cfgSupaUrl: null,
    cfgSupaKey: null,
  };

  function ensurePreviewPortal() {
    if (previewEl && previewEl.isConnected) return previewEl;
    previewEl = document.createElement('div');
    previewEl.id = 'city-card-preview';
    previewEl.className = 'city-card-preview';
    previewEl.setAttribute('role', 'tooltip');
    previewEl.setAttribute('aria-hidden', 'true');
    document.body.appendChild(previewEl);
    return previewEl;
  }

  function positionCardPreview(chipEl) {
    if (!previewEl || !chipEl) return;
    const chipRect = chipEl.getBoundingClientRect();
    const width = previewEl.offsetWidth || 184;
    const height = previewEl.offsetHeight || 340;
    const pos = UI.computePreviewPosition(
      chipRect,
      { width, height },
      { width: window.innerWidth, height: window.innerHeight }
    );
    previewEl.style.left = `${pos.left}px`;
    previewEl.style.top = `${pos.top}px`;
    previewEl.dataset.placement = pos.placement;
  }

  function showCardPreview(chipEl) {
    if (!chipEl || !Cards || !Cards.CARDS_BY_ID) return;
    const cardId = chipEl.dataset.cardId;
    const card = cardId ? Cards.CARDS_BY_ID[cardId] : null;
    if (!card) return;

    const portal = ensurePreviewPortal();
    activePreviewChip = chipEl;
    portal.innerHTML = UI.renderCityCardPreviewHtml(card);
    portal.setAttribute('aria-hidden', 'false');
    portal.classList.remove('is-visible');
    portal.style.display = 'block';
    positionCardPreview(chipEl);

    // 다음 프레임에서 visible 클래스를 적용해 페이드인/스케일 전환 실행
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        if (activePreviewChip === chipEl && previewEl) {
          previewEl.classList.add('is-visible');
        }
      });
    } else {
      portal.classList.add('is-visible');
    }
  }

  function hideCardPreview() {
    activePreviewChip = null;
    touchLockedChip = null;
    if (!previewEl) return;
    previewEl.classList.remove('is-visible');
    previewEl.setAttribute('aria-hidden', 'true');
  }

  function render() {
    hideCardPreview();
    UI.renderApp(rootEl, gameState, uiState);
    scheduleAIIfNeeded();
  }

  function showCopyNotice(msg) {
    uiState.copyNotice = msg;
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      uiState.copyNotice = '';
      render();
    }, 2000);
    render();
  }

  async function copyText(text) {
    if (!text) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showCopyNotice('방 코드가 복사되었습니다!');
        return;
      }
    } catch (_) {}
    showCopyNotice(`방 코드: ${text}`);
  }

  function teardownOnlineClient() {
    if (roomClient) {
      if (uiState.onlineSession) {
        roomClient
          .setConnected({
            roomCode: uiState.onlineSession.roomCode,
            playerId: uiState.onlineSession.playerId,
            connected: false,
          })
          .catch(() => {});
      }
      roomClient.disconnect();
      roomClient = null;
    }
    if (RoomSync) RoomSync.clearSession();
    uiState.onlineRoom = null;
    uiState.onlineSession = null;
    uiState.connectionStatus = 'connected';
    uiState.onlineBusy = false;
  }

  function handleRoomEvent(event) {
    if (!event) return;
    if (event.type === 'ROOM_STATE' && event.room) {
      const prevVersion = uiState.onlineRoom ? uiState.onlineRoom.version : 0;
      if (uiState.onlineRoom && event.room.roomCode === uiState.onlineRoom.roomCode && event.room.version < prevVersion) {
        return;
      }
      if (!uiState.onlineRoom || event.room.version !== prevVersion) {
        uiState.selectedSlot = null;
      }
      uiState.onlineRoom = event.room;
      gameState = event.room.gameState;
      uiState.onlineError = '';
      render();
    } else if (event.type === 'ERROR') {
      uiState.onlineError = event.message || '실시간 동기화 중 오류가 발생했습니다.';
      render();
    }
  }

  function handleConnectionStatus(status) {
    uiState.connectionStatus = status;
    render();
  }

  function applyJoinedRoom(room, playerIndex, playerId, playerName) {
    const session = {
      roomCode: room.roomCode,
      playerId,
      playerIndex,
      playerName,
    };
    if (RoomSync) RoomSync.saveSession(session);
    uiState.onlineSession = session;
    uiState.onlineRoom = room;
    gameState = room.gameState;
    uiState.selectedSlot = null;
    uiState.showNewGameModal = false;
    uiState.onlineError = '';
    uiState.onlinePassword = '';
    uiState.connectionStatus = 'connected';
  }

  async function handleCreateOnlineRoom() {
    if (!RoomSync || uiState.onlineBusy) return;
    const code = RoomSync.normalizeRoomCode(uiState.createRoomCode) || RoomSync.generateRoomCode();
    const password = uiState.onlinePassword || '';
    const playerName = (uiState.onlineName || '').trim() || '플레이어 1';
    const playerId = RoomSync.generatePlayerId();

    uiState.createRoomCode = code;
    uiState.onlineBusy = true;
    uiState.onlineError = '';
    render();

    teardownOnlineClient();
    const client = RoomSync.createClient();
    roomClient = client;
    client.subscribe(code, handleRoomEvent, handleConnectionStatus);

    try {
      const { room, playerIndex } = await client.createRoom({
        roomCode: code,
        password,
        playerName,
        playerId,
      });
      applyJoinedRoom(room, playerIndex, playerId, playerName);
    } catch (err) {
      if (roomClient === client) {
        client.disconnect();
        roomClient = null;
      }
      uiState.onlineError = err.message || '방 생성에 실패했습니다.';
    } finally {
      uiState.onlineBusy = false;
      render();
    }
  }

  async function handleJoinOnlineRoom() {
    if (!RoomSync || uiState.onlineBusy) return;
    const code = RoomSync.normalizeRoomCode(uiState.joinRoomCode);
    const password = uiState.onlinePassword || '';
    const playerName = (uiState.onlineName || '').trim() || '플레이어 2';
    const playerId = RoomSync.generatePlayerId();

    uiState.joinRoomCode = code;
    uiState.onlineBusy = true;
    uiState.onlineError = '';
    render();

    teardownOnlineClient();
    const client = RoomSync.createClient();
    roomClient = client;
    if (code) client.subscribe(code, handleRoomEvent, handleConnectionStatus);

    try {
      const { room, playerIndex } = await client.joinRoom({
        roomCode: code,
        password,
        playerName,
        playerId,
      });
      applyJoinedRoom(room, playerIndex, playerId, playerName);
    } catch (err) {
      if (roomClient === client) {
        client.disconnect();
        roomClient = null;
      }
      uiState.onlineError = err.message || '방 입장에 실패했습니다.';
    } finally {
      uiState.onlineBusy = false;
      render();
    }
  }

  async function attemptRejoinSavedSession() {
    if (!RoomSync) return;
    const saved = RoomSync.loadSession();
    if (!saved || !saved.roomCode || !saved.playerId) return;

    uiState.newGameMode = 'online';
    uiState.onlineBusy = true;
    uiState.onlineError = '';
    render();

    const client = RoomSync.createClient();
    roomClient = client;
    client.subscribe(saved.roomCode, handleRoomEvent, handleConnectionStatus);

    try {
      const { room, playerIndex } = await client.rejoinRoom({
        roomCode: saved.roomCode,
        playerId: saved.playerId,
      });
      applyJoinedRoom(room, playerIndex, saved.playerId, saved.playerName || '');
    } catch (err) {
      if (roomClient === client) {
        client.disconnect();
        roomClient = null;
      }
      RoomSync.clearSession();
      uiState.onlineRoom = null;
      uiState.onlineSession = null;
      uiState.showNewGameModal = true;
      uiState.newGameMode = 'online';
      uiState.onlineTab = 'join';
      uiState.joinRoomCode = saved.roomCode;
      uiState.onlineError = `이전 방(${saved.roomCode})에 자동 재합류하지 못했습니다: ${err.message}`;
    } finally {
      uiState.onlineBusy = false;
      render();
    }
  }

  async function executeGameAction(payload) {
    if (!gameState || gameState.phase === 'GAME_OVER') return;

    if (gameState.mode === 'online') {
      if (!roomClient || !uiState.onlineSession || uiState.onlineBusy) return;
      if (uiState.onlineRoom && uiState.onlineRoom.status === 'WAITING') {
        uiState.onlineError = '상대방이 입장할 때까지 기다려 주세요.';
        render();
        return;
      }
      const actorIdx = Engine.getActorIndex(gameState);
      if (actorIdx !== uiState.onlineSession.playerIndex) {
        uiState.onlineError = '현재 상대방의 차례입니다.';
        render();
        return;
      }

      uiState.onlineBusy = true;
      uiState.onlineError = '';
      try {
        const { room } = await roomClient.dispatchAction({
          roomCode: uiState.onlineSession.roomCode,
          playerId: uiState.onlineSession.playerId,
          payload,
        });
        if (room) {
          uiState.onlineRoom = room;
          gameState = room.gameState;
          uiState.selectedSlot = null;
        }
      } catch (err) {
        uiState.onlineError = err.message || '행동 처리에 실패했습니다.';
      } finally {
        uiState.onlineBusy = false;
        render();
      }
      return;
    }

    gameState = Engine.applyDispatchAction(gameState, payload);
    uiState.selectedSlot = null;
    render();
  }

  function scheduleAIIfNeeded() {
    if (aiTimer) {
      clearTimeout(aiTimer);
      aiTimer = null;
    }
    if (!gameState || uiState.showNewGameModal || gameState.phase === 'GAME_OVER') return;
    if (gameState.mode === 'online') return;

    const actorIndex = Engine.getActorIndex(gameState);
    const actor = gameState.players[actorIndex];
    if (!actor || !actor.isAI) return;

    aiTimer = setTimeout(() => {
      aiTimer = null;
      if (!gameState || gameState.phase === 'GAME_OVER') return;

      if (gameState.phase === 'WONDER_DRAFT') {
        const wonderId = AI.chooseDraftWonder(gameState);
        gameState = Engine.draftWonder(gameState, wonderId);
      } else if (gameState.phase === 'CHOOSE_STARTER') {
        const starter = AI.chooseAgeStarter(gameState);
        gameState = Engine.chooseAgeStarter(gameState, starter);
      } else if (gameState.pendingAction) {
        const choice = AI.choosePendingAction(gameState);
        gameState = Engine.resolvePendingChoice(gameState, choice);
      } else if (gameState.phase === 'PLAYING') {
        const action = AI.chooseTurnAction(gameState);
        gameState = Engine.applyPlayerAction(gameState, action);
      }

      uiState.selectedSlot = null;
      render();
    }, 450);
  }

  function handleInput(e) {
    const field = e.target && e.target.dataset && e.target.dataset.field;
    if (!field) return;
    const val = e.target.value;

    switch (field) {
      case 'online-name':
        uiState.onlineName = val;
        break;
      case 'create-room-code':
        uiState.createRoomCode = RoomSync ? RoomSync.normalizeRoomCode(val) : val.toUpperCase();
        e.target.value = uiState.createRoomCode;
        break;
      case 'join-room-code':
        uiState.joinRoomCode = RoomSync ? RoomSync.normalizeRoomCode(val) : val.toUpperCase();
        e.target.value = uiState.joinRoomCode;
        break;
      case 'online-password':
        uiState.onlinePassword = val;
        break;
      case 'cfg-ws-url':
        uiState.cfgWsUrl = val;
        break;
      case 'cfg-supa-url':
        uiState.cfgSupaUrl = val;
        break;
      case 'cfg-supa-key':
        uiState.cfgSupaKey = val;
        break;
      default:
        break;
    }
  }

  function handleKeyDown(e) {
    if (e.key !== 'Enter') return;
    const field = e.target && e.target.dataset && e.target.dataset.field;
    if (!field) return;
    if (field === 'online-name' || field === 'create-room-code' || field === 'join-room-code' || field === 'online-password') {
      e.preventDefault();
      if (uiState.onlineTab === 'join') handleJoinOnlineRoom();
      else handleCreateOnlineRoom();
    }
  }

  function handleClick(e) {
    const slotEl = e.target.closest('[data-slot].is-clickable');
    if (slotEl) {
      const slotIndex = Number(slotEl.dataset.slot);
      uiState.selectedSlot = uiState.selectedSlot === slotIndex ? null : slotIndex;
      render();
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl || actionEl.disabled) return;
    const action = actionEl.dataset.action;

    switch (action) {
      case 'set-mode':
        uiState.newGameMode = actionEl.dataset.mode;
        uiState.onlineError = '';
        render();
        break;

      case 'set-online-tab':
        uiState.onlineTab = actionEl.dataset.tab === 'join' ? 'join' : 'create';
        uiState.onlineError = '';
        render();
        break;

      case 'regen-room-code':
        if (RoomSync) uiState.createRoomCode = RoomSync.generateRoomCode();
        uiState.onlineError = '';
        render();
        break;

      case 'copy-create-code':
        copyText(uiState.createRoomCode);
        break;

      case 'copy-active-code':
        if (uiState.onlineRoom) copyText(uiState.onlineRoom.roomCode);
        break;

      case 'create-online-room':
        handleCreateOnlineRoom();
        break;

      case 'join-online-room':
        handleJoinOnlineRoom();
        break;

      case 'leave-online-room':
        teardownOnlineClient();
        gameState = Engine.createInitialState({ mode: 'local' });
        uiState.selectedSlot = null;
        uiState.onlineError = '';
        uiState.showNewGameModal = true;
        uiState.newGameMode = 'online';
        render();
        break;

      case 'toggle-sync-config':
        uiState.showSyncConfig = !uiState.showSyncConfig;
        render();
        break;

      case 'save-sync-config':
        if (RoomSync) {
          const cur = RoomSync.resolveConfig();
          const defaults = RoomSync.getDefaultConfig ? RoomSync.getDefaultConfig() : {};
          const nextWsUrl = (uiState.cfgWsUrl !== null ? uiState.cfgWsUrl : cur.wsUrl || '').trim();
          const nextSupaUrl = (uiState.cfgSupaUrl !== null ? uiState.cfgSupaUrl : cur.supabaseUrl || '').trim();
          const nextSupaKey = (uiState.cfgSupaKey !== null ? uiState.cfgSupaKey : cur.supabaseAnonKey || '').trim();

          const customCfg = {};
          if (nextWsUrl && nextWsUrl !== (defaults.wsUrl || '')) customCfg.wsUrl = nextWsUrl;
          if (nextSupaUrl && nextSupaUrl !== (defaults.supabaseUrl || '')) customCfg.supabaseUrl = nextSupaUrl;
          if (nextSupaKey && nextSupaKey !== (defaults.supabaseAnonKey || '')) customCfg.supabaseAnonKey = nextSupaKey;
          RoomSync.saveRuntimeConfig(customCfg);
        }
        uiState.cfgWsUrl = null;
        uiState.cfgSupaUrl = null;
        uiState.cfgSupaKey = null;
        uiState.showSyncConfig = false;
        uiState.onlineError = '';
        render();
        break;

      case 'clear-sync-config':
        if (RoomSync) RoomSync.saveRuntimeConfig({});
        uiState.cfgWsUrl = null;
        uiState.cfgSupaUrl = null;
        uiState.cfgSupaKey = null;
        uiState.onlineError = '';
        render();
        break;

      case 'start-new-game':
        teardownOnlineClient();
        gameState = Engine.createInitialState({ mode: uiState.newGameMode });
        uiState.selectedSlot = null;
        uiState.showNewGameModal = false;
        render();
        break;

      case 'open-new-game':
        uiState.showNewGameModal = true;
        render();
        break;

      case 'close-new-game':
        uiState.showNewGameModal = false;
        render();
        break;

      case 'open-rules':
        uiState.showRulesModal = true;
        render();
        break;

      case 'close-rules':
        uiState.showRulesModal = false;
        render();
        break;

      case 'view-discard':
        uiState.showDiscardModal = true;
        render();
        break;

      case 'close-discard':
        uiState.showDiscardModal = false;
        render();
        break;

      case 'draft-wonder': {
        const wonderId = actionEl.dataset.wonder;
        executeGameAction({ kind: 'DRAFT_WONDER', wonderId });
        break;
      }

      case 'choose-starter': {
        const starterIndex = Number(actionEl.dataset.starter);
        executeGameAction({ kind: 'CHOOSE_STARTER', starterIndex });
        break;
      }

      case 'build-card': {
        const slotIndex = Number(actionEl.dataset.slot);
        executeGameAction({ kind: 'TURN_ACTION', action: { type: 'BUILD', slotIndex } });
        break;
      }

      case 'discard-card': {
        const slotIndex = Number(actionEl.dataset.slot);
        executeGameAction({ kind: 'TURN_ACTION', action: { type: 'DISCARD', slotIndex } });
        break;
      }

      case 'build-wonder': {
        const slotIndex = Number(actionEl.dataset.slot);
        const wonderId = actionEl.dataset.wonder;
        executeGameAction({ kind: 'TURN_ACTION', action: { type: 'WONDER', slotIndex, wonderId } });
        break;
      }

      case 'cancel-select':
        uiState.selectedSlot = null;
        render();
        break;

      case 'pick-token':
        executeGameAction({ kind: 'PENDING_CHOICE', choice: { tokenId: actionEl.dataset.token } });
        break;

      case 'destroy-card':
        executeGameAction({ kind: 'PENDING_CHOICE', choice: { cardId: actionEl.dataset.card } });
        break;

      case 'build-discard':
        executeGameAction({ kind: 'PENDING_CHOICE', choice: { cardId: actionEl.dataset.card } });
        break;

      default:
        break;
    }
  }

  rootEl.addEventListener('click', handleClick);
  rootEl.addEventListener('input', handleInput);
  rootEl.addEventListener('keydown', handleKeyDown);

  rootEl.addEventListener(
    'pointerdown',
    (e) => {
      lastPointerType = e.pointerType || 'mouse';
    },
    true
  );

  rootEl.addEventListener(
    'mouseenter',
    (e) => {
      const target = e.target;
      if (!(target instanceof Element) || !target.classList.contains('city-chip')) return;
      if (lastPointerType === 'touch') return;
      touchLockedChip = null;
      showCardPreview(target);
    },
    true
  );

  rootEl.addEventListener(
    'mouseleave',
    (e) => {
      const target = e.target;
      if (!(target instanceof Element) || !target.classList.contains('city-chip')) return;
      if (touchLockedChip === target) return;
      if (activePreviewChip === target) hideCardPreview();
    },
    true
  );

  rootEl.addEventListener('focusin', (e) => {
    const chip = e.target && e.target.closest ? e.target.closest('.city-chip') : null;
    if (!chip) return;
    showCardPreview(chip);
  });

  rootEl.addEventListener('focusout', (e) => {
    const chip = e.target && e.target.closest ? e.target.closest('.city-chip') : null;
    if (!chip) return;
    if (touchLockedChip === chip) return;
    if (activePreviewChip === chip) hideCardPreview();
  });

  document.addEventListener('click', (e) => {
    const chip = e.target && e.target.closest ? e.target.closest('.city-chip') : null;
    if (chip) {
      if (lastPointerType === 'touch') {
        if (touchLockedChip === chip) {
          hideCardPreview();
        } else {
          touchLockedChip = chip;
          showCardPreview(chip);
        }
      }
      return;
    }
    if (touchLockedChip || activePreviewChip) {
      hideCardPreview();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activePreviewChip) {
      hideCardPreview();
    }
  });

  window.addEventListener('scroll', () => {
    if (activePreviewChip) hideCardPreview();
  }, true);

  window.addEventListener('resize', () => {
    if (activePreviewChip && activePreviewChip.isConnected) {
      positionCardPreview(activePreviewChip);
    } else if (activePreviewChip) {
      hideCardPreview();
    }
  });

  window.addEventListener('pagehide', () => {
    if (roomClient && uiState.onlineSession) {
      roomClient
        .setConnected({
          roomCode: uiState.onlineSession.roomCode,
          playerId: uiState.onlineSession.playerId,
          connected: false,
        })
        .catch(() => {});
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && roomClient && uiState.onlineSession) {
      roomClient
        .setConnected({
          roomCode: uiState.onlineSession.roomCode,
          playerId: uiState.onlineSession.playerId,
          connected: true,
        })
        .catch(() => {});
    }
  });

  try {
    const params = new URLSearchParams(window.location.search);
    const inviteRoom = params.get('room');
    if (inviteRoom && RoomSync) {
      uiState.newGameMode = 'online';
      uiState.onlineTab = 'join';
      uiState.joinRoomCode = RoomSync.normalizeRoomCode(inviteRoom);
    }
  } catch (_) {}

  render();
  attemptRejoinSavedSession();
})();
