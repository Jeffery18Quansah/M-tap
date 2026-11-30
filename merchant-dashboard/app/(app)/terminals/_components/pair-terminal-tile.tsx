"use client";

import { PlusIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";

interface PairTerminalTileInterface {
  index: number;
  onClick: () => void;
}

// Dashed tile at the end of the grid, matching the wallet's "Add a card" tile.
export default function PairTerminalTile({ index, onClick }: PairTerminalTileInterface) {
  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.35, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <button
        type="button"
        onClick={onClick}
        className="flex h-full min-h-48 w-full flex-col items-center justify-center gap-3 rounded-[1.75rem] border-2 border-dashed text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <PlusIcon size={22} weight="bold" aria-hidden="true" />
        </span>
        <span className="font-medium">Pair a terminal</span>
      </button>
    </motion.div>
  );
}
