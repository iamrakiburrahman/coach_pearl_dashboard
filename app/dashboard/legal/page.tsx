"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { MdEdit } from "react-icons/md";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation } from "@tanstack/react-query";
import { fetchPolicy, updatePolicy, PolicyType } from "@/services/legal.service";
import { toast } from "sonner";
import "react-quill-new/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => (
    <div className="h-60 w-full bg-slate-50 border border-border rounded-xl flex items-center justify-center text-xs text-slate-400 font-sans animate-pulse">
      Loading Editor...
    </div>
  ),
});

interface TabItem {
  id: PolicyType;
  label: string;
  header: string;
}

const defaultContents: Record<PolicyType, string> = {
  TERMS:
    `<p>Lorem ipsum dolor sit amet consectetur. Massa imperdiet non diam morbi malesuada libero orci. Sit dolor orci neque dolor pulvinar elementum interdum vestibulum id. Luctus viverra sit nec massa odio nibh maecenas. Lacinia aliquam velit lectus amet. Aenean pulvinar adipiscing maecenas aliquam. Et ultrices enim dictumst fames vitae amet porta cursus urna. Euismod lectus consectetur mi bibendum. Mauris urna mauris diam diam sed. Vestibulum aliquet malesuada nisl sem nunc. Elementum lacus sed sit ac fermentum netus enim porta sit. In lorem tortor turpis sodales in id sed. Aliquet suspendisse tellus amet non turpis convallis urna egestas vitae.disse.</p>` +
    `<p>Lorem ipsum dolor sit amet consectetur. Massa imperdiet non diam morbi malesuada libero orci. Sit dolor orci neque dolor pulvinar elementum interdum vestibulum id. Luctus viverra sit nec massa odio nibh maecenas. Lacinia aliquam velit lectus amet. Aenean pulvinar adipiscing maecenas aliquam. Et ultrices enim dictumst fames vitae amet porta cursus urna. Euismod lectus consectetur mi bibendum. Mauris urna mauris diam diam sed. Vestibulum aliquet malesuada nisl sem nunc. Elementum lacus sed sit ac fermentum netus enim porta sit. In lorem tortor turpis sodales in id sed. Aliquet suspendisse tellus amet non turpis convallis urna egestas vitae.disse.</p>`,
  PRIVACY:
    `<p>We value your privacy and are committed to protecting your personal data. This Privacy Policy describes how we collect, use, and process your personal information when you use our platform services.</p>` +
    `<p>We collect information you provide directly, such as your profile details, certifications, session logs, and messages. We use this data to facilitate matches between coaches and users, improve our platform features, and process payments securely.</p>` +
    `<p>You have the right to request access to, correction of, or deletion of your personal data. You may contact us at any time to exercise these rights or to ask questions regarding our data practices.</p>`,
  MEDICAL:
    `<p>The coaches on this platform provide mental health support, emotional guidance, and wellness coaching. However, their services do not constitute professional medical, psychiatric, or psychological diagnosis, therapy, or treatment.</p>` +
    `<p>If you are experiencing a mental health emergency, severe depression, or thoughts of self-harm, please contact emergency services immediately or go to the nearest emergency room.</p>` +
    `<p>Use of this platform does not establish a clinical therapist-patient relationship. Wellness coaching is intended as support and should not replace recommended professional treatment programs.</p>`,
  PAYMENT:
    `<p>All subscription and session fees are processed securely through our verified payment gateway. Platform subscription charges are billed on a recurring monthly or yearly cycle depending on the plan selected.</p>` +
    `<p>Coaches set their session rates independently. The platform deducts a standard commission percentage (as configured in settings) prior to releasing payments to the coach payouts ledger.</p>` +
    `<p>Refund requests must be submitted within 24 hours of a disputed session. Disputes are subject to review by administrative moderators, and final decisions will be communicated via email alerts.</p>`,
  HELP:
    `<p>Welcome to our Help Center & Guidance policy. Below you will find answers to frequently asked questions, support procedures, and escalation steps for platform issues.</p>` +
    `<p>For technical support or billing queries, please contact our 24/7 support line or submit a support ticket directly through your dashboard account settings.</p>`,
};

