import React from 'react';
import { AIEvaluation, MarketPayload } from '../types';

interface AIEvaluationCardProps {
  evaluation?: AIEvaluation;
  payload?: MarketPayload;
}

export function AIEvaluationCard({ evaluation, payload }: AIEvaluationCardProps) {
  if (!evaluation || !payload) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 flex-1 flex flex-col items-center justify-center text-zinc-500">
        <p className="text-xs uppercase tracking-widest font-bold">Awaiting Market Event...</p>
      </div>
    );
  }

  const getGradeStyle = (grade: string) => {
    switch (grade) {
      case 'HIGH':
        return 'bg-emerald-500 text-zinc-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]';
      case 'LOW':
        return 'bg-rose-500 text-zinc-950 shadow-[0_0_15px_rgba(244,63,94,0.3)]';
      case 'MED':
      default:
        return 'bg-amber-500 text-zinc-950 shadow-[0_0_15px_rgba(245,158,11,0.3)]';
    }
  };
  
  const getAdviceStyle = (grade: string) => {
    switch (grade) {
      case 'HIGH':
        return 'border-emerald-500 text-emerald-500';
      case 'LOW':
        return 'border-rose-500 text-rose-500';
      case 'MED':
      default:
        return 'border-amber-500 text-amber-500';
    }
  };

  const isPremium = payload.opening_benchmarks.position === "ABOVE_OPEN_PREMIUM";
  const sessionDelta = payload.current_price - payload.opening_benchmarks.midnight_open;
  const adrExhaustion = payload.daily_range_metrics.adr_exhaustion_percent;
  const currentRange = payload.daily_range_metrics.current_daily_range;
  const avgRange = payload.daily_range_metrics.adr_5_day;

  return (
    <>
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-4">
          <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Gemini AI Evaluation</span>
          <span className={`px-3 py-0.5 text-[11px] font-black uppercase rounded ${getGradeStyle(evaluation.grade)}`}>
            {evaluation.grade} Probability
          </span>
        </div>
        <h2 className="text-2xl font-semibold text-zinc-100 leading-tight mb-3">
          {payload.trigger_event.replace(/_/g, ' ')}
        </h2>
        <p className="text-zinc-400 text-sm leading-relaxed mb-6">
          {evaluation.narrative}
        </p>
        <div className="mt-auto space-y-3">
          <div className={`bg-zinc-950/50 border-l-4 p-3 ${getAdviceStyle(evaluation.grade).split(' ')[0]}`}>
            <span className={`text-[10px] uppercase font-bold block mb-1 ${getAdviceStyle(evaluation.grade).split(' ')[1]}`}>
              Actionable Advice
            </span>
            <p className="text-xs text-zinc-300 font-medium">{evaluation.advice}</p>
          </div>
          <div className="flex gap-2">
            <div className="flex-1 bg-zinc-800/40 p-2 rounded text-center">
              <span className="block text-[9px] uppercase text-zinc-500">Risk/Reward</span>
              <span className="text-sm font-mono text-zinc-200">1:3.2</span>
            </div>
            <div className="flex-1 bg-zinc-800/40 p-2 rounded text-center">
              <span className="block text-[9px] uppercase text-zinc-500">Symmetry</span>
              <span className="text-sm font-mono text-zinc-200">94%</span>
            </div>
            <div className="flex-1 bg-zinc-800/40 p-2 rounded text-center">
              <span className="block text-[9px] uppercase text-zinc-500">Confidence</span>
              <span className="text-sm font-mono text-zinc-200">{evaluation.grade}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 h-32 shrink-0 overflow-hidden">
        <span className="text-[10px] uppercase font-bold text-zinc-500 block mb-2">Anchor Metrics</span>
        <div className="flex justify-between items-center mt-4">
          <div>
            <span className="text-[10px] text-zinc-500 block mb-1">Midnight Open</span>
            <span className="text-lg font-mono font-bold text-zinc-100">{payload.opening_benchmarks.midnight_open.toFixed(2)}</span>
          </div>
          <div className="h-8 w-[1px] bg-zinc-800 mx-2"></div>
          <div>
            <span className="text-[10px] text-zinc-500 block mb-1">Market Position</span>
            <span className={`px-2 py-0.5 border text-[10px] font-bold rounded uppercase ${isPremium ? 'bg-rose-500/10 border-rose-500/30 text-rose-500' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'}`}>
              {isPremium ? 'Premium' : 'Discount'}
            </span>
          </div>
          <div className="h-8 w-[1px] bg-zinc-800 mx-2"></div>
          <div>
            <span className="text-[10px] text-zinc-500 block mb-1">Session Delta</span>
            <span className={`text-lg font-mono font-bold ${sessionDelta >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
              {sessionDelta >= 0 ? '+' : ''}{sessionDelta.toFixed(2)}
            </span>
          </div>
          <div className="h-8 w-[1px] bg-zinc-800 mx-2"></div>
          <div>
            <span className="text-[10px] text-zinc-500 block mb-1">ADR ({adrExhaustion.toFixed(0)}%)</span>
            <span className={`text-lg font-mono font-bold ${adrExhaustion > 80 ? 'text-amber-500' : 'text-zinc-100'}`}>
              {currentRange.toFixed(0)} <span className="text-[10px] text-zinc-500">/ {avgRange.toFixed(0)}</span>
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
