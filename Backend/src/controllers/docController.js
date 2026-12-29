import Document from "../models/Document.js";
import Chunk from "../models/Chunk.js";
import { extractText } from "../services/parserService.js";
import { chunkText } from "../services/chunkService.js";
import { generateEmbedding } from "../services/vectorService.js";
import { clearTenantCache } from "../services/redisService.js";

// POST api/uploads/documents

export const uploadDocument = async(req , res) => {
    try {
        if(!req.file) return res.status(400).json({ message : "No File uploaded"});

        const {userId , tenantId} = req.user;
        const {originalname , mimetype , buffer} = req.file;

        const doc = await Document.create({
            tenantId,
            uploadedBy : userId,
            fileName : originalname,
            mimeType : mimetype,
            status : "processing"
        })
        try {
            const rawText = await extractText(buffer , mimetype); // Extracting raw text from the pdf.

            const textChunks = chunkText(rawText); // Creating chunks from the raw text.

            const chunkDocs = await Promise.all(     // generate embeddings and prepare Chunk documents
                textChunks.map(async (text) => {
                    const embedding = await generateEmbedding(text);
                    return{
                        tenantId,
                        documentId : doc._id,
                        text,
                        embedding
                    };
                })
            );

            await Chunk.insertMany(chunkDocs);   // inserted all chunk documents in one batch of the model.

            await clearTenantCache(tenantId)

            doc.status = "success";
            await doc.save();

            res.status(201).json({
                message : "Document processed and indexed successfully.",
                document : doc,
                chunksCreated : chunkDocs.length
            });
        } catch (pipelineError) {
            // Mark as failed if extraction fails.
            doc.status = "failed";
            await doc.save();
            throw pipelineError;
        }
    } catch (error) {
        res.status(500).json({
            message : "Failed to process your document.",
            error : error.message
        });
    }
};

// GET /api/documents

export const listDocuments = async(req , res) => {
    try {
        const docs = await Document.find({ tenantId : req.user.tenantId }).sort({
            createdAt : -1
        });
        res.status(200).json({
            documents : docs
        })
    } catch (error) {
        res.status(500).json({ message : "Failed to fetch documents" , error : error.message })
    }
}