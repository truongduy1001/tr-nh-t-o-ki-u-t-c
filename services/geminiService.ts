
import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateStyledImage = async (
  base64Image: string,
  mimeType: string,
  style: string
): Promise<string> => {
  const prompt = `Generate a square portrait of the SAME person as in the reference photo. Keep identity, skin tone, and features. Minimal makeup. Background: solid blue. Shoulders-up, neutral expression, studio lighting. Hair: ${style}. No accessories, no hats. Photorealistic. Critically, the generated image MUST be a photorealistic portrait of a human.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image.split(',')[1],
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);

    if (imagePart && imagePart.inlineData) {
      const base64Data = imagePart.inlineData.data;
      const imageMimeType = imagePart.inlineData.mimeType;
      return `data:${imageMimeType};base64,${base64Data}`;
    } else {
      const textResponse = response.text;
      console.error("API did not return an image. Text response:", textResponse);
      throw new Error(`The model did not return an image for style "${style}". It might be due to safety policies or an inability to process the request. Please try a different image or style.`);
    }
  } catch (error) {
    console.error(`Error generating image for style "${style}":`, error);
    throw new Error(`Failed to generate image for "${style}". Please check the console for details.`);
  }
};
