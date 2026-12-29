import { PDFParse } from "pdf-parse";


export const extractText = async (fileBuffer , mimeType) =>{
    if (mimeType === "application/pdf"){
        const uint8Array = new Uint8Array(fileBuffer)
        const parser = new PDFParse(uint8Array);
        const data = await parser.getText()
        await parser.destroy();
        return data.text;
    }
    if(["text/plain" , "text/markdown" , "text/csv"].includes(mimeType)){
        return fileBuffer.toString("utf-8");
    }

    throw new error(`Unsupprted file type ${mimeType}`);

}