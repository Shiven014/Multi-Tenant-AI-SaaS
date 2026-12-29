import mongoose from "mongoose"

const docSchema = new mongoose.Schema({

    tenantId: {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'Tenant',
        required : true,
        index : true
    },
    uploadedBy: {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'User',
        required : true
    },
    fileName: {
        type : String,
        required : true
    },
    mimeType: {
        type : String,
        required : true
    },
    status: {
        type : String,
        enum : ["processing" , "success" , "failed" ],
        default : "processing"
    }
}, {timestamps : true});

const Document = mongoose.model("Document" , docSchema);

export default Document;