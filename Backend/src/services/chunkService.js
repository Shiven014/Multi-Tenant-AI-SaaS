
export const chunkText = (text , chunkSize = 800 , overlap = 150) => {

    const cleanText = text.replace(/\s+/g , " ").trim();

    const chunks = [];

    let start = 0;

    while(start < cleanText.length){
        const end = Math.min(start + chunkSize , cleanText.length );

        const chunk = cleanText.slice(start , end).trim();

        if(chunk.length > 0){
            chunks.push(chunk);
        }
        start += chunkSize - overlap;
    }
    return chunks;
};