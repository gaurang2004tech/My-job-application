import { Request, Response } from 'express';
import { extractJobDetails } from '../services/aiService';

export const parseJobDescription = async (req: Request, res: Response) => {
  const { jdText } = req.body;

  // 1. Validate Input
  if (!jdText) {
    return res.status(400).json({ message: "Job description text is required" });
  }

  try {
    // 2. Pass the heavy lifting to the Service Layer
    const parsedData = await extractJobDetails(jdText);
    
    // 3. Send the clean data back to the frontend
    res.json(parsedData);
    
  } catch (error) {
    console.error("AI Controller Error:", error);
    res.status(500).json({ message: "Failed to parse job description" });
  }
};