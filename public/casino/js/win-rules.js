// Une victoire désigne un bénéfice net positif, pas une mise rendue.
export const isWin = (stake, gain) => Number.isSafeInteger(stake) && Number.isSafeInteger(gain) && stake > 0 && gain > stake;
