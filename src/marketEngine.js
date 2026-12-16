const DEFAULTS = {
  timeframeSec: 5,
  lookback: 5,
  minRatio: 0.12,
  minTicks: 25,
};

const isGreen = (candle) => candle && candle.c > candle.o;
const isRed = (candle) => candle && candle.c < candle.o;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const createCandle = (time, open) => ({
  t: time,
  o: open,
  c: open,
  h: open,
  l: open,
  ticks: [],
});

const calcDelta = (candle, previousClose) => {
  if (!candle || candle.ticks.length === 0) return null;

  let previous = previousClose;
  let side = 1;
  let ask = 0;
  let bid = 0;

  candle.ticks.forEach((tick) => {
    if (previous !== null) {
      if (tick.p > previous) side = 1;
      if (tick.p < previous) side = -1;
    }
    previous = tick.p;
    if (side > 0) ask += 1;
    else bid += 1;
  });

  const total = ask + bid;
  const delta = ask - bid;

  return {
    ask,
    bid,
    total,
    delta,
    ratio: total ? delta / total : 0,
  };
};

const findSignal = (candles, options) => {
  const index = candles.length - 1;
  const latest = candles[index];
  if (!latest || index < options.lookback) return null;

  const previous = candles[index - 1];
  const previousClose = previous ? previous.c : latest.o;
  const delta = calcDelta(latest, previousClose);
  const previousDelta = previous ? calcDelta(previous, candles[index - 2]?.c ?? latest.o) : null;
  if (!delta || delta.total < options.minTicks) return null;

  const lookback = candles.slice(index - options.lookback, index);
  const lowest = Math.min(...lookback.map((candle) => candle.l));
  const highest = Math.max(...lookback.map((candle) => candle.h));
  const flipFromSell = previousDelta && previousDelta.ratio < 0;
  const flipFromBuy = previousDelta && previousDelta.ratio > 0;

  if (latest.l <= lowest && delta.ratio >= options.minRatio && (isRed(latest) || flipFromSell)) {
    const score = clamp(Math.round(78 + Math.min(15, delta.ratio * 40) + (isRed(latest) ? 3 : 0) + (flipFromSell ? 3 : 0)), 0, 99);
    return {
      direction: 'CALL',
      type: 'DV▲',
      score,
      label: 'Delta comprador no fundo',
      info: `Mínima de ${options.lookback} velas + Δ ${delta.delta}`,
      delta,
      candle: latest,
    };
  }

  if (latest.h >= highest && delta.ratio <= -options.minRatio && (isGreen(latest) || flipFromBuy)) {
    const score = clamp(Math.round(78 + Math.min(15, -delta.ratio * 40) + (isGreen(latest) ? 3 : 0) + (flipFromBuy ? 3 : 0)), 0, 99);
    return {
      direction: 'PUT',
      type: 'DV▼',
      score,
      label: 'Delta vendedor no topo',
      info: `Máxima de ${options.lookback} velas + Δ ${delta.delta}`,
      delta,
      candle: latest,
    };
  }

  return null;
};

export function createReplayEngine(overrides = {}) {
  const options = { ...DEFAULTS, ...overrides };
  const secondsPerTick = 0.2;
  let virtualTime = Math.floor(Date.now() / 1000 / options.timeframeSec) * options.timeframeSec - 40;
  let lastRealTime = Date.now() / 1000;
  let price = 1.0875;
  let directionBias = 1;
  let current = createCandle(virtualTime, price);
  const candles = [];
  let lastSignal = null;
  let signalSequence = 0;

  const pushTick = (time, nextPrice) => {
    current.c = nextPrice;
    current.h = Math.max(current.h, nextPrice);
    current.l = Math.min(current.l, nextPrice);
    current.ticks.push({ t: time, p: nextPrice });
  };

  const closeCandle = () => {
    if (current.ticks.length < 2) return;
    candles.push({ ...current, ticks: [...current.ticks] });
    if (candles.length > 90) candles.shift();
    const signal = findSignal(candles, options);
    if (signal) {
      lastSignal = { ...signal, id: ++signalSequence };
    }
  };

  const advanceVirtualTick = () => {
    const currentBucket = Math.floor(virtualTime / options.timeframeSec) * options.timeframeSec;
    if (currentBucket > current.t) {
      closeCandle();
      current = createCandle(currentBucket, price);
    }

    if (Math.random() < 0.08) directionBias *= -1;
    const wave = Math.sin(virtualTime / 9) * 0.000005;
    const impulse = directionBias * (0.000012 + Math.random() * 0.000018) + wave;
    price = Math.max(0.5, price + impulse);
    pushTick(virtualTime, price);
    virtualTime += secondsPerTick;
  };

  const snapshot = () => {
    const remaining = options.timeframeSec - (virtualTime % options.timeframeSec);
    return {
      asset: 'AUD/USD OTC',
      payout: 92,
      price,
      candles: [...candles, { ...current, ticks: [...current.ticks] }],
      signal: lastSignal,
      nextCandle: Math.max(1, Math.ceil(remaining)),
      source: 'REPLAY / DELTA VOLUME',
    };
  };

  for (let index = 0; index < 260; index += 1) advanceVirtualTick();

  return {
    advance() {
      const realNow = Date.now() / 1000;
      const elapsed = clamp(realNow - lastRealTime, 0.2, 12);
      lastRealTime = realNow;
      const steps = Math.max(1, Math.round(elapsed / secondsPerTick));
      for (let index = 0; index < steps; index += 1) advanceVirtualTick();
      return snapshot();
    },
    snapshot,
    getSignal() {
      return lastSignal;
    },
  };
}
