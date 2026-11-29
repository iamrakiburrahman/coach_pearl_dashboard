"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { sendDashboardMessage } from "@/services/message.service";
import {
  MdEmail,
  MdAttachFile,
  MdClose,
  MdSend,
  MdCloudUpload,
  MdPerson,
} from "react-icons/md";
import { toast } from "sonner";

interface SendMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipientType: "user" | "coach";
  recipientId: string;
  recipientName: string;
  recipientEmail?: string;
  onSuccess?: () => void;
}

export default function SendMessageModal({
  isOpen,
  onClose,
  recipientType,
  recipientId,
  recipientName,
  recipientEmail,
  onSuccess,
}: SendMessageModalProps) {
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Reset form when modal opens/closes
  React.useEffect(() => {
    if (isOpen) {
      setTitle("");
      setBody("");
      setSelectedFile(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemoveFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Please enter a message subject / title");
      return;
    }

    if (!body.trim()) {
      toast.error("Please enter message content");
      return;
    }

    if (!recipientId) {
      toast.error("Invalid recipient identifier");
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("user_type", recipientType);
      formData.append("id", recipientId);
      formData.append("message_title", title.trim());
      formData.append("message_body", body.trim());
      if (selectedFile) {
        formData.append("attachment", selectedFile);
      }

      const res = await sendDashboardMessage(formData);

      if (res.success) {
        toast.success(
          res.data?.message ||
            `Message sent successfully to ${recipientName}`
        );
        onSuccess?.();
        onClose();
      } else {
        toast.error(res.message || "Failed to send message");
      }
    } catch (err: any) {
      console.error("Error submitting message:", err);
      toast.error(err?.message || "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={isSubmitting ? undefined : onClose} size="lg">
      <form onSubmit={handleSubmit} className="flex flex-col font-sans space-y-4 py-1">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-border pb-3.5">
          <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#0da34c] shrink-0">
            <MdEmail className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight leading-snug">
              Send Message
            </h3>
            <p className="text-xs text-[#6D6D6D]">
              Dispatches an email and creates an in-app notification.
            </p>
          </div>
        </div>

        {/* Recipient Details Pill */}
        <div className="bg-[#f8faf8] border border-border rounded-xl p-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-white border border-border flex items-center justify-center text-[#6D6D6D] shrink-0">
              <MdPerson className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">
                {recipientName}
              </p>
              {recipientEmail && (
                <p className="text-[11px] text-[#6D6D6D] truncate">
                  {recipientEmail}
                </p>
              )}
            </div>
          </div>
          <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-[#0da34c] border border-emerald-200/60">
            {recipientType}
          </span>
        </div>

        {/* Message Subject */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">
            Subject / Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isSubmitting}
            placeholder="e.g. Account Review Notification"
            className="w-full bg-[#f8faf8] border border-border rounded-xl px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:bg-white transition-all placeholder:text-[#6D6D6D]/50"
          />
        </div>

        {/* Message Content */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">
            Message Body <span className="text-red-500">*</span>
          </label>
          <textarea
            required
            rows={5}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            disabled={isSubmitting}
            placeholder="Write your message here..."
            className="w-full bg-[#f8faf8] border border-border rounded-xl px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:bg-white transition-all placeholder:text-[#6D6D6D]/50 resize-none"
          />
        </div>

        {/* Optional Attachment */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">
            Attachment <span className="text-[#6D6D6D] font-normal">(Optional)</span>
          </label>

          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            disabled={isSubmitting}
            className="hidden"
          />

          {selectedFile ? (
            <div className="flex items-center justify-between p-3 bg-[#f8faf8] border border-border rounded-xl">
              <div className="flex items-center gap-2.5 min-w-0">
                <MdAttachFile className="w-5 h-5 text-[#0da34c] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-[10px] text-[#6D6D6D]">
                    {(selectedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRemoveFile}
                disabled={isSubmitting}
                className="p-1 hover:bg-zinc-200/60 rounded-full text-[#6D6D6D] hover:text-red-500 transition-colors cursor-pointer"
                title="Remove attachment"
              >
                <MdClose className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`
                border border-dashed rounded-xl p-3.5 flex items-center justify-center gap-2.5 cursor-pointer transition-colors
                ${isDragging ? "border-[#0da34c] bg-emerald-50/30" : "border-border bg-[#f8faf8] hover:bg-zinc-100/50"}
              `}
            >
              <MdCloudUpload className="w-5 h-5 text-[#6D6D6D]" />
              <span className="text-xs text-[#6D6D6D]">
                Click or drag & drop a file to attach
              </span>
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="flex justify-end gap-3 pt-3 border-t border-border">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-5 text-sm h-10 border-border text-[#6D6D6D] hover:bg-zinc-50 cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting || !title.trim() || !body.trim()}
            className="px-6 text-sm h-10 bg-[#0da34c] hover:bg-[#0da34c]/90 text-white font-semibold cursor-pointer shadow-sm flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <MdSend className="w-4 h-4" />
                <span>Send Message</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
