// 축제 웹사이트 위치 (이 레포 안의 festival 폴더)
const SITE_BASE = 'festival/';

const slides = [...document.querySelectorAll('.slide')];
const visuals = [...document.querySelectorAll('.visual')];
const siteLayer = document.getElementById('siteLayer');
const frame = document.getElementById('site');
const tabs = document.getElementById('tabs');
const openBtn = document.getElementById('openBtn');
const pad = n => String(n).padStart(2, '0');
let current = 0;

function siteUrl(route) { return `${SITE_BASE}#${route}`; }

function showRoute(route) {
  const url = siteUrl(route);
  if (!frame.src.endsWith(url)) frame.src = url;
  openBtn.href = url;
  [...tabs.children].forEach(b => b.classList.toggle('active', b.dataset.route === route));
}

function show(i) {
  current = Math.max(0, Math.min(slides.length - 1, i));
  const s = slides[current];
  slides.forEach((el, k) => el.classList.toggle('active', k === current));

  const site = s.dataset.site ? JSON.parse(s.dataset.site) : null;
  const visualId = s.dataset.visual;

  // 오른쪽: 사이트 또는 시각 자료
  siteLayer.style.visibility = site ? 'visible' : 'hidden';
  visuals.forEach(v => v.classList.toggle('active', v.id === visualId));
  if (site) {
    tabs.innerHTML = '';
    site.forEach(([label, route]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label; b.dataset.route = route;
      b.addEventListener('click', () => showRoute(route));
      tabs.appendChild(b);
    });
    showRoute(site[0][1]);
  } else {
    document.body.classList.remove('expanded');
  }
  if (visualId === 'v-budget') animateBars();

  // 상단 표시
  document.getElementById('count').textContent = `${pad(current + 1)} / ${pad(slides.length)}`;
  document.getElementById('progress').style.width = `${((current + 1) / slides.length) * 100}%`;
  const part = s.dataset.part;
  document.querySelectorAll('#chapters button').forEach(b => {
    const target = slides[Number(b.dataset.go) - 1];
    b.classList.toggle('active', target && target.dataset.part === part);
  });
  history.replaceState(null, '', `#${current + 1}`);
}

// 키보드 · 발표 리모컨
document.addEventListener('keydown', e => {
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); show(current + 1); }
  if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); show(current - 1); }
  if (e.key === 'Home') show(0);
  if (e.key === 'End') show(slides.length - 1);
  if (e.key === 'e' || e.key === 'E') toggleExpand();
  if (e.key === 'Escape') document.body.classList.remove('expanded');
  if (e.key === 'f' || e.key === 'F') {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }
});

// 사이트를 클릭한 뒤에도 방향키가 발표로 오도록, 사이트 영역 밖을 클릭하면 포커스 복귀
document.getElementById('left').addEventListener('click', () => { if (document.activeElement === frame) frame.blur(); window.focus(); });

// 크게 보기
function toggleExpand() {
  if (siteLayer.style.visibility === 'hidden') return;
  document.body.classList.toggle('expanded');
  document.getElementById('expandBtn').textContent = document.body.classList.contains('expanded') ? '발표로 돌아가기' : '크게 보기';
}
document.getElementById('expandBtn').addEventListener('click', toggleExpand);

// 상단 챕터 이동
document.querySelectorAll('#chapters button').forEach(b => b.addEventListener('click', () => show(Number(b.dataset.go) - 1)));

// 예산 막대
const BUDGET = [
  ['무대·시설', 84400000], ['프로그램 운영', 58300000], ['출연료', 92900000], ['홍보', 43000000],
  ['굿즈·마켓', 16250000], ['운영·안전', 43220000], ['예비비 5%', 16900000, 1], ['기획·운영 대행비 10%', 33810000, 1], ['부가가치세 10%', 38880000, 1],
];
const max = Math.max(...BUDGET.map(b => b[1]));
document.getElementById('bars').innerHTML = BUDGET.map(([k, v, x]) =>
  `<div class="bar${x ? ' x' : ''}"><span>${k}</span><div class="track"><div class="fill" data-w="${(v / max) * 100}"></div></div><span class="amt">${v.toLocaleString('ko-KR')}원</span></div>`).join('');
function animateBars() {
  document.querySelectorAll('.fill').forEach(f => { f.style.width = '0'; requestAnimationFrame(() => setTimeout(() => (f.style.width = f.dataset.w + '%'), 60)); });
}

// 16주 과정
const WEEKS = ['주제 확정', '기획 배경 조사', '지역 조사', '특산물·장소 조사', '유사 축제·타깃', '프로그램 구성', '자료 취합', '중간 발표',
  '브랜딩·포스터', '시범 운영 준비', '시범 운영', '결과 분석·보완', '운영·예산', '홍보·웹사이트', '최종 기획서', '최종 발표'];
document.getElementById('weeks').innerHTML = WEEKS.map((t, i) =>
  `<div class="wk${t === '시범 운영' ? ' pilot' : ''}"><b>W${i + 1}</b><span>${t}</span></div>`).join('');

// 마지막 화면 QR
try {
  const url = new URL(SITE_BASE, location.href).href;
  if (window.QRCode && location.protocol.startsWith('http')) {
    new QRCode(document.getElementById('qr'), { text: url, width: 150, height: 150, colorDark: '#124E85', colorLight: '#ffffff' });
  } else document.getElementById('qr').style.display = 'none';
} catch (e) { document.getElementById('qr').style.display = 'none'; }

// 시작 화면 (주소 끝 #번호로 바로 이동 가능)
show((parseInt(location.hash.slice(1), 10) || 1) - 1);
