import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import { pipeline } from 'stream/promises';

// Maximum file size (5MB)
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// Supported file types
const SUPPORTED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/html'
];

// Supported file extensions
const SUPPORTED_EXTENSIONS = ['.pdf', '.docx', '.txt', '.html'];

export async function POST(request: NextRequest) {
  try {
    // Check if the request is multipart/form-data
    const contentType = request.headers.get('content-type') || '';
    if (!contentType.includes('multipart/form-data')) {
      return NextResponse.json(
        { error: 'Request must be multipart/form-data' },
        { status: 400 }
      );
    }

    // Get the form data
    const formData = await request.formData();
    const file = formData.get('file') as File;

    // Validate file existence
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File size exceeds the maximum limit of ${MAX_FILE_SIZE / (1024 * 1024)}MB` },
        { status: 400 }
      );
    }

    // Validate file type
    const fileType = file.type;
    const fileName = file.name;
    const fileExtension = path.extname(fileName).toLowerCase();
    
    if (!SUPPORTED_TYPES.includes(fileType) && !SUPPORTED_EXTENSIONS.includes(fileExtension)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Please upload PDF, DOCX, TXT, or HTML files.' },
        { status: 400 }
      );
    }

    // Create temp directory if it doesn't exist
    const tempDir = path.join(process.cwd(), 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    // Generate a unique filename for the uploaded file
    const uniqueId = Date.now().toString();
    const originalFilePath = path.join(tempDir, `${uniqueId}_${fileName}`);
    
    // Save the uploaded file
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(originalFilePath, fileBuffer);

    // Generate a unique filename for the converted EPUB file
    const epubFileName = `${path.basename(fileName, fileExtension)}_${uniqueId}.epub`;
    const epubFilePath = path.join(tempDir, epubFileName);

    // In a real implementation, we would convert the file to EPUB here
    // For this MVP, we'll create a dummy EPUB file
    const dummyEpubContent = `This is a simulated EPUB file converted from ${fileName}`;
    fs.writeFileSync(epubFilePath, dummyEpubContent);

    // Clean up the original file
    fs.unlinkSync(originalFilePath);

    // Return the filename of the converted file
    return NextResponse.json({ filename: epubFileName });

  } catch (error) {
    console.error('Error processing file:', error);
    return NextResponse.json(
      { error: 'An error occurred while processing the file' },
      { status: 500 }
    );
  }
}