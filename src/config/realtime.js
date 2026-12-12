/**
 * 세븐 원더스 듀얼 (7 Wonders Duel) 실시간 온라인 멀티플레이 설정
 * - 정적 호스팅(GitHub Pages / Netlify / Vercel 등) 배포 시:
 *   1) 별도 WebSocket 서버를 띄웠다면 wsUrl을 설정하세요. (예: 'wss://your-ws-server.example.com/ws')
 *   2) 서버 없이 Supabase Realtime을 사용하려면 supabaseUrl과 supabaseAnonKey를 입력하세요.
 *   3) 둘 다 비어 있으면 같은 브라우저 내 탭 간 테스트용 'local-bus' 모드로 동작합니다.
 * - `node server/ws-server.js`로 실행할 경우 서버가 자동으로 WebSocket 모드를 활성화합니다.
 */
window.SWDUEL_REALTIME_CONFIG = window.SWDUEL_REALTIME_CONFIG || {
  wsUrl: '',
  supabaseUrl: 'https://cdazseoswiztwlpioxrf.supabase.co',
  supabaseAnonKey:
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNkYXpzZW9zd2l6dHdscGlveHJmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwNzUwNDQsImV4cCI6MjExMjY1MTA0NH0.g8Jdu_YRVL6Zj1bF9ETb8ZvKOL5xCpbHpddu89v41YE',
  supabaseTable: 'duel_rooms',
};
