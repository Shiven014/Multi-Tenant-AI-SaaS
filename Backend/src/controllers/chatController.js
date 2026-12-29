import mongoose from "mongoose";
import Chunk from "../models/Chunk.js";
import { generateEmbedding } from "../services/vectorService.js";
import { getCachedAnswer, setCachedAnswer } from "../services/redisService.js";
import { GoogleGenAI } from "@google/genai";


// POST api/chat
export const chatWithDocs = async (req , res)=>{
    try {
        const { question } = req.body;
        const { tenantId } = req.user;

        if(!question){
        return res.status(400).json({
            message : "A question is required."
            })
        }

        // 0. Check if the question is cached.
        const cached = await getCachedAnswer(tenantId, question);
            if (cached) {
                return res.status(200).json({ ...cached, cached: true });
            }

        // 1. Convert the user's question to vector embedding.
        const queryEmbedding = await generateEmbedding(question);

        //2. Vector Search in MongoDB strictly filtered by tenantId.
        const relevantChunks = await Chunk.aggregate([
            {
                $vectorSearch: {
                    index: "vector_index",
                    path: "embedding",
                    queryVector: queryEmbedding,
                    numCandidates: 100,
                    limit: 5,
                    filter : {
                        tenantId : new mongoose.Types.ObjectId(tenantId),
                    },
                },
            },
            {
                $project : {
                    _id: 0,
                    text: 1,
                    documentId: 1,
                    score: {$meta: "vectorSearchScore"},
                },
            },
        ]);

        if(relevantChunks.length === 0){
            return res.status(200).json({ 
                answer : "I couldn't find any relevant information in your uploaded documents.",
                sources: [],
            })
        }

        //3. Building context from the top matching chunks.
        const context = relevantChunks
            .map((chunk , i) => `[Chunk ${i + 1}]: ${chunk.text}`)
            .join("\n\n");

        //4. Asking Gemini to answer the retrieved context.
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
        const prompt = `
            You are a helpful AI assistant for a company's internal documents.
            Answer the user's question using ONLY the context provided below.
            If the answer is not in the context, say "I don't have enough information in the uploaded documents to answer that."

            cnotext : ${context}

            Question : ${question}
            Answer: 
        `;

        const response = await ai.models.generateContent({
            model : "gemini-3.5-flash-lite",
            contents : prompt
        });

        const result = {
            answer: response.text,
            sources: relevantChunks
        }

        await setCachedAnswer(tenantId, question, result, 3600);

        res.status(200).json({ ...result, cached: false });

    } catch (error) {
        res.status(500).json({
            message: "Failed to generate answer",
            error: error.message,
        });
    }
};