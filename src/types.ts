export interface MarketPayload {
  timestamp: string;
  asset: string;
  current_price: number;
  trigger_event: string;
  opening_benchmarks: {
    midnight_open: number;
    position: string;
  };
  context_5m: {
    alma_value: number;
    alma_slope: string;
    vwap_value: number;
    std_dev_1_upper: number;
    std_dev_1_lower: number;
    std_dev_2_upper: number;
    std_dev_2_lower: number;
    closest_psych_level: number;
    distance_to_alma: number;
  };
  daily_range_metrics: {
    adr_5_day: number;
    current_daily_range: number;
    adr_exhaustion_percent: number;
  };
  session_liquidity: {
    previous_day_high: number;
    previous_day_low: number;
    asia_high: number;
    asia_low: number;
    london_high: number;
    london_low: number;
    london_high_swept: boolean;
    london_low_swept: boolean;
  };
  warnings: {
    us_open_volatility: boolean;
    hourly_close_approaching: boolean;
  };
}

export interface NewsEvent {
  title: string;
  time: string;
  passed: boolean;
}

export interface NewsState {
  isNewsImminent: boolean;
  nextEvent: string;
  minutesAway: number;
  events?: NewsEvent[];
}

export interface AIEvaluation {
  grade: "HIGH" | "MED" | "LOW";
  narrative: string;
  advice: string;
}

export interface MarketUpdate {
  type: string;
  payload: MarketPayload;
  news: NewsState;
  aiEvaluation: AIEvaluation;
}
