"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import {
  MdDashboard,
  MdPeople,
  MdSupervisedUserCircle,
  MdBarChart,
  MdCreditCard,
  MdGavel,
  MdFlag,
  MdAnalytics,
  MdSmartToy,
  MdNotifications,
  MdSettings,
  MdLogout,
  MdMenu,
  MdChevronLeft,
  MdStackedLineChart,
  MdArticle,
  MdDiscount,
  MdStars
} from "react-icons/md";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { NotificationBell } from "@/components/notifications";

import { useQuery } from "@tanstack/react-query";
import { logoutAction, fetchUserProfile } from "@/services/auth.service";

interface SidebarItem {
  name: string;
  path: string;
  icon: React.ReactNode;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const [isSignOutModalOpen, setIsSignOutModalOpen] = React.useState(false);

  // Fetch Authenticated User Profile
  const { data: profileResponse, isLoading: isProfileLoading } = useQuery({
    queryKey: ["userProfile"],
    queryFn: () => fetchUserProfile(),
  });

  // Automatically redirect to login page if session/refresh token is invalid
  React.useEffect(() => {
    if (profileResponse && profileResponse.success === false) {
      const msg = String(profileResponse.message || "");
      const isAuthFail =
        Boolean((profileResponse as { isAuthError?: boolean }).isAuthError) ||
        msg.includes("token not valid") ||
        msg.includes("Given token not valid") ||
        msg.includes("Token is invalid or expired") ||
        msg.includes("Authentication credentials were not provided") ||
        msg.includes("Session expired") ||
        msg.includes("Refresh token");

      if (isAuthFail) {
        console.warn("Session invalid or expired. Redirecting to login.");
        document.cookie = "access_token=; path=/; max-age=0; SameSite=Lax";
        document.cookie = "refresh_token=; path=/; max-age=0; SameSite=Lax";
        router.push("/");
      }
    }
  }, [profileResponse, router]);

  const userEmail =
    profileResponse?.data?.data?.email ||
    profileResponse?.data?.email ||
    "";

  const getHeaderContent = () => {
    if (pathname === "/dashboard") {
      return {
        title: "Dashboard Overview",
        description: "Welcome back, manage your Mental Health support platform",
      };
    }
    if (pathname.startsWith("/dashboard/users")) {
      return {
        title: "User Management",
        description: "Manage and monitor platform user accounts and permissions",
      };
    }
    if (pathname.startsWith("/dashboard/coaches")) {
      return {
        title: "Coach Management",
        description: "Manage and monitor platform certified coaches and applications",
      };
    }
    if (pathname.startsWith("/dashboard/reports")) {
      return {
        title: "Reports and Moderation",
        description: "Manage and resolve user reports, flag contents, and moderation settings",
      };
    }
    if (pathname.startsWith("/dashboard/marketing-analytics")) {
      return {
        title: "Marketing Analytics",
        description: "Select a role to view age, gender, and location distribution",
      };
    }
    if (pathname.startsWith("/dashboard/analytics")) {
      return {
        title: "Analytics & Insights",
        description: "View user activity trends, conversion analytics, and coach ratings",
      };
    }
    if (pathname.startsWith("/dashboard/financial")) {
      return {
        title: "Financial Reports",
        description: "Manage and view platform financial statements, transactions, and overview",
      };
    }
    if (pathname.startsWith("/dashboard/payout")) {
      return {
        title: "Payment and Payout",
        description: "Manage and monitor platform transactions, disputes, and payouts",
      };
    }
    if (pathname.startsWith("/dashboard/discounts")) {
      return {
        title: "Discounts & Promo Codes",
        description: "Create, configure, and monitor subscription discounts, promo codes, and user grants",
      };
    }
    if (pathname.startsWith("/dashboard/credit-packs")) {
      return {
        title: "Credit Packs",
        description: "Configure cold-message credit pack names, credit amounts, and pricing for coaches",
      };
    }
    if (pathname.startsWith("/dashboard/bidding")) {
      return {
        title: "Bidding Management",
        description: "Manage and configure live bidding slots and bidder applications",
      };
    }
    if (pathname.startsWith("/dashboard/ai")) {
      return {
        title: "AI Control Panel",
        description: "",
      };
    }
    if (pathname.startsWith("/dashboard/notifications")) {
      return {
        title: "Notifications Management",
        description: "View platform alerts, manage notifications, and configure push broadcast rules",
      };
    }
    if (pathname.startsWith("/dashboard/settings")) {
      return {
        title: "Platform Settings",
        description: "Manage global platform configurations, pricing, and features.",
      };
    }
    if (pathname.startsWith("/dashboard/legal")) {
      return {
        title: "Terms and Conditions",
        description: "Configure and manage global platform legal terms and policies.",
      };
    }
    // Extract panel name from path
    const rawName = pathname.split("/").pop() || "Module";
    const panelName = rawName
      .replace(/-/g, " ")
      .split(" ")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
    return {
      title: panelName,
      description: `Manage and view ${panelName} settings and data`,
    };
  };