export default function LegalInfoPage() {
  const tabs: TabItem[] = [
    { id: "TERMS", label: "Terms & Condition", header: "Terms & Conditions" },
    { id: "PRIVACY", label: "Privacy Policy", header: "Privacy Policy" },
    { id: "MEDICAL", label: "Medical Disclaimer", header: "Medical Disclaimer" },
    { id: "PAYMENT", label: "Payment Terms", header: "Payment Terms" },
    { id: "HELP", label: "Help Policy", header: "Help Policy" },
  ];

  const [activeTab, setActiveTab] = React.useState<PolicyType>("TERMS");
  const [isEditing, setIsEditing] = React.useState(false);
  const [tempContent, setTempContent] = React.useState<string>("");

  // TanStack Query to fetch policy by activeTab
  const { data: policyResponse, isLoading, refetch } = useQuery({
    queryKey: ["policy", activeTab],
    queryFn: () => fetchPolicy(activeTab),
  });

  // TanStack Mutation to save policy changes
  const { mutate: savePolicy, isPending: isSaving } = useMutation({
    mutationFn: (content: string) => updatePolicy(activeTab, { content }),
    onSuccess: (res) => {
      if (res.success) {
        toast.success(`${currentTabInfo.header} updated successfully!`);
        refetch();
        setIsEditing(false);
      } else {
        toast.error(res.message || "Failed to update policy");
      }
    },
    onError: (err: any) => {
      console.error("Error updating policy:", err);
      toast.error("Failed to update policy");
    },
  });

  // Extract content from API payload or fallback
  const apiData = policyResponse?.data;
  const activeContent =
    apiData?.content ||
    apiData?.details ||
    apiData?.body ||
    apiData?.text ||
    (typeof apiData === "string" ? apiData : null) ||
    defaultContents[activeTab] ||
    "";

  const currentTabInfo = tabs.find((t) => t.id === activeTab)!;

  const handleStartEdit = () => {
    setTempContent(activeContent);
    setIsEditing(true);
  };

  const handleSave = () => {
    savePolicy(tempContent);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleTabChange = (tabId: PolicyType) => {
    setActiveTab(tabId);
    setIsEditing(false);
  };

  const quillModules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ["bold", "italic", "underline", "strike"],
      [{ list: "ordered" }, { list: "bullet" }],
      [{ color: [] }, { background: [] }],
      ["link", "clean"],
    ],
  };

  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-300">
      {/* Custom Tabs Navigation bar */}
      <div className="bg-slate-100 p-1 rounded-xl gap-1 inline-flex max-w-full overflow-x-auto border border-border/40">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-primary text-white shadow-sm"
                : "text-foreground hover:text-primary hover:bg-white/50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Legal Document Card */}
      <div className="bg-white border border-border p-8 rounded-2xl shadow-sm flex flex-col transition-all duration-200 hover:shadow-md min-h-[400px]">
        {/* Document Header */}
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
          <h3 className="text-base font-extrabold text-slate-800 font-sans tracking-tight">
            {isEditing ? `Editing ${currentTabInfo.header}` : currentTabInfo.header}
          </h3>

          {!isEditing && !isLoading && (
            <button
              onClick={handleStartEdit}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-primary transition-colors cursor-pointer group"
            >
              <MdEdit className="w-4 h-4 text-slate-400 group-hover:text-primary transition-colors" />
              <span>Edit</span>
            </button>
          )}
        </div>

        {/* Loading State Skeleton */}
        {isLoading ? (
          <div className="space-y-3 py-6 animate-pulse">
            <div className="h-4 bg-slate-200 rounded w-3/4"></div>
            <div className="h-4 bg-slate-200 rounded w-full"></div>
            <div className="h-4 bg-slate-200 rounded w-5/6"></div>
            <div className="h-4 bg-slate-200 rounded w-2/3"></div>
          </div>
        ) : !isEditing ? (
          !activeContent || activeContent.trim() === "" ? (
            <div className="flex-1 flex items-center justify-center py-20 border border-dashed border-border rounded-xl">
              <span className="text-xs text-slate-400 font-medium">
                No content added yet. Click "Edit" to write content.
              </span>
            </div>
          ) : (
            <div
              className="text-slate-600 text-xs leading-relaxed font-sans font-medium space-y-4 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_h1]:text-lg [&_h1]:font-bold [&_h1]:text-slate-800 [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-slate-800 [&_h3]:text-sm [&_h3]:font-bold [&_h3]:text-slate-800"
              dangerouslySetInnerHTML={{ __html: activeContent }}
            />
          )
        ) : (
          <div className="space-y-6">
            <ReactQuill
              theme="snow"
              value={tempContent}
              onChange={setTempContent}
              modules={quillModules}
              placeholder="Enter policy content..."
            />

            {/* Inline Action Save/Cancel Buttons */}
            <div className="flex gap-4 justify-end pt-4 border-t border-border mt-6">
              <Button
                type="button"
                variant="outline"
                className="font-bold w-32 h-11"
                onClick={handleCancel}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="font-bold w-44 h-11"
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


