/**
 * 건설된 건물 칩 호버 풀사이즈 카드 프리뷰 렌더링 및 뷰포트 경계 위치 보정 테스트
 */
const assert = require('assert');

global.window = global;
const Cards = require('../src/data/cards');
require('../src/data/wonders');
require('../src/data/tokens');
require('../src/data/layouts');
require('../src/engine/cost');
const Engine = require('../src/engine/engine');
require('../src/ui/icons');
require('../src/ui/cardArtworks');
require('../src/ui/render');
const UI = global.SWDuel.UI;

function runPreviewTests() {
  console.log('1. 플레이어 1·플레이어 2 건설된 건물 칩 속성 및 다중 카드 렌더링 검증...');
  const state = Engine.createInitialState({ mode: 'local', skipDraft: true });
  state.players[0].cards = [Cards.CARDS_BY_ID.a1_stable]; // 1장
  state.players[1].cards = [
    Cards.CARDS_BY_ID.a1_lumber_yard,
    Cards.CARDS_BY_ID.a1_clay_pit,
    Cards.CARDS_BY_ID.a1_scriptorium,
    Cards.CARDS_BY_ID.a1_apothecary,
    Cards.CARDS_BY_ID.a2_library,
    Cards.CARDS_BY_ID.a3_palace,
    Cards.CARDS_BY_ID.g_builders,
  ]; // 여러 장 줄바꿈 상황

  const container = { innerHTML: '' };
  UI.renderApp(container, state, { selectedSlot: null, showNewGameModal: false });
  assert(container.innerHTML.includes('data-card-id="a1_stable"'), 'P1 건물 칩에 data-card-id 포함');
  assert(container.innerHTML.includes('data-card-id="a1_scriptorium"'), 'P2 건물 칩에 data-card-id 포함');
  assert(container.innerHTML.includes('data-card-id="g_builders"'), 'P2 다중 줄바꿈 건물 칩 포함');
  assert(container.innerHTML.includes('tabindex="0"'), '키보드 포커스용 tabindex 포함');

  console.log('2. 73종 전체 카드의 풀사이즈 프리뷰 HTML & 효과 요약 검증...');
  for (const card of Cards.ALL_CARDS) {
    const html = UI.renderCityCardPreviewHtml(card);
    assert(html.includes('preview-full-card'), `${card.id} 풀사이즈 카드 클래스 누락`);
    assert(html.includes('duel-card-header'), `${card.id} 상단 헤더 배너 누락`);
    assert(html.includes('duel-card-effect-badge'), `${card.id} 효과 아이콘 배지 누락`);
    const hasCostOrChain = Boolean(card.chainIn || Object.keys(card.cost || {}).length > 0);
    if (hasCostOrChain) {
      assert(html.includes('duel-card-cost-track'), `${card.id} 비용 트랙 누락`);
    }
    assert(html.includes('duel-card-art') && html.includes('<svg'), `${card.id} 중앙 SVG 일러스트 누락`);
    assert(html.includes('duel-card-name-banner') && html.includes(card.name), `${card.id} 하단 명칭 배너 누락`);
    const desc = Cards.describeCardEffect(card);
    assert(html.includes('city-preview-summary') && html.includes(desc), `${card.id} 텍스트 효과 요약 누락`);
  }

  console.log('3. 상단(P2)/하단(P1)/좌우 경계 뷰포트 위치 반전 및 보정 검증...');
  const previewSize = { width: 186, height: 340 };
  const viewport = { width: 1280, height: 900 };

  // P2(상단 패널) -> 위로 공간 부족 시 아래로 반전
  const topPos = UI.computePreviewPosition(
    { left: 300, right: 370, top: 130, bottom: 154, width: 70, height: 24 },
    previewSize,
    viewport
  );
  assert.strictEqual(topPos.placement, 'bottom', '상단 패널 칩은 아래쪽으로 반전되어야 함');
  assert.strictEqual(topPos.top, 164);

  // P1(하단 패널) -> 위쪽으로 배치
  const bottomPos = UI.computePreviewPosition(
    { left: 300, right: 370, top: 790, bottom: 814, width: 70, height: 24 },
    previewSize,
    viewport
  );
  assert.strictEqual(bottomPos.placement, 'top', '하단 패널 칩은 위쪽으로 배치되어야 함');
  assert.strictEqual(bottomPos.top, 790 - 340 - 10);

  // 왼쪽 가장자리 클램프
  const leftEdgePos = UI.computePreviewPosition(
    { left: 4, right: 64, top: 790, bottom: 814, width: 60, height: 24 },
    previewSize,
    viewport
  );
  assert.strictEqual(leftEdgePos.left, 10, '좌측 경계를 넘지 않아야 함');

  // 오른쪽 가장자리 클램프
  const rightEdgePos = UI.computePreviewPosition(
    { left: 1210, right: 1272, top: 790, bottom: 814, width: 62, height: 24 },
    previewSize,
    viewport
  );
  assert.strictEqual(rightEdgePos.left, 1280 - 186 - 10, '우측 경계를 넘지 않아야 함');

  // 높이가 좁은 뷰포트 -> 좌/우 배치 및 상하 클램프
  const tightPos = UI.computePreviewPosition(
    { left: 400, right: 470, top: 180, bottom: 204, width: 70, height: 24 },
    previewSize,
    { width: 1024, height: 370 }
  );
  assert.strictEqual(tightPos.placement, 'right', '세로 공간 부족 시 우측으로 배치');
  assert(tightPos.top >= 10 && tightPos.top + previewSize.height <= 360, '뷰포트 세로 범위 내 보정');

  console.log('✅ 모든 건설된 건물 호버 프리뷰 테스트 통과!');
}

runPreviewTests();
