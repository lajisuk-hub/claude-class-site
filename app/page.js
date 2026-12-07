'use client';
import { useEffect, useState } from 'react';
import { TODAY, FLOW, PREP, TERMS, CAN, SAFETY, KEEP, MEDIA, APPS, DAY, COOP, FORMULA, MORNING, FAQ } from './data';

const NAV = [
  ['today', '오늘 연수'], ['prep', '준비'], ['claude', '클로드란'], ['safe', '안전하게'],
  ['formula', '말하는 법'], ['media', '실습①'], ['apps', '실습②'], ['coop', '함께 쓰기'],
  ['day', '하루과정'], ['morning', '디지털 도구'], ['faq', '막힐 때'],
];

function fill(p, v) {
  return p
    .replaceAll('{age}', v.age || '5세')
    .replaceAll('{topic}', v.topic || '겨울')
    .replaceAll('{need}', v.need || '말로 표현하기 어려운');
}

function CopyBox({ text, small }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t);
      t.select(); document.execCommand('copy'); t.remove();
    }
    setDone(true); setTimeout(() => setDone(false), 1800);
  };
  return (
    <div className={'prompt' + (small ? ' small' : '')}>
      <pre>{text}</pre>
      <button onClick={copy} className={done ? 'copied' : ''}>{done ? '✔ 복사됐어요' : '📋 복사하기'}</button>
    </div>
  );
}

