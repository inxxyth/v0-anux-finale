import type * as React from "react"

import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("animate-pulse border-4 border-foreground/10 bg-foreground/5", className)} {...props} />
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-24 w-full shadow-[6px_6px_0px_0px_rgba(10,10,10,0.1)]" />
      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 shadow-[4px_4px_0px_0px_rgba(10,10,10,0.1)]" />
        ))}
      </div>
      <div>
        <Skeleton className="mb-4 h-7 w-40" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 shadow-[6px_6px_0px_0px_rgba(10,10,10,0.1)]" />
          ))}
        </div>
      </div>
      <Skeleton className="h-48 shadow-[6px_6px_0px_0px_rgba(10,10,10,0.1)]" />
    </div>
  )
}

export function PageSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-32 shadow-[6px_6px_0px_0px_rgba(10,10,10,0.1)]" />
      ))}
    </div>
  )
}

export function CardSkeleton() {
  return <Skeleton className="h-48 shadow-[6px_6px_0px_0px_rgba(10,10,10,0.1)]" />
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      <Skeleton className="h-12 w-full" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  )
}
