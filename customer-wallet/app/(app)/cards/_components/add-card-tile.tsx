"use client";

import { PlusIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import Link from "next/link";

import { routes } from "@/routes";

interface AddCardTileInterface {
  index: number;
}

// Dashed tile at the end of the grid, so adding a card is always one click away.
export default function AddCardTile({ index }: AddCardTileInterface) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.35, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        href={routes.activate}
        className="flex h-48 flex-col items-center justify-center gap-3 rounded-[1.75rem] border-2 border-dashed text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <PlusIcon size={22} weight="bold" aria-hidden="true" />
        </span>
        <span className="font-medium">Add a card or sticker</span>
      </Link>
    </motion.div>
  );
}
