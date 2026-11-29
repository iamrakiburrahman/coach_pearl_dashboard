"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import {
  Discount,
  DiscountCheckResult,
  FinancePlan,
  SubscriptionCheckoutResult,
} from "../types";
import {
  checkDiscount,
  checkoutSubscription,
  fetchFinancePlans,
} from "@/services/discount.service";
import { fetchSettingPlansByType } from "@/services/setting.plans.service";
import {
  MdCheckCircle,
  MdClose,
  MdPayment,
  MdOpenInNew,
  MdContentCopy,
  MdSearch,
  MdAutoAwesome,
} from "react-icons/md";
import { toast } from "sonner";

interface DiscountPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDiscount?: Discount | null;
}

interface PlanItem {
  id: string;
  name?: string;
  price?: number | string;
  discounted_price?: number | string;
  discount_amount?: number | string;
  billing_cycle?: string;
}

interface PlansResponse {
  data?: {
    data?: PlanItem[];
  } | PlanItem[];
}

function DiscountPreviewContent({
  initialDiscount,
  onClose,
}: {
  initialDiscount?: Discount | null;
  onClose: () => void;
}) {
  const [plans, setPlans] = React.useState<FinancePlan[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = React.useState(true);
  const [selectedPlanId, setSelectedPlanId] = React.useState<string>("");
  const [promoCode, setPromoCode] = React.useState<string>(initialDiscount?.code || "");

  // Check Discount State
  const [isChecking, setIsChecking] = React.useState(false);
  const [checkResult, setCheckResult] = React.useState<DiscountCheckResult | null>(null);
  const [checkError, setCheckError] = React.useState<string | null>(null);

  // Checkout Simulation State
  const [isCheckingOut, setIsCheckingOut] = React.useState(false);
  const [checkoutResult, setCheckoutResult] = React.useState<SubscriptionCheckoutResult | null>(null);
  const [checkoutError, setCheckoutError] = React.useState<string | null>(null);

  // Active view tab: "tester" vs "financePlans"
  const [activeTab, setActiveTab] = React.useState<"tester" | "financePlans">("tester");

  React.useEffect(() => {
    let isMounted = true;

    async function loadPlans() {
      setIsLoadingPlans(true);
      try {
        const finRes = await fetchFinancePlans();
        if (finRes.success && Array.isArray(finRes.data) && finRes.data.length > 0) {
          if (!isMounted) return;
          setPlans(finRes.data);
          if (initialDiscount?.applicable_plans?.[0]) {
            setSelectedPlanId(initialDiscount.applicable_plans[0].id);
          } else {
            setSelectedPlanId(finRes.data[0].id);
          }
        } else {
          const [uRes, cRes] = await Promise.all([
            fetchSettingPlansByType("user"),
            fetchSettingPlansByType("coach"),
          ]);
          if (!isMounted) return;
          const combined: FinancePlan[] = [];
          const extract = (res: unknown, role: string) => {
            const typedRes = res as PlansResponse | undefined;
            const list = Array.isArray(typedRes?.data && "data" in typedRes.data ? typedRes.data.data : typedRes?.data)
              ? ((typedRes?.data && "data" in typedRes.data ? typedRes.data.data : typedRes?.data) as PlanItem[])
              : [];
            list.forEach((p) => {
              combined.push({
                id: String(p.id),
                name: p.name || `${role} Plan`,
                price: String(p.price || "0.00"),
                discounted_price: p.discounted_price ? String(p.discounted_price) : undefined,
                discount_amount: p.discount_amount ? String(p.discount_amount) : undefined,
                type: role.toUpperCase(),
                billing_cycle: p.billing_cycle || "MONTHLY",
              });
            });
          };
          extract(uRes, "USER");
          extract(cRes, "COACH");
          setPlans(combined);
          if (initialDiscount?.applicable_plans?.[0]) {
            setSelectedPlanId(initialDiscount.applicable_plans[0].id);
          } else if (combined[0]) {
            setSelectedPlanId(combined[0].id);
          }
        }
      } catch (err) {
        console.error("Error loading plans for tester:", err);
      } finally {
        if (isMounted) {
          setIsLoadingPlans(false);
        }
      }
    }

    loadPlans();
    return () => {
      isMounted = false;
    };
  }, [initialDiscount]);

  const handleCheckDiscount = async () => {
    if (!selectedPlanId) {
      toast.error("Please select a target subscription plan.");
      return;
    }
    setIsChecking(true);
    setCheckError(null);
    setCheckResult(null);
    setCheckoutResult(null);
    setCheckoutError(null);

    try {
      const res = await checkDiscount({
        plan_id: selectedPlanId,
        discount_code: promoCode.trim() ? promoCode.trim().toUpperCase() : undefined,
      });

      if (res.success && res.data) {
        setCheckResult(res.data);
        if (res.data.has_discount) {
          toast.success(
            `Discount detected: $${res.data.discount_amount} off! Final price: $${res.data.final_price}`
          );
        } else {
          toast.info("No discount applicable for this code/plan combination.");
        }
      } else {
        setCheckError(res.message || "Failed to check discount.");
        toast.error(res.message || "Discount check failed.");
      }
    } catch (err: unknown) {
      console.error("Error running check discount:", err);
      const msg = (err as Error)?.message || "An error occurred while checking discount.";
      setCheckError(msg);
      toast.error(msg);
    } finally {
      setIsChecking(false);
    }
  };

  const handleSimulateCheckout = async () => {
    if (!selectedPlanId) return;
    setIsCheckingOut(true);
    setCheckoutError(null);
    setCheckoutResult(null);

    try {
      const res = await checkoutSubscription({
        plan_id: selectedPlanId,
        discount_code: promoCode.trim() ? promoCode.trim().toUpperCase() : undefined,
      });

      if (res.success && res.data) {
        setCheckoutResult(res.data);
        if (res.data.is_free) {
          toast.success("Subscription activated immediately (100% Free Grant)!");
        } else {
          toast.success("Checkout session created with Stripe payment link!");
        }
      } else {
        setCheckoutError(res.message || "Failed to initiate subscription checkout.");
        toast.error(res.message || "Checkout failed.");
      }
    } catch (err: unknown) {
      console.error("Error running subscription checkout:", err);
      const msg = (err as Error)?.message || "An error occurred during checkout.";
      setCheckoutError(msg);
      toast.error(msg);
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="space-y-5 text-left font-sans">
      {/* Tab switch */}
      <div className="flex bg-[#f0f2f0] p-1 rounded-xl items-center gap-1">
        <button
          type="button"
          onClick={() => setActiveTab("tester")}
          className={`
            flex-1 py-2 text-xs font-bold rounded-lg transition-all text-center cursor-pointer
            ${
              activeTab === "tester"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-[#6D6D6D] hover:text-slate-900"
            }
          `}
        >
          Live Promo Code Preview & Checker
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("financePlans")}
          className={`
            flex-1 py-2 text-xs font-bold rounded-lg transition-all text-center cursor-pointer
            ${
              activeTab === "financePlans"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-[#6D6D6D] hover:text-slate-900"
            }
          `}
        >
          Auto-Discounted Finance Plans ({plans.length})
        </button>
      </div>

      {activeTab === "tester" ? (
        <div className="space-y-5">
          {/* Form inputs */}
          <div className="p-4 bg-zinc-50 border border-border rounded-2xl space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Plan Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">
                  Target Subscription Plan <span className="text-red-500">*</span>
                </label>
                {isLoadingPlans ? (
                  <div className="h-9 bg-zinc-100 rounded-xl animate-pulse" />
                ) : (
                    <select
                      value={selectedPlanId}
                      onChange={(e) => setSelectedPlanId(e.target.value)}
                      className="w-full bg-white border border-border rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
                    >
                      {plans.map((p) => {
                        const isCoach = (p.type || "").toUpperCase() === "COACH";
                        return (
                          <option key={p.id} value={p.id}>
                            [{isCoach ? "Coach Plan" : "User Plan"}] {p.name} — ${p.price} ({p.billing_cycle || "Monthly"})
                          </option>
                        );
                      })}
                    </select>
                )}
              </div>

              {/* Promo Code Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800">
                    Promo Code (Optional)
                  </label>
                  <span className="text-[10px] text-foreground font-normal">
                    Leave blank to test auto-assigned discounts
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. VIP50, SUMMER30"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    className="w-full font-mono font-bold bg-white border border-border rounded-xl px-3.5 py-2 text-xs text-slate-900 uppercase focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  {promoCode && (
                    <button
                      onClick={() => setPromoCode("")}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-foreground hover:text-slate-900 cursor-pointer"
                    >
                      <MdClose className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Action Button */}
            <div className="flex items-center justify-end">
              <Button
                size="sm"
                onClick={handleCheckDiscount}
                disabled={isChecking || !selectedPlanId}
                className="text-xs font-bold flex items-center gap-2"
              >
                <MdSearch className="w-4 h-4" />
                <span>{isChecking ? "Checking..." : "Preview & Calculate Discount"}</span>
              </Button>
            </div>
          </div>

          {/* Error Message */}
          {checkError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 font-medium">
              {checkError}
            </div>
          )}

          {/* Check Results Section */}
          {checkResult && (
            <div className="p-5 bg-white border border-border rounded-2xl shadow-sm space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <div
                    className={`
                      w-7 h-7 rounded-full flex items-center justify-center text-white text-sm
                      ${checkResult.has_discount ? "bg-[#0da34c]" : "bg-zinc-400"}
                    `}
                  >
                    {checkResult.has_discount ? (
                      <MdCheckCircle className="w-5 h-5" />
                    ) : (
                      <MdClose className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">
                      {checkResult.has_discount
                        ? "Discount Successfully Applied"
                        : "No Applicable Discount"}
                    </h4>
                    <p className="text-[11px] text-foreground">
                      Plan: {checkResult.plan_name}
                    </p>
                  </div>
                </div>

                {checkResult.is_free && (
                  <span className="px-2.5 py-1 bg-emerald-50 border border-emerald-300 text-[#0da34c] rounded-full text-xs font-black uppercase tracking-wider">
                    100% Free
                  </span>
                )}
              </div>

              {/* Price Breakdown Grid */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-zinc-50 rounded-xl border border-border">
                  <span className="text-[10px] uppercase font-bold text-foreground">
                    Original Price
                  </span>
                  <p className="text-base font-extrabold text-slate-800 mt-1 line-through decoration-zinc-400">
                    ${checkResult.original_price}
                  </p>
                </div>

                <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200">
                  <span className="text-[10px] uppercase font-bold text-emerald-800">
                    Discount Saved
                  </span>
                  <p className="text-base font-extrabold text-[#0da34c] mt-1">
                    -${checkResult.discount_amount}
                  </p>
                </div>

                <div className="p-3 bg-primary/10 rounded-xl border border-primary/30">
                  <span className="text-[10px] uppercase font-bold text-slate-900">
                    Final Checkout Price
                  </span>
                  <p className="text-base font-black text-slate-900 mt-1">
                    ${checkResult.final_price}
                  </p>
                </div>
              </div>

              {/* Discount object info */}
              {checkResult.discount && (
                <div className="p-3 bg-[#fafbfa] border border-border rounded-xl text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">
                      {checkResult.discount.name}
                    </span>
                    <span className="font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
                      {checkResult.discount.code}
                    </span>
                  </div>
                  <p className="text-[11px] text-foreground">
                    Type: {checkResult.discount.discount_type} &bull; Value:{" "}
                    {checkResult.discount.discount_value}
                  </p>
                </div>
              )}

              {/* Simulation Checkout Trigger */}
              <div className="pt-2 flex items-center justify-between border-t border-border">
                <span className="text-xs text-foreground">
                  Test the complete purchase workflow using this plan and code:
                </span>
                <Button
                  size="sm"
                  onClick={handleSimulateCheckout}
                  disabled={isCheckingOut}
                  className="text-xs font-bold flex items-center gap-1.5"
                >
                  <MdPayment className="w-4 h-4" />
                  <span>
                    {isCheckingOut ? "Processing..." : "Simulate Subscription Checkout"}
                  </span>
                </Button>
              </div>
            </div>
          )}

          {/* Checkout Error */}
          {checkoutError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 font-medium">
              {checkoutError}
            </div>
          )}

          {/* Checkout Simulation Result */}
          {checkoutResult && (
            <div className="p-5 bg-emerald-50/50 border border-emerald-200 rounded-2xl space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MdAutoAwesome className="w-5 h-5 text-primary" />
                  <h4 className="text-sm font-bold text-slate-900">
                    Checkout Successfully Created
                  </h4>
                </div>
                <span
                  className={`
                    text-xs font-bold px-2.5 py-0.5 rounded-full uppercase
                    ${checkoutResult.payment_status === "ACTIVE" ? "bg-emerald-100 text-[#0da34c]" : "bg-sky-100 text-sky-700"}
                  `}
                >
                  Status: {checkoutResult.payment_status}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div>
                  <span className="text-foreground text-[10px] uppercase font-bold">
                    Charged Amount
                  </span>
                  <p className="font-bold text-slate-800">
                    ${checkoutResult.final_amount || checkoutResult.amount}{" "}
                    {checkoutResult.currency}
                  </p>
                </div>
                <div>
                  <span className="text-foreground text-[10px] uppercase font-bold">
                    Discount Deducted
                  </span>
                  <p className="font-bold text-[#0da34c]">
                    -${checkoutResult.discount_amount}
                  </p>
                </div>
                <div className="col-span-2">
                  <span className="text-foreground text-[10px] uppercase font-bold">
                    Transaction ID
                  </span>
                  <p className="font-mono text-[11px] text-slate-800 truncate">
                    {checkoutResult.transaction_id}
                  </p>
                </div>
              </div>

              {checkoutResult.payment_link ? (
                <div className="p-3 bg-white border border-border rounded-xl flex items-center justify-between gap-3 text-xs">
                  <div className="truncate min-w-0">
                    <span className="font-bold text-slate-800 block">Stripe Checkout Link:</span>
                    <span className="text-foreground font-mono text-[11px] truncate block">
                      {checkoutResult.payment_link}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        if (checkoutResult.payment_link) {
                          navigator.clipboard.writeText(checkoutResult.payment_link);
                          toast.success("Copied payment link to clipboard");
                        }
                      }}
                      className="p-1.5 rounded-lg border border-border hover:bg-zinc-50 cursor-pointer text-slate-700"
                      title="Copy payment link"
                    >
                      <MdContentCopy className="w-4 h-4" />
                    </button>
                    <a
                      href={checkoutResult.payment_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary text-white rounded-lg font-bold text-xs hover:bg-primary/90"
                    >
                      <span>Open Checkout</span>
                      <MdOpenInNew className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-emerald-100/60 border border-emerald-300 rounded-xl text-xs text-emerald-900 font-semibold">
                  Free Plan Activation: Activated immediately without requiring a payment link or Stripe redirection!
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* Tab: All Finance Plans list with auto-detected discounted price fields */
        <div className="space-y-3">
          <p className="text-xs text-foreground">
            These plans are returned by <code className="bg-zinc-100 px-1 py-0.5 rounded text-primary font-mono">GET /api/v1/finance/plans/</code> and automatically reflect any active discounts assigned to authenticated users or coaches.
          </p>

          {isLoadingPlans ? (
            <div className="p-8 text-center text-xs text-foreground bg-zinc-50 border border-dashed border-border rounded-xl animate-pulse">
              Loading finance plans...
            </div>
          ) : plans.length === 0 ? (
            <div className="p-6 text-center text-xs text-foreground bg-zinc-50 border border-dashed border-border rounded-xl">
              No subscription plans available.
            </div>
          ) : (
            <div className="border border-border rounded-2xl overflow-hidden divide-y divide-border bg-white shadow-2xs">
              {plans.map((plan) => {
                const hasDiscount =
                  plan.discounted_price !== undefined &&
                  parseFloat(plan.discounted_price) < parseFloat(plan.price);
                const isCoach = (plan.type || "").toUpperCase() === "COACH";

                return (
                  <div
                    key={plan.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50/60 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 text-sm">
                          {plan.name}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border ${
                            isCoach
                              ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                              : "bg-blue-50 text-blue-800 border-blue-300"
                          }`}
                        >
                          {isCoach ? "Coach Plan" : "User Plan"}
                        </span>
                        <span className="text-[10px] text-foreground">
                          &bull; {plan.billing_cycle}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-foreground/70 block mt-0.5">
                        ID: {plan.id} &bull; For {isCoach ? "Coaches" : "Users"}
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        {hasDiscount ? (
                          <div>
                            <span className="text-xs text-foreground line-through mr-2">
                              ${plan.price}
                            </span>
                            <span className="text-base font-extrabold text-[#0da34c]">
                              ${plan.discounted_price}
                            </span>
                            <span className="block text-[10px] font-bold text-[#0da34c]">
                              Save ${plan.discount_amount}
                            </span>
                          </div>
                        ) : (
                          <span className="text-base font-extrabold text-slate-800">
                            ${plan.price}
                          </span>
                        )}
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedPlanId(plan.id);
                          setActiveTab("tester");
                        }}
                        className="text-xs font-bold h-8 px-3"
                      >
                        Test Plan
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Modal Footer */}
      <div className="flex items-center justify-end pt-3 border-t border-border">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          className="text-xs font-bold"
        >
          Close
        </Button>
      </div>
    </div>
  );
}

export default function DiscountPreviewModal({
  isOpen,
  onClose,
  initialDiscount,
}: DiscountPreviewModalProps) {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Discount Checker & Checkout Simulator"
      size="xl"
    >
      <DiscountPreviewContent
        key={initialDiscount?.id || "preview"}
        initialDiscount={initialDiscount}
        onClose={onClose}
      />
    </Modal>
  );
}
