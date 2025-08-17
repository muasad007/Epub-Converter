import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(
  request: NextRequest,
  { params }: { params: { filename: string } }
) {
  try {
    const { filename } = params;
    
    // Validate filename to prevent directory traversal attacks
    if (!filename || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return NextResponse.json(
        { error: 'Invalid filename' },
        { status: 400 }
      );
    }
    
    // Get the file path
    const tempDir = path.join(process.cwd(), 'temp');
    const filePath = path.join(tempDir, filename);
    
    // Check if the file exists
    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }
    
    // Read the file
    const fileBuffer = fs.readFileSync(filePath);
    
    // Set the appropriate headers for file download
    const headers = new Headers();
    headers.set('Content-Disposition', `attachment; filename=${filename}`);
    headers.set('Content-Type', 'application/epub+zip');
    headers.set('Content-Length', fileBuffer.length.toString());
    
    // Return the file
    return new NextResponse(fileBuffer, {
      status: 200,
      headers,
    });
    
  } catch (error) {
    console.error('Error downloading file:', error);
    return NextResponse.json(
      { error: 'An error occurred while downloading the file' },
      { status: 500 }
    );
  }
}