'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import './deck.css';
import { SLIDES, PARTS, ORDER, ACTS, TITLE, SUBTITLE, ORG, PLACE, LECTURE_SHORT, START_MIN, ASOF } from './slides';

const lines = t => (t || '').split('\n').map((l, i, a) => <span key={i}>{l}{i < a.length - 1 && <br />}</span>);
const part = n => PARTS[n - 1];
const startOf = {}; { let acc = 0; ORDER.forEach(n => { startOf[n] = acc; acc += part(n).m; }); }
const clock = min => { const t = START_MIN + min; return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const num = n => String(ORDER.indexOf(n) + 1).padStart(2, '0');

function CopyBtn({ text }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); }
    catch { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
    setDone(true); setTimeout(() => setDone(false), 1600);
  };
  return <button className={`dCopy ${done ? 'ok' : ''}`} onClick={copy}>{done ? '✔ 복사됐어요' : '📋 복사'}</button>;
}

function Prompt({ title, v, big }) {
  return (
    <div className={`dPrompt ${big ? 'big' : ''}`}>
      <div className="dPHead"><b>{title}</b><CopyBtn text={v} /></div>
      <pre>{v}</pre>
    </div>
  );
}

function Video({ src, poster }) {
  const [ok, setOk] = useState(true);
  return (
    <div className="dVbox">
      {ok ? <video src={poster ? src : src + "#t=0.5"} poster={poster} controls playsInline preload="metadata" onError={() => setOk(false)} />
        : <div className="dMiss">🎬 영상 준비 중이에요</div>}
    </div>
  );
}

function Poll({ s }) {
  const [on, setOn] = useState(null);
  return (
    <div className="sl poll">
      <h2 className="sTitle">{s.title}</h2><p className="sSub small">{s.sub}</p>
      <div className="pollRow">{s.options.map(([i, t], k) => (
        <button key={k} className={`pollOpt ${on === k ? 'on' : ''}`} onClick={() => setOn(on === k ? null : k)}>
          <span>{i}</span><b>{t}</b>{on === k && <em>✋ 손 들어 주세요!</em>}
        </button>))}</div>
    </div>
  );
}

function Quiz({ s }) {
  const [open, setOpen] = useState({});
  return (
    <div className="sl quiz">
      <h2 className="sTitle">{s.title}</h2>
      <div className="quizRow">{s.items.map(([i, q, a, why], k) => (
        <button key={k} className={`quizCard ${open[k] ? 'open' : ''}`} onClick={() => setOpen(o => ({ ...o, [k]: !o[k] }))}>
          <span className="qi">{i}</span><p className="qq">{q}</p>
          {open[k] ? <div className="qa"><b>{a}</b><small>{why}</small></div> : <div className="qtap">눌러서 답 보기</div>}
        </button>))}</div>
    </div>
  );
}

function Check({ s }) {
  const [on, setOn] = useState({});
  const n = Object.values(on).filter(Boolean).length;
  return (
    <div className="sl check">
      <h2 className="sTitle">{s.title}</h2><p className="sSub small">{s.sub}</p>
      <ul className="chkList">{s.items.map((t, k) => (
        <li key={k} className={on[k] ? 'on' : ''} onClick={() => setOn(o => ({ ...o, [k]: !o[k] }))}><span>{on[k] ? '✔' : ''}</span>{t}</li>))}</ul>
      <p className={`chkCnt ${n === s.items.length ? 'all' : ''}`}>{n === s.items.length ? '🎉 모두 준비됐어요! 실습을 시작해요' : `${n} / ${s.items.length}`}</p>
    </div>
  );
}

function Pledge({ s }) {
  const [v, setV] = useState('');
  useEffect(() => { try { setV(localStorage.getItem('ccs-pledge') || ''); } catch {} }, []);
  const set = x => { setV(x); try { localStorage.setItem('ccs-pledge', x); } catch {} };
  return (
    <div className="sl pledge">
      <h2 className="sTitle">{s.title}</h2><p className="sSub small">{s.sub}</p>
      <textarea value={v} onChange={e => set(e.target.value)} onKeyDown={e => e.stopPropagation()} placeholder="예) 다음 주 주간 계획안 초안을 클로드에게 맡겨 볼래요" />
      <div className="plEx">{s.examples.map(x => <button key={x} onClick={() => set(x)}>{x}</button>)}</div>
    </div>
  );
}

