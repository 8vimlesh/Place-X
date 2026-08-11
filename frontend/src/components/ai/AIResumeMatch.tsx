import { useState } from 'react';
import { useMatchResume } from '../../hooks/useAI';
import { ResumeMatchResponse } from '../../api/ai';

interface Props {
  jobId: string;
  resumes: { id: string; title: string }[];
}

const AIResumeMatch: React.FC<Props> = ({ jobId, resumes }) => {
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const matchMutation = useMatchResume();

  const handleAnalyze = () => {
    if (!selectedResumeId) return;
    matchMutation.mutate({ jobId, resumeId: selectedResumeId });
  };

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl overflow-hidden shadow-xl mt-6">
      <div className="bg-gradient-to-r from-purple-900/40 to-pink-900/40 px-6 py-4 border-b border-gray-700 flex justify-between items-center">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Resume Match
        </h3>
      </div>
      
      <div className="p-6">
        {!matchMutation.data && !matchMutation.isPending && (
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex-1 w-full">
              <label className="block text-sm font-medium text-gray-400 mb-1">Select Resume to Analyze</label>
              <select 
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
              >
                <option value="" disabled>Choose a resume...</option>
                {resumes.map(r => (
                  <option key={r.id} value={r.id}>{r.title}</option>
                ))}
              </select>
            </div>
            <button 
              onClick={handleAnalyze}
              disabled={!selectedResumeId}
              className="mt-5 w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-500 hover:to-pink-500 transition-all font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Analyze Resume
            </button>
          </div>
        )}

        {matchMutation.isPending && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500 mb-4"></div>
            <p className="text-purple-300 font-medium">Reviewing your resume...</p>
          </div>
        )}

        {matchMutation.isError && (
          <div className="text-center py-4">
            <p className="text-red-400">Failed to analyze resume. Please try again.</p>
          </div>
        )}

        {matchMutation.data && (
          <div className="space-y-6">
            <p className="text-gray-200">{matchMutation.data.summary}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-green-400 font-medium mb-2 text-sm uppercase tracking-wider">Matched Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {matchMutation.data.matched_skills.map((s, i) => (
                    <span key={i} className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded border border-green-500/20">{s}</span>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="text-red-400 font-medium mb-2 text-sm uppercase tracking-wider">Missing Skills / Keywords</h4>
                <div className="flex flex-wrap gap-2">
                  {matchMutation.data.keyword_gaps.map((s, i) => (
                    <span key={i} className="px-2 py-1 bg-red-500/10 text-red-400 text-xs rounded border border-red-500/20">{s}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-blue-900/10 border border-blue-500/20 rounded-lg p-4">
              <h4 className="text-blue-400 font-medium mb-2 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Improvement Suggestions
              </h4>
              <ul className="space-y-2 text-gray-300 text-sm">
                {matchMutation.data.suggested_improvements.map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span> {s}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="pt-4 border-t border-gray-700 flex justify-between items-center text-sm">
              <p className="text-gray-500 italic text-xs max-w-lg">
                Ensure any additions to your resume reflect your actual factual experience.
              </p>
              <button 
                onClick={() => matchMutation.reset()} 
                className="text-purple-400 hover:text-purple-300 px-3 py-1 bg-purple-500/10 hover:bg-purple-500/20 rounded transition-colors"
              >
                Analyze Another
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIResumeMatch;
