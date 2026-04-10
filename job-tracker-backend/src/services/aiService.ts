import OpenAI from 'openai';

// We initialize OpenAI here in the service layer
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Service function to handle all OpenAI logic.
 * It takes the raw JD text, talks to GPT, and returns the strictly formatted JSON.
 */
export const extractJobDetails = async (jdText: string) => {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { 
        role: "system", 
        content: `You are a strict data extraction tool for a recruiter. 
        Analyze the provided job description and return a JSON object.
        
        CRITICAL RULES:
        1. For 'requiredSkills' and 'niceToHaveSkills', you MUST extract the EXACT words or phrases used in the text. 
        2. DO NOT invent, guess, or add skills that are not explicitly written in the job description.
        3. If a field is not mentioned in the text, leave the array empty.
        
        Return JSON format:
        - company (string)
        - role (string)
        - location (string)
        - seniority (string)
        - requiredSkills (array of strings)
        - niceToHaveSkills (array of strings)
        - resumeSuggestions (array of 3-5 specific resume bullet points tailored to this exact role)` 
      },
      { role: "user", content: jdText }
    ],
    response_format: { type: "json_object" }
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("AI returned an empty response");
  }

  return JSON.parse(content);
};