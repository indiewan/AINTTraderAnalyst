import React from 'react';
import { MarketPayload } from '../types';

interface LiquidityMatrixProps {
  payload?: MarketPayload;
}

export function LiquidityMatrix({ payload }: LiquidityMatrixProps) {
  if (!payload) return null;

  const { session_liquidity } = payload;

  const LevelRow = ({ label, swept, isPrevDay }: { label: string, swept?: boolean, isPrevDay?: boolean }) => (
    <div className={`flex justify-between items-center p-2 bg-zinc-950/50 rounded ${isPrevDay ? 'border border-rose-500/20' : ''}`}>
      <span className={`text-xs font-medium ${isPrevDay ? 'text-rose-200' : 'text-zinc-300'}`}>{label}</span>
      {swept ? (
        <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 border border-emerald-500/30 px-1.5 rounded uppercase">Swept</span>
      ) : (
        <span className="text-[10px] font-bold text-zinc-600 border border-zinc-800 px-1.5 rounded uppercase">Unswept</span>
      )}
    </div>
  );

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex-1">
      <span className="text-[10px] uppercase font-bold text-zinc-500 block mb-3">Session Liquidity Matrix</span>
      <div className="space-y-2">
        <LevelRow label="Asia High" swept={false} />
        <LevelRow label="Asia Low" swept={true} />
        <LevelRow label="London High" swept={session_liquidity.london_high_swept} />
        <LevelRow label="London Low" swept={session_liquidity.london_low_swept} />
        <LevelRow label="Prev Day High" swept={true} isPrevDay />
      </div>
    </div>
  );
}
