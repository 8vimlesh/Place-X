import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FileText, Settings, Trash2, Clock, CheckCircle } from 'lucide-react';
import { useResumes, useSetDefaultResume, useDeleteResume } from '../hooks/useResumes';
import type { Resume } from '../api/resumes';
import { Button } from '../components/ui/Button';

export default function Resumes() {
  const navigate = useNavigate();
  const { data: resumes = [], isLoading } = useResumes();
  const setDefaultResume = useSetDefaultResume();
  const deleteResume = useDeleteResume();

  if (isLoading) {
    return <div className="p-8">Loading resumes...</div>;
  }

  // Group resumes by name (so we can show the latest version per base name)
  const groupedResumes: Record<string, Resume[]> = {};
  resumes.forEach(r => {
    if (!groupedResumes[r.name]) {
      groupedResumes[r.name] = [];
    }
    groupedResumes[r.name].push(r);
  });

  const latestResumes = Object.values(groupedResumes).map(
    group => group.sort((a, b) => b.version - a.version)[0]
  );

  const handleSetDefault = (id: string) => setDefaultResume.mutate(id);
  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this resume?')) {
      deleteResume.mutate(id);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resumes</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your resumes and create job-specific tailored versions.</p>
        </div>
        <Button onClick={() => navigate('/resumes/new')} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Create Resume
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {latestResumes.map((resume) => (
          <div key={resume._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col hover:border-primary-500 transition-colors">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary-50 rounded-lg">
                  <FileText className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 truncate">{resume.name}</h3>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                    <span className="bg-gray-100 px-2 py-0.5 rounded font-medium">v{resume.version}</span>
                    {resume.is_default && (
                      <span className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-0.5 rounded font-medium">
                        <CheckCircle className="w-3 h-3" /> Default
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex-1">
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                <Clock className="w-4 h-4" />
                Updated {new Date(resume.updated_at).toLocaleDateString()}
              </div>
              <div className="text-sm text-gray-500">
                Used in <span className="font-semibold text-gray-900">{resume.usage_count || 0}</span> applications
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => navigate(`/resumes/${resume._id}`)}>
                  Analyze
                </Button>
                <Button variant="outline" size="sm" onClick={() => navigate(`/resumes/${resume._id}/edit`)}>
                  Edit
                </Button>
              </div>
              <div className="flex gap-2">
                {!resume.is_default && (
                  <button onClick={() => handleSetDefault(resume._id)} className="p-1.5 text-gray-400 hover:text-green-600 rounded-md hover:bg-green-50">
                    <CheckCircle className="w-4 h-4" />
                  </button>
                )}
                <button onClick={() => navigate(`/resumes/${resume._id}/history`)} className="p-1.5 text-gray-400 hover:text-primary-600 rounded-md hover:bg-primary-50">
                  <Settings className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(resume._id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded-md hover:bg-red-50">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {latestResumes.length === 0 && (
          <div className="col-span-full py-12 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-semibold text-gray-900">No resumes</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by creating a new resume or uploading a PDF.</p>
            <div className="mt-6">
              <Button onClick={() => navigate('/resumes/new')} className="flex items-center gap-2 mx-auto">
                <Plus className="w-4 h-4" />
                New Resume
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
