
'use server';

import HTMLtoDOCX from 'html-to-docx';

export const generateDocx = async (htmlContent: string) => {
  try {
    const fileBuffer = await HTMLtoDOCX(htmlContent, undefined, {
      table: { row: { cantSplit: true } },
      footer: true,
      pageNumber: true,
    });
    
    // Instead of saving the file on the server, return it as a Base64 string
    if(Buffer.isBuffer(fileBuffer)) {
        return fileBuffer.toString('base64');
    }
    
    return null;

  } catch (error) {
    console.error("Error generating DOCX:", error);
    return null;
  }
};
