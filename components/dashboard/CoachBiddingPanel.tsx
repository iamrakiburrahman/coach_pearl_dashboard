/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import Image from "next/image";
import { MdStar } from "react-icons/md";

interface CoachBiddingPanelProps {
  bids?: any[];
}

export default function CoachBiddingPanel({ bids = [] }: CoachBiddingPanelProps) {
  const safeBids = Array.isArray(bids) ? bids : [];

  return (
    <div className="bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col lg:col-span-4 font-sans">
      <h2 className="text-lg font-bold text-slate-900 mb-4 border-b border-border pb-3">
        Featured Coaches Bidding
      </h2>

      {safeBids.length === 0 ? (
        <div className="py-8 text-center text-xs text-[#6D6D6D]">
          No bidding activity found
        </div>
      ) : (
        <div className="space-y-4 overflow-y-auto flex-1 max-h-[300px] pr-1">
          {safeBids.map((bid) => {
            const rank = bid?.rank ?? bid?.slot_number ?? 1;
            const coachName = bid?.coach_name || bid?.name || "Open Slot";
            const coachAvatar = bid?.coach_avatar || bid?.avatar || "/default-avatar.svg";
            const winningBid = bid?.current_winning_bid ?? bid?.bidAmount ?? 0;
            const isRaffle = bid?.type === "LOTTERY" || bid?.is_raffle_winner || bid?.isRaffleWinner;

            return (
              <div
                key={bid?.rank || bid?.slot_number || Math.random()}
                className="flex items-center justify-between text-sm py-2 border-b border-dashed border-zinc-100 last:border-b-0"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`font-bold text-sm min-w-[24px] shrink-0 ${
                      rank <= 2 ? "text-[#0da34c]" : "text-slate-400"
                    }`}
                  >
                    #{rank}
                  </span>
                  <div className="relative w-7 h-7 rounded-full overflow-hidden border border-border shrink-0 bg-zinc-100">
                    <Image
                      src={coachAvatar}
                      alt={coachName}
                      width={28}
                      height={28}
                      unoptimized
                      className="object-cover w-full h-full"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/default-avatar.svg";
                      }}
                    />
                  </div>
                  <span className="font-bold text-slate-800 truncate text-xs">
                    {coachName}
                  </span>
                </div>

                <div className="shrink-0 text-right">
                  {isRaffle ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                      <MdStar className="w-3 h-3" />
                      {bid?.type === "LOTTERY" ? `Raffle (Ticket: $${winningBid})` : "Raffle Winner"}
                    </span>
                  ) : (
                    <span className="text-xs text-[#6D6D6D]">
                      Current Winning Bid:{" "}
                      <span className="font-extrabold text-amber-600">${winningBid}</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
