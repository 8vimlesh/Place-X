import { useState, useEffect } from 'react';
import { useCompanyNote, useUpdateCompanyNote } from '../../hooks/useCompanyNotes';
import { FileEdit, Check, Loader2 } from 'lucide-react';

export default function CompanyNotes({ companyId }: { companyId: string }) {
  const { data, isLoading } = useCompanyNote(companyId);
  const updateNote = useUpdateCompanyNote();
  
  const [content, setContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (data && !isEditing) {
      setContent(data.content);
    }
  }, [data, isEditing]);

  const handleSave = async () => {
    await updateNote.mutateAsync({ companyId, content });
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex justify-center items-center h-full min-h-[250px]">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-full flex flex-col">
      <div className="p-6 border-b border-gray-100 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Private Notes</h3>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="text-sm font-medium text-gray-500 hover:text-gray-900 flex items-center gap-1"
          >
            <FileEdit className="h-4 w-4" /> Edit
          </button>
        )}
        {isEditing && (
          <button
            onClick={handleSave}
            disabled={updateNote.isPending}
            className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 disabled:opacity-50"
          >
            {updateNote.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Save
          </button>
        )}
      </div>
      <div className="p-6 flex-1 flex flex-col">
        {isEditing ? (
          <textarea
            className="flex-1 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 resize-none border min-h-[200px]"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Recruiter contact, preparation notes, interview experience..."
          />
        ) : (
          <div className="prose prose-sm max-w-none text-gray-600 flex-1 whitespace-pre-wrap">
            {content ? content : <span className="text-gray-400 italic">No notes saved yet. Click Edit to add private notes for this company.</span>}
          </div>
        )}
      </div>
    </div>
  );
}
