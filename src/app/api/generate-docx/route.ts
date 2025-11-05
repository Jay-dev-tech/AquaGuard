import { NextResponse } from 'next/server';
import HTMLtoDOCX from 'html-to-docx';

export async function POST(request: Request) {
  try {
    const { htmlContent } = await request.json();

    if (!htmlContent) {
      return new NextResponse('Missing HTML content', { status: 400 });
    }

    const fileBuffer = await HTMLtoDOCX(htmlContent, undefined, {
      table: { row: { cantSplit: true } },
      footer: true,
      pageNumber: true,
    });

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': 'attachment; filename="report.docx"',
      },
    });
  } catch (error) {
    console.error('Error generating DOCX:', error);
    return new NextResponse('Error generating document', { status: 500 });
  }
}
