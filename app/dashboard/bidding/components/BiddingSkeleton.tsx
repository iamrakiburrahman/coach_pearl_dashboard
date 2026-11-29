import * as React from "react";

export default function BiddingSkeleton() {
  return (
    <div className="w-full space-y-6 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 bg-zinc-100 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
        <div className="lg:col-span-2 h-96 bg-zinc-100 rounded-2xl" />
        <div className="h-96 bg-zinc-100 rounded-2xl" />
      </div>
    </div>
  );
}
