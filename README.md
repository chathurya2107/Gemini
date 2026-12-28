# PastelPages

**Your personal digital notebook, designed for creativity and productivity.**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Storage](https://img.shields.io/badge/Storage-IndexedDB-8B5CF6)

## About

PastelPages is an offline-first digital notebook application that combines the flexibility of traditional notebooks with modern digital editing tools. It allows students, professionals, and creative individuals to create personalized notebooks, organize ideas, take notes, draw illustrations, and visualize information in one workspace.

The application stores notebooks locally in the browser, allowing users to work without relying on a cloud database or an account.

## Features

### Notebook management

- Create, edit, duplicate, and delete notebooks.
- Customize notebook covers with pastel designs, patterns, colors, and images.
- Organize notebooks by subject and search notebook titles and page content.
- Choose A4, A5, or Letter page sizes in portrait or landscape orientation.

### Note-taking and editing

- Rich-text note editing.
- Ruled, blank, grid, dotted, and Cornell paper layouts.
- Customizable paper colors and page numbering.
- Freehand drawing, highlighting, and erasing tools.
- Insert stickers and images into notebook pages.
- Undo and redo editing changes.
- Automatic saving of notebook changes.

### Visual Studio

- Mathematical visualization tools.
- Diagram creation and editing.
- Graph and chart creation using SVG and Recharts.
- Insert visual elements directly into notebook pages.

### Export and backup

- Export notebook content as PDF.
- Print notebook pages.
- Export notebooks as JSON backup files.
- Import previously exported backups.

### User experience

- Pastel-inspired interface with light and dark modes.
- Local notebook persistence using IndexedDB, with a LocalStorage fallback.
- Offline-first data management.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| React 19 | Component-based user interface |
| TypeScript | Type-safe application development |
| Vite | Development server and production build |
| Tailwind CSS 4 | Styling and responsive layouts |
| IndexedDB | Local notebook and settings storage |
| LocalStorage | Fallback storage |
| Recharts | Data visualization |
| jsPDF | PDF generation |
| html-to-image | Rendering HTML content as images |
| Lucide React | Interface icons |
| Motion | UI animations |

## Getting Started

### Prerequisites

- Git
- A recent Node.js LTS release compatible with the project's Vite version (Node.js 22.12+ or newer supported LTS release recommended)
- npm or Bun
- A modern web browser with IndexedDB support

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/chathurya2107/Gemini.git
   cd Gemini
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

   Alternatively, the repository includes a Bun lockfile, so Bun users can run `bun install`.

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open `http://localhost:3000` in your browser.

### Environment Variables

The repository includes an `.env.example` file with configuration placeholders for Google AI Studio:

| Variable | Description |
| --- | --- |
| `GEMINI_API_KEY` | API key intended for Gemini API integrations |
| `APP_URL` | Hosted application URL |

The core notebook functionality is local and does not require a Gemini API key. The presence of the Gemini SDK and environment template does not mean an AI assistant is currently implemented.

Never commit real API keys or secrets. Future AI integrations should keep private API credentials on the server.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server on port 3000 |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type checking without emitting files |
| `npm run clean` | Remove generated build files (requires a shell supporting `rm`) |

## Project Structure

```text
Gemini/
├── public/                 # Public static assets
├── src/
│   ├── assets/             # Notebook cover images and other assets
│   ├── components/
│   │   ├── common/         # Shared UI components
│   │   ├── dashboard/      # Notebook dashboard and creation modal
│   │   ├── editor/         # Notebook editor, canvas, toolbar and pages
│   │   └── visual/         # Math, diagram and chart editors/renderers
│   ├── constants/          # Notebook presets and configuration
│   ├── types/              # Notebook and visual element type definitions
│   ├── utils/
│   │   ├── db.ts           # IndexedDB and fallback storage operations
│   │   ├── exportUtils.ts  # PDF and JSON export utilities
│   │   ├── mathParser.ts   # Mathematical expression parsing
│   │   ├── seedData.ts     # Starter notebook data
│   │   ├── tocUtils.ts     # Table of contents utilities
│   │   └── visualExport.ts # Visual element export utilities
│   ├── App.tsx             # Application state and notebook management
│   ├── index.css           # Global styles
│   └── main.tsx            # Application entry point
├── .env.example            # Environment configuration template
├── bun.lock                # Bun dependency lockfile
├── index.html              # HTML entry point
├── metadata.json           # Application metadata
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
└── vite.config.ts          # Vite configuration
```

## Application Architecture

```mermaid
flowchart TD
    A[React Application] --> B[Notebook Dashboard]
    A --> C[Notebook Editor]
    C --> D[Drawing and Page Tools]
    C --> E[Visual Studio]
    A --> F[Local Storage Utilities]
    F --> G[IndexedDB]
    F -. Fallback .-> H[LocalStorage]
    B --> I[JSON Backup and Import]
    C --> J[PDF Export and Printing]
```

The application manages notebook state through React and persists notebook data using browser storage. Editing tools and visual components operate on the notebook's page data, while export utilities provide portable copies of user content.

## Data Storage and Privacy

Notebooks are stored locally in the browser. No cloud synchronization is currently implemented. Data is specific to the browser profile and application origin, and clearing site data may remove saved notebooks.

Regular JSON backups are recommended to prevent data loss. Offline-first storage does not guarantee that the application can be launched offline after a fresh browser session; dedicated service-worker support is a potential future enhancement.

## Future Enhancements

The following are proposed improvements, not currently implemented features:

- AI-powered note summarization, quizzes, and flashcards.
- Notebook folders and favorites.
- Recycle bin and deleted notebook recovery.
- Notebook version history.
- Handwriting-to-text conversion.
- Optional cloud synchronization across devices.
- Progressive Web App (PWA) installation and offline asset caching.
- Automated unit and integration testing.

## Contributing

Contributions, bug reports, documentation improvements, and feature suggestions are welcome, subject to the repository maintainer's approval.

1. Fork the repository.
2. Clone your fork locally.
3. Create a new branch:

   ```bash
   git checkout -b feature/your-feature-name
   ```

4. Implement your changes and check them:

   ```bash
   npm run lint
   npm run build
   ```

5. Commit and push your changes:

   ```bash
   git add .
   git commit -m "feat: describe your changes"
   git push -u origin feature/your-feature-name
   ```

6. Open a pull request against the original repository's `main` branch with a clear description of your changes and testing performed.

For larger changes, discuss the proposed feature with the maintainer before starting implementation.

## License

A license has not yet been specified in the repository. Contact the repository maintainer for information about reuse and distribution permissions.

---

**PastelPages — Make every page your own.**
