import { useAIHistory } from '../hooks/useAI';
import { Loader2, History, Bot, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

export default function AIHistory() {
  const { data, isLoading } = useAIHistory();

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-gray-400" />
      </div>
    );
  }

  const formatOperation = (op: string) => {
    return op.split('_').map(word => word.charAt(0) + word.slice(1).toLowerCase()).join(' ');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <Link to="/ai" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <History className="w-6 h-6 text-gray-500" /> AI Activity History
        </h1>
      </div>

      {!data?.history || data.history.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <Bot className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No AI activity found yet.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <ul className="divide-y divide-gray-100">
            {data.history.map((item: any) => (
              <li key={item.id} className="p-4 sm:px-6 hover:bg-gray-50 transition-colors flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-gray-900">{formatOperation(item.operation)}</h4>
                  <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Bot className="w-3.5 h-3.5" /> {item.model_used}
                    </span>
                    {item.entity_id && item.entity_id !== 'all' && (
                      <span className="truncate max-w-[200px]">ID: {item.entity_id}</span>
                    )}
                  </div>
                </div>
                <div className="text-sm text-gray-400 whitespace-nowrap">
                  {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
