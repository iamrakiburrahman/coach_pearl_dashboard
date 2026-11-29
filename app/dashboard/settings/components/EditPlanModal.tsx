"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import {
  BILLING_CYCLE_OPTIONS,
  USER_PLAN_FEATURE_OPTIONS,
  COACH_PLAN_FEATURE_OPTIONS,
} from "./CreatePlanModal";
import { MdAdd, MdClose, MdSmartphone, MdErrorOutline } from "react-icons/md";

interface Feature {
  name: string;
  active: boolean;
  feature_name?: string;
  uses_limit?: number | null;
}

interface PricingPlan {
  id: string;
  name: string;
  price: number;
  currency?: string;
  billingCycle: string;
  queryLimit: number;
  badge?: string;
  enabled: boolean;
  product_ids?: {
    ios: string;
    android: string;
  };
  features: Feature[];
  userCount: number;
  revenue: number;
}

interface EditPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: PricingPlan;
  activeType?: "User" | "Coach";
  apiError?: string | null;
  onSave: (updatedPlan: PricingPlan) => void;
}

const normalizeBillingCycle = (cycle: string): string => {
  const c = (cycle || "").trim().toUpperCase().replace(/[\s-]/g, "_");
  if (c === "WEEKLY" || c === "WEEK") return "WEEKLY";
  if (c === "BI_WEEKLY" || c === "BIWEEKLY" || c === "2_WEEKS") return "BI_WEEKLY";
  if (c === "MONTHLY" || c === "MONTH") return "MONTHLY";
  if (c === "THREE_MONTHS" || c === "3_MONTHS" || c === "3MONTHS" || c === "QUARTERLY") return "THREE_MONTHS";
  if (c === "SIX_MONTHS" || c === "6_MONTHS" || c === "6MONTHS" || c === "SEMI_ANNUAL") return "SIX_MONTHS";
  if (c === "YEARLY" || c === "YEAR" || c === "1_YEAR" || c === "ANNUAL") return "YEARLY";
  return "MONTHLY";
};