function Foot({ s }) { return s.foot ? <p className="dFoot">💡 {s.foot}</p> : null; }

function Slide({ s, jump }) {
  const p = s.ch ? part(s.ch) : null;
  switch (s.type) {
    case 'qr': return (
      <div className="sl qrS">
        <div className="qrLeft">
          <p className="kick">강의 시작 전에</p>
          <h2 className="bigT">{lines(s.title)}</h2>
          <ol className="qrSteps">
            <li><span>1</span><p>휴대폰 <b>카메라</b>를 켜고 QR을 비춰 주세요</p></li>
            <li><span>2</span><p>화면에 뜨는 <b>주소</b>를 눌러 강의안을 여세요</p></li>
            <li><span>3</span><p>프롬프트 옆 <b>📋 복사</b>를 누르면 바로 쓸 수 있어요</p></li>
          </ol>
        </div>
        <div className="qrRight"><img src="/lecture/qr.svg" alt="강의안 QR" /><p>{LECTURE_SHORT}</p></div>
      </div>);
    case 'cover': return (
      <div className="sl cover">
        <div className="coverImg" style={{ backgroundImage: 'url(/lecture/crosswalk.jpg)' }} />
        <div className="coverText">
          <p className="kick">AI(클로드) 활용 맞춤형 교수매체 제작 교원 연수</p>
          <h1>{TITLE}</h1>
          <p className="coverSub">{SUBTITLE}</p>
          <p className="org">{PLACE}<br />{ORG} · 라지숙 대표강사</p>
        </div>
      </div>);
    case 'agenda': return (
      <div className="sl agenda">
        <h2 className="sTitle">{s.title}</h2>
        <div className="agActs">{ACTS.map(a => (
          <div key={a.name} className="agAct"><h4>{a.name}</h4>
            {a.parts.map(n => <button key={n} onClick={() => jump(n)}><span>{num(n)}</span><b>{part(n).h}</b><small>{clock(startOf[n])}</small></button>)}
          </div>))}</div>
      </div>);
    case 'act': { const a = ACTS[s.act]; return (
      <div className="sl act">
        <p className="actNo">{s.act + 1 < ACTS.length ? `PART ${s.act + 1}` : 'FINISH'}</p>
        <h2>{a.name}</h2><p className="actSub">{a.sub}</p>
        <div className="actParts">{a.parts.map(n => <span key={n}>{num(n)} {part(n).h}</span>)}</div>
      </div>); }
    case 'part': return (
      <div className="sl partS">
        <span className="pNum">{num(s.ch)}</span>
        <div className="pText"><h2>{p.h}</h2><p>{p.sub}</p>
          <span className="pTime">⏱ {clock(startOf[s.ch])} · {p.m}분</span></div>
        <div className="pDots">{ORDER.map(n => <i key={n} className={n === s.ch ? 'on' : ORDER.indexOf(n) < ORDER.indexOf(s.ch) ? 'done' : ''} />)}</div>
      </div>);
    case 'question': return (
      <div className="sl question">
        <div className="qMark">Q</div>
        <h2 className="qT">{lines(s.q)}</h2>
        {s.sub && <p className="sSub">{lines(s.sub)}</p>}
      </div>);
    case 'big': return (
      <div className="sl big">
        {s.kicker && <p className="kick">{s.kicker}</p>}
        <h2 className="bigT">{lines(s.title)}</h2>
        {s.sub && <p className="sSub">{lines(s.sub)}</p>}
      </div>);
    case 'cards': return (
      <div className={`sl cardsS n${s.items.length}`}>
        <h2 className="sTitle">{s.title}</h2>
        <div className="dCards">{s.items.map(([i, h, d]) => <div className="dCard" key={h}><span>{i}</span><b>{h}</b><p>{d}</p></div>)}</div>
        <Foot s={s} />
      </div>);
    case 'formula': return (
      <div className="sl formula">
        <h2 className="sTitle">{s.title}</h2>
        <div className="fRow">{s.items.map(([i, h, d], k) => (
          <div key={h} className="fItem">{k > 0 && <em>+</em>}<div><span>{i}</span><b>{h}</b><p>{d}</p></div></div>))}</div>
        <Foot s={s} />
      </div>);
    case 'facts': return (
      <div className="sl factsS">
        <h2 className="sTitle">{s.title}</h2>
        <dl className="dFacts">{s.rows.map(([a, c]) => <div key={a}><dt>{a}</dt><dd>{c}</dd></div>)}</dl>
        <Foot s={s} />
      </div>);
    case 'timeline': return (
      <div className="sl timeS">
        <h2 className="sTitle">{s.title}</h2>
        <ol className="dTime">{s.items.map(([y, d]) => <li key={y}><span>{y}</span><p>{d}</p></li>)}</ol>
      </div>);
    case 'list': return (
      <div className="sl listS">
        <h2 className="sTitle">{s.title}</h2>
        <ul className="dList">{s.items.map((x, i) => <li key={i}>{x}</li>)}</ul>
        <Foot s={s} />
      </div>);
    case 'imgPrompt': return (
      <div className="sl imgP">
        <h2 className="sTitle">{s.title}</h2>
        <div className="ipRow">
          <figure><img src={s.img.src} alt="" /><figcaption>{s.img.cap}</figcaption></figure>
          <div className="ipRight">{s.prompts.map(x => <Prompt key={x.title} {...x} />)}</div>
        </div>
      </div>);
    case 'imgs': return (
      <div className="sl imgsS">
        <h2 className="sTitle">{s.title}</h2>
        <div className="dImgs">{s.items.map(([src, c]) => <figure key={src}><img src={src} alt="" /><figcaption>{c}</figcaption></figure>)}</div>
      </div>);
    case 'compare2': return (
      <div className="sl cmp2">
        <h2 className="sTitle">{s.title}</h2>
        <div className="dCmp">{[s.left, s.right].map(([src, h, d]) => (
          <figure key={src}><div className="ci"><img src={src} alt={h} /></div><figcaption><b>{h}</b><span>{d}</span></figcaption></figure>))}</div>
      </div>);
    case 'video': return (
      <div className="sl videoS">
        <h2 className="sTitle">{s.title}</h2>
        <Video src={s.src} poster={s.poster} />
      </div>);
    case 'prompt': return (
      <div className={`sl promptS ${s.side ? 'withSide' : ''}`}>
        <h2 className="sTitle">{s.title}</h2>
        <div className="psRow">
          <Prompt title="그대로 복사해서 쓰세요" v={s.v} big />
          {s.side && <div className="psSide"><h4>{s.side.title}</h4><dl className="dFacts sm">{s.side.rows.map(([a, c]) => <div key={a}><dt>{a}</dt><dd>{c}</dd></div>)}</dl></div>}
        </div>
        <Foot s={s} />
      </div>);
    case 'prompts': return (
      <div className="sl promptsS">
        <h2 className="sTitle">{s.title}</h2>
        <div className="pp">{s.items.map(x => <Prompt key={x.title} {...x} />)}</div>
        <Foot s={s} />
      </div>);
    case 'steps': return (
      <div className="sl stepsS">
        <h2 className="sTitle">{s.title}</h2>
        <ol className="dSteps">{s.items.map((x, i) => <li key={i}><span>{i + 1}</span><p>{x}</p></li>)}</ol>
        <Foot s={s} />
      </div>);
    case 'table': return (
      <div className="sl tableS">
        <h2 className="sTitle">{s.title}</h2>
        <table className="dTable"><thead><tr>{s.head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
          <tbody>{s.rows.map((r, i) => <tr key={i}>{r.map((c, k) => k === 0 ? <th key={k}>{c}</th> : <td key={k}>{c}</td>)}</tr>)}</tbody></table>
        <Foot s={s} />
      </div>);
    case 'flow4': return (
      <div className="sl flowS">
        <h2 className="sTitle">{s.title}</h2>
        <div className="dFlow">{s.items.map(([n, h, d, src, kind]) => (
          <div className="dfStep" key={n}>
            <div className="dfMedia">
              {kind === 'img' && <img src={src} alt={h} />}
              {kind === 'video' && <video src={src} autoPlay muted loop playsInline />}
              {kind === 'voice' && <div className="dfVoice">🎙️<small>미오 2 · 팡팡 · 합창</small></div>}
            </div>
            <b><span>{n}</span>{h}</b><p>{d}</p>
          </div>))}</div>
        <Foot s={s} />
      </div>);
    case 'point': return (
      <div className="sl pointS">
        <h2 className="ptT">{s.v}</h2><p className="ptSub">{s.sub}</p>
        <Foot s={s} />
      </div>);
    case 'poll': return <Poll s={s} />;
    case 'quiz': return <Quiz s={s} />;
    case 'check': return <Check s={s} />;
    case 'pledge': return <Pledge s={s} />;
    case 'qna': return (
      <div className="sl qna"><div className="qnaMark">Q&amp;A</div><h2 className="bigT">{s.title}</h2><p className="sSub">{s.sub}</p><p className="org dk">{ORG} · {ASOF}</p></div>);
    default: return null;
  }
}

const label = s => {
  const t = s.title || s.q || s.v;
  if (s.type === 'part') return `【${part(s.ch).h}】`;
  if (s.type === 'act') return `— ${ACTS[s.act].name} —`;
  if (s.type === 'cover') return '표지';
  return (t || s.type).replace(/\n/g, ' ');
};

export default function Deck() {
  const sp = useSearchParams(); const router = useRouter();
  const N = SLIDES.length;
  const [i, setI] = useState(() => Math.min(N - 1, Math.max(0, (parseInt(sp.get('s') || '1', 10) || 1) - 1)));
  const [note, setNote] = useState(false);
  const [menu, setMenu] = useState(false);
  const [scale, setScale] = useState(1);
  const go = useCallback(d => setI(x => Math.min(N - 1, Math.max(0, x + d))), [N]);
  const jump = n => { const k = SLIDES.findIndex(x => x.ch === n && x.type === 'part'); if (k >= 0) setI(k); };
  useEffect(() => { router.replace(`/lecture?s=${i + 1}`, { scroll: false }); }, [i]); // eslint-disable-line
  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / 1600, (window.innerHeight - 56) / 900));
    fit(); window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit);
  }, []);
  useEffect(() => {
    const k = e => {
      if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(1); }
      else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(-1); }
      else if (e.key === 'n' || e.key === 'N' || e.key === 'ㅜ') setNote(v => !v);
      else if (e.key === 'f' || e.key === 'F' || e.key === 'ㄹ') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); }
      else if (e.key === 'Escape') setMenu(false);
    };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [go]);
  const s = SLIDES[i];
  const showTag = !!s.ch &&!['part', 'act', 'cover', 'qr'].includes(s.type);
  return (
    <div className="deck">
      <div className="stageWrap">
        <div className="stage" style={{ transform: `scale(${scale})` }}>
          <Slide key={i} s={s} jump={jump} />
          {showTag && <div className="chTag">{num(s.ch)} · {part(s.ch).h}</div>}
        </div>
        <button className="edge l" aria-label="이전" onClick={() => go(-1)} />
        <button className="edge r" aria-label="다음" onClick={() => go(1)} />
      </div>
      <div className="bar">
        <a href="/" className="barBtn">⌂</a>
        <button className="barBtn" onClick={() => setMenu(m => !m)}>☰ 목차</button>
        <button className="barBtn" onClick={() => go(-1)} disabled={i === 0}>◀</button>
        <div className="prog"><div style={{ width: `${((i + 1) / N) * 100}%` }} /></div>
        <span className="cnt">{i + 1} / {N}</span>
        <button className="barBtn" onClick={() => go(1)} disabled={i === N - 1}>▶</button>
        <button className={`barBtn ${note ? 'on' : ''}`} onClick={() => setNote(v => !v)}>📝 메모</button>
        <button className="barBtn" onClick={() => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()}>⛶</button>
      </div>
      {note && <div className="notePane"><b>말하기 메모</b>{s.note}</div>}
      {menu && (
        <div className="menu" onClick={() => setMenu(false)}>
          <div className="menuIn" onClick={e => e.stopPropagation()}>
            <a className="mRead" href="/read">📄 한 장으로 읽기(스크롤)</a>
            {SLIDES.map((x, k) => (
              <button key={k} className={`${k === i ? 'cur' : ''} ${x.type === 'act' ? 'act' : x.type === 'part' ? 'pt' : ''}`} onClick={() => { setI(k); setMenu(false); }}>
                {x.type === 'act' || x.type === 'part' ? '' : `${k + 1}. `}{label(x)}
              </button>))}
          </div>
        </div>)}
    </div>
  );
}
