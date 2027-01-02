export const priceOf = (amount: number, rate: number): number => {
  const withRate = (value: number): number => value * rate;

  return withRate(amount);
};