export default function Page() {
  const [v, setV] = useState({ age: '5세', topic: '겨울', need: '말로 표현하기 어려운' });
  const [checked, setChecked] = useState({});
  const [open, setOpen] = useState(null);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem('ccs-v') || 'null'); if (s) setV(s);
      const c = JSON.parse(localStorage.getItem('ccs-c') || 'null'); if (c) setChecked(c);
    } catch {}
  }, []);
  const setField = (k, val) => setV(prev => {
    const n = { ...prev, [k]: val }; localStorage.setItem('ccs-v', JSON.stringify(n)); return n;
  });
  const toggle = i => setChecked(prev => {
    const n = { ...prev, [i]: !prev[i] }; localStorage.setItem('ccs-c', JSON.stringify(n)); return n;
  });
  const doneCount = SAFETY.filter((_, i) => checked[i]).length;

  return (
    <>
      <nav className="nav">
        <div className="nav-in">
          {NAV.map(([id, n]) => <a key={id} href={'#' + id}>{n}</a>)}
        </div>
      </nav>

      <header className="hero" id="top">
        <div className="hero-txt">
          <div className="brand">영유아교육디자인연구소</div>
          <h1>우리원의 <em>작은 개발자!</em><br />클로드 연수 길잡이</h1>
          <p>화면을 보며 하나씩 따라 하고, 프롬프트는 <b>복사 단추</b> 한 번으로.<br />오늘 배운 것은 이 페이지에 다 있어요.</p>
          <a className="btn" href="#media">바로 실습하러 가기 →</a>
        </div>
        <img src="/cover.jpg" alt="Digital+Claude 하루과정 표지" />
      </header>

      <main>
        <section id="today">
          <h2>📌 오늘의 연수</h2>
          <div className="today">
            <div className="org">{TODAY.org}</div>
            <div className="ttl">{TODAY.title}</div>
            <div className="meta">
              <span>🗓 {TODAY.date}</span><span>⏰ {TODAY.time}</span><span>👩‍🏫 {TODAY.who}</span>
            </div>
            <h3>연수 목적</h3>
            <ol className="goals">{TODAY.goals.map((g, i) => <li key={i}>{g}</li>)}</ol>
          </div>
          <h3>오늘의 흐름</h3>
          <div className="flow">
            {FLOW.map(f => (
              <div className="step" key={f.t}>
                <div className="tm">{f.t}<small>{f.m}</small></div>
                <div><b>{f.h}</b><p>{f.d}</p></div>
              </div>
            ))}
          </div>
        </section>

        <section id="prep">
          <h2>🎒 시작 전 준비</h2>
          <div className="grid4">
            {PREP.map(p => (
              <div className="card" key={p.h}>
                <div className="ic">{p.i}</div><b>{p.h}</b><p>{p.d}</p>
                {p.link && <a href={p.link} target="_blank" rel="noreferrer">열기 ↗</a>}
              </div>
            ))}
          </div>
          <h3>시작 전, 용어 정리 먼저!</h3>
          <dl className="terms">
            {TERMS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
          </dl>
        </section>

        <section id="claude">
          <h2>✳️ 클로드란 무엇인가요?</h2>
          <p className="lead">사람처럼 <b>글로 대화하는 AI</b>예요. 궁금한 것을 문장으로 물어보면 문장으로 답해 줘요. <span className="accent">챗GPT의 기능 + 바이브코딩!</span></p>
          <div className="chat">
            <div className="me">오늘 회의 내용을 세 줄로 정리해 줘.</div>
            <div className="ai">네! 회의 핵심을 세 가지로 정리하면 다음과 같습니다…</div>
          </div>
          <div className="grid3">
            {CAN.map(([i, h, d]) => <div className="card" key={h}><div className="ic">{i}</div><b>{h}</b><p>{d}</p></div>)}
          </div>
          <div className="point">모르는 건 물어보자!!! <small>누구한테? → 클로드한테!</small></div>
        </section>

        <section id="safe">
          <h2>🛡️ 클로드 안전하게 쓰기</h2>
          <p className="lead">웹이든 앱이든 휴대폰이든, 내가 쓴 글은 <b>회사 서버로 보내져</b> 처리돼요. 앱이라고 더 안전한 건 아니에요. 그래서 처음부터 조심!</p>
          <div className="keep">
            {KEEP.map(([a, b, c]) => <div key={a}><small>{a}</small><b>{b}</b><p>{c}</p></div>)}
          </div>
          <h3>나의 안전 체크리스트 <span className="badge">{doneCount} / {SAFETY.length}</span></h3>
          <ul className="check">
            {SAFETY.map((s, i) => (
              <li key={i} className={checked[i] ? 'on' : ''} onClick={() => toggle(i)}>
                <span className="box">{checked[i] ? '✔' : ''}</span>
                <div><b>{s.h}</b><p>{s.d}</p></div>
              </li>
            ))}
          </ul>
          {doneCount === SAFETY.length && <div className="good">🎉 모두 확인했어요! 이제 안심하고 실습해요.</div>}
          <p className="note">💡 「지워 줘」라고 말로 부탁해도 대화는 지워지지 않아요. 삭제 단추는 내가 직접 눌러요.</p>
        </section>

        <section id="formula">
          <h2>🗝️ 클로드에게 말하는 법 (5가지 조각)</h2>
          <div className="formula">
            {FORMULA.map(([a, b], i) => <div key={a}><span>{i + 1}</span><b>{a}</b><p>“{b}”</p></div>)}
          </div>
          <p className="note">한 번에 완벽하지 않아도 괜찮아요. 받은 결과를 보고 “더 크게”, “4세 눈높이로”처럼 이어서 고쳐 달라고 하면 돼요.</p>
        </section>

        <section id="media">
          <h2>🎨 실습 ① 모든 아이를 위한 교수매체 만들기</h2>
          <p className="lead">아래 세 칸을 우리 반에 맞게 바꾸면, 모든 프롬프트가 <b>자동으로 바뀌어요.</b> 그대로 복사해서 클로드에 붙여넣기!</p>
          <div className="fields">
            <label>연령<input value={v.age} onChange={e => setField('age', e.target.value)} placeholder="예: 4세" /></label>
            <label>놀이 주제·상황<input value={v.topic} onChange={e => setField('topic', e.target.value)} placeholder="예: 겨울, 병원 놀이" /></label>
            <label>함께 배려할 아이 특성<input value={v.need} onChange={e => setField('need', e.target.value)} placeholder="예: 소리에 예민한, 소근육이 약한" /></label>
          </div>
          <p className="note">🔒 아이 이름·진단명 대신 “소리에 예민한”처럼 <b>특성</b>만 적어요.</p>
          <div className="mediagrid">
            {MEDIA.map(m => (
              <article className="mcard" key={m.id}>
                <div className="mh"><span className="ic">{m.i}</span><div><b>{m.h}</b><em>{m.tag}</em></div></div>
                <p>{m.why}</p>
                <CopyBox text={fill(m.p, v)} />
              </article>
            ))}
          </div>
        </section>

        <section id="apps">
          <h2>📱 실습 ② 말로 놀이 앱 만들기 (바이브코딩)</h2>
          <p className="lead">코드를 몰라도 괜찮아요. 말로 설명하면 클로드가 교실 TV·전자칠판에 띄울 화면을 만들어 줘요.</p>
          <div className="grid2">
            {APPS.map(a => <article className="mcard" key={a.h}><b className="big">{a.h}</b><CopyBox text={fill(a.p, v)} /></article>)}
          </div>
          <div className="tipline">만든 뒤에는 이렇게 이어서 → <code>버튼을 더 크게 해 줘</code> <code>소리를 더 천천히</code> <code>틀리면 한 번 더 기회를 줘</code> <code>버셀로 배포해서 링크로 만들어 줘</code></div>
        </section>

        <section id="coop">
          <h2>🤝 함께 쓰기: 협력교수</h2>
          <p className="lead">통합학급·특수·일반학급 선생님이 같은 프롬프트로 계획을 세우고, 결과를 나눠 보세요.</p>
          <article className="mcard"><b className="big">🧑‍🤝‍🧑 {COOP.h}</b><CopyBox text={fill(COOP.p, v)} /></article>
        </section>

        <section id="day">
          <h2>✳️ 클로드 하루과정 4가지</h2>
          <p className="lead">평소 하루과정(오후)에서 하는 실습이에요. 연수 뒤 혼자 해 보세요.</p>
          <div className="acc">
            {DAY.map((d, i) => (
              <div key={d.h} className={'accitem' + (open === i ? ' open' : '')}>
                <button onClick={() => setOpen(open === i ? null : i)}><b>{d.h}</b><span>{open === i ? '−' : '+'}</span></button>
                {open === i && <div className="accbody"><p>{d.d}</p>{d.p.map((p, k) => <CopyBox key={k} text={p} small />)}</div>}
              </div>
            ))}
          </div>
          <img className="wide" src="/pc-clean.jpg" alt="클로드로 내 컴퓨터 정리하기" />
        </section>

        <section id="morning">
          <h2>🌈 함께 쓰면 좋은 디지털 도구</h2>
          <p className="lead">하루과정 오전에 배우는 도구들이에요. 그림·챗봇·슬라이드·영상까지!</p>
          <div className="grid2">
            {MORNING.map(m => (
              <a className="tool" key={m.h} href={m.link} target="_blank" rel="noreferrer">
                <img src={m.img} alt={m.h} /><b>{m.h}</b><p>{m.d}</p>
              </a>
            ))}
          </div>
        </section>

        <section id="faq">
          <h2>🆘 막힐 때</h2>
          {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>
      </main>

      <footer>
        <b>영유아교육디자인연구소</b> · 라지숙 대표강사<br />
        <small>이 페이지는 연수 참여 선생님을 위한 자료예요. 즐겁게 만들어 보세요! ✳️</small>
      </footer>
    </>
  );
}