  const headerContent = getHeaderContent();

  const menuItems: SidebarItem[] = [
    { name: "Dashboard", path: "/dashboard", icon: <MdDashboard className="w-5 h-5" /> },
    { name: "Users", path: "/dashboard/users", icon: <MdPeople className="w-5 h-5" /> },
    { name: "Coaches", path: "/dashboard/coaches", icon: <MdSupervisedUserCircle className="w-5 h-5" /> },
    { name: "Financial Reports", path: "/dashboard/financial", icon: <MdBarChart className="w-5 h-5" /> },
    { name: "Payment & Payout", path: "/dashboard/payout", icon: <MdCreditCard className="w-5 h-5" /> },
    { name: "Discounts", path: "/dashboard/discounts", icon: <MdDiscount className="w-5 h-5" /> },
    { name: "Credit Packs", path: "/dashboard/credit-packs", icon: <MdStars className="w-5 h-5" /> },
    { name: "Bidding Management", path: "/dashboard/bidding", icon: <MdGavel className="w-5 h-5" /> },
    { name: "Reports & Moderation", path: "/dashboard/reports", icon: <MdFlag className="w-5 h-5" /> },
    { name: "Marketing Analytics", path: "/dashboard/marketing-analytics", icon: <MdStackedLineChart className="w-5 h-5" /> },
    { name: "Analytics & Insights", path: "/dashboard/analytics", icon: <MdAnalytics className="w-5 h-5" /> },
    { name: "AI Control Panel", path: "/dashboard/ai", icon: <MdSmartToy className="w-5 h-5" /> },
    { name: "Notifications", path: "/dashboard/notifications", icon: <MdNotifications className="w-5 h-5" /> },
    { name: "Settings", path: "/dashboard/settings", icon: <MdSettings className="w-5 h-5" /> },
    { name: "Legal Info", path: "/dashboard/legal", icon: <MdArticle className="w-5 h-5" /> },
  ];

  const handleSignOutClick = () => {
    setIsSignOutModalOpen(true);
  };

