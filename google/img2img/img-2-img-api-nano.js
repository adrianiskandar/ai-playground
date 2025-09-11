import { GoogleGenAI, Modality } from "@google/genai";
import * as fs from "node:fs";
import * as crypto from "node:crypto";
import * as path from "node:path";

function generateRandomHash() {
  return crypto.randomBytes(8).toString("hex");
}

async function main() {
  // Create images directory if it doesn't exist
  const imagesDir = path.join("google", "img2img");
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

  const imagePath = path.join(imagesDir, "from-chat.jpeg");
  const imageData = fs.readFileSync(imagePath);
  const base64Image = imageData.toString("base64");

  const prompt = [
    {
      inlineData: {
        mimeType: "image/jpeg",
        data: base64Image,
      },
    },
    {
      text: `Use the image as an example to generate an epic and ultra-detailed 16:9 aspect ratio image
        for a video call background.
        The image is a luxury sci-fi office interior. At the top of a large window, centered and in one line,
        is the name 'Adrian Iskandar' in a neon cursive or cool font. The word 'Adrian' is blue neon and 'Iskandar'
        is dark purple neon. A smaller, glowing Apple logo is positioned below the name. In the background,
        a floating computer screen, with a Matrix-like animation is close to the ceiling.
        Just the floating semi transparent screen no laptop or computer should show.
        The office walls have a sense of depth and are decorated with anime and superhero pictures,
        specifically, give me 4 different pictures, don't combine the heroes in the same picture.
        The first picture must be Goku in Ultra Instinct transformation, the second picture shoudl show Ironman,
        the third picture should show Batman, and last picture with the ninja turtles.
        The window provides an ultra-realistic view of a futuristic city with skyscrapers, a jungle, and a waterfall.
        The central area of the room is kept simple and empty to accommodate a person's face during a video call,
        with all the detailed elements placed on the top and sides of the image.`,
    },
  ];

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image-preview",
    contents: prompt,
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.text) {
      console.log(part.text);
    } else if (part.inlineData) {
      const imageData = part.inlineData.data;
      const buffer = Buffer.from(imageData, "base64");
      const randomHash = generateRandomHash();
      const filename = `gemini-image-${randomHash}.png`;
      const filepath = path.join(imagesDir, filename);
      fs.writeFileSync(filepath, buffer);
      console.log(`Image saved as ${filepath}`);
    }
  }
}

main();
