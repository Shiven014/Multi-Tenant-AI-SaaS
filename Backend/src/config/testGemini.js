import dotenv from "dotenv"
import { GoogleGenAI } from "@google/genai"

dotenv.config()

const ai = new GoogleGenAI({apiKey : process.env.GEMINI_API_KEY})

async function test() {
    const response = await ai.models.generateContent({
        model : "gemini-3.5-flash-lite",
        contents : "Explain multi-tenancy in 2 sentences."
    })
    console.log(response.text);
}
test();