  const handleConfirmSignOut = async () => {
    setIsSignOutModalOpen(false);
    await logoutAction();
    router.push("/");
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans" suppressHydrationWarning>
      {/* Mobile Drawer Overlay Backdrop */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Sidebar navigation */}
      <aside
        className={`
          fixed top-0 bottom-0 left-0 z-40 flex flex-col w-[260px] text-white transition-transform duration-300 ease-in-out bg-sidebar-gradient shadow-sidebar
          md:translate-x-0
          ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Sidebar Header with Large Gold Logo and Collapse Arrow */}
        <div className="flex flex-col items-center justify-center pt-8 pb-4 relative">
          <div className="relative w-28 h-28 rounded-full overflow-hidden border border-[#b5945b]/80 p-0.5 flex items-center justify-center bg-black/10" suppressHydrationWarning>
            <Image
              src="/logo.png"
              alt="SB2 Logo"
              width={100}
              height={100}
              className="object-cover rounded-full"
            />
          </div>

          {/* Toggle Arrow (Only visible under md) */}
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Collapse sidebar"
          >
            <MdChevronLeft className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Scrollable Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.path || (item.path !== "/dashboard" && pathname.startsWith(item.path));
            return (
              <button
                key={item.name}
                onClick={() => {
                  setIsSidebarOpen(false);
                  router.push(item.path);
                }}
                className={`
                  flex items-center gap-3 w-full px-4 py-2.5 text-[14px] font-medium rounded-lg transition-all duration-150 text-left cursor-pointer
                  ${isActive
                    ? "bg-primary text-white shadow-md font-semibold"
                    : "text-sidebar-text hover:text-white hover:bg-white/5"
                  }
                `}
              >
                {item.icon}
                <span>{item.name}</span>
              </button>
            );
          })}

          {/* Sign Out Button (Highlighted in soft red) */}
          <button
            onClick={handleSignOutClick}
            className="flex items-center gap-3 w-full px-4 py-2.5 text-[14px] font-medium rounded-lg text-[#f87171] hover:text-red-300 hover:bg-white/5 transition-all text-left cursor-pointer"
          >
            <MdLogout className="w-5 h-5 text-[#f87171]" />
            <span>Sign Out</span>
          </button>
        </nav>

        {/* User profile section at the bottom (shows email only) */}
        <div className="p-6 bg-transparent border-t border-white/10">
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] font-semibold text-white/50 uppercase tracking-wider">Logged in as</span>
            <span className="text-xs font-medium text-white truncate mt-0.5">
              {isProfileLoading ? "Loading..." : userEmail}
            </span>
          </div>
        </div>
      </aside>

      {/* Main content body */}
      <div className="flex flex-col flex-1 min-w-0 md:pl-[260px]">
        {/* Main Content Header */}
        <header className="flex items-center justify-between bg-background px-6 py-4 sticky top-0 z-20">
          <div className="flex items-center gap-4 min-w-0">
            {/* Mobile Sidebar Hamburger Trigger */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 -ml-2 rounded-xl text-foreground hover:bg-card transition-colors cursor-pointer"
              aria-label="Toggle sidebar"
            >
              <MdMenu className="w-6 h-6 text-slate-800" />
            </button>

            <div className="flex flex-col min-w-0">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 truncate">
                {headerContent.title}
              </h1>
              <p className="text-xs md:text-sm text-foreground/80 truncate">
                {headerContent.description}
              </p>
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <NotificationBell />

            {/* Email Badge */}
            {userEmail && (
              <div className="hidden sm:block px-3 py-1.5 bg-white border border-border rounded-xl text-xs font-semibold text-slate-700 truncate max-w-[220px] shadow-sm">
                {userEmail}
              </div>
            )}
          </div>
        </header>

        {/* Content Page Section */}
        <main className="flex-1 p-6 md:p-8 bg-background overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Sign Out Confirmation Modal */}
      <Modal
        isOpen={isSignOutModalOpen}
        onClose={() => setIsSignOutModalOpen(false)}
        showCloseButton={false}
        size="sm"
      >
        <div className="font-sans text-left p-2 space-y-4">
          <h3 className="text-lg font-bold text-slate-800 font-sans tracking-tight">
            Confirm Sign Out
          </h3>
          <p className="text-sm text-[#6D6D6D] leading-relaxed font-sans">
            Are you sure you want to sign out? You will need to log back in to access the dashboard.
          </p>
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsSignOutModalOpen(false)}
              className="flex-1 font-bold"
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleConfirmSignOut}
              className="flex-1 font-bold"
            >
              Sign Out
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
