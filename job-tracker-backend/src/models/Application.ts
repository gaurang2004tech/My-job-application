import mongoose, { Schema, Document } from 'mongoose';

export interface IApplication extends Document {
  userId: mongoose.Types.ObjectId;
  company: string;
  role: string;
  status: 'Applied' | 'Phone Screen' | 'Interview' | 'Offer' | 'Rejected';
  dateApplied: Date;
  jdLink?: string;
  salaryRange?: string;
  notes?: string;
  aiExtractedData?: {
    requiredSkills: string[];
    niceToHaveSkills: string[];
    seniority: string;
    location: string;
  };
  aiResumeSuggestions?: string[];
  createdAt: Date;
  updatedAt: Date;
}
const applicationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company: { type: String, required: true },
  role: { type: String, required: true },
  location: { type: String },
  status: { type: String, default: 'Applied' },
  dateApplied: { type: Date, default: Date.now },
  
  // --- NEW FIELDS ---
  jdLink: { type: String },
  salaryRange: { type: String },
  notes: { type: String },
  // ------------------

  aiResumeSuggestions: [{ type: String }],
  aiExtractedData: {
    location: { type: String },
    seniority: { type: String },
    requiredSkills: [{ type: String }],
    niceToHaveSkills: [{ type: String }],
  }
}, { timestamps: true });

export default mongoose.model<IApplication>('Application', applicationSchema);