import React from 'react';
import { MarketPayload, NewsState } from '../types';

interface HeaderProps {
  payload?: MarketPayload;
  news?: NewsState;
  connectionStatus: 'connecting' | 'connected' | 'disconnected';
  onDemoTrigger: () => void;
}

export function Header({ payload, news, connectionStatus, onDemoTrigger }: HeaderProps) {
  const isPremium = payload?.opening_benchmarks.position === "ABOVE_OPEN_PREMIUM";
  const priceColor = isPremium ? 'text-rose-500' : 'text-emerald-500';

  return (
    <header className="flex items-center justify-between px-6 py-3 bg-[#18181b] border-b border-zinc-800 shrink-0">
      <div className="flex items-center gap-4">
        {connectionStatus === 'connected' ? (
          <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-bold tracking-widest uppercase rounded">Live</div>
        ) : connectionStatus === 'connecting' ? (
          <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-bold tracking-widest uppercase rounded">Connecting...</div>
        ) : (
          <div className="px-3 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-bold tracking-widest uppercase rounded">Offline</div>
        )}
        <h1 className="text-lg font-semibold text-zinc-100 tracking-tight">
          {payload?.asset || "MNQ"} <span className="text-zinc-500">/ AI COMMAND</span>
        </h1>
        <button 
          onClick={onDemoTrigger}
          className="ml-4 text-[10px] bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-2 py-1 rounded transition-colors uppercase font-bold tracking-widest"
        >
          Trigger Demo
        </button>
      </div>

      <div className="flex items-center gap-8">
        <div className="flex flex-col items-end">
          <span className="text-[10px] uppercase text-zinc-500 font-bold">Current Price</span>
          <span className={`text-xl font-mono font-bold ${priceColor}`}>
            {payload?.current_price ? payload.current_price.toFixed(2) : '-----'}
          </span>
        </div>

        {news?.isNewsImminent && news.minutesAway < 15 ? (
          <div className="bg-rose-950/40 border border-rose-500/50 px-4 py-2 flex items-center gap-3 animate-pulse">
            <div className="w-2 h-2 rounded-full bg-rose-500"></div>
            <span className="text-xs font-bold text-rose-200 uppercase tracking-wider">
              NO TRADE ZONE: High Impact News Imminent ({news.minutesAway}m)
            </span>
          </div>
        ) : payload?.warnings?.us_open_volatility ? (
          <div className="bg-amber-950/40 border border-amber-500/50 px-4 py-2 flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-amber-500"></div>
            <span className="text-xs font-bold text-amber-200 uppercase tracking-wider">
              US Open Window (14:25 - 14:35)
            </span>
          </div>
        ) : payload?.warnings?.hourly_close_approaching ? (
          <div className="bg-amber-950/40 border border-amber-500/50 px-4 py-2 flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-amber-500"></div>
            <span className="text-xs font-bold text-amber-200 uppercase tracking-wider">
              Top of Hour Approaching (:55)
            </span>
          </div>
        ) : null}
      </div>
    </header>
  );
}
