import React from "react";
import { APP_ENV, IS_PROD } from "@/config/env";

export default function EnvironmentBadge() {
  if (IS_PROD) return null;

  const isStaging = APP_ENV === "staging";

  return (
    <div
      className={`fixed bottom-3 right-3 z-50 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-lg pointer-events-none select-none border ${
        isStaging
          ? "bg-purple-900/90 text-purple-200 border-purple-500/50"
          : "bg-amber-900/90 text-amber-200 border-amber-500/50"
      }`}
    >
      {APP_ENV}
    </div>
  );
}

