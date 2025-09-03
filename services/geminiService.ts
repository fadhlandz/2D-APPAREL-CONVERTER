
import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const PROMPTS = [
  // Option 1: As-is
  `Transform this photo of clothing into a 2D flat vector-style illustration, suitable for a mockup, preserving the original pose. The output must be a PNG with a transparent background. Remove shadows and wrinkles. Ensure the result is clean and sharp. Focus only on the main clothing item.`,
  // Option 2: T-Pose
  `Transform this photo of clothing into a 2D flat vector-style illustration with the arms/sleeves spread out horizontally (in a T-pose), suitable for a mockup. The output must be a PNG with a transparent background. Remove shadows and wrinkles. Ensure the result is clean and sharp. Focus only on the main clothing item.`,
  // Option 3: Folded
  `Transform this photo of clothing into a 2D flat vector-style illustration, shown as if it were neatly folded. The output must be a PNG with a transparent background. Remove shadows and wrinkles. Ensure the result is clean and sharp. Focus only on the main clothing item.`
];

/**
 * Generates a single image variation based on a prompt.
 */
const generateSingleImage = async (base64ImageData: string, mimeType: string, prompt: string): Promise<string> => {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          { inlineData: { data: base64ImageData, mimeType: mimeType } },
          { text: prompt },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);

    if (imagePart && imagePart.inlineData) {
      return imagePart.inlineData.data;
    } else {
      const textPart = response.candidates?.[0]?.content?.parts?.find(part => part.text);
      if (textPart && textPart.text) {
        throw new Error(`API did not return an image. Response: ${textPart.text}`);
      }
      throw new Error("AI failed to generate an image. The response did not contain image data.");
    }
}

/**
 * Calls the Gemini API to edit an image, generating three variations.
 */
export const editImage = async (base64ImageData: string, mimeType: string): Promise<string[]> => {
  try {
    const results: string[] = [];
    for (const prompt of PROMPTS) {
      const result = await generateSingleImage(base64ImageData, mimeType, prompt);
      results.push(result);
    }
    return results;

  } catch (error) {
    console.error("Error calling Gemini API for image editing:", error);
    if (error instanceof Error) {
        if (error.message.toLowerCase().includes('quota')) {
            throw new Error("Quota exceeded. You have reached the daily request limit. Please try again tomorrow.");
        }
        if (error.message.includes('API key not valid')) {
          throw new Error("Invalid API Key. Please check if the API key is configured correctly.");
        }
        throw new Error(`Failed to process image variations: ${error.message}`);
    }
    throw new Error("An unknown error occurred while generating image variations.");
  }
};

/**
 * Upscales an image using the Gemini API.
 * @param base64ImageData The base64 encoded string of the PNG image.
 * @param mimeType The mime type of the image.
 * @returns A promise that resolves to the upscaled image as a base64 string.
 */
export const upscaleImage = async (base64ImageData: string, mimeType: string): Promise<string> => {
  try {
    const prompt = `Upscale this 2D clothing illustration to a much higher resolution (e.g., 4x). Enhance the details and sharpen the lines to ensure it is high-quality and not pixelated when zoomed in. The final output must be a PNG with a transparent background. Do not add, remove, or change any design elements.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          { inlineData: { data: base64ImageData, mimeType: mimeType } },
          { text: prompt },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);

    if (imagePart && imagePart.inlineData) {
      return imagePart.inlineData.data;
    } else {
      const textPart = response.candidates?.[0]?.content?.parts?.find(part => part.text);
      if (textPart && textPart.text) {
        throw new Error(`API did not return an image. Response: ${textPart.text}`);
      }
      throw new Error("AI failed to generate an upscaled image. The response did not contain image data.");
    }
  } catch (error) {
    console.error("Error calling Gemini API for image upscaling:", error);
    if (error instanceof Error) {
        if (error.message.toLowerCase().includes('quota')) {
            throw new Error("Quota exceeded. You have reached the daily request limit. Please try again tomorrow.");
        }
        if (error.message.includes('API key not valid')) {
          throw new Error("Invalid API Key. Please check if the API key is configured correctly.");
        }
        throw new Error(`Failed to upscale image: ${error.message}`);
    }
    throw new Error("An unknown error occurred while upscaling the image.");
  }
};
