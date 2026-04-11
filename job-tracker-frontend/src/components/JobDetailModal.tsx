import { useState } from 'react';
import { X, MapPin, Target, Sparkles, CheckCircle2, Edit2, Save, ExternalLink, Link as LinkIcon, DollarSign, AlignLeft } from 'lucide-react';
import type { Application } from '../types/application';
import API from '../services/api';

interface JobDetailModalProps {
  app: Application | null;
  onClose: () => void;
  onUpdate: (updatedApp: Application) => void;
}

const JobDetailModal = ({ app, onClose, onUpdate }: JobDetailModalProps) => {
  // 1. ALL Hooks must be called first
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    company: app?.company || '',
    role: app?.role || '',
    jdLink: app?.jdLink || '',
    salaryRange: app?.salaryRange || '',
    notes: app?.notes || ''
  });
  const [isSaving, setIsSaving] = useState(false);

  // 2. NOW we do the early return
  if (!app) return null;

  // 3. Handle saving the edits
  const handleSave = async () => {
    setIsSaving(true);
    try {
   // Look very closely at the backticks around the URL here!
const response = await API.put(`/api/applications/${app._id}`, editForm);
      onUpdate(response.data);
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to update application:", error);
      alert("Failed to save changes.");
    } finally {
      setIsSaving(false);
    }
  };

  // 4. Return the JSX UI
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header Section */}
        <div className="p-6 border-b border-slate-800 bg-gradient-to-r from-blue-600/10 to-transparent">
          <div className="flex justify-between items-start">
            <div className="flex-1 mr-4">
              {isEditing ? (
                <div className="space-y-3">
                  <input 
                    type="text" 
                    value={editForm.role}
                    onChange={(e) => setEditForm({...editForm, role: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-bold text-xl focus:outline-none focus:border-blue-500"
                    placeholder="Job Role"
                  />
                  <input 
                    type="text" 
                    value={editForm.company}
                    onChange={(e) => setEditForm({...editForm, company: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-blue-400 font-medium focus:outline-none focus:border-blue-500"
                    placeholder="Company Name"
                  />
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-white">{app.role}</h2>
                  <p className="text-blue-400 font-medium flex items-center gap-2">
                    {app.company}
                    {app.jdLink && (
                      <a href={app.jdLink} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-blue-400">
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </p>
                </>
              )}
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              {isEditing ? (
                <button onClick={handleSave} disabled={isSaving} className="p-2 bg-blue-600 rounded-full text-white hover:bg-blue-500 transition-colors flex items-center gap-2 px-4">
                  {isSaving ? "Saving..." : <><Save size={16} /> Save</>}
                </button>
              ) : (
                <button onClick={() => setIsEditing(true)} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
                  <Edit2 size={18} />
                </button>
              )}
              <button onClick={onClose} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-6 overflow-y-auto space-y-8">
          
          {/* User Fields (Salary, Link, Notes) */}
          <div className="space-y-4 bg-slate-800/30 p-5 rounded-2xl border border-slate-800">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2">My Application Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest flex items-center gap-1 mb-1"><DollarSign size={12}/> Salary Range</label>
                {isEditing ? (
                  <input type="text" value={editForm.salaryRange} onChange={(e) => setEditForm({...editForm, salaryRange: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" placeholder="e.g. $100k - $120k" />
                ) : (
                  <p className="text-sm text-slate-300">{app.salaryRange || 'Not specified'}</p>
                )}
              </div>
              
              <div>
                <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest flex items-center gap-1 mb-1"><LinkIcon size={12}/> Job URL</label>
                {isEditing ? (
                  <input type="text" value={editForm.jdLink} onChange={(e) => setEditForm({...editForm, jdLink: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" placeholder="https://..." />
                ) : (
                  <p className="text-sm text-blue-400 truncate">{app.jdLink ? <a href={app.jdLink} target="_blank" rel="noreferrer" className="hover:underline">{app.jdLink}</a> : 'No link saved'}</p>
                )}
              </div>
            </div>

            <div className="pt-2">
              <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest flex items-center gap-1 mb-1"><AlignLeft size={12}/> My Notes</label>
              {isEditing ? (
                <textarea value={editForm.notes} onChange={(e) => setEditForm({...editForm, notes: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none min-h-[80px]" placeholder="Interview thoughts, recruiter names, etc..." />
              ) : (
                <p className="text-sm text-slate-300 whitespace-pre-wrap">{app.notes || 'No notes yet. Click edit to add some!'}</p>
              )}
            </div>
          </div>

          {/* AI Quick Info Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 bg-slate-800/50 p-4 rounded-2xl border border-slate-700">
              <MapPin className="text-blue-400" size={20} />
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Location</p>
                <p className="text-sm text-slate-200">{app.aiExtractedData?.location || 'Remote / Not Specified'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-slate-800/50 p-4 rounded-2xl border border-slate-700">
              <Target className="text-purple-400" size={20} />
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Seniority</p>
                <p className="text-sm text-slate-200">{app.aiExtractedData?.seniority || 'Not Specified'}</p>
              </div>
            </div>
          </div>

          {/* AI Resume Suggestions (Read Only) */}
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
              <Sparkles className="text-yellow-400" size={16} />
              AI RESUME TAILORING POINTS
            </h3>
            <div className="space-y-3">
              {app.aiResumeSuggestions?.length > 0 ? (
                app.aiResumeSuggestions.map((sugg: string, i: number) => (
                  <div key={i} className="flex gap-3 bg-blue-500/5 border border-blue-500/10 p-4 rounded-xl text-sm text-slate-300">
                    <div className="mt-1"><CheckCircle2 size={16} className="text-blue-500" /></div>
                    <p className="leading-relaxed">{sugg}</p>
                  </div>
                ))
              ) : (
                <p className="text-slate-500 italic text-sm">No suggestions generated for this role.</p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default JobDetailModal;