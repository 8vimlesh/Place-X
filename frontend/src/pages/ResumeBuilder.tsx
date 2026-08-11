import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Download, Plus, Trash2 } from 'lucide-react';
import { useResume, useCreateStructuredResume, useUpdateStructuredResume } from '../hooks/useResumes';
import { Button } from '../components/ui/Button';
import { Resume, ResumeExperience, ResumeEducation, ResumeProject, ResumeContact } from '../api/resumes';

export default function ResumeBuilder() {
  const { resumeId } = useParams();
  const navigate = useNavigate();
  const isEditing = !!resumeId;

  const { data: existingResume, isLoading: isFetching } = useResume(resumeId || '');
  const createResume = useCreateStructuredResume();
  const updateResume = useUpdateStructuredResume();

  const [resumeData, setResumeData] = useState<Partial<Resume>>({
    name: 'My New Resume',
    target_role: '',
    summary: '',
    contact: { email: '', phone: '', location: '', linkedin: '', github: '', portfolio: '' },
    experience: [],
    education: [],
    projects: [],
    skills: [],
  });

  useEffect(() => {
    if (existingResume && isEditing) {
      setResumeData(existingResume);
    }
  }, [existingResume, isEditing]);

  const handleSave = () => {
    if (isEditing) {
      // By calling update we are technically creating a new version of the resume via backend
      updateResume.mutate(
        { id: resumeId!, resume: resumeData },
        {
          onSuccess: () => navigate('/resumes')
        }
      );
    } else {
      createResume.mutate(resumeData, {
        onSuccess: () => navigate('/resumes')
      });
    }
  };

  const updateContact = (field: keyof ResumeContact, value: string) => {
    setResumeData(prev => ({
      ...prev,
      contact: { ...prev.contact, [field]: value }
    }));
  };

  const addExperience = () => {
    setResumeData(prev => ({
      ...prev,
      experience: [...(prev.experience || []), { company: '', title: '', description: '' }]
    }));
  };

  const updateExperience = (index: number, field: keyof ResumeExperience, value: any) => {
    setResumeData(prev => {
      const exp = [...(prev.experience || [])];
      exp[index] = { ...exp[index], [field]: value };
      return { ...prev, experience: exp };
    });
  };

  const removeExperience = (index: number) => {
    setResumeData(prev => {
      const exp = [...(prev.experience || [])];
      exp.splice(index, 1);
      return { ...prev, experience: exp };
    });
  };

  if (isEditing && isFetching) return <div className="p-8">Loading builder...</div>;

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-gray-50">
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/resumes')} className="text-gray-500 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <input 
            type="text" 
            value={resumeData.name}
            onChange={e => setResumeData({...resumeData, name: e.target.value})}
            className="text-xl font-bold bg-transparent border-none focus:ring-0 px-0 max-w-xs"
            placeholder="Resume Name"
          />
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="flex items-center gap-2">
            <Download className="w-4 h-4" /> Export PDF
          </Button>
          <Button onClick={handleSave} disabled={createResume.isPending || updateResume.isPending} className="flex items-center gap-2">
            <Save className="w-4 h-4" /> Save {isEditing ? 'as New Version' : ''}
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Editor Pane */}
        <div className="w-1/2 overflow-y-auto border-r border-gray-200 p-6 bg-white">
          <div className="space-y-8 max-w-3xl mx-auto">
            
            {/* Basic Info */}
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Basic Info</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Target Role</label>
                  <input type="text" value={resumeData.target_role || ''} onChange={e => setResumeData({...resumeData, target_role: e.target.value})} className="w-full rounded-md border-gray-300" placeholder="e.g. Senior Software Engineer" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" value={resumeData.contact?.email || ''} onChange={e => updateContact('email', e.target.value)} className="w-full rounded-md border-gray-300" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input type="tel" value={resumeData.contact?.phone || ''} onChange={e => updateContact('phone', e.target.value)} className="w-full rounded-md border-gray-300" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input type="text" value={resumeData.contact?.location || ''} onChange={e => updateContact('location', e.target.value)} className="w-full rounded-md border-gray-300" />
                </div>
              </div>
            </section>

            {/* Summary */}
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 border-b pb-2">Professional Summary</h2>
              <textarea 
                value={resumeData.summary || ''} 
                onChange={e => setResumeData({...resumeData, summary: e.target.value})}
                className="w-full rounded-md border-gray-300 h-32"
                placeholder="Brief summary of your background and goals..."
              />
            </section>

            {/* Experience */}
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <h2 className="text-lg font-semibold text-gray-900">Experience</h2>
                <Button variant="outline" size="sm" onClick={addExperience} className="flex items-center gap-1">
                  <Plus className="w-3 h-3" /> Add
                </Button>
              </div>
              
              {(resumeData.experience || []).map((exp, i) => (
                <div key={i} className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="grid grid-cols-2 gap-4 flex-1 mr-4">
                      <input placeholder="Company" value={exp.company} onChange={e => updateExperience(i, 'company', e.target.value)} className="w-full rounded-md border-gray-300 text-sm" />
                      <input placeholder="Job Title" value={exp.title} onChange={e => updateExperience(i, 'title', e.target.value)} className="w-full rounded-md border-gray-300 text-sm" />
                      <input placeholder="Start Date" value={exp.start_date} onChange={e => updateExperience(i, 'start_date', e.target.value)} className="w-full rounded-md border-gray-300 text-sm" />
                      <input placeholder="End Date" value={exp.end_date} onChange={e => updateExperience(i, 'end_date', e.target.value)} className="w-full rounded-md border-gray-300 text-sm" />
                    </div>
                    <button onClick={() => removeExperience(i)} className="text-gray-400 hover:text-red-600 mt-2">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea 
                    placeholder="Describe your achievements (bullet points usually best)"
                    value={exp.description} 
                    onChange={e => updateExperience(i, 'description', e.target.value)}
                    className="w-full rounded-md border-gray-300 h-24 text-sm"
                  />
                </div>
              ))}
            </section>
            
            {/* Add Education, Skills, etc. here in similar blocks */}

          </div>
        </div>

        {/* Live Preview Pane */}
        <div className="w-1/2 bg-gray-200 p-8 overflow-y-auto">
          <div className="bg-white mx-auto shadow-2xl" style={{ width: '210mm', minHeight: '297mm', padding: '20mm' }}>
            {/* Resume Preview */}
            <div className="font-serif">
              <header className="text-center border-b-2 border-gray-900 pb-4 mb-4">
                <h1 className="text-3xl font-bold text-gray-900 uppercase tracking-widest">{(resumeData.name || '').replace('Resume', '').trim() || 'Your Name'}</h1>
                <div className="mt-2 text-sm text-gray-600 flex justify-center gap-4 flex-wrap">
                  {resumeData.contact?.email && <span>{resumeData.contact.email}</span>}
                  {resumeData.contact?.phone && <span>• {resumeData.contact.phone}</span>}
                  {resumeData.contact?.location && <span>• {resumeData.contact.location}</span>}
                </div>
              </header>

              {resumeData.summary && (
                <section className="mb-6">
                  <h2 className="text-lg font-bold text-gray-900 uppercase tracking-wider mb-2 border-b border-gray-300">Summary</h2>
                  <p className="text-sm text-gray-800 leading-relaxed">{resumeData.summary}</p>
                </section>
              )}

              {resumeData.experience && resumeData.experience.length > 0 && (
                <section className="mb-6">
                  <h2 className="text-lg font-bold text-gray-900 uppercase tracking-wider mb-2 border-b border-gray-300">Experience</h2>
                  <div className="space-y-4">
                    {resumeData.experience.map((exp, i) => (
                      <div key={i}>
                        <div className="flex justify-between items-baseline mb-1">
                          <h3 className="font-bold text-gray-900">{exp.title}</h3>
                          <span className="text-sm font-medium text-gray-600">{exp.start_date} - {exp.end_date || 'Present'}</span>
                        </div>
                        <div className="text-sm font-semibold text-gray-700 italic mb-2">{exp.company}</div>
                        <div className="text-sm text-gray-800 whitespace-pre-wrap pl-4" style={{ listStyleType: 'disc', display: 'list-item' }}>
                          {exp.description}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
