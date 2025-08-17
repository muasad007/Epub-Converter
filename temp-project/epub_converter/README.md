# EPUB Converter

A simple web application that allows users to convert various document formats (PDF, DOCX, TXT, HTML) to EPUB format. This project is built with Next.js, TypeScript, and Tailwind CSS.

## Features

- Drag-and-drop file upload interface
- Support for PDF, DOCX, TXT, and HTML file formats
- Server-side file conversion to EPUB format
- Responsive design for mobile and desktop
- Dark mode support
- Error handling and validation

## Prerequisites

Before you begin, ensure you have the following installed:

- Node.js (v18.0.0 or higher)
- npm (v9.0.0 or higher) or yarn

## Installation

1. Clone the repository:

```bash
git clone https://github.com/yourusername/epub-converter.git
cd epub-converter
```

2. Install dependencies:

```bash
npm install
# or
yarn install
```

3. Create a `temp` directory in the project root for file storage:

```bash
mkdir temp
```

## Development

To run the development server:

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

## Building for Production

To build the application for production:

```bash
npm run build
# or
yarn build
```

To start the production server:

```bash
npm run start
# or
yarn start
```

## Project Structure

```
├── public/             # Static assets
├── src/                # Source code
│   ├── app/            # Next.js App Router
│   │   ├── api/        # API routes
│   │   │   ├── convert/       # File conversion endpoint
│   │   │   └── download/      # File download endpoint
│   │   ├── globals.css  # Global styles
│   │   ├── layout.tsx   # Root layout
│   │   └── page.tsx     # Home page component
├── temp/               # Temporary file storage
├── .gitignore         # Git ignore file
├── next.config.ts     # Next.js configuration
├── package.json       # Project dependencies
├── README.md          # Project documentation
└── tsconfig.json      # TypeScript configuration
```

## Implementation Details

### File Upload

The application uses `react-dropzone` for handling file uploads. It supports drag-and-drop functionality and validates file types before uploading.

### Conversion Process

The conversion process is handled server-side using API routes. The current implementation is a simulation that creates a dummy EPUB file. In a production environment, you would integrate with a library like `epub-gen` to perform actual file conversion.

### File Download

Converted files are stored temporarily in the `temp` directory and can be downloaded by the user. The application uses `file-saver` to handle the client-side download process.

## Future Enhancements

- Implement actual file conversion using `epub-gen` or similar libraries
- Add user authentication for secure file handling
- Implement file compression for larger documents
- Add support for batch conversion of multiple files
- Integrate with cloud storage services for file persistence

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- [Next.js](https://nextjs.org/) - The React framework used
- [Tailwind CSS](https://tailwindcss.com/) - For styling
- [React Dropzone](https://react-dropzone.js.org/) - For file upload functionality
- [File Saver](https://github.com/eligrey/FileSaver.js) - For client-side file downloads
