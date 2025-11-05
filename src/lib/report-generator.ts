import { saveAs } from 'file-saver';

export const generateDocx = async (htmlContent: string, fileName: string) => {
  // Dynamically import the library only on the client-side
  const HTMLtoDOCX = (await import('html-to-docx')).default;
  
  const fileBuffer = await HTMLtoDOCX(htmlContent, undefined, {
    table: { row: { cantSplit: true } },
    footer: true,
    pageNumber: true,
  });

  saveAs(fileBuffer, `${fileName}.docx`);
};
