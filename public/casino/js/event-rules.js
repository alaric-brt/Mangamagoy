export const boostedProbability = (probability, multiplier) => Math.min(1, Math.max(0, probability * multiplier));
export const boostedGain = (gain, multiplier) => Math.floor(gain * multiplier);
export const bestOutcome = (outcomes, score) => outcomes.reduce((best, item) => score(item) > score(best) ? item : best);