import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function Loading() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-mint/50">
      <div className="flex flex-col items-center gap-4">
        <LoadingSpinner size={40} />
        <p className="text-forest font-medium animate-pulse">Loading Map Studio...</p>
      </div>
    </div>
  );
}
