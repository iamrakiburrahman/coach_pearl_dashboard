"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { MdAdd, MdDelete, MdEdit, MdSearch, MdStars } from "react-icons/md";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { CreditPack } from "./types";
import {
  createCreditPack,
  deleteCreditPack,
  fetchCreditPacks,
  updateCreditPack,
} from "@/services/creditPack.service";

export default function CreditPacksPage() {
  const queryClient = useQueryClient();

  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | "active" | "inactive">("all");

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [editingPack, setEditingPack] = React.useState<CreditPack | null>(null);
  const [deletingPack, setDeletingPack] = React.useState<CreditPack | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);

  const [name, setName] = React.useState("");
  const [credits, setCredits] = React.useState("10");
  const [price, setPrice] = React.useState("9.99");
  const [currency, setCurrency] = React.useState("USD");
  const [sortOrder, setSortOrder] = React.useState("0");
  const [isActive, setIsActive] = React.useState(true);

  const { data: packsResponse, isLoading } = useQuery({
    queryKey: ["credit-packs", searchQuery, statusFilter],
    queryFn: () =>
      fetchCreditPacks({
        page_size: 100,
        search: searchQuery.trim() || undefined,
        is_active: statusFilter === "all" ? undefined : statusFilter === "active",
      }),
    staleTime: 0,
  });

  const packs: CreditPack[] = React.useMemo(() => {
    const resData = packsResponse?.data;
    if (!resData) return [];
    if (Array.isArray(resData.results)) return resData.results;
    if (Array.isArray(resData)) return resData as unknown as CreditPack[];
    return [];
  }, [packsResponse]);

  const activeCount = React.useMemo(
    () => packs.filter((p) => p.is_active).length,
    [packs]
  );

  const openCreateModal = () => {
    setEditingPack(null);
    setName("");
    setCredits("10");
    setPrice("9.99");
    setCurrency("USD");
    setSortOrder(String(packs.length + 1));
    setIsActive(true);
    setIsFormOpen(true);
  };

  const openEditModal = (pack: CreditPack) => {
    setEditingPack(pack);
    setName(pack.name);
    setCredits(String(pack.credits));
    setPrice(String(pack.price));
    setCurrency(pack.currency || "USD");
    setSortOrder(String(pack.sort_order ?? 0));
    setIsActive(pack.is_active);
    setIsFormOpen(true);
  };

  const refreshPacks = async () => {
    await queryClient.invalidateQueries({ queryKey: ["credit-packs"], refetchType: "all" });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedCredits = parseInt(credits, 10);
    const parsedPrice = parseFloat(price);
    const parsedOrder = parseInt(sortOrder, 10);

    if (!name.trim()) {
      toast.error("Pack name is required");
      return;
    }
    if (isNaN(parsedCredits) || parsedCredits < 1) {
      toast.error("Credits must be at least 1");
      return;
    }
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: name.trim(),
        credits: parsedCredits,
        price: parsedPrice.toFixed(2),
        currency: currency.trim().toUpperCase() || "USD",
        sort_order: isNaN(parsedOrder) ? 0 : Math.max(0, parsedOrder),
        is_active: isActive,
      };

      const res = editingPack
        ? await updateCreditPack(editingPack.id, payload)
        : await createCreditPack(payload);

      if (res.success) {
        toast.success(
          editingPack
            ? `Updated "${payload.name}" successfully`
            : `Created "${payload.name}" successfully`
        );
        setIsFormOpen(false);
        await refreshPacks();
      } else {
        toast.error(res.message || "Failed to save credit pack");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (pack: CreditPack) => {
    const res = await updateCreditPack(pack.id, { is_active: !pack.is_active });
    if (res.success) {
      toast.success(
        `"${pack.name}" ${!pack.is_active ? "activated" : "deactivated"}`
      );
      await refreshPacks();
    } else {
      toast.error(res.message || "Failed to update status");
    }
  };

  const handleDelete = async () => {
    if (!deletingPack) return;
    setIsSaving(true);
    try {
      const res = await deleteCreditPack(deletingPack.id);
      if (res.success) {
        toast.success(`Deleted "${deletingPack.name}"`);
        setDeletingPack(null);
        await refreshPacks();
      } else {
        toast.error(res.message || "Failed to delete credit pack");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-xs">
          <p className="text-xs font-medium text-[#6D6D6D] uppercase tracking-wider">
            Total Credit Packs
          </p>
          <p className="text-2xl font-bold text-[#1A1A1A] mt-1">{packs.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-xs">
          <p className="text-xs font-medium text-[#6D6D6D] uppercase tracking-wider">
            Active in Mobile App
          </p>
          <p className="text-2xl font-bold text-[#0da34c] mt-1">{activeCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-xs">
          <p className="text-xs font-medium text-[#6D6D6D] uppercase tracking-wider">
            Highest Credit Tier
          </p>
          <p className="text-2xl font-bold text-[#1A1A1A] mt-1">
            {packs.length > 0 ? Math.max(...packs.map((p) => p.credits)) : 0} credits
          </p>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <MdSearch className="w-4 h-4 text-[#6D6D6D] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search credit packs..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | "active" | "inactive")
              }
              className="px-3 py-2 text-sm border border-zinc-200 rounded-xl bg-white focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>

          <Button onClick={openCreateModal} className="gap-2 rounded-xl">
            <MdAdd className="w-4 h-4" />
            Add Credit Pack
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50/80 text-xs font-semibold text-[#6D6D6D] uppercase tracking-wider border-b border-zinc-100">
                <th className="py-3.5 px-5">Pack Name</th>
                <th className="py-3.5 px-5">Credits</th>
                <th className="py-3.5 px-5">Amount</th>
                <th className="py-3.5 px-5">Order</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#6D6D6D]">
                    Loading credit packs...
                  </td>
                </tr>
              ) : packs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#6D6D6D]">
                    <div className="flex flex-col items-center gap-2">
                      <MdStars className="w-8 h-8 text-zinc-300" />
                      <p>No credit packs configured yet.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                packs.map((pack) => (
                  <tr key={pack.id} className="hover:bg-zinc-50/70 transition-colors">
                    <td className="py-3.5 px-5 font-semibold text-[#1A1A1A]">
                      {pack.name}
                    </td>
                    <td className="py-3.5 px-5 font-medium text-[#1A1A1A]">
                      {pack.credits} credits
                    </td>
                    <td className="py-3.5 px-5 font-semibold text-[#0da34c]">
                      ${Number(pack.price).toFixed(2)} {pack.currency}
                    </td>
                    <td className="py-3.5 px-5 text-[#6D6D6D]">{pack.sort_order}</td>
                    <td className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(pack)}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                          pack.is_active
                            ? "bg-emerald-50 text-[#0da34c] border-emerald-200"
                            : "bg-zinc-100 text-[#6D6D6D] border-zinc-200"
                        }`}
                      >
                        {pack.is_active ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(pack)}
                          className="p-2 rounded-lg text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                          title="Edit pack"
                        >
                          <MdEdit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingPack(pack)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          title="Delete pack"
                        >
                          <MdDelete className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingPack ? "Edit Credit Pack" : "Add Credit Pack"}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#1A1A1A] mb-1">
              Pack Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Starter Pack"
              className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#1A1A1A] mb-1">
                Credits
              </label>
              <input
                type="number"
                min={1}
                required
                value={credits}
                onChange={(e) => setCredits(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1A1A1A] mb-1">
                Amount (Price)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.50"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#1A1A1A] mb-1">
                Currency
              </label>
              <input
                type="text"
                maxLength={10}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-xl uppercase"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1A1A1A] mb-1">
                Sort Order
              </label>
              <input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-xl"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-[#1A1A1A] cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-zinc-300"
            />
            Active (visible to coaches in mobile app)
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsFormOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : editingPack ? "Save Changes" : "Create Pack"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingPack)}
        onClose={() => setDeletingPack(null)}
        title="Delete Credit Pack"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#6D6D6D]">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-[#1A1A1A]">
              {deletingPack?.name}
            </span>
            ? Coaches will no longer see this pack in the app.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeletingPack(null)}>
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              disabled={isSaving}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isSaving ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
