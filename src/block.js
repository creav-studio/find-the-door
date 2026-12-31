// 이웃 간판 벽: 이름을 누르면 영어 글자로 어떻게 읽는지 알려 주고, 찾는 이름을 누르거나 단추를 누르면 그것만 켠다
import { name } from './words.js';

const EN = {
  other: (s) => `That one is ${name(s)}.`,
  found: (s, t) => `Yes, that is ${name(s)}. It took you ${t} ${t === 1 ? 'second' : 'seconds'}.`,
  lit: (s) => `There it is. ${name(s)}.`,
  again: 'Turn them all back on',
};

export function blocks(T = EN) {
  document.querySelectorAll('.block').forEach((box) => {
    const list = box.querySelector('ul');
    const say = box.querySelector('.block-say');
    const go = box.querySelector('button');
    const you = box.querySelector('[data-you]');
    const label = go.textContent;
    const hint = say.textContent;
    let start = 0;

    // 찾는 간판에서 먼 것부터 0.45초에 걸쳐 꺼지게 한다
    const order = () => {
      const mid = (x) => {
        const r = x.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2];
      };
      const all = [...list.children];
      const at = mid(you);
      const far = all.map((x) => Math.hypot(...mid(x).map((v, i) => v - at[i])));
      const max = Math.max(...far) || 1;
      all.forEach((x, i) => x.style.setProperty('--d', (0.45 * (1 - far[i] / max)).toFixed(2) + 's'));
    };
    const light = (seconds) => {
      order();
      list.classList.add('ready', 'lit');
      say.textContent = seconds ? T.found(box.dataset.sign, seconds) : T.lit(box.dataset.sign);
      go.textContent = T.again;
      go.classList.replace('main', 'line');
    };
    const reset = () => {
      list.classList.remove('lit');
      list.querySelectorAll('.read').forEach((x) => x.classList.remove('read'));
      say.textContent = hint;
      go.textContent = label;
      go.classList.replace('line', 'main');
      start = performance.now();
    };

    new IntersectionObserver((seen) => {
      if (seen[0].isIntersecting && !start) start = performance.now();
    }).observe(list);
    go.onclick = () => (list.classList.contains('lit') ? reset() : light(0));
    list.onclick = (e) => {
      const it = e.target.closest('li');
      if (!it || list.classList.contains('lit')) return;
      if (it === you) return light(Math.max(1, Math.round((performance.now() - start) / 1000)));
      it.classList.add('read');
      say.textContent = T.other(it.textContent);
    };
  });
}
