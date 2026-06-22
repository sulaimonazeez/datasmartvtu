// Mirrors the authEvents.jsx pattern already used for the logout signal.
// Purchase pages call emitBalanceUpdate(newBalance) the moment a purchase
// response comes back (success OR a refunded failure — the wallet can
// change either way). The dashboard subscribes and updates instantly,
// no page reload or re-fetch round trip required.

let listeners = [];

export const onBalanceUpdate = (handler) => {
  listeners.push(handler);
  return () => {
    listeners = listeners.filter((l) => l !== handler);
  };
};

export const emitBalanceUpdate = (newBalance) => {
  if (newBalance === undefined || newBalance === null) return;
  listeners.forEach((handler) => handler(newBalance));
};
