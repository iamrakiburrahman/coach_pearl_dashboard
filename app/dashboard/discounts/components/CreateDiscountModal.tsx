"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { ApplicablePlan, CreateDiscountPayload, DiscountType } from "../types";
import { createDiscount, fetchFinancePlans } from "@/services/discount.service";
import { fetchSettingPlansByType } from "@/services/setting.plans.service";
import { fetchDashboardUsers } from "@/services/user.service";
import { fetchDashboardCoaches } from "@/services/coach.service";
import { MdAutoAwesome, MdSearch, MdClose, MdCheck } from "react-icons/md";
import { toast } from "sonner";

interface CreateDiscountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface UserOption {
  id: string;
  name: string;
  email: string;
  role: "user" | "coach";
}

interface PlanItem {
  id: string;
  name?: string;
  price?: number | string;
  billing_cycle?: string;
}

interface PlansResponse {
  data?: {
    data?: PlanItem[];
  } | PlanItem[];
}

interface MemberItem {
  id: string;
  full_name?: string | null;
  name?: string | null;
  email: string;
}

function CreateDiscountForm({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName] = React.useState("");
  const [code, setCode] = React.useState("");
  const [discountType, setDiscountType] = React.useState<DiscountType>("PERCENTAGE");
  const [discountValue, setDiscountValue] = React.useState("20.00");
  const [selectedPlanIds, setSelectedPlanIds] = React.useState<string[]>([]);
  const [audienceType, setAudienceType] = React.useState<"public" | "specific">("public");
  const [selectedUsers, setSelectedUsers] = React.useState<UserOption[]>([]);
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");
  const [maxUses, setMaxUses] = React.useState<string>("");
  const [maxUsesPerUser, setMaxUsesPerUser] = React.useState<string>("1");
  const [isActive, setIsActive] = React.useState(true);

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const [availablePlans, setAvailablePlans] = React.useState<ApplicablePlan[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = React.useState(true);
  const [planFilterRole, setPlanFilterRole] = React.useState<"ALL" | "USER" | "COACH">("ALL");

  const [userSearch, setUserSearch] = React.useState("");
  const [userSearchResults, setUserSearchResults] = React.useState<UserOption[]>([]);
  const [isSearchingUsers, setIsSearchingUsers] = React.useState(false);

  // Load plans on mount
  React.useEffect(() => {
    let isMounted = true;

    async function loadPlans() {
      setIsLoadingPlans(true);
      try {
        const plansMap = new Map<string, ApplicablePlan>();

        const [userPlansRes, coachPlansRes, finRes] = await Promise.all([
          fetchSettingPlansByType("user"),
          fetchSettingPlansByType("coach"),
          fetchFinancePlans(),
        ]);

        const extractPlans = (res: unknown, role: "USER" | "COACH") => {
          const typedRes = res as PlansResponse | undefined;
          const raw = Array.isArray(typedRes?.data && "data" in typedRes.data ? typedRes.data.data : typedRes?.data)
            ? ((typedRes?.data && "data" in typedRes.data ? typedRes.data.data : typedRes?.data) as PlanItem[])
            : [];
          raw.forEach((p) => {
            if (p.id) {
              plansMap.set(String(p.id), {
                id: String(p.id),
                name: p.name || `${role === "USER" ? "User" : "Coach"} Plan`,
                price: p.price || 0,
                type: role,
                billing_cycle: p.billing_cycle || "MONTHLY",
              });
            }
          });
        };

        extractPlans(userPlansRes, "USER");
        extractPlans(coachPlansRes, "COACH");

        if (finRes.success && Array.isArray(finRes.data)) {
          finRes.data.forEach((p) => {
            if (!plansMap.has(p.id)) {
              plansMap.set(p.id, {
                id: p.id,
                name: p.name,
                price: p.price,
                type: (p.type || "USER").toUpperCase(),
                billing_cycle: p.billing_cycle,
              });
            } else {
              const existing = plansMap.get(p.id);
              if (existing && p.type) existing.type = p.type.toUpperCase();
            }
          });
        }

        if (isMounted) {
          setAvailablePlans(Array.from(plansMap.values()));
        }
      } catch (err) {
        console.error("Error loading plans for discount modal:", err);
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
  }, []);

  // Search users and coaches when userSearch changes
  React.useEffect(() => {
    if (!userSearch.trim() || audienceType !== "specific") {
      return;
    }

    let isCurrent = true;
    const timer = setTimeout(async () => {
      setIsSearchingUsers(true);
      try {
        const [usersRes, coachesRes] = await Promise.all([
          fetchDashboardUsers({ search: userSearch, page_size: 5 }),
          fetchDashboardCoaches({ search: userSearch, page_size: 5 }),
        ]);

        if (!isCurrent) return;

        const combined: UserOption[] = [];
        const uList = (usersRes?.data as { results?: MemberItem[] })?.results || [];
        uList.forEach((u) => {
          combined.push({
            id: u.id,
            name: u.full_name || u.email.split("@")[0],
            email: u.email,
            role: "user",
          });
        });

        const cList =
          (coachesRes?.data as { results?: MemberItem[]; data?: MemberItem[] })?.results ||
          (coachesRes?.data as { results?: MemberItem[]; data?: MemberItem[] })?.data ||
          [];
        cList.forEach((c) => {
          combined.push({
            id: c.id,
            name: c.full_name || c.name || c.email.split("@")[0],
            email: c.email,
            role: "coach",
          });
        });

        setUserSearchResults(combined);
      } catch (err) {
        console.error("Error searching audience:", err);
      } finally {
        if (isCurrent) {
          setIsSearchingUsers(false);
        }
      }
    }, 300);

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [userSearch, audienceType]);

  const handleGenerateCode = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let rand = "";
    for (let i = 0; i < 6; i++) {
      rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const prefix = discountType === "FREE" ? "FREE" : "PROMO";
    setCode(`${prefix}${rand}`);
  };

  const userPlansCount = React.useMemo(() => {
    return availablePlans.filter((p) => (p.type || "").toUpperCase() === "USER").length;
  }, [availablePlans]);

  const coachPlansCount = React.useMemo(() => {
    return availablePlans.filter((p) => (p.type || "").toUpperCase() === "COACH").length;
  }, [availablePlans]);

  const filteredPlans = React.useMemo(() => {
    if (planFilterRole === "ALL") return availablePlans;
    return availablePlans.filter((p) => (p.type || "").toUpperCase() === planFilterRole);
  }, [availablePlans, planFilterRole]);

  const allFilteredSelected = React.useMemo(() => {
    if (filteredPlans.length === 0) return false;
    return filteredPlans.every((p) => selectedPlanIds.includes(p.id));
  }, [filteredPlans, selectedPlanIds]);

  const handleSelectFilteredPlans = () => {
    const filteredIds = filteredPlans.map((p) => p.id);
    if (allFilteredSelected) {
      setSelectedPlanIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    } else {
      setSelectedPlanIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
    }
  };

  const handleTogglePlan = (planId: string) => {
    setSelectedPlanIds((prev) =>
      prev.includes(planId) ? prev.filter((id) => id !== planId) : [...prev, planId]
    );
  };

  const handleAddUser = (user: UserOption) => {
    if (!selectedUsers.some((u) => u.id === user.id)) {
      setSelectedUsers([...selectedUsers, user]);
    }
    setUserSearch("");
    setUserSearchResults([]);
  };

  const handleRemoveUser = (userId: string) => {
    setSelectedUsers(selectedUsers.filter((u) => u.id !== userId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage("Please enter a discount campaign name.");
      return;
    }
    if (!code.trim()) {
      setErrorMessage("Please enter or generate a promo code.");
      return;
    }
    if (selectedPlanIds.length === 0) {
      setErrorMessage("Please select at least one applicable subscription plan.");
      return;
    }

    let finalDiscountValue = "0.00";
    if (discountType === "FREE") {
      finalDiscountValue = "0.00";
    } else {
      const parsedVal = parseFloat(discountValue);
      if (isNaN(parsedVal) || parsedVal <= 0) {
        setErrorMessage("Please enter a valid positive discount value.");
        return;
      }
      if (discountType === "PERCENTAGE" && parsedVal > 100) {
        setErrorMessage("Percentage discount cannot exceed 100%.");
        return;
      }
      finalDiscountValue = parsedVal.toFixed(2);
    }

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      setErrorMessage("Start date cannot be after end date.");
      return;
    }

    const payload: CreateDiscountPayload = {
      name: name.trim(),
      code: code.trim().toUpperCase(),
      discount_type: discountType,
      discount_value: finalDiscountValue,
      applicable_plan_ids: selectedPlanIds,
      is_active: isActive,
    };

    if (audienceType === "specific" && selectedUsers.length > 0) {
      payload.assigned_user_ids = selectedUsers.map((u) => u.id);
    }

    if (startDate) {
      payload.start_date = new Date(startDate).toISOString();
    }
    if (endDate) {
      payload.end_date = new Date(endDate).toISOString();
    }

    if (maxUses.trim()) {
      const parsedMaxUses = parseInt(maxUses, 10);
      if (!isNaN(parsedMaxUses) && parsedMaxUses > 0) {
        payload.max_uses = parsedMaxUses;
      }
    }

    if (maxUsesPerUser.trim()) {
      const parsedPerUser = parseInt(maxUsesPerUser, 10);
      if (!isNaN(parsedPerUser) && parsedPerUser > 0) {
        payload.max_uses_per_user = parsedPerUser;
      }
    }

    setIsSubmitting(true);
    try {
      const res = await createDiscount(payload);
      if (res.success) {
        toast.success(`Discount "${name}" created successfully`);
        onSuccess();
        onClose();
      } else {
        setErrorMessage(res.message || "Failed to create discount");
        toast.error(res.message || "Failed to create discount");
      }
    } catch (err: unknown) {
      console.error("Error creating discount:", err);
      const msg = (err as Error)?.message || "An error occurred while creating discount";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-left text-foreground font-sans">
      {errorMessage && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 font-medium">
          {errorMessage}
        </div>
      )}

      {/* Basic Info: Name & Code */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-800">
            Discount Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Holiday Special"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-[#f8faf8] border border-border rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-ring"
            required
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-800">
              Promo Code <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={handleGenerateCode}
              className="text-[11px] font-bold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <MdAutoAwesome className="w-3 h-3" />
              <span>Auto-generate</span>
            </button>
          </div>
          <input
            type="text"
            placeholder="e.g. HOLIDAY50"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="w-full font-mono bg-[#f8faf8] border border-border rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-ring uppercase tracking-wider font-bold"
            required
          />
        </div>
      </div>

      {/* Discount Type & Value */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-zinc-50/70 border border-border rounded-xl">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-800">Discount Type</label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { type: "PERCENTAGE", label: "Percentage (%)" },
                { type: "AMOUNT", label: "Fixed ($)" },
                { type: "FREE", label: "100% Free" },
              ] as const
            ).map((t) => (
              <button
                key={t.type}
                type="button"
                onClick={() => {
                  setDiscountType(t.type);
                  if (t.type === "FREE") setDiscountValue("0.00");
                  else if (discountValue === "0.00") setDiscountValue("20.00");
                }}
                className={`
                  px-2.5 py-2 text-xs font-bold rounded-lg border text-center transition-all cursor-pointer
                  ${
                    discountType === t.type
                      ? "bg-primary text-white border-primary shadow-sm"
                      : "bg-white text-slate-700 border-border hover:bg-zinc-100"
                  }
                `}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-800">
            {discountType === "PERCENTAGE" && "Discount Percentage (%)"}
            {discountType === "AMOUNT" && "Discount Amount ($)"}
            {discountType === "FREE" && "Discount Value"}
          </label>
          {discountType === "FREE" ? (
            <div className="px-3.5 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-[#0da34c]">
              100% Off (Free Grant - Automatically $0.00)
            </div>
          ) : (
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-xs font-bold text-foreground">
                {discountType === "PERCENTAGE" ? "%" : "$"}
              </span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={discountType === "PERCENTAGE" ? "100" : undefined}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="w-full bg-white border border-border rounded-xl pl-8 pr-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-ring font-bold"
                required
              />
            </div>
          )}
        </div>
      </div>

      {/* Applicable Plans */}
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-800">
              Applicable Subscription Plans <span className="text-red-500">*</span>
            </label>
            <span className="text-[11px] font-semibold text-foreground">
              ({selectedPlanIds.length} selected)
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* User / Coach Filter Tabs */}
            <div className="flex bg-[#f0f2f0] p-0.5 rounded-lg items-center gap-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setPlanFilterRole("ALL")}
                className={`px-2 py-0.5 font-bold rounded-md transition-all cursor-pointer ${
                  planFilterRole === "ALL"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-foreground hover:text-slate-800"
                }`}
              >
                All ({availablePlans.length})
              </button>
              <button
                type="button"
                onClick={() => setPlanFilterRole("USER")}
                className={`px-2 py-0.5 font-bold rounded-md transition-all cursor-pointer ${
                  planFilterRole === "USER"
                    ? "bg-blue-600 text-white shadow-2xs"
                    : "text-blue-700 hover:text-blue-900"
                }`}
              >
                Users ({userPlansCount})
              </button>
              <button
                type="button"
                onClick={() => setPlanFilterRole("COACH")}
                className={`px-2 py-0.5 font-bold rounded-md transition-all cursor-pointer ${
                  planFilterRole === "COACH"
                    ? "bg-[#0da34c] text-white shadow-2xs"
                    : "text-emerald-700 hover:text-emerald-900"
                }`}
              >
                Coaches ({coachPlansCount})
              </button>
            </div>

            {filteredPlans.length > 0 && (
              <button
                type="button"
                onClick={handleSelectFilteredPlans}
                className="text-[11px] font-bold text-primary hover:underline cursor-pointer"
              >
                {allFilteredSelected ? "Deselect" : "Select All"}
              </button>
            )}
          </div>
        </div>

        {isLoadingPlans ? (
          <div className="p-4 text-center text-xs text-foreground bg-zinc-50 border border-dashed border-border rounded-xl animate-pulse">
            Loading available subscription packages...
          </div>
        ) : filteredPlans.length === 0 ? (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
            No {planFilterRole === "ALL" ? "" : planFilterRole.toLowerCase()} plans found.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1">
            {filteredPlans.map((plan) => {
              const isSelected = selectedPlanIds.includes(plan.id);
              const isCoach = (plan.type || "").toUpperCase() === "COACH";

              return (
                <div
                  key={plan.id}
                  onClick={() => handleTogglePlan(plan.id)}
                  className={`
                    p-2.5 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition-all
                    ${
                      isSelected
                        ? "bg-emerald-50/70 border-primary text-slate-900 font-bold"
                        : "bg-white border-border text-slate-700 hover:bg-zinc-50"
                    }
                  `}
                >
                  <div className="flex flex-col min-w-0 pr-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="truncate font-bold">{plan.name}</span>
                      <span
                        className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wide border shrink-0 ${
                          isCoach
                            ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                            : "bg-blue-50 text-blue-800 border-blue-300"
                        }`}
                      >
                        {isCoach ? "Coach Plan" : "User Plan"}
                      </span>
                    </div>
                    <span className="text-[10px] text-foreground font-normal mt-0.5">
                      ${plan.price} &bull; {plan.billing_cycle || "Monthly"} &bull; For{" "}
                      {isCoach ? "Coaches" : "Users"}
                    </span>
                  </div>
                  <div
                    className={`
                      w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors
                      ${isSelected ? "bg-primary border-primary text-white" : "border-border bg-white"}
                    `}
                  >
                    {isSelected && <MdCheck className="w-3 h-3" />}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Target Audience: Public vs Assigned */}
      <div className="space-y-3 pt-1">
        <label className="text-xs font-bold text-slate-800">Target Audience</label>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setAudienceType("public");
              setSelectedUsers([]);
            }}
            className={`
              flex-1 p-2.5 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer
              ${
                audienceType === "public"
                  ? "bg-primary text-white border-primary shadow-sm"
                  : "bg-white border-border text-slate-700 hover:bg-zinc-50"
              }
            `}
          >
            Public Promo (Anyone with code)
          </button>
          <button
            type="button"
            onClick={() => setAudienceType("specific")}
            className={`
              flex-1 p-2.5 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer
              ${
                audienceType === "specific"
                  ? "bg-primary text-white border-primary shadow-sm"
                  : "bg-white border-border text-slate-700 hover:bg-zinc-50"
              }
            `}
          >
            Assigned to Users / Coaches
          </button>
        </div>

        {audienceType === "specific" && (
          <div className="p-3 bg-zinc-50 border border-border rounded-xl space-y-3">
            {selectedUsers.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selectedUsers.map((u) => (
                  <span
                    key={u.id}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs bg-white border border-border text-slate-800 shadow-2xs"
                  >
                    <span className="font-semibold">{u.name}</span>
                    <span className="text-[10px] text-foreground">({u.role})</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveUser(u.id)}
                      className="text-foreground hover:text-red-500 cursor-pointer ml-0.5"
                    >
                      <MdClose className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-foreground/50">
                <MdSearch className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search user or coach by name or email to assign..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full bg-white border border-border rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            {isSearchingUsers && (
              <p className="text-[11px] text-foreground italic">Searching platform members...</p>
            )}
            {userSearchResults.length > 0 && (
              <div className="bg-white border border-border rounded-xl divide-y divide-border max-h-36 overflow-y-auto shadow-sm">
                {userSearchResults.map((u) => (
                  <div
                    key={u.id}
                    onClick={() => handleAddUser(u)}
                    className="p-2 hover:bg-zinc-50 cursor-pointer flex items-center justify-between text-xs transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-slate-800">{u.name}</span>
                      <span className="text-[11px] text-foreground ml-2">{u.email}</span>
                    </div>
                    <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-zinc-100 text-slate-600">
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Validity Dates & Usage Limits */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-800">Start Date (Optional)</label>
          <input
            type="datetime-local"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full bg-[#f8faf8] border border-border rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-800">End Date (Optional)</label>
          <input
            type="datetime-local"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full bg-[#f8faf8] border border-border rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-800">
            Max Total Uses (Leave blank for unlimited)
          </label>
          <input
            type="number"
            min="1"
            placeholder="e.g. 100"
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            className="w-full bg-[#f8faf8] border border-border rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-800">Max Uses Per User</label>
          <input
            type="number"
            min="1"
            value={maxUsesPerUser}
            onChange={(e) => setMaxUsesPerUser(e.target.value)}
            className="w-full bg-[#f8faf8] border border-border rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      {/* Active Status Checkbox */}
      <div className="flex items-center gap-2 pt-1">
        <input
          type="checkbox"
          id="createIsActive"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="w-4 h-4 text-primary rounded border-border focus:ring-ring cursor-pointer"
        />
        <label
          htmlFor="createIsActive"
          className="text-xs font-bold text-slate-800 cursor-pointer"
        >
          Activate discount immediately
        </label>
      </div>

      {/* Modal Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          disabled={isSubmitting}
          className="text-xs font-bold"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={isSubmitting}
          className="text-xs font-bold px-5"
        >
          {isSubmitting ? "Creating Discount..." : "Create Discount"}
        </Button>
      </div>
    </form>
  );
}

export default function CreateDiscountModal({
  isOpen,
  onClose,
  onSuccess,
}: CreateDiscountModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Discount"
      size="xl"
    >
      {isOpen ? (
        <CreateDiscountForm onClose={onClose} onSuccess={onSuccess} />
      ) : null}
    </Modal>
  );
}
