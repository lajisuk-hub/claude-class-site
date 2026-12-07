'use client';
import { useEffect, useState } from 'react';
import CopyBox from '../CopyBox';
import { PARTS, ASOF } from '../lecture/data';

function Video({ src, poster, cap }) {
  const [ok, setOk] = useState(true);
  return (
    <figure className="lv">
      {ok ? <video src={src} poster={poster} controls playsInline preload="metadata" onError={() => setOk(false)} />
        : <div className="lv-miss">🎬 영상 준비 중이에요</div>}
      {cap && <figcaption>{cap}</figcaption>}
    </figure>
  );
}

function Block({ b }) {
  switch (b.t) {
    case 'p': return <p className="lp">{b.v}</p>;
    case 'note': return <p className="note">💡 {b.v}</p>;
    case 'list': return <ul className="llist">{b.items.map((x, i) => <li key={i}>{x}</li>)}</ul>;
    case 'cards': return <div className="lcards">{b.items.map(([i, h, d]) => <div className="card" key={h}><div className="ic">{i}</div><b>{h}</b><p>{d}</p></div>)}</div>;
    case 'facts': return (
      <div className="lfacts">{b.title && <h4>{b.title}</h4>}
        <dl>{b.rows.map(([a, c]) => <div key={a}><dt>{a}</dt><dd>{c}</dd></div>)}</dl></div>);
    case 'timeline': return <ol className="ltime">{b.items.map(([y, d]) => <li key={y}><span>{y}</span><p>{d}</p></li>)}</ol>;
    case 'img': return <figure className="limg"><img src={b.src} alt={b.cap || ''} />{b.cap && <figcaption>{b.cap}</figcaption>}</figure>;
    case 'imgs': return <div className="limgs">{b.items.map(([s, c]) => <figure className="limg" key={s}><img src={s} alt={c} /><figcaption>{c}</figcaption></figure>)}</div>;
    case 'video': return <Video {...b} />;
    case 'prompt': return <div className="lprompt">{b.title && <h4>{b.title}</h4>}<CopyBox text={b.v} /></div>;
    case 'steps': return <ol className="lsteps">{b.items.map((x, i) => <li key={i}><span>{i + 1}</span><p>{x}</p></li>)}</ol>;
    case 'table': return (
      <div className="ltable"><table><thead><tr>{b.head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, k) => k === 0 ? <th key={k}>{c}</th> : <td key={k}>{c}</td>)}</tr>)}</tbody></table></div>);
    case 'compare2': return (
      <div className="lcmp">{[b.left, b.right].map(([s, h, d]) => (
        <figure key={s}><img src={s} alt={h} /><figcaption><b>{h}</b><span>{d}</span></figcaption></figure>))}</div>);
    case 'flow4': return (
      <div className="lflow">{b.items.map(([n, h, d, src, kind]) => (
        <div className="lfstep" key={n}>
          <div className="lfmedia">
            {kind === 'img' && <img src={src} alt={h} />}
            {kind === 'video' && <video src={src} autoPlay muted loop playsInline />}
            {kind === 'voice' && <div className="lfvoice">🎙️<br /><small>미오 2 · 팡팡 · 합창</small></div>}
          </div>
          <b><span>{n}</span>{h}</b><p>{d}</p>
        </div>))}</div>);
    case 'point': return <div className="point">{b.v}<small>{b.sub}</small></div>;
    default: return null;
  }
}

export default function Lecture() {
  const [cur, setCur] = useState(1);
  useEffect(() => {
    const obs = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) setCur(Number(e.target.dataset.n)); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('section[data-n]').forEach(s => obs.observe(s));
    const key = e => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      const go = n => document.getElementById('p' + n)?.scrollIntoView({ behavior: 'smooth' });
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(Math.min(PARTS.length, cur + 1)); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(Math.max(1, cur - 1)); }
    };
    window.addEventListener('keydown', key);
    return () => { obs.disconnect(); window.removeEventListener('keydown', key); };
  }, [cur]);

  let acc = 0;
  const startAt = PARTS.map(p => { const s = acc; acc += p.m; return s; });
  const clock = min => { const t = 14 * 60 + 30 + min; return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };

  return (
    <>
      <nav className="nav">
        <div className="nav-in">
          <a href="/">← 실습 길잡이</a><a href="/lecture">▶ 강의안</a>
          {PARTS.map(p => <a key={p.n} href={'#p' + p.n} className={cur === p.n ? 'on' : ''}>{p.n}</a>)}
        </div>
      </nav>
      <header className="lhero">
        <div className="brand">영유아교육디자인연구소 · {ASOF}</div>
        <h1>AI와 함께하는 <em>2시간</em><br />챗GPT · 제미나이 · 클로드</h1>
        <p>16꼭지 강의 자료 · 키보드 ← → 로 넘길 수 있어요</p>
        <ol className="ltoc">
          {PARTS.map((p, i) => <li key={p.n}><a href={'#p' + p.n}><span>{p.n}</span>{p.h}<small>{clock(startAt[i])} · {p.m}분</small></a></li>)}
        </ol>
      </header>
      <main>
        {PARTS.map((p, i) => (
          <section key={p.n} id={'p' + p.n} data-n={p.n} className="lsec">
            <div className="lhead">
              <span className="lnum">{String(p.n).padStart(2, '0')}</span>
              <div><h2>{p.h}</h2><p>{p.sub}</p></div>
              <span className="ltime-badge">{clock(startAt[i])} · {p.m}분</span>
            </div>
            {p.blocks.map((b, k) => <Block key={k} b={b} />)}
          </section>
        ))}
      </main>
      <footer>
        <b>영유아교육디자인연구소</b> · 라지숙 대표강사<br />
        <small>{ASOF} 자료예요. 요금·숫자는 바뀔 수 있으니 각 회사 공식 페이지에서 다시 확인하세요.</small>
      </footer>
    </>
  );
}
