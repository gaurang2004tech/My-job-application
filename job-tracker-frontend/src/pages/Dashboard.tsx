import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Plus } from 'lucide-react'; // <-- Import icon
import API from '../services/api';
import AddJobModal from '../components/AddJobModal'; // <-- Import our new modal
import KanbanBoard from '../components/KanbanBoard';
import type { Application } from '../types/application';

const Dashboard = () => {
 // You might need to import the Application type or define it here
const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false); // <-- State for the modal
  const navigate = useNavigate();

  const fetchApplications = async () => {
    try {
     const response = await API.get('/api/applications');
      setApplications(response.data);
    } catch (error) {
      console.error("Failed to fetch applications", error);
      handleLogout(); 
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">My Job Applications</h1>
          <div className="flex gap-4">
            {/* New Add Button */}
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors shadow-lg shadow-blue-500/20"
            >
              <Plus size={18} /> Add Application
            </button>
            <button 
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 transition-colors"
            >
              Log Out
            </button>
          </div>
        </div>

  {/* Kanban Board Section */}
        <div className="mt-4 flex-1 overflow-x-auto pb-8">
          {loading ? (
            <div className="flex items-center justify-center h-64 text-slate-400">
              <Loader2 className="animate-spin mr-2" /> Loading your board...
            </div>
          ) : (
            <KanbanBoard applications={applications} setApplications={setApplications} onRefresh={fetchApplications} />
          )}
        </div>
      </div>

      {/* Render the Modal (Hidden unless isModalOpen is true) */}
      <AddJobModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onJobAdded={fetchApplications} // Refreshes the board when a job is saved!
      />
    </div>
  );
};

export default Dashboard;