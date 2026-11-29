"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Discount } from "../types";
import { deleteDiscount } from "@/services/discount.service";
import { toast } from "sonner";
import { MdWarning } from "react-icons/md";

interface DeleteDiscountModalProps {
  isOpen: boolean;
  onClose: () => void;
  discount: Discount | null;
  onSuccess: () => void;
}

export default function DeleteDiscountModal({
  isOpen,
  onClose,
  discount,
  onSuccess,
}: DeleteDiscountModalProps) {
  const [isDeleting, setIsDeleting] = React.useState(false);

  if (!discount) return null;

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await deleteDiscount(discount.id);
      if (res.success) {
        toast.success(`Discount "${discount.name}" has been deleted.`);
        onSuccess();
        onClose();
      } else {
        toast.error(res.message || "Failed to delete discount.");
      }
    } catch (err: unknown) {
      console.error("Error deleting discount:", err);
      const msg = (err as Error)?.message || "An error occurred while deleting discount.";
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      showCloseButton={false}
    >
      <div className="font-sans text-left p-2 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <MdWarning className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">
              Delete Discount
            </h3>
            <p className="text-xs text-foreground font-mono font-semibold">
              {discount.code}
            </p>
          </div>
        </div>

        <p className="text-xs text-[#6D6D6D] leading-relaxed">
          Are you sure you want to permanently delete{" "}
          <strong className="text-slate-800 font-bold">{discount.name}</strong>?
          This action will immediately invalidate the promo code and remove all assigned grants.
        </p>

        <div className="flex gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isDeleting}
            className="flex-1 font-bold text-xs"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            className="flex-1 font-bold text-xs"
          >
            {isDeleting ? "Deleting..." : "Delete Permanently"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
