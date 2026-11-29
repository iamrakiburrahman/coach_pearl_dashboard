"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

interface RejectPayoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
  isLoading?: boolean;
}

export default function RejectPayoutModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
}: RejectPayoutModalProps) {
  const [reason, setReason] = React.useState("");
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (isOpen) {
      setReason("");
      setError("");
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError("Please provide a rejection reason.");
      return;
    }
    setError("");
    onSubmit(reason.trim());
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Reject Payout Request" size="md">
      <form onSubmit={handleSubmit} className="space-y-4 pt-1">
        <p className="text-sm text-[#6D6D6D]">
          Please specify the reason for rejecting this payout request. This reason will be recorded and shared with the coach.
        </p>

        <div>
          <label htmlFor="rejection_reason" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Rejection Reason <span className="text-red-500">*</span>
          </label>
          <textarea
            id="rejection_reason"
            rows={4}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. Stripe account bank verification required."
            className="w-full bg-[#f8faf8] border border-border rounded-xl p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all resize-none"
          />
          {error && <p className="text-xs text-red-500 mt-1 font-medium">{error}</p>}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" size="sm" disabled={isLoading}>
            {isLoading ? "Rejecting..." : "Confirm Rejection"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
