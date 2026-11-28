export const routes = {
  home: "/",
  login: "/login",
  cards: "/cards",
  // Opens the Cards page with that card's details panel already open.
  cardDetail: (tagUid: string) => `/cards?uid=${encodeURIComponent(tagUid)}`,
  activity: "/activity",
  account: "/account",
  activate: "/activate",
  pay: (txId: string) => `/pay?tx=${encodeURIComponent(txId)}`,
};
