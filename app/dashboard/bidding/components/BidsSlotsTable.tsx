"use client";

import * as React from "react";
import { MdOutlineRemoveRedEye } from "react-icons/md";

export interface ApiSlotItem {
  id: string;
  slot_number: number;
  slot_type?: string;
  minimum_price: string;
  current_top_bid?: string | null;
  total_bids_count?: number;
  winning_coach?: any;
  winning_bid_amount?: string | null;
  // Fallbacks for legacy prop shapes
  slotName?: string;
  topBidAmount?: number | string;
  biddersCount?: number;
}

interface BidsSlotsTableProps {
  slots: ApiSlotItem[];
  mainid?: string;
  biddingOn: boolean;
  isToggling?: boolean;
  onToggleBidding: () => void;
  onSelectSlotDetails: (slotNumber: number, slotTitle: string) => void;
}

export default function BidsSlotsTable({
  slots,
  mainid,
  biddingOn,
  isToggling = false,
  onToggleBidding,
  onSelectSlotDetails,
}: BidsSlotsTableProps) {

  return (
    <div className="lg:col-span-2 bg-white border border-border p-6 rounded-2xl shadow-sm flex flex-col font-sans">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-800 font-sans">
            Bid Slots
          </h3>
          <p className="text-xs text-[#6D6D6D] mt-0.5 font-sans">
            Active position slots and minimum bid thresholds
          </p>
        </div>

        {/* Bidding switch toggle button */}
        <div className="flex items-center gap-3">
          <span className={`text-[13px] font-semibold ${biddingOn ? "text-[#0da34c]" : "text-rose-600"}`}>
            {isToggling ? "Updating..." : biddingOn ? "Bidding Active" : "Bidding Offline"}
          </span>
          <button
            type="button"
            disabled={isToggling}
            onClick={onToggleBidding}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-60 ${biddingOn ? "bg-[#0da34c]" : "bg-gray-200"
              }`}
            aria-label="Toggle bidding live state"
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${biddingOn ? "translate-x-5" : "translate-x-0"
                }`}
            />
          </button>
        </div>
      </div>

      {/* Slots Table */}
      <div className="overflow-x-auto -mx-6 border-t border-border">
        {slots.length === 0 ? (
          <div className="py-12 text-center text-[#6D6D6D] text-sm font-medium">
            No slot data available.
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[550px] font-sans">
            <thead>
              <tr className="bg-zinc-50 border-b border-border text-[13px] font-semibold text-[#6D6D6D] tracking-wide">
                <th className="px-6 py-4">Bid ID</th>
                <th className="px-6 py-4">Slot</th>
                <th className="px-6 py-4">Minimum Price</th>
                <th className="px-6 py-4">Top Bid Amount</th>
                <th className="px-6 py-4 text-center">Bidders List</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-[14px]">
              {slots.map((slot, index) => {
                const slotNum = slot.slot_number || index + 1;
                const slotTitle = slot.slotName || `Slot ${slotNum}`;
                const minPrice = slot.minimum_price ? `$${slot.minimum_price}` : "—";
                const topBid = slot.current_top_bid
                  ? `$${slot.current_top_bid}`
                  : slot.topBidAmount
                    ? `$${slot.topBidAmount}`
                    : minPrice;
                const bidsCount = slot.total_bids_count ?? slot.biddersCount ?? 0;
                const displayId = slot.id ? (slot.id.length > 12 ? `${slot.id.slice(0, 8)}...` : slot.id) : `BID-00${slotNum}`;

                return (
                  <tr key={slot.id || index} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="px-6 py-4 text-slate-500 font-medium max-w-[140px] truncate" title={slot.id}>
                      {displayId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex px-2.5 py-0.5 rounded-md border border-border bg-slate-50 text-xs font-bold text-slate-800">
                          {slotTitle}
                        </span>
                        {slot.slot_type === "LOTTERY" && (
                          <span className="inline-flex px-2 py-0.5 rounded text-[11px] font-semibold bg-purple-50 text-purple-600 border border-purple-100">
                            Lottery
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-700">
                      {minPrice}
                    </td>
                    <td className="px-6 py-4 font-bold text-[#0da34c]">
                      {biddingOn ? topBid : "—"}
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <button
                        onClick={() => biddingOn && onSelectSlotDetails(slotNum, slotTitle)}
                        disabled={!biddingOn}
                        className={`
                          inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer py-1.5 px-3 rounded-lg hover:bg-emerald-50 hover:text-[#0da34c] transition-all focus:outline-none
                          ${slotNum === 1 && biddingOn ? "text-[#0da34c] bg-emerald-50/60" : "text-[#6D6D6D]"}
                          ${!biddingOn ? "opacity-50 cursor-not-allowed" : ""}
                        `}
                      >
                        <MdOutlineRemoveRedEye className="w-4 h-4" />
                        <span>View ({bidsCount})</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
