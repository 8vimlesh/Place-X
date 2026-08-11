import { useSaveJob, useUnsaveJob } from '../../hooks/useJobs';
import { Bookmark, Loader2 } from 'lucide-react';

export default function JobBookmarkButton({ jobId, isBookmarked }: { jobId: string, isBookmarked: boolean }) {
  const saveJob = useSaveJob();
  const unsaveJob = useUnsaveJob();

  const handleToggle = () => {
    if (isBookmarked) {
      unsaveJob.mutate(jobId);
    } else {
      saveJob.mutate(jobId);
    }
  };

  const isPending = saveJob.isPending || unsaveJob.isPending;

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      className={`p-2 rounded-full border transition-colors ${
        isBookmarked 
          ? 'bg-blue-50 border-blue-200 text-blue-600 hover:bg-blue-100' 
          : 'bg-white border-gray-200 text-gray-400 hover:text-gray-600 hover:bg-gray-50'
      }`}
      title={isBookmarked ? "Remove Bookmark" : "Save Job"}
    >
      {isPending ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : (
        <Bookmark className={`h-5 w-5 ${isBookmarked ? 'fill-blue-600 text-blue-600' : ''}`} />
      )}
    </button>
  );
}
