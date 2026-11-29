"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import { MdCloudUpload, MdCheck } from "react-icons/md";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import { sendPushNotification } from "@/services/notification.service";

interface PushNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PushNotificationModal({
  isOpen,
  onClose,
}: PushNotificationModalProps) {
  const [title, setTitle] = React.useState("Special Push Notification");
  const [description, setDescription] = React.useState(
    "We believe this offer will provide you with the best value and meet your expectations."
  );
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [isDragOver, setIsDragOver] = React.useState(false);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [showInModal, setShowInModal] = React.useState<string | null>(null);

  const { mutate: handleSendNotification, isPending: isSending } = useMutation({
    mutationFn: (formData: FormData) => sendPushNotification(formData),
    onSuccess: (res) => {

      if (res?.success) {
        toast.success(res?.data?.message || "Push notification sent successfully!");
        setShowInModal(null);
        setSelectedFile(null);
        onClose();
      } else {
        console.log(res, "res")

        // setShowInModal(errorText);
        // toast.error(errorText);
      }
    },
    onError: (err: any) => {
      console.log(err, "error")
      const errorText =
        err?.description[0] ||
        err?.message ||
        "Failed to send push notification";
      setShowInModal(errorText);
      toast.error(errorText);
    },
  });

  const handleUploaderClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
    }
  };

  const onSubmit = () => {
    setShowInModal(null);
    if (!title.trim() || !description.trim()) {
      toast.error("Please provide both title and description.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    if (selectedFile) {
      formData.append("poster", selectedFile);
    }

    handleSendNotification(formData);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setShowInModal(null);
        onClose();
      }}
      showCloseButton={true}
      size="md"
    >
      <div className="font-sans text-left p-1 space-y-5">
        {/* Header Title */}
        <h3 className="text-[19px] font-bold text-slate-800 tracking-tight leading-snug">
          Push Notification Preparation
        </h3>

        {showInModal && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-2.5 text-xs font-semibold animate-in fade-in duration-200">
            {showInModal}
          </div>
        )}

        {/* Title Input */}
        <div className="flex flex-col">
          <label className="text-xs font-bold text-slate-700 mb-2">
            Notification Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter title here..."
            className="w-full bg-white border border-[#E2E8F0] rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0da34c] transition-all font-sans"
          />
        </div>

        {/* Dotted Uploader Block */}
        <div className="flex flex-col">
          <span className="text-xs font-bold text-slate-700 mb-2">
            Notification Poster (Optional)
          </span>
          <div
            onClick={handleUploaderClick}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
              border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all h-40
              ${isDragOver ? "border-[#0da34c] bg-[#e8f5e9]/10" : "border-[#E2E8F0] bg-white"}
              ${selectedFile ? "border-solid border-[#0da34c]/50 bg-[#f8faf8]" : ""}
            `}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {selectedFile ? (
              <div className="space-y-2 flex flex-col items-center">
                <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-[#0da34c]">
                  <MdCheck className="w-6 h-6" />
                </div>
                <div className="text-sm font-semibold text-slate-800 truncate max-w-[280px]">
                  {selectedFile.name}
                </div>
                <div className="text-xs text-[#6D6D6D]">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • Click to replace
                </div>
              </div>
            ) : (
              <div className="space-y-2 flex flex-col items-center">
                <MdCloudUpload className="w-10 h-10 text-slate-400" />
                <div className="text-sm font-medium text-slate-700">
                  Click to upload or drag and drop
                </div>
                <div className="text-xs text-slate-400">
                  PNG, JPG up to 10MB
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Description text area */}
        <div className="flex flex-col">
          <label className="text-xs font-bold text-slate-700 mb-2">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-white border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0da34c] transition-all h-28 resize-none font-sans"
          />
        </div>

        {/* Modal Action buttons */}
        <div className="flex gap-4 justify-between pt-2">
          <button
            type="button"
            disabled={isSending}
            onClick={onSubmit}
            className="flex-1 bg-[#0da34c] hover:bg-[#0da34c]/95 disabled:opacity-50 text-white rounded-xl py-2.5 text-xs font-bold transition-all h-11 cursor-pointer shadow-sm font-sans flex items-center justify-center gap-1.5"
          >
            <MdCheck className="w-4 h-4" />
            {isSending ? "Sending..." : "Send Push Notification"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 border border-[#E2E8F0] text-slate-700 hover:bg-zinc-50 rounded-xl py-2.5 text-xs font-bold transition-all h-11 cursor-pointer font-sans bg-white"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
