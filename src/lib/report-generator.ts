
'use server';

import { saveAs } from 'file-saver';
import HTMLtoDOCX from 'html-to-docx';

export const generateDocx = async (htmlContent: string, fileName: string) => {
  const fileBuffer = await HTMLtoDOCX(htmlContent, undefined, {
    table: { row: { cantSplit: true } },
    footer: true,
    pageNumber: true,
  });

  saveAs(fileBuffer as Blob, `${fileName}.docx`);
};
