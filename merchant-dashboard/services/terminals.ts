import type {
  SetTerminalPausedPayload,
  UnpairTerminalPayload,
  PairTerminalPayload,
  TerminalApiModel,
  TerminalModel,
} from "@/models/terminal";

import { http } from "@/lib/http";

function toTerminal(terminal: TerminalApiModel): TerminalModel {
  return {
    id: terminal.id,
    terminal_identifier: terminal.terminal_identifier,
    kind: terminal.terminal_type === "SOFTPOS_ANDROID" ? "SOFTPOS" : "POD",
    status: terminal.status === "PAUSED" ? "PAUSED" : "ACTIVE",
    hardware_mac: terminal.hardware_mac ?? null,
    firmware_version: terminal.firmware_version,
    last_heartbeat: terminal.last_heartbeat ?? null,
    paired_at: terminal.created_at,
  };
}

// Only terminals that are in service (Active or Paused) are shown; the backend already hides unpaired ones.
export const getTerminalsService = async (): Promise<TerminalModel[]> => {
  const { data } = await http.get<{ terminals: TerminalApiModel[] }>("/merchant/terminals");

  return data.terminals
    .filter((terminal) => terminal.status === "ACTIVE" || terminal.status === "PAUSED")
    .map(toTerminal);
};

export const pairTerminalService = async ({ kind, pairing_code }: PairTerminalPayload): Promise<TerminalModel> => {
  const { data } = await http.post<{ terminal: TerminalApiModel }>("/merchant/terminals/pair", {
    pairing_code,
    terminal_type: kind === "SOFTPOS" ? "SOFTPOS_ANDROID" : "ESP32_POD",
  });
  return toTerminal(data.terminal);
};

export const setTerminalPausedService = async ({ id, paused }: SetTerminalPausedPayload): Promise<TerminalModel> => {
  const { data } = await http.patch<TerminalApiModel>(`/merchant/terminals/${encodeURIComponent(id)}`, { paused });
  return toTerminal(data);
};

export const unpairTerminalService = async ({ id }: UnpairTerminalPayload): Promise<void> => {
  await http.delete(`/merchant/terminals/${encodeURIComponent(id)}`);
};
