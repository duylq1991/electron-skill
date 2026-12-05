import React, { useEffect, useRef, useState } from 'react';
import { notesGateway } from './notes.gateway.js';
export function Notes() {
  const [text, setText] = useState(''), [status, setStatus] = useState('Đang đọc…'), [ready, setReady] = useState(false);
  const latest = useRef(''), initialized = useRef(false), sequence = useRef(0);
  useEffect(() => {
    let active = true;
    notesGateway.read().then(value => { if (active) { latest.current = value; initialized.current = true; setText(value); setReady(true); setStatus('Đã đọc dữ liệu'); } })
      .catch(error => { if (active) setStatus(error.message); });
    const remove = notesGateway.onClose(() => notesGateway.close(initialized.current ? latest.current : null).catch(error => setStatus(error.message)));
    return () => { active = false; remove(); };
  }, []);
  async function change(value) {
    latest.current = value; setText(value); setStatus('Đang lưu…');
    const request = ++sequence.current;
    try { await notesGateway.save(value); if (request === sequence.current) setStatus('Đã lưu trên máy'); }
    catch (error) { if (request === sequence.current) setStatus(error.message); }
  }
  return <main><p>DOMAIN · NOTES</p><h1>Ghi chú Electron</h1><p>UI → gateway → preload → IPC → service → repository.</p>
    <textarea value={text} disabled={!ready} maxLength={100000} onChange={event => change(event.target.value)} placeholder="Nhập ghi chú…" />
    <p role="status">{status}</p><small>Dữ liệu dev tách khỏi dữ liệu app đã cài.</small></main>;
}
