import { DeviceCardsSkeleton } from '@/components/ui/skeleton'

export default function DevicesLoading() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="h-7 w-48 bg-slate-200 rounded animate-pulse mb-2" />
          <div className="h-4 w-72 bg-slate-200 rounded animate-pulse" />
        </div>
        <div className="h-9 w-36 bg-slate-200 rounded-lg animate-pulse" />
      </div>
      <DeviceCardsSkeleton count={6} />
    </div>
  )
}
