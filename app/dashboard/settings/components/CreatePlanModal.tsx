"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { MdAdd, MdClose, MdLayers, MdSmartphone, MdCheck, MdNumbers, MdErrorOutline } from "react-icons/md";

export interface ApiPlanFeature {
  feature_name: string;
  uses_limit?: number;
  is_active: boolean;
}

export interface PlanPayload {
  id?: string;
  name: string;
  price: number;
  currency: string;
  billing_cycle: string;
  features: ApiPlanFeature[];
  product_ids: {
    ios: string;
    android: string;
  };
  is_active: boolean;
  // UI compatibility fields
  enabled?: boolean;
  billingCycle?: string;
  queryLimit?: number;
  userCount?: number;
  revenue?: number;
}

interface CreatePlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeType: "User" | "Coach";
  apiError?: string | null;
  onCreate: (newPlan: any) => void;
}

export const BILLING_CYCLE_OPTIONS = [
  { value: "WEEKLY", label: "Weekly" },
  { value: "BI_WEEKLY", label: "Biweekly" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "THREE_MONTHS", label: "3 Months" },
  { value: "SIX_MONTHS", label: "6 Months" },
  { value: "YEARLY", label: "1 Year" },
];

export const USER_PLAN_FEATURE_OPTIONS = [
  { value: "daily_wisdom", label: "daily_wisdom" },
  { value: "journal_entries", label: "journal_entries" },
  { value: "group_joining", label: "group_joining" },
];

export const COACH_PLAN_FEATURE_OPTIONS = [
  { value: "group_joining", label: "group_joining" },
  { value: "cold_start_messages", label: "cold_start_messages" },
  { value: "earnings_payouts", label: "earnings_payouts" },
];

