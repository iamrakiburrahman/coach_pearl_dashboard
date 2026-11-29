"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

export type ActionType = "activate" | "flag" | "block" | null;

interface UserActionModalProps {
  isOpen: boolean;
  action: ActionType;
  isSubmitting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function UserActionModal({
  isOpen,
  action,
  isSubmitting,
  onConfirm,
  onCancel,
}: UserActionModalProps) {
  const getModalContent = () => {
    if (action === "block") {
      return {
        title: "Are You sure About Blocking the Person?",
        subtext:
          "Your request has been successfully submitted. You will receive a notification once it has been processed. Thank you for your patience!",
      };
    }
    if (action === "flag") {
      return {
        title: "Are You sure About Marking the Person Flagged?",
        subtext:
          "Your request has been successfully submitted. You will receive a notification once it has been processed. Thank you for your patience!",
      };
    }
    return {
      title: "You are Activating the Account",
      subtext:
        "Your request has been successfully submitted. You will receive a notification once it has been processed. Thank you for your patience!",
    };
  };

  const modalContent = getModalContent();

  return (
    <Modal isOpen={isOpen} onClose={onCancel} size="md">
      <div className="flex flex-col text-center md:text-left py-2 font-sans">
        <h3 className="text-[20px] font-bold text-slate-800 tracking-tight leading-snug">
          {modalContent.title}
        </h3>
        <p className="text-[14px] text-[#6D6D6D] mt-2.5 leading-relaxed">
          {modalContent.subtext}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-end mt-7">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-5 text-sm h-10 border-border text-[#6D6D6D] hover:bg-zinc-50 cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isSubmitting}
            className="px-5 text-sm h-10 bg-[#0da34c] hover:bg-[#0da34c]/95 text-white shadow-sm font-semibold cursor-pointer"
          >
            {isSubmitting ? "Processing..." : "Yes, Confirm"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
