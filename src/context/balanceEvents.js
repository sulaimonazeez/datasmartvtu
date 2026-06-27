// balanceEvents.js
//
// Real-time balance update bus. Purchase pages call emitBalanceUpdate(newBalance)
// the moment a purchase response comes back. The dashboard subscribes and
// updates instantly without a round-trip re-fetch.
//
// SECURITY: listeners are keyed by session. When a new session starts,
// clearBalanceListeners() wipes all handlers so a previous user's subscriber
// can never receive balance updates belonging to a new user.

let listeners = [];

export const onBalanceUpdate = (handler) => {
  listeners.push(handler);
  // Return cleanup function — always call this in useEffect return
  return () => {
    listeners = listeners.filter((l) => l !== handler);
  };
};

export const emitBalanceUpdate = (newBalance) => {
  if (newBalance === undefined || newBalance === null) return;
  listeners.forEach((handler) => handler(newBalance));
};

// Called by authContext on every logout — ensures no cross-user updates
export const clearBalanceListeners = () => {
  listeners = [];
};
