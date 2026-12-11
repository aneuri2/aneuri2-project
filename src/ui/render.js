/**
 * 세븐 원더스 듀얼 (7 Wonders Duel) BGA 스타일 UI 렌더러
 * - CardArtworks 및 Icons SVG 모듈을 사용하여 실물 카드(2:3.1) 및 불가사의(1.55:1) 렌더링
 * - 로컬 2인 / AI 대전 / 온라인(방 만들기·비밀번호 입장·실시간 동기화) 로비 및 인게임 UI
 */
(function (root) {
  const SWDuel = (root.SWDuel = root.SWDuel || {});

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getOnlineViewerIndex(state, uiState) {
    if (!state || state.mode !== 'online') return null;
    if (uiState && uiState.onlineSession && typeof uiState.onlineSession.playerIndex === 'number') {
      return uiState.onlineSession.playerIndex;
    }
    return 0;
  }

  function isViewerTurn(state, uiState) {
    const { Engine } = SWDuel;
    if (!state || state.phase === 'GAME_OVER') return false;
    const actorIdx = Engine.getActorIndex(state);
    if (state.mode === 'online') {
      const room = uiState && uiState.onlineRoom;
      if (room && room.status === 'WAITING') return false;
      const viewerIdx = getOnlineViewerIndex(state, uiState);
      return actorIdx === viewerIdx;
    }
    const actor = state.players[actorIdx];
    return !actor.isAI;
  }

  function renderPyramid(state, uiState) {
    const { Engine, Cost, CardArtworks } = SWDuel;
    if (state.phase === 'WONDER_DRAFT') {
      return '<div class="pyramid-placeholder">불가사의 드래프트가 완료되면 피라미드가 배치됩니다.</div>';
    }

    const availableSet = new Set(Engine.getAvailableSlots(state).map((s) => s.slotIndex));
    const pIdx = state.currentPlayer;
    const activePlayer = state.players[pIdx];
    const oppPlayer = state.players[1 - pIdx];
    const canAct = state.phase === 'PLAYING' && !state.pendingAction && isViewerTurn(state, uiState);
    const isOnline = state.mode === 'online';
    const costPlayer = isOnline ? state.players[getOnlineViewerIndex(state, uiState)] : activePlayer;
    const costOpp = isOnline ? state.players[1 - getOnlineViewerIndex(state, uiState)] : oppPlayer;

    const maxRow = Math.max(...state.pyramid.map((s) => s.row));
    const maxCol = Math.max(...state.pyramid.map((s) => s.col));
    const minCol = Math.min(...state.pyramid.map((s) => s.col));
    const spanCols = maxCol - minCol + 2;
    const rowDivisor = state.age === 3 ? maxRow + 2.95 : maxRow + 2.15;
    const widthUnits = state.age === 3 ? 1.84 : 1.88;

    const cardsHtml = state.pyramid
      .map((slot) => {
        if (slot.removed) return '';
        const isOpen = availableSet.has(slot.slotIndex);
        const isSelected = uiState.selectedSlot === slot.slotIndex;
        const leftPct = ((slot.col - minCol) / spanCols) * 100;
        const widthPct = (widthUnits / spanCols) * 100;
        const topPct = (slot.row / rowDivisor) * 100;
        const zOrder = 10 + slot.row * 2;
        const posStyle = `left:${leftPct.toFixed(3)}%; top:${topPct.toFixed(3)}%; width:${widthPct.toFixed(3)}%; z-index:${isSelected ? 60 : zOrder};`;

        if (!slot.faceUp) {
          const backType = slot.card.isGuild ? 'guild' : `age${state.age}`;
          return `
            <div class="pyr-slot card-back back-${backType}" style="${posStyle}">
              ${CardArtworks.renderCardBackSvg(state.age, slot.card.isGuild)}
            </div>
          `;
        }

        const card = slot.card;
        const costInfo = isOpen ? Cost.calculateCardCost(costPlayer, costOpp, card) : null;

        return CardArtworks.renderBuildingCardHtml(card, {
          isOpen,
          isBlocked: !isOpen,
          isSelected,
          isClickable: canAct && isOpen,
          slotIndex: slot.slotIndex,
          costInfo,
          extraClass: 'pyr-slot',
          style: posStyle,
        });
      })
      .join('');

    return `
      <div class="pyramid-canvas age-${state.age}">
        ${cardsHtml}
      </div>
    `;
  }

  function renderMilitaryAndTokens(state) {
    const { Icons } = SWDuel;
    const pos = state.militaryPos;
    const cells = [];
    for (let i = -9; i <= 9; i++) {
      const isPawn = i === pos;
      let cellClass = 'mil-cell';
      if (i === 0) cellClass += ' mil-center';
      else if (Math.abs(i) === 9) cellClass += ' mil-capital';
      else if (Math.abs(i) >= 6) cellClass += ' mil-zone-10';
      else if (Math.abs(i) >= 3) cellClass += ' mil-zone-5';
      else cellClass += ' mil-zone-2';

      let badge = '';
      if (i === -9) badge = 'P1 수도';
      else if (i === 9) badge = 'P2 수도';
      else if (i === -6) badge = state.looted[0].tier2 ? '✕5' : '-5원';
      else if (i === -3) badge = state.looted[0].tier1 ? '✕2' : '-2원';
      else if (i === 3) badge = state.looted[1].tier1 ? '✕2' : '-2원';
      else if (i === 6) badge = state.looted[1].tier2 ? '✕5' : '-5원';
      else if (i === 0) badge = '0';

      const lootUsed =
        (i === -6 && state.looted[0].tier2) ||
        (i === -3 && state.looted[0].tier1) ||
        (i === 3 && state.looted[1].tier1) ||
        (i === 6 && state.looted[1].tier2);

      cells.push(`
        <div class="${cellClass} ${isPawn ? 'has-pawn' : ''} ${lootUsed ? 'loot-used' : ''}" title="군사 위치 ${i}">
          <span class="mil-label">${badge}</span>
          ${isPawn ? `<span class="conflict-pawn" title="분쟁 말">${Icons.shieldSvg(1, 20)}</span>` : ''}
        </div>
      `);
    }

    const tokensHtml = state.boardTokens
      .map(
        (t) => `
      <div class="progress-token" title="${escapeHtml(t.name)}: ${escapeHtml(t.desc)}">
        <div class="pt-icon">${Icons.progressTokenMiniSvg(20)}</div>
        <div class="pt-name">${escapeHtml(t.name)}</div>
        <div class="pt-desc">${escapeHtml(t.desc)}</div>
      </div>
    `
      )
      .join('');

    return `
      <div class="center-strip">
        <div class="military-box">
          <div class="strip-title">
            <span>군사 트랙 <small>(← ${escapeHtml(state.players[1].name)} 우세 | ${escapeHtml(state.players[0].name)} 우세 →)</small></span>
            <span class="mil-status">현재 위치: <strong>${pos > 0 ? `+${pos} (P1)` : pos < 0 ? `${pos} (P2)` : '0 (균형)'}</strong></span>
          </div>
          <div class="military-track">${cells.join('')}</div>
          <div class="mil-vp-legend">
            <span>수도 즉시승리</span><span>10점</span><span>5점</span><span>2점</span><span>0</span><span>2점</span><span>5점</span><span>10점</span><span>수도 즉시승리</span>
          </div>
        </div>
        <div class="tokens-box">
          <div class="strip-title">
            <span>진보 토큰 (${state.boardTokens.length}개 남음)</span>
            <button class="btn-mini" data-action="view-discard">버림 더미 (${state.discardPile.length}장)</button>
          </div>
          <div class="progress-tokens-row">
            ${tokensHtml || '<span class="muted">보드 위의 진보 토큰이 모두 획득되었습니다.</span>'}
          </div>
        </div>
      </div>
    `;
  }

  function renderPlayerPanel(state, playerIndex, isOpponentTop, uiState) {
    const { Cost, Icons, Cards, CardArtworks } = SWDuel;
    const player = state.players[playerIndex];
    const opp = state.players[1 - playerIndex];
    const isCurrent = state.currentPlayer === playerIndex && state.phase !== 'GAME_OVER';
    const prod = Cost.getPlayerProduction(player);
    const oppProd = Cost.getPlayerProduction(opp);
    const sciSyms = Cost.getScienceSymbols(player);
    const sciUnique = Object.keys(sciSyms).length;
    const milVp = Cost.getMilitaryZoneVp(state.militaryPos, playerIndex);

    const viewerIdx = getOnlineViewerIndex(state, uiState);
    const isOnlineSelf = state.mode === 'online' && viewerIdx === playerIndex;
    const roomSlot = state.mode === 'online' && uiState.onlineRoom && uiState.onlineRoom.players
      ? uiState.onlineRoom.players[playerIndex]
      : null;

    const colorOrder = ['brown', 'gray', 'yellow', 'red', 'green', 'blue', 'purple'];
    const groupedHtml = colorOrder
      .map((color) => {
        const cards = player.cards.filter((c) => c.color === color);
        if (cards.length === 0) return '';
        const chips = cards
          .map(
            (c) => `
          <span class="city-chip color-${c.color}" data-card-id="${escapeHtml(c.id)}" tabindex="0" role="button" aria-label="${escapeHtml(c.name)}: ${escapeHtml(Cards.describeCardEffect(c))}">
            <span class="city-chip-name">${escapeHtml(c.name)}</span>
            ${c.chainOut ? Icons.chainSvg(c.chainOut, 15, 'out') : ''}
          </span>
        `
          )
          .join('');
        return `<div class="city-stack"><span class="stack-count badge-${color}">${cards.length}</span>${chips}</div>`;
      })
      .filter(Boolean)
      .join('');

    const wondersHtml = player.wonders
      .map((w) => {
        const wCost = !w.built && !w.removed ? Cost.calculateWonderCost(player, opp, w) : null;
        return CardArtworks.renderWonderCardHtml(w, { costInfo: wCost });
      })
      .join('');

    const tradePrices = ['wood', 'clay', 'stone', 'glass', 'papyrus']
      .map((r) => {
        const price = Cost.getTradeUnitPrice(prod, oppProd, r);
        return `<span class="trade-chip ${price === 1 ? 'discounted' : ''}" title="${Icons.RESOURCE_META[r].label} 교역 비용">${Icons.resourceSvg(r, 15)}<span>${price}원</span></span>`;
      })
      .join('');

    const sciHtml = Object.entries(sciSyms)
      .map(([sym, cnt]) => Icons.scienceBadge(sym, cnt))
      .join('');

    const tokensHtml = player.tokens
      .map((t) => `<span class="owned-token" title="${escapeHtml(t.desc)}">${Icons.progressTokenMiniSvg(14)} ${escapeHtml(t.name)}</span>`)
      .join('');

    const onlinePresenceBadge =
      state.mode === 'online'
        ? roomSlot
          ? `<span class="presence-pill ${roomSlot.connected ? 'online' : 'offline'}">${roomSlot.connected ? '접속 중' : '연결 끊김'}</span>`
          : '<span class="presence-pill waiting">입장 대기</span>'
        : '';

    return `
      <section class="player-panel ${isOpponentTop ? 'panel-top' : 'panel-bottom'} ${isCurrent ? 'is-turn' : ''}">
        <div class="player-header">
          <div class="player-identity">
            <span class="turn-dot"></span>
            <h3>${escapeHtml(player.name)}</h3>
            ${isOnlineSelf ? '<span class="self-tag">나 (P' + (playerIndex + 1) + ')</span>' : ''}
            ${player.isAI ? '<span class="ai-tag">AI</span>' : ''}
            ${onlinePresenceBadge}
            ${isCurrent ? '<span class="active-turn-pill">현재 차례</span>' : ''}
          </div>
          <div class="player-stats">
            <span class="stat-pill stat-coin" title="보유 코인">${Icons.coinSvg(player.coins, 18)} <strong>${player.coins}원</strong></span>
            <span class="stat-pill stat-mil" title="군사 영역 점수">${Icons.shieldSvg(1, 17)} 우세 ${milVp}점</span>
            <span class="stat-pill stat-sci" title="수집한 고유 과학 기호">${Icons.scienceSvg('globe', 17)} ${sciUnique}/6 ${sciHtml}</span>
            <span class="stat-pill stat-trade" title="부족 자원 1개당 교역 단가">${tradePrices}</span>
          </div>
        </div>

        ${tokensHtml ? `<div class="owned-tokens-bar">보유 진보 토큰: ${tokensHtml}</div>` : ''}

        <div class="player-body">
          <div class="city-area">
            <div class="area-subtitle">건설된 건물 (${player.cards.length}장)</div>
            <div class="city-stacks">${groupedHtml || '<span class="muted">아직 건설된 건물이 없습니다.</span>'}</div>
          </div>
          <div class="wonders-area">
            <div class="area-subtitle">불가사의 (${player.wonders.filter((w) => w.built).length}/${player.wonders.length})</div>
            <div class="wonders-grid">${wondersHtml}</div>
          </div>
        </div>
      </section>
    `;
  }

  function renderActionDock(state, uiState) {
    if (state.phase !== 'PLAYING' || state.pendingAction) return '';
    const pIdx = state.currentPlayer;
    const player = state.players[pIdx];
    if (player.isAI) {
      return `<div class="action-dock ai-thinking">${escapeHtml(player.name)}이(가) 최선의 수를 계산하고 있습니다...</div>`;
    }
    if (state.mode === 'online' && !isViewerTurn(state, uiState)) {
      return `<div class="action-dock online-wait-dock">상대방 <strong>${escapeHtml(player.name)}</strong>의 턴입니다. 상대방의 행동을 기다리는 중...</div>`;
    }

    const { Engine, Cost, Cards, Icons } = SWDuel;
    if (uiState.selectedSlot === null || uiState.selectedSlot === undefined) {
      return `<div class="action-dock dock-hint">피라미드에서 밝게 표시된 카드를 클릭하여 <strong>건설 / 버리기 / 불가사의 건설</strong>을 선택하세요.</div>`;
    }

    const slot = state.pyramid.find((s) => s.slotIndex === uiState.selectedSlot);
    if (!slot || !Engine.isSlotAvailable(state.pyramid, slot)) {
      return `<div class="action-dock dock-hint">선택 가능한 카드를 클릭하세요.</div>`;
    }

    const opp = state.players[1 - pIdx];
    const card = slot.card;
    const costInfo = Cost.calculateCardCost(player, opp, card);
    const discardGain = Cost.getDiscardValue(player);
    const totalBuilt = Engine.getTotalBuiltWonders(state);
    const oppHasEconomy = Cost.hasToken(opp, 'pt_economy');

    const tradeDetails = Object.entries(costInfo.tradeBreakdown || {})
      .map(([res, info]) => `${Icons.RESOURCE_META[res].label} ${info.count}개×${info.unitPrice}원`)
      .join(', ');

    const buildBtnLabel = costInfo.isFreeChain
      ? `연쇄 무료 건설${costInfo.urbanismBonus ? ` (+${costInfo.urbanismBonus}원)` : ''}`
      : costInfo.affordable
        ? `건물 건설 (${costInfo.totalCoins === 0 ? '무료' : `${costInfo.totalCoins}원`})`
        : `건설 불가 (${costInfo.totalCoins}원 필요)`;

    const wondersBtns = player.wonders
      .filter((w) => !w.built && !w.removed)
      .map((w) => {
        const wCost = Cost.calculateWonderCost(player, opp, w);
        const disabled = totalBuilt >= 7 || !wCost.affordable;
        return `
          <button class="btn-wonder-act" data-action="build-wonder" data-slot="${slot.slotIndex}" data-wonder="${w.id}" ${disabled ? 'disabled' : ''}>
            <span class="bw-name">${escapeHtml(w.name)}</span>
            <span class="bw-cost">${totalBuilt >= 7 ? '7개 제한' : wCost.affordable ? (wCost.totalCoins === 0 ? '무료' : `${wCost.totalCoins}원`) : `부족(${wCost.totalCoins}원)`}</span>
          </button>
        `;
      })
      .join('');

    return `
      <div class="action-dock dock-active">
        <div class="dock-card-info">
          <div class="dock-title">
            <span class="color-dot color-${card.color}"></span>
            <strong>${escapeHtml(card.name)}</strong>
            <span class="dock-effect">${escapeHtml(Cards.describeCardEffect(card))}</span>
          </div>
          <div class="dock-breakdown">
            ${
              costInfo.isFreeChain
                ? '연쇄 건설 기호 충족으로 무료 건설됩니다.'
                : `기본 비용 ${costInfo.baseCoins}원 + 교역 비용 ${costInfo.tradeCoins}원${tradeDetails ? ` (${tradeDetails})` : ''}${costInfo.discountApplied ? ` · 진보 토큰 할인 ${costInfo.discountApplied}자원 적용` : ''}`
            }
            ${oppHasEconomy && costInfo.tradeCoins > 0 ? `<span class="econ-warn">⚠ 상대 '경제' 토큰으로 교역비 ${costInfo.tradeCoins}원이 상대에게 전달됩니다.</span>` : ''}
          </div>
        </div>
        <div class="dock-buttons">
          <button class="btn-primary" data-action="build-card" data-slot="${slot.slotIndex}" ${costInfo.affordable ? '' : 'disabled'}>
            ${buildBtnLabel}
          </button>
          <button class="btn-secondary" data-action="discard-card" data-slot="${slot.slotIndex}">
            카드 버리기 (+${discardGain}원)
          </button>
          <button class="btn-ghost" data-action="cancel-select">선택 취소</button>
        </div>
        <div class="dock-wonders">
          <span class="dw-label">이 카드로 불가사의 건설 (${totalBuilt}/7):</span>
          <div class="dw-list">${wondersBtns || '<span class="muted">건설 가능한 불가사의 없음</span>'}</div>
        </div>
      </div>
    `;
  }

  function renderGameLog(state) {
    const entries = state.log
      .slice()
      .reverse()
      .map(
        (entry) => `
      <div class="log-entry log-${entry.type}">
        <span class="log-meta">[${entry.age}시대 · T${entry.turn}]</span>
        <span class="log-msg">${escapeHtml(entry.message)}</span>
      </div>
    `
      )
      .join('');
    return `
      <aside class="log-panel">
        <div class="log-header">실시간 게임 기록 (BGA Log)</div>
        <div class="log-list">${entries}</div>
      </aside>
    `;
  }

  function renderOnlineLobbySection(uiState) {
    const RoomSync = SWDuel.RoomSync;
    const cfg = RoomSync ? RoomSync.resolveConfig() : { mode: 'local-bus' };
    const tab = uiState.onlineTab === 'join' ? 'join' : 'create';
    const modeDesc =
      cfg.mode === 'websocket'
        ? `WebSocket 실시간 서버 (${cfg.wsUrl})`
        : cfg.mode === 'supabase'
          ? `Supabase Realtime 연동 (${cfg.supabaseUrl})`
          : '로컬 테스트 채널 (서버 미설정: 같은 브라우저 다른 탭 간 실시간 동기화)';

    return `
      <div class="online-lobby-box">
        <div class="online-subtabs">
          <button class="subtab-btn ${tab === 'create' ? 'active' : ''}" data-action="set-online-tab" data-tab="create">방 만들기</button>
          <button class="subtab-btn ${tab === 'join' ? 'active' : ''}" data-action="set-online-tab" data-tab="join">기존 방 참여 (비밀번호)</button>
        </div>

        <div class="online-form">
          <div class="input-row">
            <label>내 닉네임</label>
            <input type="text" class="text-input" data-field="online-name" maxlength="16" placeholder="예: 홍길동" value="${escapeHtml(uiState.onlineName || '')}" />
          </div>

          ${
            tab === 'create'
              ? `
            <div class="input-row">
              <label>자동 생성 방 코드</label>
              <div class="code-input-wrap">
                <input type="text" class="text-input code-input" data-field="create-room-code" maxlength="8" value="${escapeHtml(uiState.createRoomCode || '')}" />
                <button type="button" class="btn-mini" data-action="regen-room-code">새 코드</button>
                <button type="button" class="btn-mini" data-action="copy-create-code">복사</button>
              </div>
            </div>
            <div class="input-row">
              <label>방 비밀번호 <small>(입장 시 검증)</small></label>
              <input type="password" class="text-input" data-field="online-password" maxlength="24" placeholder="상대와 공유할 비밀번호 입력" value="${escapeHtml(uiState.onlinePassword || '')}" />
            </div>
            ${uiState.onlineError ? `<div class="online-error-box">${escapeHtml(uiState.onlineError)}</div>` : ''}
            <div class="online-submit-row">
              <button class="btn-primary btn-full" data-action="create-online-room" ${uiState.onlineBusy ? 'disabled' : ''}>
                ${uiState.onlineBusy ? '방 생성 중...' : '방 만들기 & 대기실 입장'}
              </button>
            </div>
          `
              : `
            <div class="input-row">
              <label>참여할 방 코드</label>
              <input type="text" class="text-input code-input" data-field="join-room-code" maxlength="8" placeholder="예: K7M9P2" value="${escapeHtml(uiState.joinRoomCode || '')}" />
            </div>
            <div class="input-row">
              <label>방 비밀번호</label>
              <input type="password" class="text-input" data-field="online-password" maxlength="24" placeholder="방장이 설정한 비밀번호" value="${escapeHtml(uiState.onlinePassword || '')}" />
            </div>
            ${uiState.onlineError ? `<div class="online-error-box">${escapeHtml(uiState.onlineError)}</div>` : ''}
            <div class="online-submit-row">
              <button class="btn-primary btn-full" data-action="join-online-room" ${uiState.onlineBusy ? 'disabled' : ''}>
                ${uiState.onlineBusy ? '입장 확인 중...' : '비밀번호로 방 입장'}
              </button>
            </div>
          `
          }
        </div>

        <div class="sync-status-guide">
          <div class="sync-mode-line">
            <span class="sync-dot mode-${cfg.mode}"></span>
            <span>동기화 백엔드: <strong>${escapeHtml(modeDesc)}</strong></span>
            <button type="button" class="btn-link" data-action="toggle-sync-config">${uiState.showSyncConfig ? '설정 닫기' : '서버/BaaS 설정'}</button>
          </div>
          ${
            cfg.mode === 'local-bus'
              ? '<p class="sync-hint">다른 PC/모바일과 대전하려면 <code>node server/ws-server.js</code>를 실행하거나 우측 <b>서버/BaaS 설정</b>에서 WebSocket/Supabase를 연결하세요.</p>'
              : ''
          }
          ${
            uiState.showSyncConfig
              ? `
            <div class="sync-config-panel">
              <div class="input-row">
                <label>WebSocket 서버 URL (선택)</label>
                <input type="text" class="text-input" data-field="cfg-ws-url" placeholder="예: ws://localhost:8080/ws 또는 wss://..." value="${escapeHtml(uiState.cfgWsUrl ?? cfg.wsUrl ?? '')}" />
              </div>
              <div class="input-row">
                <label>Supabase Project URL (정적 호스팅용 선택)</label>
                <input type="text" class="text-input" data-field="cfg-supa-url" placeholder="https://xxxx.supabase.co" value="${escapeHtml(uiState.cfgSupaUrl ?? cfg.supabaseUrl ?? '')}" />
              </div>
              <div class="input-row">
                <label>Supabase Anon Key (선택)</label>
                <input type="text" class="text-input" data-field="cfg-supa-key" placeholder="eyJ..." value="${escapeHtml(uiState.cfgSupaKey ?? cfg.supabaseAnonKey ?? '')}" />
              </div>
              <div class="modal-actions">
                <button type="button" class="btn-mini" data-action="clear-sync-config">로컬 테스트로 초기화</button>
                <button type="button" class="btn-mini btn-accent" data-action="save-sync-config">설정 저장</button>
              </div>
            </div>
          `
              : ''
          }
        </div>
      </div>
    `;
  }

  function renderModals(state, uiState) {
    const { Icons, Tokens, Cards, CardArtworks, Engine } = SWDuel;

    if (uiState.showNewGameModal) {
      const m = uiState.newGameMode || 'local';
      return `
        <div class="modal-backdrop">
          <div class="modal-box modal-md">
            <h2>세븐 원더스 듀얼 — 게임 시작</h2>
            <p class="modal-sub">플레이 방식을 선택하세요. 온라인 모드에서는 방 코드와 비밀번호로 2인 대전을 진행합니다.</p>
            <div class="form-group">
              <label>게임 모드</label>
              <div class="mode-grid mode-grid-3">
                <button class="mode-card ${m === 'local' ? 'selected' : ''}" data-action="set-mode" data-mode="local">
                  <strong>한 기기 2인 (로컬)</strong>
                  <small>한 화면에서 두 플레이어가 번갈아 플레이</small>
                </button>
                <button class="mode-card ${m === 'online' ? 'selected' : ''}" data-action="set-mode" data-mode="online">
                  <strong>방 만들기 / 입장 (온라인)</strong>
                  <small>방 코드 & 비밀번호로 실시간 2인 대전</small>
                </button>
                <button class="mode-card ${m === 'ai' ? 'selected' : ''}" data-action="set-mode" data-mode="ai">
                  <strong>스마트 AI 대전</strong>
                  <small>휴리스틱 AI와 1인 연습 대전</small>
                </button>
              </div>
            </div>

            ${m === 'online' ? renderOnlineLobbySection(uiState) : ''}

            <div class="modal-actions">
              ${m !== 'online' ? '<button class="btn-primary" data-action="start-new-game">게임 시작</button>' : ''}
              ${state && !uiState.onlineRoom ? '<button class="btn-ghost" data-action="close-new-game">닫기</button>' : ''}
              ${state && uiState.onlineRoom ? '<button class="btn-ghost" data-action="close-new-game">현재 게임으로 돌아가기</button>' : ''}
            </div>
          </div>
        </div>
      `;
    }

    if (uiState.showRulesModal) {
      return `
        <div class="modal-backdrop">
          <div class="modal-box modal-lg">
            <h2>세븐 원더스 듀얼 핵심 규칙 안내</h2>
            <div class="rules-grid">
              <div><strong>승리 조건 3가지</strong><br>1) <b>군사적 패권</b>: 분쟁 말이 상대 수도(±9)에 도달 시 즉시 승리<br>2) <b>과학적 패권</b>: 서로 다른 과학 기호 6종 수집 시 즉시 승리<br>3) <b>시민 승리</b>: 3시대 종료 후 총점 비교 (동점 시 파란색 건물 점수)</div>
              <div><strong>턴 행동 3가지</strong><br>1) <b>건물 건설</b>: 자원 부족 시 부족 1개당 <code>2 + 상대 갈/회 생산량</code> 교역비 지불<br>2) <b>카드 버리기</b>: <code>2 + 내 노란색 카드 수</code> 코인 획득<br>3) <b>불가사의 건설</b>: 게임 전체 최대 7개까지 건설 가능</div>
              <div><strong>진보 토큰</strong><br>같은 과학 기호 2개를 모을 때마다 보드 위의 진보 토큰 5개 중 1개 선택</div>
              <div><strong>온라인 2인 대전</strong><br>방 코드와 비밀번호를 공유해 입장하며, 각자 자신의 턴에만 행동할 수 있습니다. 새로고침 시 자동 재합류됩니다.</div>
            </div>
            <div class="modal-actions">
              <button class="btn-primary" data-action="close-rules">확인</button>
            </div>
          </div>
        </div>
      `;
    }

    if (uiState.showDiscardModal) {
      const cardsHtml = state.discardPile
        .map((c) =>
          CardArtworks.renderBuildingCardHtml(c, {
            extraClass: 'modal-visual-card',
          })
        )
        .join('');
      return `
        <div class="modal-backdrop">
          <div class="modal-box modal-lg">
            <h2>버림 더미 (${state.discardPile.length}장)</h2>
            <div class="discard-visual-grid">${cardsHtml || '<p class="muted">버려진 카드가 없습니다.</p>'}</div>
            <div class="modal-actions">
              <button class="btn-primary" data-action="close-discard">닫기</button>
            </div>
          </div>
        </div>
      `;
    }

    if (!state) return '';

    // 온라인 대기실 모달 (상대방 입장 대기)
    if (state.mode === 'online' && uiState.onlineRoom && uiState.onlineRoom.status === 'WAITING') {
      const room = uiState.onlineRoom;
      return `
        <div class="modal-backdrop">
          <div class="modal-box modal-sm waiting-room-modal">
            <div class="waiting-badge">온라인 대기실</div>
            <h2>상대방의 입장을 기다리는 중...</h2>
            <p class="modal-sub">아래 방 코드와 설정한 비밀번호를 상대방에게 공유하세요. 두 번째 플레이어가 입장하면 즉시 게임이 시작됩니다.</p>
            <div class="room-code-display">
              <span>방 코드</span>
              <strong>${escapeHtml(room.roomCode)}</strong>
              <button class="btn-mini btn-accent" data-action="copy-active-code">복사</button>
            </div>
            ${uiState.copyNotice ? `<div class="copy-notice">${escapeHtml(uiState.copyNotice)}</div>` : ''}
            <div class="modal-actions">
              <button class="btn-ghost" data-action="leave-online-room">대기실 나가기</button>
            </div>
          </div>
        </div>
      `;
    }

    const canViewerAct = isViewerTurn(state, uiState);

    // 불가사의 드래프트 모달
    if (state.phase === 'WONDER_DRAFT') {
      const picker = state.players[state.currentPlayer];
      const stepLabels = state.draft.round === 1 ? '1차 드래프트 (순서 1-2-1)' : '2차 드래프트 (순서 2-1-2)';
      const disabledDraft = picker.isAI || !canViewerAct;
      const poolHtml = state.draft.pool
        .map((w) =>
          CardArtworks.renderWonderCardHtml(w, {
            asButton: true,
            disabled: disabledDraft,
            extraClass: 'draft-wonder-btn',
            extraAttrs: `data-action="draft-wonder" data-wonder="${w.id}"`,
          })
        )
        .join('');

      return `
        <div class="modal-backdrop">
          <div class="modal-box modal-lg">
            <h2>불가사의 드래프트 — ${stepLabels}</h2>
            <p class="modal-sub">현재 선택 차례: <strong>${escapeHtml(picker.name)}</strong> ${state.mode === 'online' && !canViewerAct ? '<span class="wait-turn-tag">(상대방 선택 대기 중...)</span>' : ''} (남은 선택지 ${state.draft.pool.length}개 · 마지막 1장은 다음 순번에게 자동 배정)</p>
            <div class="draft-summary">
              <div><strong>${escapeHtml(state.players[0].name)}</strong>: ${state.players[0].wonders.map((w) => w.name).join(', ') || '없음'}</div>
              <div><strong>${escapeHtml(state.players[1].name)}</strong>: ${state.players[1].wonders.map((w) => w.name).join(', ') || '없음'}</div>
            </div>
            <div class="draft-grid">${poolHtml}</div>
          </div>
        </div>
      `;
    }

    // 시대 선공 선택 모달
    if (state.phase === 'CHOOSE_STARTER') {
      const chooser = state.players[state.starterChooser];
      if (chooser.isAI) return '';
      if (state.mode === 'online' && !canViewerAct) {
        return `
          <div class="modal-backdrop">
            <div class="modal-box modal-sm">
              <h2>${state.age}시대 선공 선택 대기</h2>
              <p class="modal-sub"><strong>${escapeHtml(chooser.name)}</strong>님이 ${state.age}시대를 먼저 시작할 플레이어를 선택하고 있습니다...</p>
            </div>
          </div>
        `;
      }
      return `
        <div class="modal-backdrop">
          <div class="modal-box modal-sm">
            <h2>${state.age}시대 선공 선택</h2>
            <p class="modal-sub"><strong>${escapeHtml(chooser.name)}</strong>님이 ${state.age}시대를 먼저 시작할 플레이어를 선택하세요.</p>
            <div class="modal-actions">
              <button class="btn-primary" data-action="choose-starter" data-starter="0">${escapeHtml(state.players[0].name)} 선공</button>
              <button class="btn-primary" data-action="choose-starter" data-starter="1">${escapeHtml(state.players[1].name)} 선공</button>
            </div>
          </div>
        </div>
      `;
    }

    // 대기 행동 모달
    if (state.pendingAction) {
      const pa = state.pendingAction;
      const actor = state.players[pa.playerIndex];
      if (actor.isAI) return '';
      if (state.mode === 'online' && Engine.getActorIndex(state) !== getOnlineViewerIndex(state, uiState)) {
        return `
          <div class="modal-backdrop">
            <div class="modal-box modal-sm">
              <h2>상대방 특수 행동 진행 중</h2>
              <p class="modal-sub"><strong>${escapeHtml(actor.name)}</strong>님이 특수 효과 선택을 진행하고 있습니다...</p>
            </div>
          </div>
        `;
      }

      if (pa.type === 'PICK_PROGRESS_TOKEN') {
        const title = pa.source === 'great_library' ? '알렉산드리아 도서관 — 진보 토큰 1개 선택' : '과학 기호 쌍 완성 — 진보 토큰 1개 선택';
        const btns = pa.choices
          .map((id) => {
            const t = Tokens.TOKENS_BY_ID[id];
            return `
              <button class="modal-choice-btn" data-action="pick-token" data-token="${t.id}">
                <strong>${Icons.progressTokenMiniSvg(18)} ${escapeHtml(t.name)}</strong>
                <span>${escapeHtml(t.desc)}</span>
              </button>
            `;
          })
          .join('');
        return `
          <div class="modal-backdrop">
            <div class="modal-box modal-md">
              <h2>${title}</h2>
              <p class="modal-sub"><strong>${escapeHtml(actor.name)}</strong>님이 획득할 진보 토큰을 선택하세요.</p>
              <div class="choice-list">${btns}</div>
            </div>
          </div>
        `;
      }

      if (pa.type === 'DESTROY_OPPONENT_CARD') {
        const target = state.players[pa.targetIndex];
        const colorName = pa.color === 'brown' ? '갈색(원자재)' : '회색(제조품)';
        const btns = pa.eligibleCardIds
          .map((id) => {
            const c = target.cards.find((card) => card.id === id);
            return CardArtworks.renderBuildingCardHtml(c, {
              isClickable: true,
              extraClass: 'modal-visual-card modal-pick-card',
              extraAttrs: `data-action="destroy-card" data-card="${c.id}"`,
            });
          })
          .join('');
        return `
          <div class="modal-backdrop">
            <div class="modal-box modal-md">
              <h2>상대 ${colorName} 카드 파괴</h2>
              <p class="modal-sub">${escapeHtml(target.name)}의 도시에서 파괴할 카드를 선택하세요.</p>
              <div class="discard-visual-grid">${btns}</div>
            </div>
          </div>
        `;
      }

      if (pa.type === 'BUILD_FROM_DISCARD') {
        const btns = state.discardPile
          .map((c) =>
            CardArtworks.renderBuildingCardHtml(c, {
              isClickable: true,
              extraClass: 'modal-visual-card modal-pick-card',
              extraAttrs: `data-action="build-discard" data-card="${c.id}"`,
            })
          )
          .join('');
        return `
          <div class="modal-backdrop">
            <div class="modal-box modal-lg">
              <h2>마우솔로스의 영묘 — 버림 더미 무료 건설</h2>
              <p class="modal-sub">버림 더미에서 무료로 즉시 건설할 카드 1장을 선택하세요.</p>
              <div class="discard-visual-grid">${btns}</div>
            </div>
          </div>
        `;
      }
    }

    // 게임 종료 점수판 모달
    if (state.phase === 'GAME_OVER' && state.result) {
      const r = state.result;
      const victoryMap = {
        military: `${Icons.shieldSvg(1, 18)} 군사적 패권 승리`,
        science: `${Icons.scienceSvg('globe', 18)} 과학적 패권 승리`,
        civilian: `${Icons.vpLaurelSvg('', 20)} 시민 승리`,
      };
      const s0 = r.scores[0];
      const s1 = r.scores[1];
      const headline = r.tie ? '무승부!' : `${state.players[r.winner].name} 승리!`;

      const rows = [
        ['파란색 (시민 건물)', s0.blueVp, s1.blueVp],
        ['초록색 (과학 건물)', s0.greenVp, s1.greenVp],
        ['노란색 (상업 건물)', s0.yellowVp, s1.yellowVp],
        ['보라색 (길드)', s0.guildVp, s1.guildVp],
        ['불가사의', s0.wonderVp, s1.wonderVp],
        ['진보 토큰', s0.tokenVp, s1.tokenVp],
        ['군사 트랙', s0.militaryVp, s1.militaryVp],
        ['남은 코인 (3원당 1점)', s0.coinVp, s1.coinVp],
      ];

      return `
        <div class="modal-backdrop">
          <div class="modal-box modal-md">
            <div class="victory-banner">${victoryMap[r.victoryType]}</div>
            <h2>${escapeHtml(headline)}</h2>
            <table class="score-table">
              <thead>
                <tr>
                  <th>점수 항목</th>
                  <th>${escapeHtml(state.players[0].name)}</th>
                  <th>${escapeHtml(state.players[1].name)}</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map(([label, a, b]) => `<tr><td>${label}</td><td>${a}</td><td>${b}</td></tr>`).join('')}
                <tr class="score-total">
                  <td>총점</td>
                  <td>${s0.total}점</td>
                  <td>${s1.total}점</td>
                </tr>
              </tbody>
            </table>
            <div class="modal-actions">
              ${state.mode === 'online' ? '<button class="btn-ghost" data-action="leave-online-room">방 나가기</button>' : ''}
              <button class="btn-primary" data-action="open-new-game">새 게임</button>
            </div>
          </div>
        </div>
      `;
    }

    return '';
  }

  function renderOnlineStatusBar(state, uiState) {
    if (!state || state.mode !== 'online' || !uiState.onlineRoom) return '';
    const room = uiState.onlineRoom;
    const viewerIdx = getOnlineViewerIndex(state, uiState);
    const oppIdx = 1 - viewerIdx;
    const oppSlot = room.players && room.players[oppIdx];
    const connLabel =
      uiState.connectionStatus === 'reconnecting'
        ? '재연결 중...'
        : '실시간 동기화 중';

    return `
      <div class="online-room-strip">
        <div class="ors-left">
          <span class="ors-code">방 코드: <strong>${escapeHtml(room.roomCode)}</strong></span>
          <button class="btn-mini" data-action="copy-active-code">코드 복사</button>
          ${uiState.copyNotice ? `<span class="copy-inline">${escapeHtml(uiState.copyNotice)}</span>` : ''}
        </div>
        <div class="ors-right">
          <span class="ors-status"><span class="sync-dot ${uiState.connectionStatus === 'reconnecting' ? 'reconnecting' : 'connected'}"></span>${connLabel}</span>
          ${
            oppSlot && !oppSlot.connected
              ? `<span class="ors-warn">상대(${escapeHtml(oppSlot.name)}) 일시 연결 끊김 — 재접속 대기</span>`
              : ''
          }
          ${uiState.onlineError ? `<span class="ors-err">${escapeHtml(uiState.onlineError)}</span>` : ''}
          <button class="btn-mini" data-action="leave-online-room">방 나가기</button>
        </div>
      </div>
    `;
  }

  function renderApp(container, state, uiState = {}) {
    const { Icons } = SWDuel;
    if (!state) {
      container.innerHTML = renderModals(null, uiState);
      return;
    }

    const ageLabel = ['', 'I 시대', 'II 시대', 'III 시대'][state.age];
    const current = state.players[state.currentPlayer];
    const modeLabel =
      state.mode === 'ai' ? '스마트 AI 대전' : state.mode === 'online' ? '온라인 2인 대전' : '로컬 2인 플레이';

    const viewerIdx = getOnlineViewerIndex(state, uiState);
    const topPlayerIdx = state.mode === 'online' ? 1 - viewerIdx : 1;
    const bottomPlayerIdx = state.mode === 'online' ? viewerIdx : 0;

    container.innerHTML = `
      <header class="top-bar">
        <div class="brand">
          <span class="brand-logo">${Icons.wonderMiniSvg(30)}</span>
          <div>
            <h1>세븐 원더스 듀얼 <small>7 Wonders Duel</small></h1>
          </div>
        </div>
        <div class="turn-banner">
          <span class="age-pill">${ageLabel}</span>
          <span class="turn-pill">턴 ${state.turnNumber}</span>
          <span class="current-pill">${state.phase === 'GAME_OVER' ? '게임 종료' : `${escapeHtml(current.name)}의 차례`}</span>
        </div>
        <div class="top-controls">
          <span class="mode-badge">${modeLabel}</span>
          <button class="btn-mini" data-action="open-rules">규칙 안내</button>
          <button class="btn-mini btn-accent" data-action="open-new-game">새 게임</button>
        </div>
      </header>

      ${renderOnlineStatusBar(state, uiState)}

      <main class="arena-grid">
        <div class="arena-main">
          ${renderPlayerPanel(state, topPlayerIdx, true, uiState)}
          ${renderMilitaryAndTokens(state)}
          <section class="pyramid-section">
            ${renderPyramid(state, uiState)}
            ${renderActionDock(state, uiState)}
          </section>
          ${renderPlayerPanel(state, bottomPlayerIdx, false, uiState)}
        </div>
        ${renderGameLog(state)}
      </main>
      ${renderModals(state, uiState)}
    `;
  }

  function renderCityCardPreviewHtml(card) {
    const { Cards, CardArtworks } = SWDuel;
    if (!card || !CardArtworks) return '';
    const ageText = card.isGuild ? '길드' : `${['', 'I', 'II', 'III'][card.age]}시대`;
    const colorText = (Cards && Cards.COLOR_LABELS && Cards.COLOR_LABELS[card.color]) || card.color;
    const effectDesc = Cards && Cards.describeCardEffect ? Cards.describeCardEffect(card) : '';
    const chainInLabel = card.chainIn && Cards && Cards.CHAIN_LABELS ? Cards.CHAIN_LABELS[card.chainIn] : '';
    const chainOutLabel = card.chainOut && Cards && Cards.CHAIN_LABELS ? Cards.CHAIN_LABELS[card.chainOut] : '';

    return `
      <div class="city-preview-card-wrap">
        ${CardArtworks.renderBuildingCardHtml(card, { isOpen: false, extraClass: 'preview-full-card' })}
      </div>
      <div class="city-preview-summary color-${card.color}">
        <div class="cps-meta">
          <span class="cps-badge color-${card.color}">${escapeHtml(ageText)} · ${escapeHtml(colorText)}</span>
        </div>
        <div class="cps-effect">${escapeHtml(effectDesc)}</div>
        ${chainInLabel ? `<div class="cps-chain">선행 연계: <b>${escapeHtml(chainInLabel)}</b></div>` : ''}
        ${chainOutLabel ? `<div class="cps-chain">후속 연계: <b>${escapeHtml(chainOutLabel)}</b></div>` : ''}
      </div>
    `;
  }

  function computePreviewPosition(chipRect, previewSize, viewport) {
    const MARGIN = 10;
    const GAP = 10;
    const maxLeft = Math.max(MARGIN, viewport.width - previewSize.width - MARGIN);
    const maxTop = Math.max(MARGIN, viewport.height - previewSize.height - MARGIN);

    let left = Math.max(MARGIN, Math.min(maxLeft, chipRect.left + chipRect.width / 2 - previewSize.width / 2));
    const spaceAbove = chipRect.top - MARGIN;
    const spaceBelow = viewport.height - chipRect.bottom - MARGIN;

    let top;
    let placement = 'top';

    if (spaceAbove >= previewSize.height + GAP) {
      top = chipRect.top - previewSize.height - GAP;
      placement = 'top';
    } else if (spaceBelow >= previewSize.height + GAP) {
      top = chipRect.bottom + GAP;
      placement = 'bottom';
    } else if (viewport.width - chipRect.right - MARGIN >= previewSize.width + GAP) {
      left = chipRect.right + GAP;
      top = Math.max(MARGIN, Math.min(maxTop, chipRect.top + chipRect.height / 2 - previewSize.height / 2));
      placement = 'right';
    } else if (chipRect.left - MARGIN >= previewSize.width + GAP) {
      left = chipRect.left - previewSize.width - GAP;
      top = Math.max(MARGIN, Math.min(maxTop, chipRect.top + chipRect.height / 2 - previewSize.height / 2));
      placement = 'left';
    } else if (spaceBelow >= spaceAbove) {
      top = Math.max(MARGIN, Math.min(maxTop, chipRect.bottom + GAP));
      placement = 'bottom';
    } else {
      top = Math.max(MARGIN, Math.min(maxTop, chipRect.top - previewSize.height - GAP));
      placement = 'top';
    }

    return {
      left: Math.round(left),
      top: Math.round(top),
      placement,
    };
  }

  SWDuel.UI = {
    renderApp,
    renderCityCardPreviewHtml,
    computePreviewPosition,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
