import { useState } from 'react';
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import { Briefcase, MapPin, Calendar, Trash2 } from 'lucide-react';
import API from '../services/api';
import JobDetailModal from './JobDetailModal';
import type { Application } from '../types/application';

const COLUMNS = ['Applied', 'Phone Screen', 'Interview', 'Offer', 'Rejected'];

interface KanbanBoardProps {
  applications: Application[];
  setApplications: React.Dispatch<React.SetStateAction<Application[]>>;
  onRefresh: () => void;
}

const KanbanBoard = ({ applications, setApplications, onRefresh }: KanbanBoardProps) => {
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    // 1. Exit if dropped outside or in the same spot
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    // --- OPTIMISTIC UPDATE START ---
    // Instantly move the card in the UI so there is no "snap-back" delay
    const originalApps = [...applications];
    const updatedApps = applications.map(app => 
      app._id === draggableId ? { ...app, status: destination.droppableId } : app
    );
    
    setApplications(updatedApps);
    // --- OPTIMISTIC UPDATE END ---

    try {
      // Tell the backend to update the database
    await API.put(`/api/applications/${draggableId}`, { status: destination.droppableId /* ... */ });
    } catch (error) {
      console.error("Drag update failed:", error);
      // If the server fails, roll back to the previous state and alert the user
      setApplications(originalApps);
      alert("Failed to save the move. Reverting card position...");
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Prevents the Detail Modal from opening when clicking delete
    if (!window.confirm("Are you sure you want to delete this application?")) return;
    
    try {
      await API.delete(`/applications/${id}`);
      onRefresh(); // Refresh the list from the server
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  return (
    <>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-6 h-full min-w-[1200px] pb-4">
          {COLUMNS.map((column) => (
            <div 
              key={column} 
              className="flex flex-col w-[280px] bg-slate-900/40 rounded-3xl border border-slate-800 p-4 min-h-[600px]"
            >
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-6 px-2">
                {column}
              </h3>
              
              <Droppable droppableId={column}>
                {(provided) => (
                  <div 
                    {...provided.droppableProps} 
                    ref={provided.innerRef} 
                    className="flex-1 space-y-4"
                  >
                    {applications
                      .filter((app) => app.status === column)
                      .map((app, index) => (
                        <Draggable key={app._id} draggableId={app._id} index={index}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              onClick={() => setSelectedApp(app)}
                              className="bg-slate-800/80 backdrop-blur-sm border border-slate-700 p-5 rounded-2xl shadow-xl hover:border-blue-500/50 hover:bg-slate-800 transition-all group cursor-pointer"
                            >
                              <div className="flex justify-between items-start mb-3">
                                <h4 className="font-bold text-white text-sm leading-tight">{app.role}</h4>
                                <button 
                                  onClick={(e) => handleDelete(e, app._id)}
                                  className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-red-400 transition-all"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                              
                              <p className="text-xs text-slate-400 flex items-center gap-1.5 mb-4">
                                <Briefcase size={12} className="text-slate-500" /> {app.company}
                              </p>
                              
                              <div className="flex flex-wrap gap-2">
                                 {app.aiExtractedData?.location && (
                                   <span className="flex items-center gap-1 bg-slate-900/50 text-slate-400 text-[10px] px-2 py-1 rounded-md border border-slate-700/50">
                                     <MapPin size={10} /> {app.aiExtractedData.location}
                                   </span>
                                 )}
                                 <span className="flex items-center gap-1 bg-slate-900/50 text-slate-400 text-[10px] px-2 py-1 rounded-md border border-slate-700/50">
                                   <Calendar size={10} /> {new Date(app.dateApplied).toLocaleDateString()}
                                 </span>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

   {/* Detail Modal */}
      {selectedApp && (
        <JobDetailModal 
          app={selectedApp} 
          onClose={() => setSelectedApp(null)} 
          onUpdate={(updatedApp: Application) => { // <-- Added ': Application' right here
            setApplications(applications.map(a => a._id === updatedApp._id ? updatedApp : a));
            setSelectedApp(updatedApp);
          }}
        />
      )}
    </>
  );
};

export default KanbanBoard;