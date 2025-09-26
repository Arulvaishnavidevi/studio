import { standardDeviation } from 'simple-statistics';

export type TimeSeriesData = {
  date: string;
  price: number;
  volume: number;
};

export type FeatureEnrichedData = TimeSeriesData & {
  movingAverage_10?: number;
  movingAverage_50?: number;
  rsi_14?: number;
  bollingerBands_20?: {
    middle: number;
    upper: number;
    lower: number;
  };
  volumeChange?: number;
  priceChange?: number;
};

/**
 * Calculates the moving average for a given window size.
 */
function calculateMovingAverage(data: number[], windowSize: number): (number | undefined)[] {
  const result: (number | undefined)[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < windowSize - 1) {
      result.push(undefined);
    } else {
      const window = data.slice(i - windowSize + 1, i + 1);
      const sum = window.reduce((acc, val) => acc + val, 0);
      result.push(sum / windowSize);
    }
  }
  return result;
}

/**
 * Calculates the Relative Strength Index (RSI) for a given window size.
 */
function calculateRSI(data: number[], windowSize: number): (number | undefined)[] {
  const result: (number | undefined)[] = [];
  let gains = 0;
  let losses = 0;

  for (let i = 0; i < data.length; i++) {
    if (i < windowSize) {
      result.push(undefined);
      if (i > 0) {
        const difference = data[i] - data[i - 1];
        if (difference > 0) {
          gains += difference;
        } else {
          losses -= difference;
        }
      }
    } else {
      if (i === windowSize) {
        // First RSI calculation
        const avgGain = gains / windowSize;
        const avgLoss = losses / windowSize;
        const rs = avgGain / avgLoss;
        result.push(100 - (100 / (1 + rs)));
      } else {
         // Subsequent RSI calculations use smoothed averages
        const difference = data[i] - data[i - 1];
        let currentGain = 0;
        let currentLoss = 0;

        if (difference > 0) {
            currentGain = difference;
        } else {
            currentLoss = -difference;
        }
        
        const lastAvgGain = (gains / windowSize) * (windowSize - 1);
        const lastAvgLoss = (losses / windowSize) * (windowSize - 1);

        const newAvgGain = (lastAvgGain + currentGain) / windowSize;
        const newAvgLoss = (lastAvgLoss + currentLoss) / windowSize;
        
        const rs = newAvgGain / newAvgLoss;
        result.push(100 - (100 / (1 + rs)));
        
        gains = (gains * (windowSize - 1) + currentGain);
        losses = (losses * (windowSize - 1) + currentLoss);
      }
    }
  }
  return result;
}

/**
 * Calculates Bollinger Bands for a given window size.
 */
function calculateBollingerBands(data: number[], windowSize: number, stdDevMultiplier: number) {
  const result: ({ middle: number; upper: number; lower: number } | undefined)[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < windowSize - 1) {
      result.push(undefined);
    } else {
      const window = data.slice(i - windowSize + 1, i + 1);
      const middle = window.reduce((sum, val) => sum + val, 0) / windowSize;
      const std = standardDeviation(window);
      result.push({
        middle,
        upper: middle + (std * stdDevMultiplier),
        lower: middle - (std * stdDevMultiplier),
      });
    }
  }
  return result;
}

/**
 * The main feature engineering pipeline.
 */
export function featureEngineeringPipeline(data: TimeSeriesData[]): FeatureEnrichedData[] {
  const prices = data.map(d => d.price);
  const volumes = data.map(d => d.volume);

  const movingAverage10 = calculateMovingAverage(prices, 10);
  const movingAverage50 = calculateMovingAverage(prices, 50);
  const rsi14 = calculateRSI(prices, 14);
  const bollingerBands20 = calculateBollingerBands(prices, 20, 2);

  return data.map((d, i) => {
    const priceChange = i > 0 ? (prices[i] - prices[i-1]) / prices[i-1] : 0;
    const volumeChange = i > 0 ? (volumes[i] - volumes[i-1]) / volumes[i-1] : 0;
    
    return {
      ...d,
      movingAverage_10: movingAverage10[i],
      movingAverage_50: movingAverage50[i],
      rsi_14: rsi14[i],
      bollingerBands_20: bollingerBands20[i],
      priceChange,
      volumeChange,
    };
  });
}
