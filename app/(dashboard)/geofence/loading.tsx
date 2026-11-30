import { Skeleton } from '@/components/ui/skeleton'

export default function GeofenceLoading() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-7 w-48 mb-2" />
        <Skeleton className="h-4 w-72" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-40 w-full rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-40 w-full rounded-lg" />
        </div>
      </div>
    </div>
  )
}