export default function EditPlanModal({
  isOpen,
  onClose,
  plan,
  activeType = "User",
  apiError,
  onSave,
}: EditPlanModalProps) {
  const featureOptions =
    activeType === "Coach" ? COACH_PLAN_FEATURE_OPTIONS : USER_PLAN_FEATURE_OPTIONS;

  const [name, setName] = React.useState(plan.name);
  const [price, setPrice] = React.useState(plan.price);
  const [billingCycle, setBillingCycle] = React.useState(normalizeBillingCycle(plan.billingCycle));
  const [queryLimit, setQueryLimit] = React.useState(plan.queryLimit);
  const [badge, setBadge] = React.useState(plan.badge || "");
  const [isActive, setIsActive] = React.useState(plan.enabled);
  const [iosProductId, setIosProductId] = React.useState(plan.product_ids?.ios || "");
  const [androidProductId, setAndroidProductId] = React.useState(plan.product_ids?.android || "");
  const [features, setFeatures] = React.useState<Feature[]>([]);

  // Feature input state for adding new features
  const [newFeatureName, setNewFeatureName] = React.useState("");
  const [newFeatureLimit, setNewFeatureLimit] = React.useState<string>("");
  const [newFeatureIsActive, setNewFeatureIsActive] = React.useState<boolean>(true);

  // Sync state with props when modal opens or plan changes
  React.useEffect(() => {
    setName(plan.name);
    setPrice(plan.price);
    setBillingCycle(normalizeBillingCycle(plan.billingCycle));
    setQueryLimit(plan.queryLimit);
    setBadge(plan.badge || "");
    setIsActive(plan.enabled);
    setIosProductId(plan.product_ids?.ios || "");
    setAndroidProductId(plan.product_ids?.android || "");
    setFeatures(JSON.parse(JSON.stringify(plan.features))); // Deep copy
    setNewFeatureName("");
    setNewFeatureLimit("");
    setNewFeatureIsActive(true);
  }, [plan, isOpen]);

  const handleToggleFeature = (index: number) => {
    setFeatures((prev) =>
      prev.map((feat, idx) => (idx === index ? { ...feat, active: !feat.active } : feat))
    );
  };

  const handleUpdateFeatureLimit = (index: number, val: string) => {
    setFeatures((prev) =>
      prev.map((feat, idx) =>
        idx === index
          ? {
              ...feat,
              uses_limit: val.trim() !== "" && !isNaN(Number(val)) ? parseInt(val, 10) : undefined,
            }
          : feat
      )
    );
  };

  // Only show options that haven't been added yet
  const availableOptionsForAdd = featureOptions.filter(
    (opt) =>
      !features.some(
        (f) =>
          (f.feature_name || f.name?.toLowerCase().replace(/\s+/g, "_")) === opt.value
      )
  );

  const handleUpdateFeatureName = (index: number, val: string) => {
    // Prevent duplicate feature selection
    if (
      features.some(
        (f, idx) =>
          idx !== index &&
          (f.feature_name || f.name?.toLowerCase().replace(/\s+/g, "_")) === val
      )
    )
      return;

    setFeatures((prev) =>
      prev.map((feat, idx) =>
        idx === index
          ? {
              ...feat,
              feature_name: val,
              name: val.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()),
              uses_limit: val === "daily_wisdom" ? null : feat.uses_limit,
            }
          : feat
      )
    );
  };

  const handleAddFeature = () => {
    if (!newFeatureName.trim()) return;
    // Ensure only one entry can be created with each feature option
    if (
      features.some(
        (f) =>
          (f.feature_name || f.name?.toLowerCase().replace(/\s+/g, "_")) ===
          newFeatureName.trim()
      )
    )
      return;

    const isToggleOnly = newFeatureName.trim() === "daily_wisdom";
    const limitNum = isToggleOnly
      ? null
      : newFeatureLimit.trim() !== "" && !isNaN(Number(newFeatureLimit))
      ? parseInt(newFeatureLimit, 10)
      : undefined;
    const formattedName = newFeatureName
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c: string) => c.toUpperCase());

    setFeatures((prev) => [
      ...prev,
      {
        name: formattedName,
        feature_name: newFeatureName.trim(),
        uses_limit: limitNum,
        active: newFeatureIsActive,
      },
    ]);
    setNewFeatureName("");
    setNewFeatureLimit("");
    setNewFeatureIsActive(true);
  };

  const handleRemoveFeature = (index: number) => {
    setFeatures((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = name.toLowerCase().replace(/[^a-z0-9]/g, "");
    const sanitizedFeatures = features.map((f) => {
      const featName = f.feature_name || f.name?.toLowerCase().replace(/\s+/g, "_");
      return {
        ...f,
        feature_name: featName,
        uses_limit: featName === "daily_wisdom" ? null : f.uses_limit,
      };
    });

    onSave({
      ...plan,
      name: name.trim(),
      price: Number(price) || 0,
      currency: "USD",
      billingCycle,
      queryLimit: Number(queryLimit),
      badge: badge.trim() || undefined,
      enabled: isActive,
      product_ids: {
        ios:
          iosProductId.trim() ||
          plan.product_ids?.ios ||
          `com.coachpearl.${(activeType || "user").toLowerCase()}.${slug}`,
        android:
          androidProductId.trim() ||
          plan.product_ids?.android ||
          `com.coachpearl.${(activeType || "user").toLowerCase()}.${slug}`,
      },
      features: sanitizedFeatures,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} showCloseButton={true} size="lg">
      <form onSubmit={handleSave} className="font-sans text-left p-1 space-y-5">
        <div>
          <h3 className="text-xl font-bold text-slate-800 tracking-tight leading-snug">
            Edit Plan
          </h3>
          <p className="text-xs text-foreground mt-0.5 font-medium">
            Modify settings and features for the <span className="font-bold text-primary">{plan.name}</span> plan.
          </p>
        </div>

        {/* Error Banner */}
        {apiError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-semibold flex items-start gap-2.5">
            <MdErrorOutline className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div className="flex-1 whitespace-pre-line leading-relaxed">{apiError}</div>
          </div>
        )}

        <div className="space-y-4 max-h-[68vh] overflow-y-auto pr-1">
          {/* Plan Name */}
          <div className="flex flex-col">
            <label className="text-xs font-bold text-slate-700 mb-1.5">
              Plan Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white border border-border rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all h-9 font-sans"
            />
          </div>

          {/* Price & Billing Cycle */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="text-xs font-bold text-slate-700 mb-1.5">
                Price ($)
              </label>
              <input
                type="number"
                required
                min="0"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full bg-white border border-border rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all h-9 font-sans"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-xs font-bold text-slate-700 mb-1.5">
                Billing Cycle <span className="text-red-500">*</span>
              </label>
              <select
                value={billingCycle}
                onChange={(e) => setBillingCycle(e.target.value)}
                className="w-full bg-white border border-border rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all h-9 font-sans cursor-pointer"
              >
                {BILLING_CYCLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* AI Query Limit */}
          <div className="flex flex-col">
            <label className="text-xs font-bold text-slate-700 mb-1.5">
              AI Query Limit (per month)
            </label>
            <input
              type="number"
              required
              min="0"
              value={queryLimit}
              onChange={(e) => setQueryLimit(Number(e.target.value))}
              className="w-full bg-white border border-border rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all h-9 font-sans"
            />
          </div>

          {/* Badge Label */}
          <div className="flex flex-col">
            <label className="text-xs font-bold text-slate-700 mb-1.5">
              Badge/Label Name
            </label>
            <input
              type="text"
              placeholder="e.g. Most Popular"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              className="w-full bg-white border border-border rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all h-9 font-sans"
            />
          </div>

          {/* Store Product IDs */}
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

          {/* Package Status (is_active) Toggle */}
          <div className="flex items-center justify-between bg-card/50 border border-border rounded-xl p-3">
            <div>
              <span className="text-xs font-bold text-slate-800 block font-sans">
                Package Status (is_active)
              </span>
              <span className="text-[11px] text-foreground font-medium font-sans">
                Active plans are enabled for mobile app purchasing.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsActive(!isActive)}
              className={`w-11 h-6 rounded-full transition-colors duration-200 relative focus:outline-none cursor-pointer ${
                isActive ? "bg-primary" : "bg-border"
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${
                  isActive ? "translate-x-5" : ""
                }`}
              />
            </button>
          </div>

          {/* Features & Limits List */}
          <div className="flex flex-col space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 font-sans">
                Included Features & Limits ({features.length})
              </span>
              <span className="text-[10px] text-slate-400 font-semibold font-sans">
                Set uses_limit to -1 for Unlimited
              </span>
            </div>

            {/* Add Feature Inputs: shown only if there are not 3 features already created */}
            {features.length < 3 && (
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-white p-2.5 border border-border rounded-xl">
                <div className="sm:col-span-5">
                  <select
                    value={newFeatureName}
                    onChange={(e) => setNewFeatureName(e.target.value)}
                    className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent h-9 font-sans cursor-pointer"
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
                        : "Limit (-1 unlim)"
                    }
                    value={newFeatureName === "daily_wisdom" ? "" : newFeatureLimit}
                    onChange={(e) => setNewFeatureLimit(e.target.value)}
                    className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent h-9 font-sans disabled:opacity-50 disabled:bg-slate-100"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => setNewFeatureIsActive(!newFeatureIsActive)}
                    className="flex items-center gap-1 focus:outline-none cursor-pointer"
                    title="Toggle feature status"
                  >
                    <div
                      className={`w-9 h-5 rounded-full transition-colors duration-200 relative ${
                        newFeatureIsActive ? "bg-primary" : "bg-border"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${
                          newFeatureIsActive ? "translate-x-4" : ""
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
            <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1">
              {features.length === 0 ? (
                <div className="text-center py-4 bg-white border border-dashed border-border rounded-xl text-xs text-foreground font-medium font-sans">
                  No feature items added yet. Select a feature name above and click <span className="font-bold text-primary">Add</span>.
                </div>
              ) : (
                features.map((feature, index) => {
                  const currentFeatName =
                    feature.feature_name || feature.name.toLowerCase().replace(/\s+/g, "_");
                  return (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row sm:items-center justify-between border border-border rounded-xl p-2.5 bg-background/50 gap-2 font-sans"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <select
                          value={currentFeatName}
                          onChange={(e) => handleUpdateFeatureName(index, e.target.value)}
                          className="bg-white border border-border rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent h-8 font-sans cursor-pointer w-full max-w-[220px]"
                        >
                          {featureOptions.map((opt) => {
                            const isUsedByOther = features.some(
                              (f, i) =>
                                i !== index &&
                                (f.feature_name || f.name?.toLowerCase().replace(/\s+/g, "_")) ===
                                  opt.value
                            );
                            if (isUsedByOther) return null;
                            return (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            );
                          })}
                          {!featureOptions.some((opt) => opt.value === currentFeatName) && currentFeatName && (
                            <option value={currentFeatName}>{currentFeatName}</option>
                          )}
                        </select>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        {/* Inline Uses Limit Input */}
                        <div className="flex items-center gap-1 bg-white border border-border px-2 py-1 rounded-lg">
                          <span className="text-[10px] text-foreground font-semibold font-sans">Limit:</span>
                          <input
                            type="number"
                            disabled={currentFeatName === "daily_wisdom"}
                            placeholder={currentFeatName === "daily_wisdom" ? "None" : "N/A"}
                            value={
                              currentFeatName === "daily_wisdom"
                                ? ""
                                : feature.uses_limit !== undefined && feature.uses_limit !== null
                                ? feature.uses_limit
                                : ""
                            }
                            onChange={(e) => handleUpdateFeatureLimit(index, e.target.value)}
                            className="w-14 text-xs font-extrabold text-slate-800 bg-transparent focus:outline-none font-sans text-center disabled:opacity-50"
                          />
                        </div>

                        {/* Feature Status Toggle */}
                        <button
                          type="button"
                          onClick={() => handleToggleFeature(index)}
                          className={`w-9 h-5 rounded-full transition-colors duration-200 relative focus:outline-none cursor-pointer ${
                            feature.active ? "bg-primary" : "bg-border"
                          }`}
                          title="Toggle feature status"
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${
                              feature.active ? "translate-x-4" : ""
                            }`}
                          />
                        </button>

                        {/* Remove Feature Button */}
                        <button
                          type="button"
                          onClick={() => handleRemoveFeature(index)}
                          className="text-slate-400 hover:text-red-500 transition-colors p-1 cursor-pointer"
                          title="Remove feature"
                        >
                          <MdClose className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Modal Actions using pre-built Button UI */}
        <div className="flex gap-4 justify-between pt-2 border-t border-border">
          <Button
            type="submit"
            className="flex-1 font-bold h-11"
            size="md"
          >
            Save Changes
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
