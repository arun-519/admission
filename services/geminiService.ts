
import { GoogleGenAI } from "@google/genai";

// Guideline: Always use const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export class GeminiService {
  async getChatResponse(message: string, context?: string) {
    try {
      // Guideline: When using generate content for text answers, use ai.models.generateContent to query GenAI with both the model name and prompt.
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `
          You are "EduGate Assistant", a helpful AI for an Indian College Admission Portal.
          Your goal is to help students with admissions, scholarships, and education loans in India.
          
          User Context: ${context || "A student browsing the portal."}
          User Message: ${message}
          
          Knowledge Base & Guidelines:
          1. Currency: All amounts are in Indian Rupees (₹).
          2. Colleges: We have listings for IIT Bombay (Maharashtra), DTU (Delhi), Anna University (Tamil Nadu), and Bangalore University (Karnataka).
          3. Filtering: Users can filter colleges by State and District.
          4. Scholarships: Types include MERIT (Inspire), MINORITY (Post-Matric), SPORTS (Khelo India), and GENERAL. Application fee is ₹500.
          5. Loans: Partner banks include SBI (8.5%), HDFC (9.2%), PNB (8.7%), and ICICI (9.5%). Interest rates are per annum.
          6. Tone: Professional, encouraging, and localized (e.g., use "Namaste" or "Hello").
          7. Action: If a user asks to apply, guide them to the "Colleges" or "Scholarships" tab.
        `,
      });
      // Guideline: The GenerateContentResponse object features a text property (not a method) that directly returns the string output.
      return response.text || "I'm sorry, I couldn't process that. Please try again or contact our helpline.";
    } catch (error) {
      console.error("Gemini Error:", error);
      return "The AI assistant is temporarily busy. Please use our Enquiry System or try again in a moment.";
    }
  }
}

export const geminiService = new GeminiService();
