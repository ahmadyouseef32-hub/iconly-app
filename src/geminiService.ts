import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateIconSvg(
  iconName: string, 
  color: string = "black", 
  style: string = "outline-light", 
  mood?: string
): Promise<string> {
  const isSet = iconName.includes(",");
  
  const prompt = `Create a professional utility icon concept for "${iconName}".
  
  Variant Constraints for this run:
  - lite: minimalist 2px thin outlines, clean and professional, no fill.
  - bold: heavy 5px+ strokes or solid/filled forms, high impact and high contrast.
  - blueprint: technical isometric drafting style, 3D architectural sketch, precise CAD drawing lines.
  
  Current Request Style: ${style}
  
  General Rules:
  - Subject: ${iconName}
  - Color Theme: ${mood ? `Use a palette reflecting the mood "${mood}", using "${color}" as base.` : `Use only the hex color "${color}".`}
  - Viewbox: 0 0 24 24.
  - Use stroke-width="2" for lite, solid paths for bold, or 0.8px technical lines for blueprint.
  - No text, no shadows, no backgrounds.
  - ${isSet ? 'Cohesion: All icons in this set must share the exact same line weight, corner radius, and design language.' : ''}
  - Return ONLY raw <svg>...</svg> code string.`;

  try {
    const contents: any[] = [{
      parts: [{ text: prompt }]
    }];

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: contents,
    });

    const text = response.text || "";
    
    const svgMatch = text.match(/<svg[\s\S]*?<\/svg>/i);
    if (!svgMatch) throw new Error("No SVG block found.");

    let svgCode = svgMatch[0].trim();
    if (!svgCode.includes("xmlns=")) {
      svgCode = svgCode.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    
    return svgCode;
  } catch (error: any) {
    console.error("Gemini API Error details:", error);
    const errorMessage = error?.message || "";
    if (errorMessage.includes("429")) throw new Error("Rate limit exceeded.");
    throw new Error(errorMessage || "An unexpected error occurred during synthesis.");
  }
}
