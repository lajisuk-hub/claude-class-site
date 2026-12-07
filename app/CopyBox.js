'use client';
import { useState } from 'react';

export default function CopyBox({ text, small }) {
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
