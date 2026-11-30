import { DashboardSkeleton } from '@/components/ui/skeleton'

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div>
        <div className="h-7 w-40 bg-slate-200 rounded animate-pulse mb-2" />
        <div className="h-4 w-72 bg-slate-200 rounded animate-pulse" />
      </div>
      <DashboardSkeleton />
    </div>
  )
}
