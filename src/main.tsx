import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useStream } from './useStream';
import './style.css';
function App(){
  const {samples,status}=useStream();
  const [service,setService]=useState('All services');
  const names=['Gateway','Catalog','Notifications'];
  const latest=names.map(name=>samples.filter(x=>x.service===name).at(-1)).filter(x=>x!==undefined);
  const selected=service==='All services'?latest:latest.filter(x=>x.service===service);
  const recent=samples.filter(x=>service==='All services'||x.service===service).slice(-60);
  const maximum=Math.max(150,...recent.map(x=>x.latencyMs));
  const points=recent.map((x,i)=>`${i*760/Math.max(recent.length-1,1)},${160-x.latencyMs/maximum*140}`).join(' ');
  const count=selected.reduce((a,x)=>a+x.requests,0);
  const errors=selected.reduce((a,x)=>a+x.errors,0);
  return <main><header><div><p className="eyebrow">OPERATIONS / LIVE VIEW</p><h1>Service Monitor</h1><p>Real-time telemetry from a synthetic data feed.</p></div><span className={'status '+status}>{status}</span></header>
  <section className="controls"><label htmlFor="service">Service</label><select id="service" value={service} onChange={e=>setService(e.target.value)}>{['All services',...names].map(x=><option key={x}>{x}</option>)}</select><small>Refresh: 1.5 seconds</small></section>
  <div className="cards"><article><p>Latest batch requests</p><strong>{count}</strong></article><article><p>Mean service latency</p><strong>{selected.length?Math.round(selected.reduce((a,x)=>a+x.latencyMs,0)/selected.length):0}<small> ms</small></strong></article><article><p>Latest batch error rate</p><strong>{count?(errors/count*100).toFixed(2):'0.00'}<small>%</small></strong></article></div>
  <section className="panel"><h2>Recent latency samples</h2><p>Sequential observations, not an aggregated time series.</p><svg viewBox="0 0 760 170" role="img" aria-label="Recent latency in milliseconds">{[20,65,110,155].map(y=><line key={y} x1="0" y1={y} x2="760" y2={y} stroke="#243349"/>)}<polyline points={points} fill="none" stroke="#42d9bc" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/></svg></section>
  <section className="panel"><h2>Service breakdown</h2><div className="table-wrap"><table><thead><tr><th>Service</th><th>Requests / batch</th><th>Latency</th><th>Errors</th><th>Last update</th></tr></thead><tbody>{selected.map(x=><tr key={x.service}><td>{x.service}</td><td>{x.requests}</td><td>{x.latencyMs} ms</td><td>{x.errors}</td><td>{new Date(x.timestamp).toLocaleTimeString()}</td></tr>)}</tbody></table></div></section>
  <footer>Portfolio demo · Generated data only · No production systems connected</footer></main>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
