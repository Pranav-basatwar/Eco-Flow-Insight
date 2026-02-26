// Utility functions for processing water quality data

export const generateForecastData = (historicalStats: any, parameter: string, days: number = 7) => {
  const { mean, std } = historicalStats;
  const forecast = [];
  
  for (let i = 1; i <= days; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    
    // Simple trend with slight randomness
    const trend = mean + (Math.random() - 0.5) * std * 0.5;
    const upperBound = trend + std;
    const lowerBound = trend - std;
    
    forecast.push({
      date: date.toISOString().split('T')[0],
      value: parseFloat(trend.toFixed(2)),
      upper: parseFloat(upperBound.toFixed(2)),
      lower: parseFloat(lowerBound.toFixed(2)),
      parameter
    });
  }
  
  return forecast;
};

export const detectAnomaliesFromData = (data: any[], parameterKey: string, threshold: number = 2) => {
  const values = data.map(row => parseFloat(row[parameterKey])).filter(v => !isNaN(v));
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const std = Math.sqrt(values.map(x => Math.pow(x - mean, 2)).reduce((a, b) => a + b) / values.length);
  
  const anomalies = [];
  
  data.forEach((row, index) => {
    const value = parseFloat(row[parameterKey]);
    if (!isNaN(value) && Math.abs(value - mean) > threshold * std) {
      anomalies.push({
        index,
        value,
        deviation: Math.abs(value - mean),
        severity: Math.abs(value - mean) > 3 * std ? 'high' : 'medium',
        parameter: parameterKey
      });
    }
  });
  
  return anomalies;
};

export const getParameterKey = (data: any, param: string): string | null => {
  if (!data || data.length === 0) return null;
  return Object.keys(data[0]).find(key => 
    key.toLowerCase().includes(param.toLowerCase())
  ) || null;
};
