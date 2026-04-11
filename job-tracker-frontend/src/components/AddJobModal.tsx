import { useState } from 'react';
import { X, Sparkles, Loader2, Copy, Check } from 'lucide-react';
import API from '../services/api';
import type { Application } from '../types/application';

interface AddJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJobAdded: (app: Application) => void;
}

interface ParsedAIData {
  company?: string;
  role?: string;
  location?: string;
  seniority?: string;
  requiredSkills?: string[];
  niceToHaveSkills?: string[];
  resumeSuggestions?: string[];
}

const AddJobModal = ({ isOpen, onClose, onJobAdded }: AddJobModalProps) => {
  // Form State
  const [jdText, setJdText] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [location, setLocation] = useState(''); // <-- New Location State
  const [jdLink, setJdLink] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [notes, setNotes] = useState('');
  
  // AI State
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiData, setAiData] = useState<ParsedAIData | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleParseAI = async () => {
    if (!jdText) return;
    setLoadingAI(true);

    try {
      const response = await API.post('/api/ai/parse-jd', { jdText });
      const parsedData = response.data;

      setCompany(parsedData.company || '');
      setRole(parsedData.role || '');
      setLocation(parsedData.location || ''); // <-- AI Auto-fills Location
      setAiData(parsedData);
    } catch (error) {
      console.error("AI Parse Error:", error);
      alert("AI failed to read the job description. Check the backend terminal for errors.");
    } finally {
      setLoadingAI(false);
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleSave = async () => {
    if (!company || !role) {
      alert("Company and Role are required!");
      return;
    }

    try {
      const newApp = {
        company,
        role,
        location, // <-- Saves Location to DB
        jdLink,
        salaryRange,
        notes,
        status: 'Applied',
        aiExtractedData: aiData ? {
          seniority: aiData.seniority,
          requiredSkills: aiData.requiredSkills,
          niceToHaveSkills: aiData.niceToHaveSkills
        } : undefined,
        aiResumeSuggestions: aiData?.resumeSuggestions || []
      };
      
      const response = await API.post('/api/applications', newApp);
      onJobAdded(response.data);
      
      setJdText(''); setCompany(''); setRole(''); setLocation(''); setJdLink(''); setSalaryRange(''); setNotes(''); setAiData(null);
      onClose();
    } catch (error) {
      console.error("Error saving job:", error);
      alert("Failed to save application to the database.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900">
          <h2 className="text-lg font-bold text-white">Add New Application</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors"><X size={20} /></button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar">
          
          {/* Paste JD */}
          <div className="mb-6">
            <label className="text-xs font-bold text-slate-400 uppercase">Paste Job Description</label>
            <textarea value={jdText} onChange={(e) => setJdText(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-300 focus:border-blue-500 focus:outline-none mt-2 min-h-[120px]" placeholder="Copy and paste the entire job posting here..." />
            <button onClick={handleParseAI} disabled={loadingAI || !jdText} className="mt-3 flex items-center gap-2 bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white border border-blue-500/30 px-4 py-2 rounded-lg text-sm font-bold transition-all disabled:opacity-50">
              {loadingAI ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              {loadingAI ? "AI is analyzing..." : "Auto-fill with AI"}
            </button>
          </div>

          {/* Details Form */}
          <div className="bg-slate-800/30 p-5 rounded-xl border border-slate-800">
            <h3 className="text-sm font-bold text-white mb-4">Application Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase">Company *</label>
                <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white outline-none mt-1" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase">Role *</label>
                <input type="text" value={role} onChange={(e) => setRole(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white outline-none mt-1" />
              </div>
            </div>

            {/* Added Location to the Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase">Location</label>
                <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white outline-none mt-1" placeholder="City, Remote, etc." />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase">Salary Range</label>
                <input type="text" value={salaryRange} onChange={(e) => setSalaryRange(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white outline-none mt-1" placeholder="e.g. $100k" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase">Job URL</label>
                <input type="text" value={jdLink} onChange={(e) => setJdLink(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white outline-none mt-1" placeholder="https://..." />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 uppercase">Initial Notes</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white outline-none mt-1 min-h-[60px]" placeholder="Thoughts, recruiter name, etc..." />
            </div>

            {aiData?.resumeSuggestions && (
              <div className="mt-6 space-y-3 border-t border-slate-700 pt-5">
                <p className="text-xs font-bold text-yellow-500 uppercase tracking-widest flex items-center gap-1"><Sparkles size={12}/> Generated Resume Bullets</p>
                {aiData.resumeSuggestions.map((suggestion: string, index: number) => (
                  <div key={index} className="group relative flex items-start gap-3 bg-slate-900 p-3 rounded-lg border border-slate-700">
                    <p className="text-sm text-slate-300 pr-8 leading-relaxed">{suggestion}</p>
                    <button onClick={() => copyToClipboard(suggestion, index)} className="absolute right-3 top-3 text-slate-500 hover:text-white transition-colors" title="Copy to clipboard">
                      {copiedIndex === index ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-900 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white">Cancel</button>
          <button onClick={handleSave} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg text-sm font-bold transition-colors">Save Application</button>
        </div>

      </div>
    </div>
  );
};

export default AddJobModal;