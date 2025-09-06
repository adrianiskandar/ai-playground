import { GoogleGenAI, Modality } from "@google/genai";
import * as fs from "node:fs";
import * as crypto from "node:crypto";
import * as path from "node:path";

function generateRandomHash() {
  return crypto.randomBytes(8).toString("hex");
}

async function main() {
  // Create images directory if it doesn't exist
  const imagesDir = path.join("google", "images");
  if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
  }

  // Get API key from environment variable
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  if (!GEMINI_API_KEY) {
    console.error("Error: GEMINI_API_KEY environment variable is not set.");
    console.error(
      "Please get your API key from https://aistudio.google.com/apikey",
    );
    console.error(
      'Then set it with: export GEMINI_API_KEY="your-api-key-here"',
    );
    return;
  }

  const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

  const prompt = `Generate an image I can use as my background image for my webex, or other online meetings.
    I want it to be epic, I want it to have my name in a neon light at the top of the window that says 'Adrian Iskandar',
    my name should be written in cursive style or a cool font, Adrian in blue and Iskandar in dark purple,
    also the apple logo bellow my name, smaller but visible and glowing as well, it must look like a real office but epic!
    must be a Luxury interior in sci-fi building, a computer screen in the back with some animation like the matrix,
    floating close to the ceiling but below my name and apple logo.
    An ultra detailed office room, with some anime pictures and heroes hanging on the walls on both sides,
    like goku with white hair ultra instinct tranformation, ironman, batman
    and another one with Sung Jingwoo, the protagonist of solo leveling.
    Also add a window with an ultra-realistic view of a futuristic city with some sky scrappers and jungle and a waterfall.
    my name and apple logo should be at the center top of the window floating `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image-preview",
    contents: prompt,
    generationConfig: {
      aspectRatio: "16:9",
      numberOfImages: 1,
      // sampleImageSize: "2K",
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.text) {
      console.log(part.text);
    } else if (part.inlineData) {
      const imageData = part.inlineData.data;
      const buffer = Buffer.from(imageData, "base64");
      const randomHash = generateRandomHash();
      const filename = `gemini-image-${randomHash}.png`;
      const filepath = path.join("google", "images", filename);
      fs.writeFileSync(filepath, buffer);
      console.log(`Image saved as ${filepath}`);
    }
  }
}

main();
