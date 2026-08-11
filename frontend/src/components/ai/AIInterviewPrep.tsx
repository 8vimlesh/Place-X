import { useGenerateInterviewPrep } from '../../hooks/useAI';
import { InterviewPrepResponse } from '../../api/ai';

interface Props {
  interviewId: string;
}

const AIInterviewPrep: React.FC<Props> = ({ interviewId }) => {
  const prepMutation = useGenerateInterviewPrep();

  const handleGenerate = () => {
    prepMutation.mutate(interviewId);
  };

  if (prepMutation.isPending) {
    return (
      <div className="bg-emerald-900/10 border border-emerald-500/20 rounded-xl p-8 text-center mt-6">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500 mb-4"></div>
        <p className="text-emerald-300 font-medium">Preparing interview materials...</p>
        <p className="text-sm text-gray-500 mt-2">Generating personalized questions based on your profile and the job description.</p>
      </div>
    );
  }

  const result: InterviewPrepResponse | undefined = prepMutation.data;

  if (!result) {
    return (
      <div className="bg-gray-800/40 border border-gray-700 rounded-xl p-8 text-center shadow-lg mt-6">
        <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">AI Interview Preparation</h3>
        <p className="text-gray-400 mb-6 max-w-md mx-auto">
          Generate a customized interview preparation guide with likely questions, topics, and company research tips.
        </p>
        <button 
          onClick={handleGenerate}
          className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg hover:from-emerald-500 hover:to-teal-500 transition-all font-medium shadow-lg shadow-emerald-500/25"
        >
          Generate Prep Guide
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl overflow-hidden shadow-xl mt-6">
      <div className="bg-gradient-to-r from-emerald-900/40 to-teal-900/40 px-6 py-4 border-b border-gray-700 flex justify-between items-center">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
          Interview Prep Guide
        </h3>
      </div>
      
      <div className="p-6 space-y-8">
        <div>
          <h4 className="text-sm font-medium text-emerald-400 mb-3 uppercase tracking-wider">Likely Topics</h4>
          <div className="flex flex-wrap gap-2">
            {result.likely_topics.map((t, i) => (
              <span key={i} className="px-3 py-1 bg-gray-900 text-gray-300 text-sm rounded-full border border-gray-700">{t}</span>
            ))}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-300 border-b border-gray-700 pb-2">Technical Questions</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              {result.technical_questions.map((q, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-emerald-500 font-bold">{i+1}.</span> {q}
                </li>
              ))}
            </ul>
          </div>
          
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-300 border-b border-gray-700 pb-2">Behavioral Questions</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              {result.behavioral_questions.map((q, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-emerald-500 font-bold">{i+1}.</span> {q}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-300 border-b border-gray-700 pb-2">Project Questions</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              {result.project_questions.map((q, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-emerald-500 font-bold">{i+1}.</span> {q}
                </li>
              ))}
            </ul>
          </div>
          
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-300 border-b border-gray-700 pb-2">Company Specific</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              {result.company_questions.map((q, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-emerald-500 font-bold">{i+1}.</span> {q}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-emerald-900/10 border border-emerald-500/20 rounded-lg p-5">
          <h4 className="text-emerald-400 font-medium mb-3">Preparation Priorities</h4>
          <ol className="list-decimal pl-5 space-y-2 text-gray-300 text-sm">
            {result.preparation_priorities.map((p, i) => (
              <li key={i} className="pl-1">{p}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
};

export default AIInterviewPrep;
