import { useState } from 'react';
import { useUpdateApplicationStatus } from '../../hooks/useApplications';
import { Loader2, X } from 'lucide-react';

interface ChangeStatusDialogProps {
  applicationId: string;
  currentStatus: string;
  onClose: () => void;
}

const STATUS_OPTIONS = [
  'Interested',
  'Applied',
  'Assessment',
  'Shortlisted',
  'Interview',
  'On Hold',
  'Selected',
  'Rejected',
  'Withdrawn'
];

export default function ChangeStatusDialog({ applicationId, currentStatus, onClose }: ChangeStatusDialogProps) {
  const updateStatus = useUpdateApplicationStatus();
  const [status, setStatus] = useState(currentStatus);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === currentStatus) {
      onClose();
      return;
    }
    
    try {
      await updateStatus.mutateAsync({ id: applicationId, status, note });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update status');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Change Status</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-sm rounded-md border border-red-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Status</label>
            <select 
              value={status} 
              onChange={(e) => setStatus(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2.5 sm:text-sm bg-white"
            >
              {STATUS_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status Note (Optional)</label>
            <textarea 
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3} 
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2.5 sm:text-sm" 
              placeholder="E.g., Cleared technical round, scheduled for HR."
            ></textarea>
            <p className="mt-1 text-xs text-gray-500">This will be added to your application timeline.</p>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={updateStatus.isPending || status === currentStatus} className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50">
              {updateStatus.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Update Status
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
