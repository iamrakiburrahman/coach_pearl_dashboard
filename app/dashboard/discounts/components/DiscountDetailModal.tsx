"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Discount } from "../types";
import { fetchDiscountById } from "@/services/discount.service";
import {
  MdContentCopy,
  MdCheck,
  MdEdit,
  MdPlayCircleOutline,
  MdCalendarToday,
  MdPeople,
  MdSubscriptions,
  MdRedeem,
} from "react-icons/md";
import { toast } from "sonner";

interface DiscountDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  discount: Discount | null;
  onOpenEdit: (discount: Discount) => void;
  onOpenPreview: (discount: Discount) => void;
}

function DiscountDetailContent({
  initialDiscount,
  onClose,
  onOpenEdit,
  onOpenPreview,
}: {
  initialDiscount: Discount;
  onClose: () => void;
  onOpenEdit: (discount: Discount) => void;
  onOpenPreview: (discount: Discount) => void;
}) {
  const [discount, setDiscount] = React.useState<Discount>(initialDiscount);
  const [copiedCode, setCopiedCode] = React.useState(false);

  React.useEffect(() => {
    let isMounted = true;
    async function loadFreshDetails() {
      try {
        const res = await fetchDiscountById(initialDiscount.id);
        if (isMounted && res.success && res.data) {
          setDiscount(res.data);
        }
      } catch (err) {
        console.error("Error fetching discount detail:", err);
      }
    }
    loadFreshDetails();
    return () => {
      isMounted = false;
    };
  }, [initialDiscount.id]);

  const handleCopy = () => {
    navigator.clipboard.writeText(discount.code);
    setCopiedCode(true);
    toast.success(`Copied code "${discount.code}"`);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const formatBenefit = () => {
    if (discount.discount_type === "FREE") return "100% FREE";
    if (discount.discount_type === "PERCENTAGE") return `${discount.discount_value}% OFF`;
    return `$${discount.discount_value} OFF`;
  };

  return (
    <div className="space-y-6 text-left font-sans">
      {/* Banner with Code, Name and Status */}
      <div className="p-4 bg-zinc-50 border border-border rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-base font-extrabold tracking-wider text-slate-900 bg-white px-3 py-1 rounded-lg border border-border shadow-2xs inline-flex items-center gap-2">
              {discount.code}
              <button
                onClick={handleCopy}
                className="text-foreground hover:text-primary transition-colors cursor-pointer"
                title="Copy Code"
              >
                {copiedCode ? (
                  <MdCheck className="w-4 h-4 text-[#0da34c]" />
                ) : (
                  <MdContentCopy className="w-4 h-4" />
                )}
              </button>
            </span>
            <span
              className={`
                text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider
                ${discount.is_active ? "bg-emerald-50 text-[#0da34c] border border-emerald-200" : "bg-zinc-200 text-zinc-600"}
              `}
            >
              {discount.is_active ? "Active" : "Inactive"}
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-800">{discount.name}</h3>
        </div>

        <div className="text-right sm:self-center">
          <span className="text-2xl font-black text-primary tracking-tight">
            {formatBenefit()}
          </span>
          <p className="text-[11px] font-semibold text-foreground uppercase tracking-wider">
            {discount.discount_type}
          </p>
        </div>
      </div>

      {/* 4 Stats Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 bg-white border border-border rounded-xl">
          <div className="flex items-center gap-1.5 text-foreground/70 mb-1">
            <MdRedeem className="w-3.5 h-3.5" />
            <span className="text-[10px] uppercase font-bold tracking-wider">Usage Count</span>
          </div>
          <p className="text-base font-bold text-slate-800">
            {discount.used_count || 0}
            <span className="text-xs font-normal text-foreground">
              {" "}
              / {discount.max_uses ? discount.max_uses : "∞"}
            </span>
          </p>
        </div>

        <div className="p-3 bg-white border border-border rounded-xl">
          <div className="flex items-center gap-1.5 text-foreground/70 mb-1">
            <MdPeople className="w-3.5 h-3.5" />
            <span className="text-[10px] uppercase font-bold tracking-wider">Limit / User</span>
          </div>
          <p className="text-base font-bold text-slate-800">
            {discount.max_uses_per_user ?? 1} use
            {(discount.max_uses_per_user ?? 1) > 1 ? "s" : ""}
          </p>
        </div>

        <div className="p-3 bg-white border border-border rounded-xl">
          <div className="flex items-center gap-1.5 text-foreground/70 mb-1">
            <MdSubscriptions className="w-3.5 h-3.5" />
            <span className="text-[10px] uppercase font-bold tracking-wider">Target Plans</span>
          </div>
          <p className="text-base font-bold text-slate-800">
            {discount.applicable_plans?.length ?? discount.applicable_plans_count ?? 0}
          </p>
        </div>

        <div className="p-3 bg-white border border-border rounded-xl">
          <div className="flex items-center gap-1.5 text-foreground/70 mb-1">
            <MdCalendarToday className="w-3.5 h-3.5" />
            <span className="text-[10px] uppercase font-bold tracking-wider">Validity</span>
          </div>
          <p className="text-base font-bold text-slate-800 truncate">
            {discount.end_date ? new Date(discount.end_date).toLocaleDateString() : "Ongoing"}
          </p>
        </div>
      </div>

      {/* Validity Timeline */}
      <div className="p-3.5 bg-zinc-50 border border-border rounded-xl space-y-2 text-xs">
        <p className="font-bold text-slate-800">Campaign Timeline</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-foreground">
          <div>
            <span className="font-semibold text-slate-700">Starts: </span>
            {discount.start_date
              ? new Date(discount.start_date).toLocaleString()
              : "Immediately upon creation"}
          </div>
          <div>
            <span className="font-semibold text-slate-700">Ends: </span>
            {discount.end_date
              ? new Date(discount.end_date).toLocaleString()
              : "No expiration date (Permanent)"}
          </div>
        </div>
      </div>

      {/* Applicable Subscription Plans */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Applicable Subscription Plans (
            {discount.applicable_plans?.length || 0})
          </h4>
        </div>
        {discount.applicable_plans && discount.applicable_plans.length > 0 ? (
          <div className="border border-border rounded-xl divide-y divide-border overflow-hidden bg-white max-h-44 overflow-y-auto">
            {discount.applicable_plans.map((p) => {
              const isCoach = (p.type || "").toUpperCase() === "COACH";
              return (
                <div key={p.id} className="p-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800">{p.name}</span>
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide border shrink-0 ${
                        isCoach
                          ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                          : "bg-blue-50 text-blue-800 border-blue-300"
                      }`}
                    >
                      {isCoach ? "Coach Plan" : "User Plan"}
                    </span>
                    <span className="text-[10px] text-foreground">
                      &bull; {p.billing_cycle || "MONTHLY"}
                    </span>
                  </div>
                  <span className="font-bold text-slate-800">${p.price}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-foreground italic p-2 bg-zinc-50 rounded-lg">
            Applicable to all subscription plans across the platform.
          </p>
        )}
      </div>

      {/* Target Audience: Assigned Users / Coaches */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Target Audience
          </h4>
          <span className="text-[11px] font-semibold text-foreground">
            {discount.assigned_users && discount.assigned_users.length > 0
              ? `${discount.assigned_users.length} explicitly assigned`
              : "Open / Public Promo Code"}
          </span>
        </div>

        {discount.assigned_users && discount.assigned_users.length > 0 ? (
          <div className="border border-border rounded-xl divide-y divide-border overflow-hidden bg-white max-h-40 overflow-y-auto">
            {discount.assigned_users.map((u) => (
              <div key={u.id} className="p-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-800">
                    {u.full_name || u.email.split("@")[0]}
                  </span>
                  <span className="text-[11px] text-foreground ml-2">{u.email}</span>
                </div>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                  {u.role || "Member"}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-xl text-xs text-blue-800">
            This is a platform-wide public discount code. Any registered user or coach can redeem it at checkout.
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="flex items-center justify-between pt-3 border-t border-border">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            onClose();
            onOpenPreview(discount);
          }}
          className="text-xs font-bold flex items-center gap-1.5"
        >
          <MdPlayCircleOutline className="w-4 h-4 text-primary" />
          <span>Test In Preview</span>
        </Button>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs font-bold"
          >
            Close
          </Button>
          <Button
            size="sm"
            onClick={() => {
              onClose();
              onOpenEdit(discount);
            }}
            className="text-xs font-bold flex items-center gap-1.5"
          >
            <MdEdit className="w-4 h-4" />
            <span>Edit Configuration</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function DiscountDetailModal({
  isOpen,
  onClose,
  discount,
  onOpenEdit,
  onOpenPreview,
}: DiscountDetailModalProps) {
  if (!isOpen || !discount) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Discount Details & Configuration"
      size="lg"
    >
      <DiscountDetailContent
        key={discount.id}
        initialDiscount={discount}
        onClose={onClose}
        onOpenEdit={onOpenEdit}
        onOpenPreview={onOpenPreview}
      />
    </Modal>
  );
}
