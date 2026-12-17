import { useEffect, useState } from 'react';
import { appendSample, parseMessage, type Sample } from '../shared/model.ts';
export function useStream() {
  const [samples,setSamples] = useState<Sample[]>([]);
  const [status,setStatus] = useState<'connecting'|'connected'|'offline'>('connecting');
  useEffect(() => {
    let socket: WebSocket | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let closed = false, attempts = 0;
    const connect = () => {
      if(closed) return;
      setStatus('connecting');
      const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
      socket = new WebSocket(`${protocol}//${location.host}/stream`);
      socket.onopen = () => {attempts=0;setStatus('connected');};
      socket.onmessage = e => {
        const message = parseMessage(String(e.data));
        if(message?.type==='snapshot') setSamples(message.samples.slice(-180));
        if(message?.type==='sample') setSamples(old => appendSample(old,message.sample));
      };
      socket.onerror = () => socket?.close();
      socket.onclose = () => {
        if(closed) return;
        setStatus('offline');
        retry = setTimeout(connect, Math.min(1000*2**attempts++,15000));
      };
    };
    connect();
    return () => {closed=true;clearTimeout(retry);socket?.close();};
  },[]);
  return {samples,status};
}
