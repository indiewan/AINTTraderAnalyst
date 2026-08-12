import React, { useEffect, useState } from 'react';
import { MarketUpdate } from './types';
import { Header } from './components/Header';
import { AIEvaluationCard } from './components/AIEvaluationCard';
import { LiquidityMatrix } from './components/LiquidityMatrix';
import { AuditLog } from './components/AuditLog';
import { NewsWidget } from './components/NewsWidget';

export default function App() {
  const [latestUpdate, setLatestUpdate] = useState<MarketUpdate | null>(null);
  const [auditLogs, setAuditLogs] = useState<MarketUpdate[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');

  useEffect(() => {
    let eventSource: EventSource | null = null;
    let retryTimeout: ReturnType<typeof setTimeout>;

    const connect = () => {
      eventSource = new EventSource('/api/stream');
      
      eventSource.onopen = () => {
        setConnectionStatus('connected');
      };

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'connected') {
            console.log('Connected to stream');
          } else if (data.type === 'market_update') {
            setLatestUpdate(data);
            setAuditLogs(prev => [data, ...prev].slice(0, 100)); // Keep last 100 events
          }
        } catch (e) {
          console.error("Error parsing SSE data", e);
        }
      };

      eventSource.onerror = () => {
        setConnectionStatus('disconnected');
        eventSource?.close();
        retryTimeout = setTimeout(connect, 3000); // Reconnect after 3 seconds
      };
    };

    connect();

    return () => {
      eventSource?.close();
      clearTimeout(retryTimeout);
    };
  }, []);

  const triggerDemo = () => {
    fetch('/api/demo-trigger', { method: 'POST' });
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#09090b] text-zinc-300 font-sans overflow-hidden">
      {/* Top Header */}
      <Header payload={latestUpdate?.payload} news={latestUpdate?.news} connectionStatus={connectionStatus} onDemoTrigger={triggerDemo} />

      <div className="flex-1 flex gap-3 p-3 min-h-0">
        <section className="flex-[1.5] flex flex-col gap-3 min-h-0">
          <AIEvaluationCard 
            evaluation={latestUpdate?.aiEvaluation} 
            payload={latestUpdate?.payload}
          />
        </section>
        
        <section className="flex-1 flex flex-col gap-3 min-h-0">
          <LiquidityMatrix payload={latestUpdate?.payload} />
          <NewsWidget news={latestUpdate?.news} />
        </section>
        
        <section className="flex-1 flex flex-col gap-3 min-h-0">
          <AuditLog logs={auditLogs} />
        </section>
      </div>

      <footer className="h-14 bg-zinc-950 border-t border-zinc-800 flex items-center px-6 justify-between shrink-0">
        <div className="flex items-center gap-4 overflow-hidden">
          <span className="text-[10px] font-mono text-zinc-600 uppercase whitespace-nowrap">Event Audit Log</span>
          {latestUpdate && (
            <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-500 italic truncate">
              <span className="text-zinc-700">{latestUpdate.payload.timestamp}</span>
              [WEBHOOK] MNQ.Trig_Event -&gt; {latestUpdate.payload.trigger_event} received...
            </div>
          )}
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${latestUpdate?.aiEvaluation ? 'bg-emerald-500' : 'bg-zinc-700'}`}></div>
            <span className="text-[10px] font-bold text-zinc-500 uppercase">Gemini API {latestUpdate?.aiEvaluation ? 'Linked' : 'Waiting'}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${connectionStatus === 'connected' ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
            <span className="text-[10px] font-bold text-zinc-500 uppercase">NinjaTrader {connectionStatus === 'connected' ? 'OK' : 'ERR'}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

