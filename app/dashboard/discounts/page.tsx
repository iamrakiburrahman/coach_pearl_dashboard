"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  DiscountStatsCards,
  DiscountTable,
  CreateDiscountModal,
  EditDiscountModal,
  DiscountDetailModal,
  DeleteDiscountModal,
  DiscountPreviewModal,
} from "./components";
import { Discount, DiscountType } from "./types";
import { fetchDiscounts, updateDiscount } from "@/services/discount.service";
import { toast } from "sonner";

export default function DiscountsPage() {
  const queryClient = useQueryClient();

  // Search & Filter State
  const [page, setPage] = React.useState(1);
  const [pageSize] = React.useState(10);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | "active" | "inactive">("all");
  const [typeFilter, setTypeFilter] = React.useState<"all" | DiscountType>("all");

  // Modal Control States
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [editingDiscount, setEditingDiscount] = React.useState<Discount | null>(null);
  const [isDetailOpen, setIsDetailOpen] = React.useState(false);
  const [detailDiscount, setDetailDiscount] = React.useState<Discount | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [deletingDiscount, setDeletingDiscount] = React.useState<Discount | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = React.useState(false);
  const [previewDiscount, setPreviewDiscount] = React.useState<Discount | null>(null);

  // TanStack Query for discounts list
  const {
    data: discountsResponse,
    isLoading: isDiscountsLoading,
    isFetching,
  } = useQuery({
    queryKey: ["discounts", page, pageSize, searchQuery, statusFilter, typeFilter],
    queryFn: () =>
      fetchDiscounts({
        page,
        page_size: pageSize,
        search: searchQuery.trim() || undefined,
        is_active: statusFilter === "all" ? undefined : statusFilter === "active",
        discount_type: typeFilter === "all" ? undefined : typeFilter,
      }),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  const discounts: Discount[] = React.useMemo(() => {
    const resData = discountsResponse?.data;
    if (!resData) return [];
    if ("results" in resData && Array.isArray(resData.results)) {
      return resData.results;
    }
    const rawData = (resData as { data?: Discount[] }).data;
    if (Array.isArray(rawData)) {
      return rawData;
    }
    return [];
  }, [discountsResponse]);

  const totalCount: number = React.useMemo(() => {
    return discountsResponse?.data?.count ?? discounts.length;
  }, [discountsResponse, discounts]);

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setPage(1);
  };

  const handleStatusFilterChange = (status: "all" | "active" | "inactive") => {
    setStatusFilter(status);
    setPage(1);
  };

  const handleTypeFilterChange = (type: "all" | DiscountType) => {
    setTypeFilter(type);
    setPage(1);
  };

  const handleRefresh = async () => {
    await queryClient.invalidateQueries({
      queryKey: ["discounts"],
      refetchType: "all",
    });
  };

  const handleToggleActive = async (discount: Discount) => {
    const newStatus = !discount.is_active;
    try {
      const res = await updateDiscount(discount.id, { is_active: newStatus });
      if (res.success) {
        toast.success(
          `Discount "${discount.name}" ${newStatus ? "activated" : "deactivated"} successfully`
        );
        handleRefresh();
      } else {
        toast.error(res.message || "Failed to update discount status");
      }
    } catch (err: unknown) {
      console.error("Error toggling discount active status:", err);
      const msg = (err as Error)?.message || "Failed to update status";
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">
      {/* 4 Stats Cards */}
      <DiscountStatsCards
        discounts={discounts}
        totalCount={totalCount}
        isLoading={isDiscountsLoading}
      />

      {/* Main Table with Filters & Action Buttons */}
      <DiscountTable
        discounts={discounts}
        totalCount={totalCount}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        statusFilter={statusFilter}
        onStatusFilterChange={handleStatusFilterChange}
        typeFilter={typeFilter}
        onTypeFilterChange={handleTypeFilterChange}
        isLoading={isDiscountsLoading}
        isFetching={isFetching}
        onOpenCreate={() => setIsCreateOpen(true)}
        onOpenEdit={(d) => {
          setEditingDiscount(d);
          setIsEditOpen(true);
        }}
        onOpenDetail={(d) => {
          setDetailDiscount(d);
          setIsDetailOpen(true);
        }}
        onOpenDelete={(d) => {
          setDeletingDiscount(d);
          setIsDeleteOpen(true);
        }}
        onOpenPreview={(d) => {
          setPreviewDiscount(d || null);
          setIsPreviewOpen(true);
        }}
        onToggleActive={handleToggleActive}
      />

      {/* Create Discount Modal */}
      <CreateDiscountModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={handleRefresh}
      />

      {/* Edit Discount Modal */}
      <EditDiscountModal
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setEditingDiscount(null);
        }}
        discount={editingDiscount}
        onSuccess={handleRefresh}
      />

      {/* Detail Modal */}
      <DiscountDetailModal
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setDetailDiscount(null);
        }}
        discount={detailDiscount}
        onOpenEdit={(d) => {
          setEditingDiscount(d);
          setIsEditOpen(true);
        }}
        onOpenPreview={(d) => {
          setPreviewDiscount(d);
          setIsPreviewOpen(true);
        }}
      />

      {/* Delete Confirmation Modal */}
      <DeleteDiscountModal
        isOpen={isDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false);
          setDeletingDiscount(null);
        }}
        discount={deletingDiscount}
        onSuccess={handleRefresh}
      />

      {/* Discount Preview & Tester Modal */}
      <DiscountPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => {
          setIsPreviewOpen(false);
          setPreviewDiscount(null);
        }}
        initialDiscount={previewDiscount}
      />
    </div>
  );
}
