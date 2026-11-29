"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";

interface ResolveReportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (note: string) => void;
    isSubmitting?: boolean;
}

export default function ResolveReportModal({
    isOpen,
    onClose,
    onSubmit,
    isSubmitting = false,
}: ResolveReportModalProps) {
    const [input, setInput] = React.useState("");

    const handleClose = () => {
        if (isSubmitting) return;
        setInput("");
        onClose();
    };

    const handleSubmit = () => {
        onSubmit(input);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title="Resolve"
            size="md"
        >
            <div className="space-y-6 pt-2 font-sans">
                <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Enter here"
                    disabled={isSubmitting}
                    className="w-full border border-gray-200 rounded-xl p-4 text-sm focus:outline-none focus:border-[#0da34c] focus:ring-1 focus:ring-[#0da34c] min-h-[140px] resize-none text-gray-700 placeholder:text-gray-300 transition-all disabled:bg-gray-50"
                />

                <div className="grid grid-cols-2 gap-4">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isSubmitting}
                        className="w-full border border-[#0da34c] text-[#0da34c] font-bold text-sm py-3 px-4 rounded-xl hover:bg-[#0da34c]/5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="w-full bg-[#0da34c] hover:bg-[#0da34c]/90 text-white font-bold text-sm py-3 px-4 rounded-xl transition-colors cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? "Submitting..." : "Submit"}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
