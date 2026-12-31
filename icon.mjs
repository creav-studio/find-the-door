// 홈 화면 아이콘
import P from 'puppeteer-core';
const b = await P.launch({ executablePath: process.env.CHROME, headless: true }),
  p = await b.newPage();
for (const n of [192, 512]) {
  await p.setViewport({ width: n, height: n });
  await p.setContent(
    `<style>body{margin:0;width:100vw;height:100vh;background:#1c2023;display:grid;grid-template-columns:repeat(3,1fr);gap:5vw;padding:12vw;box-sizing:border-box}i{background:#3b4247}i:nth-child(5){background:#0b5d3b;outline:4vw solid #ffd84a}</style>${'<i></i>'.repeat(9)}`,
  );
  await p.screenshot({ path: `src/icon-${n}.png` });
}
await b.close();
