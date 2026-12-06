export const routes = {
  overview: "/",
  login: "/login",
  risk: "/risk",
  merchants: "/merchants",
  terminals: "/terminals",
  tokens: "/tokens",
  audit: "/audit",
  system: "/system",
  account: "/account",
  // Opens the audit log already filtered to one tag, merchant or terminal.
  auditFor: (entityId: string) => `/audit?entity_id=${encodeURIComponent(entityId)}`,
};
