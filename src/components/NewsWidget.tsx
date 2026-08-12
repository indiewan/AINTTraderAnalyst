import React from 'react';
import { NewsState } from '../types';

interface NewsWidgetProps {
  news?: NewsState;
}

export function NewsWidget({ news }: NewsWidgetProps) {
  if (!news) return null;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 h-56 flex flex-col">
      <span className="text-[10px] uppercase font-bold text-zinc-500 block mb-3">Economic Calendar (USD High Impact)</span>
      <div className="flex-1 space-y-3 overflow-y-auto pr-1">
        {news.events && news.events.length > 0 ? news.events.map((evt, idx) => {
          const eventTime = new Date(evt.time);
          const timeString = eventTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
          
          const isImminent = !evt.passed && evt.title === news.nextEvent && news.minutesAway < 15;
          const isNext = !evt.passed && evt.title === news.nextEvent;

          return (
            <div key={idx} className={`flex gap-3 items-start ${evt.passed ? 'opacity-50' : ''} ${isNext ? 'border-l-2 pl-3 py-1 ' + (isImminent ? 'border-rose-500 bg-rose-500/5' : 'border-amber-500 bg-amber-500/5') : ''}`}>
              <span className={`text-xs font-mono font-bold ${isImminent ? 'text-rose-400' : isNext ? 'text-amber-400' : 'text-zinc-500'}`}>{timeString}</span>
              <div className="flex-1">
                <span className={`text-xs font-bold block ${isImminent ? 'text-rose-100' : isNext ? 'text-amber-100' : 'text-zinc-300'}`}>{evt.title}</span>
                {isImminent ? (
                  <span className="text-[10px] font-bold text-rose-400 animate-pulse">IMMINENT: {news.minutesAway}m</span>
                ) : isNext ? (
                  <span className="text-[10px] font-bold text-amber-400">Next ({news.minutesAway}m)</span>
                ) : evt.passed ? (
                  <span className="text-[10px] font-bold text-zinc-600">Passed</span>
                ) : null}
              </div>
            </div>
          );
        }) : (
          <div className="text-zinc-500 text-xs text-center py-4">No remaining high impact USD news.</div>
        )}
      </div>
    </div>
  );
}
