import mongoose from "mongoose"

const chunkSchema = new mongoose.Schema({
    tenantId: {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Tenant",
        required : true,
        index : true
    },
    documentId: {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Document",
        required : true,
        index : true
    },
    text: {
        type : String,
        required : true
    },
    embedding: {
        type : [Number],
        required : true
    }
}, {timestamps : true});

const Chunk = mongoose.model("Chunk" , chunkSchema);

export default Chunk;