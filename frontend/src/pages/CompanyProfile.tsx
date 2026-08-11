import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCompanyOverview, useDeleteCompany } from '../hooks/useCompanies';
import CompanyHeader from '../components/companies/CompanyHeader';
import CompanyStats from '../components/companies/CompanyStats';
import CompanyJobs from '../components/companies/CompanyJobs';
import CompanyApplications from '../components/companies/CompanyApplications';
import CompanyTimeline from '../components/companies/CompanyTimeline';
import CompanyNotes from '../components/companies/CompanyNotes';
import DeleteCompanyDialog from '../components/companies/DeleteCompanyDialog';
import { ArrowLeft, Loader2, Trash2 } from 'lucide-react';

export default function CompanyProfile() {
  const { companyId } = useParams<{ companyId: string }>();
  const navigate = useNavigate();
  const { data, isLoading, error } = useCompanyOverview(companyId || '');
  const deleteCompany = useDeleteCompany();
  
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center max-w-2xl mx-auto mt-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Company not found</h2>
        <p className="text-gray-500 mb-8">The company you're looking for doesn't exist or is no longer available.</p>
        <Link to="/companies" className="inline-flex items-center text-blue-600 font-medium hover:text-blue-500">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Companies
        </Link>
      </div>
    );
  }

  const handleDelete = async () => {
    try {
      setDeleteError('');
      await deleteCompany.mutateAsync(companyId as string);
      navigate('/companies');
    } catch (err: any) {
      setDeleteError(err.response?.data?.detail || 'Failed to delete company.');
      setIsDeleteDialogOpen(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link to="/companies" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Companies
        </Link>
        <button 
          onClick={() => setIsDeleteDialogOpen(true)}
          className="text-sm font-medium text-red-600 hover:text-red-700 flex items-center p-2 rounded-md hover:bg-red-50 transition-colors"
        >
          <Trash2 className="h-4 w-4 mr-1" /> Delete
        </button>
      </div>

      {deleteError && (
        <div className="bg-red-50 text-red-700 p-4 rounded-md border border-red-200 text-sm">
          {deleteError}
        </div>
      )}

      {/* Header & Stats */}
      <div className="space-y-6">
        <CompanyHeader company={data.company} />
        <CompanyStats stats={data.stats} />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (Spans 2) */}
        <div className="lg:col-span-2 space-y-6">
          <CompanyJobs jobs={data.jobs} />
          <CompanyApplications applications={data.applications} />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <CompanyTimeline activity={data.activity} />
          <CompanyNotes companyId={companyId as string} />
        </div>
      </div>

      <DeleteCompanyDialog 
        isOpen={isDeleteDialogOpen} 
        onClose={() => setIsDeleteDialogOpen(false)} 
        onConfirm={handleDelete}
        isDeleting={deleteCompany.isPending}
      />
    </div>
  );
}
