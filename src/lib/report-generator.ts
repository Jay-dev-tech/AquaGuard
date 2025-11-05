
// @ts-ignore
import HTMLtoDOCX from 'html-to-docx';
import { saveAs } from 'file-saver';

export const generateDocx = async (htmlContent: string, fileName: string) => {
  const fileBuffer = await HTMLtoDOCX(htmlContent, undefined, {
    table: { row: { cantSplit: true } },
    footer: true,
    pageNumber: true,
  });

  saveAs(fileBuffer, `${fileName}.docx`);
};
