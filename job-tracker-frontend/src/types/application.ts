export interface Application {
  _id: string;
  company: string;
  role: string;
  location?: string;
  status: string;
  dateApplied: string;
  jdLink?: string;      
  salaryRange?: string;  
  notes?: string;
  aiResumeSuggestions: string[]; // Ensure this matches everywhere
  aiExtractedData?: {
    location?: string;
    seniority?: string;
    requiredSkills?: string[];
    niceToHaveSkills?: string[];
  };
}