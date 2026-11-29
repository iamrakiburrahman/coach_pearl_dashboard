"use client";

import * as React from "react";
import CategoryDropdown from "./CategoryDropdown";
import PlanCard from "./PlanCard";
import EditPlanModal from "./EditPlanModal";
import CreatePlanModal from "./CreatePlanModal";
import PlanAnalytics from "./PlanAnalytics";
import { Button } from "@/components/ui/button";
import { MdAdd } from "react-icons/md";
import { useQuery } from "@tanstack/react-query";
import { createSettingPlan, deleteSettingPlan, fetchSettingPlansByType, updateSettingPlan } from "@/services/setting.plans.service";
import { toast } from "sonner";

export interface Feature {
  name: string;
  active: boolean;
  feature_name?: string;
  uses_limit?: number | null;
}

export interface PricingPlan {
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

interface SubscriptionPackagesProps {
  userPlansData?: any;
}

export default function SubscriptionPackages({ userPlansData }: SubscriptionPackagesProps) {
  // Type Selector: "User" vs "Coach"
  const [activeType, setActiveType] = React.useState<"User" | "Coach">("User");

  // Dynamic Subscription Plan states populated strictly from API
  const [userPlans, setUserPlans] = React.useState<PricingPlan[]>([]);
  const [coachPlans, setCoachPlans] = React.useState<PricingPlan[]>([]);

  // Modal control states
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
  const [editingPlan, setEditingPlan] = React.useState<PricingPlan | null>(null);
  const [editPlanError, setEditPlanError] = React.useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [createPlanError, setCreatePlanError] = React.useState<string | null>(null);

  // Fetch plans by type ("user" | "coach")
  const { data: fetchedPlansResponse, refetch } = useQuery({
    queryKey: ["settingPlansByType", activeType],
    queryFn: () => fetchSettingPlansByType(activeType.toLowerCase()),
  });

  console.log(`Fetched ${activeType} Plans API Response:`, fetchedPlansResponse);

  // Map API plan response into UI plan cards
  React.useEffect(() => {
    const rawList = Array.isArray(fetchedPlansResponse?.data?.data)
      ? fetchedPlansResponse.data.data
      : Array.isArray(fetchedPlansResponse?.data)
      ? fetchedPlansResponse.data
      : null;

    if (rawList && rawList.length > 0) {
      const mappedPlans: PricingPlan[] = rawList.map((p: any) => {
        const featuresList: Feature[] = Array.isArray(p.features)
          ? p.features.map((f: any) => {
              const rawName = f.feature_name || f.name || "Feature";
              const formattedName = rawName
                .replace(/_/g, " ")
                .replace(/\b\w/g, (c: string) => c.toUpperCase());

              return {
                name: formattedName,
                active: f.is_active ?? true,
                feature_name: f.feature_name || f.name,
                uses_limit:
                  typeof f.uses_limit === "number"
                    ? f.uses_limit
                    : f.uses_limit
                    ? Number(f.uses_limit)
                    : undefined,
              };
            })
          : [];

        // Extract query limit if available
        const queryLimitFeat = Array.isArray(p.features)
          ? p.features.find((f: any) => f.uses_limit && f.uses_limit > 0)
          : null;

        const slug = (p.name || "").toLowerCase().replace(/[^a-z0-9]/g, "");

        return {
          id: String(p.id || p.name?.toLowerCase()),
          name: p.name || "Plan",
          price: Number(p.price || 0),
          currency: p.currency || "USD",
          billingCycle: (p.billing_cycle || "monthly").toLowerCase(),
          queryLimit: queryLimitFeat ? Number(queryLimitFeat.uses_limit) : 1000,
          badge: p.billing_cycle === "YEARLY" ? "Best Value" : p.badge,
          enabled: p.is_active ?? true,
          product_ids: {
            ios: p.product_ids?.ios || `com.coachpearl.${activeType.toLowerCase()}.${slug}`,
            android: p.product_ids?.android || `com.coachpearl.${activeType.toLowerCase()}.${slug}`,
          },
          features: featuresList,
          userCount: Number(p.user_count || 0),
          revenue: Number(p.revenue || 0),
        };
      });

      if (activeType === "User") {
        setUserPlans(mappedPlans);
      } else {
        setCoachPlans(mappedPlans);
      }
    } else if (rawList && rawList.length === 0) {
      if (activeType === "User") {
        setUserPlans([]);
      } else {
        setCoachPlans([]);
      }
    }
  }, [fetchedPlansResponse, activeType]);

  // Get active plans list based on selected User/Coach dropdown type
  const activePlans = activeType === "User" ? userPlans : coachPlans;

  // Toggle active/inactive plan status via PATCH /api/v1/dashboard/plans/<str:plan_type>/<uuid:pk>/
  const handleTogglePlanActive = async (planId: string) => {
    const targetPlan = activePlans.find((p) => p.id === planId);
    if (!targetPlan) return;
    const newIsActive = !targetPlan.enabled;

    try {
      const planType = activeType.toLowerCase();
      const res = await updateSettingPlan(planType, planId, { is_active: newIsActive });
      console.log(`Toggle ${planType} Plan Status Response:`, res);
      if (res?.success) {
        toast.success(`Plan ${newIsActive ? "activated" : "deactivated"} successfully`);
        refetch();
      } else {
        toast.error(res?.message || "Failed to update plan status");
      }
    } catch (error: any) {
      console.error("Error updating plan status:", error);
      toast.error("Failed to update plan status");
    }
  };

  // Open edit modal for plan
  const handleOpenEditModal = (plan: PricingPlan) => {
    setEditingPlan(plan);
    setEditPlanError(null);
    setIsEditModalOpen(true);
  };

  // Delete plan via DELETE /api/v1/dashboard/plans/<str:plan_type>/<uuid:pk>/
  const handleDeletePlan = async (planId: string) => {
    try {
      const planType = activeType.toLowerCase(); // "user" | "coach"
      const res = await deleteSettingPlan(planType, planId);
      console.log(`Delete ${planType} Plan (${planId}) Response:`, res);
      if (res?.success) {
        toast.success("Package deleted successfully");
        refetch();
      } else {
        toast.error(res?.message || "Failed to delete package");
      }
    } catch (error: any) {
      console.error("Error deleting plan:", error);
      toast.error("An error occurred while deleting the package");
    }
  };

  // Save edited plan changes via PATCH /api/v1/dashboard/plans/<str:plan_type>/<uuid:pk>/
  const handleSavePlanChanges = async (updatedPlan: PricingPlan) => {
    try {
      const planType = activeType.toLowerCase();
      const slug = (updatedPlan.name || "").toLowerCase().replace(/[^a-z0-9]/g, "");

      const formattedFeatures = updatedPlan.features.map((f) => {
        const featName = f.feature_name || f.name.toLowerCase().replace(/\s+/g, "_");
        const featItem: any = {
          feature_name: featName,
          is_active: f.active,
        };
        if (featName === "daily_wisdom") {
          featItem.uses_limit = null;
        } else if (
          f.uses_limit !== undefined &&
          f.uses_limit !== null &&
          (f.uses_limit as any) !== "" &&
          !isNaN(Number(f.uses_limit))
        ) {
          featItem.uses_limit = parseInt(String(f.uses_limit), 10);
        }
        return featItem;
      });

      const payload = {
        name: updatedPlan.name.trim(),
        price: Number(updatedPlan.price) || 0,
        currency: updatedPlan.currency || "USD",
        billing_cycle: (updatedPlan.billingCycle || "MONTHLY").toUpperCase(),
        features: formattedFeatures,
        product_ids: {
          ios: updatedPlan.product_ids?.ios?.trim() || `com.coachpearl.${planType}.${slug}`,
          android: updatedPlan.product_ids?.android?.trim() || `com.coachpearl.${planType}.${slug}`,
        },
        is_active: updatedPlan.enabled,
      };

      console.log(`Submitting Edit Plan payload to /api/v1/dashboard/plans/${planType}/${updatedPlan.id}/:`, payload);
      const res = await updateSettingPlan(planType, updatedPlan.id, payload);
      console.log(`Edit ${planType} Plan Response:`, res);

      if (res?.success) {
        toast.success("Plan updated successfully");
        refetch();
        setIsEditModalOpen(false);
        setEditingPlan(null);
        setEditPlanError(null);
      } else {
        const errorMsg = res?.message || "Failed to update plan";
        toast.error(errorMsg);
        setEditPlanError(errorMsg);
      }
    } catch (error: any) {
      console.error("Error updating plan:", error);
      const errorMsg = error?.message || "An error occurred while updating the plan";
      toast.error(errorMsg);
      setEditPlanError(errorMsg);
    }
  };

  // Create new plan in static state & post to API via setting.plans.service.ts
  const handleCreatePlan = async (newPlanPayload: any) => {
    try {
      const planType = activeType.toLowerCase(); // "user" | "coach"

      console.log(`Submitting Create Plan payload to /api/v1/dashboard/plans/${planType}/:`, newPlanPayload);

      // Invoke backend API service
      const res = await createSettingPlan(planType, newPlanPayload);
      console.log("Create Plan API Service Response:", res);
      if (res?.success) {
        toast.success("Plan created successfully");
        refetch();
        setIsCreateModalOpen(false);
        setCreatePlanError(null);
      } else {
        const errorMsg = res?.message || "Failed to create plan";
        toast.error(errorMsg);
        setCreatePlanError(errorMsg);
      }
    } catch (error: any) {
      console.error("Error creating plan:", error);
      const errorMsg = error?.message || "An error occurred while creating the plan";
      toast.error(errorMsg);
      setCreatePlanError(errorMsg);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header category selector & Create button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div>
          <h2 className="text-lg font-bold text-slate-800 tracking-tight font-sans">
            Subscription Packages
          </h2>
          <p className="text-xs text-foreground font-medium mt-0.5 font-sans">
            Manage pricing plans for users and coaches.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* User & Coach Toggle Buttons */}
          <CategoryDropdown activeType={activeType} onSelectType={setActiveType} />

          {/* Create Package Button */}
          <Button
            onClick={() => {
              setCreatePlanError(null);
              setIsCreateModalOpen(true);
            }}
            size="sm"
            className="font-bold flex items-center gap-1.5 h-9 rounded-xl text-xs"
          >
            <MdAdd className="w-4 h-4" />
            <span>Create Package</span>
          </Button>
        </div>
      </div>

      {/* Pricing Plans Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {activePlans.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-white border border-dashed border-border rounded-2xl p-6">
            <p className="text-sm font-bold text-slate-700 font-sans">
              No {activeType} Subscription Plans Found
            </p>
            <p className="text-xs text-foreground mt-1 font-medium font-sans">
              Click "Create Package" above to add the first plan for {activeType.toLowerCase()}s.
            </p>
            
          </div>
        ) : (
          activePlans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              onToggleActive={handleTogglePlanActive}
              onOpenEdit={handleOpenEditModal}
              onDelete={handleDeletePlan}
            />
          ))
        )}
      </div>

      {/* Plan Analytics */}
      <PlanAnalytics activeType={activeType} plans={activePlans} />

      {/* Edit Plan Modal */}
      {editingPlan && (
        <EditPlanModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingPlan(null);
            setEditPlanError(null);
          }}
          plan={editingPlan}
          activeType={activeType}
          apiError={editPlanError}
          onSave={handleSavePlanChanges}
        />
      )}

      {/* Create Plan Modal */}
      <CreatePlanModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setCreatePlanError(null);
        }}
        activeType={activeType}
        apiError={createPlanError}
        onCreate={handleCreatePlan}
      />
    </div>
  );
}

