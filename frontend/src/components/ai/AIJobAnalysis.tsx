import { useAnalyzeJob } from '../../hooks/useAI';
import { JobAnalysisResponse } from '../../api/ai';

interface Props {
  jobId: string;
}

const AIJobAnalysis: React.FC<Props> = ({ jobId }) => {
  const analyzeMutation = useAnalyzeJob();

  const handleAnalyze = () => {
    analyzeMutation.mutate(jobId);
  };

  if (analyzeMutation.isPending) {
    return (
      <div className="bg-blue-900/10 border border-blue-500/20 rounded-xl p-6 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mb-4"></div>
        <p className="text-blue-300 font-medium">Analyzing job requirements...</p>
        <p className="text-sm text-gray-500 mt-2">Comparing your profile with the employer's needs.</p>
      </div>
    );
  }

  if (analyzeMutation.isError) {
    return (
      <div className="bg-red-900/10 border border-red-500/20 rounded-xl p-6 text-center">
        <p className="text-red-400 font-medium mb-4">AI analysis is temporarily unavailable.</p>
        <p className="text-sm text-gray-400 mb-4">Your existing Place X data is safe. Please try again later.</p>
        <button 
          onClick={handleAnalyze}
          className="px-4 py-2 bg-red-600/20 text-red-300 rounded-lg hover:bg-red-600/30 transition-colors text-sm"
        >
          Try Again
        </button>
      </div>
    );
  }

  const result: JobAnalysisResponse | undefined = analyzeMutation.data;

  if (!result) {
    return (
      <div className="bg-gray-800/40 border border-gray-700 rounded-xl p-8 text-center shadow-lg">
        <div className="w-16 h-16 bg-blue-500/10 text-blue-400 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">AI Job Analysis</h3>
        <p className="text-gray-400 mb-6 max-w-md mx-auto">
          Get personalized insights on your fit for this role, including skill gaps and preparation priorities based on your profile.
        </p>
        <button 
          onClick={handleAnalyze}
          className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-500 hover:to-indigo-500 transition-all font-medium shadow-lg shadow-blue-500/25"
        >
          Analyze This Job
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl overflow-hidden shadow-xl">
      <div className="bg-gradient-to-r from-blue-900/40 to-indigo-900/40 px-6 py-4 border-b border-gray-700 flex justify-between items-center">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          AI Job Analysis
        </h3>
        <span className="text-xs text-gray-400 bg-gray-900/50 px-2 py-1 rounded-md border border-gray-700">
          Confidence: {result.confidence}
        </span>
      </div>
      
      <div className="p-6 space-y-6">
        <div>
          <h4 className="text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">Role Overview</h4>
          <p className="text-gray-200">{result.role_overview}</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-green-900/10 border border-green-500/20 rounded-lg p-4">
            <h4 className="text-green-400 font-medium mb-3 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
              Your Strengths
            </h4>
            <ul className="space-y-2">
              {result.user_strengths.length > 0 ? (
                result.user_strengths.map((s, i) => (
                  <li key={i} className="text-gray-300 text-sm flex items-start gap-2">
                    <span className="text-green-500 mt-0.5">•</span>
                    {s}
                  </li>
                ))
              ) : (
                <li className="text-gray-500 text-sm italic">No direct matches found.</li>
              )}
            </ul>
          </div>
          
          <div className="bg-orange-900/10 border border-orange-500/20 rounded-lg p-4">
            <h4 className="text-orange-400 font-medium mb-3 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              Skill Gaps
            </h4>
            <ul className="space-y-2">
              {result.skill_gaps.length > 0 ? (
                result.skill_gaps.map((s, i) => (
                  <li key={i} className="text-gray-300 text-sm flex items-start gap-2">
                    <span className="text-orange-500 mt-0.5">•</span>
                    {s}
                  </li>
                ))
              ) : (
                <li className="text-gray-500 text-sm italic">No major gaps identified!</li>
              )}
            </ul>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-blue-400 mb-3 uppercase tracking-wider">Preparation Priorities</h4>
          <ol className="list-decimal pl-5 space-y-2 text-gray-300">
            {result.preparation_priorities.map((p, i) => (
              <li key={i} className="text-sm pl-2">{p}</li>
            ))}
          </ol>
        </div>

        <div className="pt-4 border-t border-gray-700 flex justify-between items-center text-sm">
          <p className="text-gray-500 italic text-xs max-w-lg">
            AI-generated guidance is based on the information available in your Place X profile and job data. Verify important requirements with the employer.
          </p>
          <button 
            onClick={handleAnalyze} 
            className="text-blue-400 hover:text-blue-300 px-3 py-1 bg-blue-500/10 hover:bg-blue-500/20 rounded transition-colors"
          >
            Regenerate
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIJobAnalysis;
