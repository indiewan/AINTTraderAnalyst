import React from 'react';
import { MarketUpdate } from '../types';

interface AuditLogProps {
  logs: MarketUpdate[];
}

export function AuditLog({ logs }: AuditLogProps) {
  const [expandedId, setExpandedId] = React.useState<number | null>(null);

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between shrink-0">
        <span className="text-[10px] uppercase font-bold text-zinc-500">Live Event Audit Log</span>
        <span className="text-xs font-mono text-zinc-500">{logs.length} EVENTS</span>
      </div>
      
      <div className="overflow-y-auto p-3 flex-1 space-y-2">
        {logs.length === 0 ? (
          <div className="text-center text-zinc-600 py-8 text-xs font-mono">Waiting for events...</div>
        ) : (
          logs.map((log, idx) => {
            const isExpanded = expandedId === idx;
            const isHeartbeat = log.payload.trigger_event === "Heartbeat";
            
            return (
              <div key={idx} className={`border rounded overflow-hidden transition-colors ${isHeartbeat ? 'bg-zinc-950/50 border-zinc-800/50' : 'bg-zinc-900 border-zinc-700'}`}>
                <button 
                  onClick={() => setExpandedId(isExpanded ? null : idx)}
                  className="w-full flex items-center justify-between p-2 text-left hover:bg-zinc-800/50 transition-colors"
                >
                  <div className="flex items-center gap-2 truncate pr-2">
                    <span className="text-[10px] font-mono text-zinc-500 shrink-0">{log.payload.timestamp}</span>
                    <span className={`text-xs font-semibold truncate ${isHeartbeat ? 'text-zinc-600' : 'text-zinc-300'}`}>
                      {log.payload.trigger_event}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!isHeartbeat && log.aiEvaluation?.grade && (
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                        log.aiEvaluation.grade === 'HIGH' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                        log.aiEvaluation.grade === 'LOW' ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20' :
                        'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                      }`}>
                        {log.aiEvaluation.grade}
                      </span>
                    )}
                    <span className="font-mono text-[10px] text-zinc-400">{log.payload.current_price.toFixed(2)}</span>
                  </div>
                </button>
                
                {isExpanded && (
                  <div className="p-2 bg-[#09090b] border-t border-zinc-800">
                    <span className="mb-1 text-zinc-600 text-[9px] font-bold uppercase tracking-wider block">Raw Payload</span>
                    <pre className="text-[9px] text-zinc-400 font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed">
                      {JSON.stringify(log.payload, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