export default function CreatePlanModal({
  isOpen,
  onClose,
  activeType,
  apiError,
  onCreate,
}: CreatePlanModalProps) {
  const featureOptions =
    activeType === "Coach" ? COACH_PLAN_FEATURE_OPTIONS : USER_PLAN_FEATURE_OPTIONS;

  // Main form fields matching API schema
  const [name, setName] = React.useState("");
  const [price, setPrice] = React.useState<number | "">("");
  const currency = "USD";
  const [billingCycle, setBillingCycle] = React.useState("MONTHLY");
  const [isActive, setIsActive] = React.useState(true);

  // App Product IDs
  const [iosProductId, setIosProductId] = React.useState("");
  const [androidProductId, setAndroidProductId] = React.useState("");

  // Features list state matching backend payload (starts empty)
  const [features, setFeatures] = React.useState<ApiPlanFeature[]>([]);

  // Feature input state for adding new features
  const [newFeatureName, setNewFeatureName] = React.useState("");
  const [newFeatureLimit, setNewFeatureLimit] = React.useState<string>("");
  const [newFeatureIsActive, setNewFeatureIsActive] = React.useState<boolean>(true);

  // Sync / Reset when modal opens or category changes
  React.useEffect(() => {
    if (isOpen) {
      setName("");
      setPrice("");
      setBillingCycle("MONTHLY");
      setIosProductId("");
      setAndroidProductId("");
      setFeatures([]);
      setNewFeatureName("");
      setNewFeatureLimit("");
      setNewFeatureIsActive(true);
    }
  }, [isOpen, activeType]);


  // Only show options that haven't been added yet
  const availableOptionsForAdd = featureOptions.filter(
    (opt) => !features.some((f) => f.feature_name === opt.value)
  );

  // Add a feature
  const handleAddFeature = () => {
    if (!newFeatureName.trim()) return;
    // Ensure only one entry can be created with each feature option
    if (features.some((f) => f.feature_name === newFeatureName.trim())) return;
    const limitNum =
      newFeatureLimit.trim() !== "" && !isNaN(Number(newFeatureLimit))
        ? parseInt(newFeatureLimit, 10)
        : undefined;

    setFeatures((prev) => [
      ...prev,
      {
        feature_name: newFeatureName.trim(),
        uses_limit: limitNum,
        is_active: newFeatureIsActive,
      },
    ]);
    setNewFeatureName("");
    setNewFeatureLimit("");
    setNewFeatureIsActive(true);
  };

  // Toggle active state of a feature
  const handleToggleFeatureActive = (index: number) => {
    setFeatures((prev) =>
      prev.map((f, idx) => (idx === index ? { ...f, is_active: !f.is_active } : f))
    );
  };

  // Update feature name inline
  const handleUpdateFeatureName = (index: number, val: string) => {
    // Prevent duplicate feature selection
    if (features.some((f, idx) => idx !== index && f.feature_name === val)) return;
    setFeatures((prev) =>
      prev.map((f, idx) => (idx === index ? { ...f, feature_name: val } : f))
    );
  };

  // Update feature limit inline
  const handleUpdateFeatureLimit = (index: number, val: string) => {
    setFeatures((prev) =>
      prev.map((f, idx) =>
        idx === index
          ? {
              ...f,
              uses_limit: val.trim() !== "" && !isNaN(Number(val)) ? parseInt(val, 10) : undefined,
            }
          : f
      )
    );
  };

  // Remove a feature
  const handleRemoveFeature = (index: number) => {
    setFeatures((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Submit Handler producing exact JSON schema expected by backend API
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const formattedFeatures = features.map((f) => {
      const item: any = {
        feature_name: f.feature_name.trim(),
        is_active: f.is_active,
      };
      if (f.feature_name.trim() === "daily_wisdom") {
        item.uses_limit = null;
      } else if (
        f.uses_limit !== undefined &&
        f.uses_limit !== null &&
        (f.uses_limit as any) !== "" &&
        !isNaN(Number(f.uses_limit))
      ) {
        item.uses_limit = parseInt(String(f.uses_limit), 10);
      }
      return item;
    });

    const slug = name.toLowerCase().replace(/[^a-z0-9]/g, "");

    const payload = {
      name: name.trim(),
      price: Number(price) || 0,
      currency: "USD",
      billing_cycle: billingCycle,
      features: formattedFeatures,
      product_ids: {
        ios: iosProductId.trim() || `com.coachpearl.${activeType.toLowerCase()}.${slug}`,
        android: androidProductId.trim() || `com.coachpearl.${activeType.toLowerCase()}.${slug}`,
      },
      is_active: true,
    };

    onCreate(payload);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} showCloseButton={true} size="lg">
      <form onSubmit={handleSubmit} className="font-sans text-left p-1 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <h3 className="text-xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
              <MdLayers className="w-5 h-5 text-primary" />
              <span>Create {activeType} Subscription Plan</span>
            </h3>
            <p className="text-xs text-foreground mt-1 font-medium">
              Configure product details, billing cycles, store product IDs, and features payload.
            </p>
          </div>
        </div>

        {/* Error Banner */}
        {apiError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-semibold flex items-start gap-2.5">
            <MdErrorOutline className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div className="flex-1 whitespace-pre-line leading-relaxed">{apiError}</div>
          </div>
        )}

        <div className="space-y-5 max-h-[68vh] overflow-y-auto pr-1">
          {/* Section 1: Basic Information */}
          <div className="bg-card/40 border border-border rounded-2xl p-4 space-y-4">
            <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider font-sans">
              Basic Package Details
            </h4>

            {/* Plan Name */}
            <div className="flex flex-col">
              <label className="text-xs font-bold text-slate-700 mb-1.5">
                Plan Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Enter plan name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border border-border rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all h-10 font-sans"
              />
            </div>

            {/* Price, Currency & Billing Cycle Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Price */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-700 mb-1.5">
                  Price <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value !== "" ? Number(e.target.value) : "")}
                  className="w-full bg-white border border-border rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all h-10 font-sans"
                />
              </div>

              {/* Currency */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-700 mb-1.5">
                  Currency
                </label>
                <div className="w-full bg-slate-100 border border-border rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 h-10 flex items-center select-none font-sans">
                  USD ($)
                </div>
              </div>

              {/* Billing Cycle */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-700 mb-1.5">
                  Billing Cycle <span className="text-red-500">*</span>
                </label>
                <select
                  value={billingCycle}
                  onChange={(e) => setBillingCycle(e.target.value)}
                  className="w-full bg-white border border-border rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all h-10 font-sans cursor-pointer"
                >
                  {BILLING_CYCLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Store Product IDs */}
          <div className="bg-card/40 border border-border rounded-2xl p-4 space-y-3">
            <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider font-sans flex items-center gap-1.5">
              <MdSmartphone className="w-4 h-4 text-primary" />
              <span>In-App Purchase Product IDs (product_ids)</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-700 mb-1.5 font-sans">
                  iOS Product ID
                </label>
                <input
                  type="text"
                  placeholder="e.g. com.coachpearl.annual"
                  value={iosProductId}
                  onChange={(e) => setIosProductId(e.target.value)}
                  className="w-full bg-white border border-border rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all h-10 font-sans font-mono text-[11px]"
                />
              </div>

              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-700 mb-1.5 font-sans">
                  Android Product ID
                </label>
                <input
                  type="text"
                  placeholder="e.g. com.coachpearl.annual"
                  value={androidProductId}
                  onChange={(e) => setAndroidProductId(e.target.value)}
                  className="w-full bg-white border border-border rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all h-10 font-sans font-mono text-[11px]"
                />
              </div>
            </div>
          </div>
          <div className="bg-card/40 border border-border rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider font-sans">
                Package Features ({features.length})
              </h4>
              <span className="text-[10px] text-foreground font-semibold">
                Set uses_limit to -1 for Unlimited
              </span>
            </div>

            {/* Add Feature Inputs: only if fewer than 3 features are created */}
            {features.length < 3 && (
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-white p-2.5 border border-border rounded-xl">
                <div className="sm:col-span-5">
                  <select
                    value={newFeatureName}
                    onChange={(e) => setNewFeatureName(e.target.value)}
                    className="w-full bg-background border border-border rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent h-9 font-sans cursor-pointer"
                  >
                    <option value="">Select feature name...</option>
                    {availableOptionsForAdd.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="number"
                    disabled={newFeatureName === "daily_wisdom"}
                    placeholder={
                      newFeatureName === "daily_wisdom"
                        ? "N/A (toggle-only)"
                        : "uses_limit (-1 unlim)"
                    }
                    value={newFeatureName === "daily_wisdom" ? "" : newFeatureLimit}
                    onChange={(e) => setNewFeatureLimit(e.target.value)}
                    className="w-full bg-background border border-border rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent h-9 font-sans disabled:opacity-50 disabled:bg-slate-100"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => setNewFeatureIsActive(!newFeatureIsActive)}
                    className="flex items-center gap-1.5 focus:outline-none cursor-pointer"
                    title="Toggle feature status"
                  >

                    <div
                      className={`w-9 h-5 rounded-full transition-colors duration-200 relative ${newFeatureIsActive ? "bg-primary" : "bg-border"
                        }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${newFeatureIsActive ? "translate-x-4" : ""
                          }`}
                      />
                    </div>
                  </button>
                </div>
                <div className="sm:col-span-2">
                  <Button
                    type="button"
                    onClick={handleAddFeature}
                    size="sm"
                    variant="default"
                    className="w-full h-9 font-bold text-xs rounded-lg flex items-center justify-center gap-1"
                  >
                    <MdAdd className="w-4 h-4" /> Add
                  </Button>
                </div>
              </div>
            )}

            {/* Features Table List */}
            <div className="space-y-2 pt-1">
              {features.length === 0 ? (
                <div className="text-center py-4 bg-white border border-dashed border-border rounded-xl text-xs text-foreground font-medium font-sans">
                  No feature items added yet. Select a feature name above and click <span className="font-bold text-primary">Add</span>.
                </div>
              ) : (
                features.map((feature, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row sm:items-center justify-between border border-border rounded-xl p-3 bg-white gap-2 font-sans"
                  >
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <div className="bg-primary/10 p-1.5 rounded-lg text-primary shrink-0">
                        <MdCheck className="w-3.5 h-3.5 text-primary" />
                      </div>
                      <select
                        value={feature.feature_name}
                        onChange={(e) => handleUpdateFeatureName(idx, e.target.value)}
                        className="bg-white border border-border rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent h-8 font-sans cursor-pointer max-w-[220px]"
                      >
                        {featureOptions.map((opt) => {
                          const isUsedByOther = features.some(
                            (f, i) => i !== idx && f.feature_name === opt.value
                          );
                          if (isUsedByOther) return null;
                          return (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          );
                        })}
                        {!featureOptions.some((opt) => opt.value === feature.feature_name) && feature.feature_name && (
                          <option value={feature.feature_name}>{feature.feature_name}</option>
                        )}
                      </select>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {/* Inline Uses Limit adjustment */}
                      <div className="flex items-center gap-1 bg-card border border-border px-2 py-1 rounded-lg">
                        <MdNumbers className="w-3 h-3 text-slate-400" />
                        <span className="text-[10px] text-foreground font-semibold">uses_limit:</span>
                        <input
                          type="number"
                          disabled={feature.feature_name === "daily_wisdom"}
                          placeholder={feature.feature_name === "daily_wisdom" ? "None" : "N/A"}
                          value={
                            feature.feature_name === "daily_wisdom"
                              ? ""
                              : feature.uses_limit !== undefined && feature.uses_limit !== null
                              ? feature.uses_limit
                              : ""
                          }
                          onChange={(e) => handleUpdateFeatureLimit(idx, e.target.value)}
                          className="w-14 text-xs font-extrabold text-slate-800 bg-transparent focus:outline-none font-sans text-center disabled:opacity-50"
                        />
                      </div>

                      {/* Active Toggle for feature */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-foreground font-semibold">is_active:</span>
                        <button
                          type="button"
                          onClick={() => handleToggleFeatureActive(idx)}
                          className={`w-9 h-5 rounded-full transition-colors duration-200 relative focus:outline-none cursor-pointer ${feature.is_active ? "bg-primary" : "bg-border"
                            }`}
                          aria-label="Toggle feature active status"
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${feature.is_active ? "translate-x-4" : ""
                              }`}
                          />
                        </button>
                      </div>

                      {/* Remove */}
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(idx)}
                        className="text-slate-400 hover:text-red-500 transition-colors p-1"
                        title="Remove feature"
                      >
                        <MdClose className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex gap-4 justify-between pt-2 border-t border-border">
          <Button type="submit" className="flex-1 font-bold h-11" size="md">
            Save & Create Plan
          </Button>
          <Button
            type="button"
            variant="outline"
            className="flex-1 font-bold h-11"
            size="md"
            onClick={onClose}
          >
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}
