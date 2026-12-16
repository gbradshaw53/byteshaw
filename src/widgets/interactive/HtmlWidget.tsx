import { FileCode2 } from 'lucide-react';
import type { WidgetDefinition } from '../types';
import HtmlViewer from './html/HtmlViewer';
import HtmlEditor from './html/HtmlEditor';

const STARTER = `<!doctype html>
<html>
<head>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h2>My activity</h2>
  <button id="go">Click me</button>
  <p id="out"></p>
  <script src="script.js"></script>
</body>
</html>
`;

const STARTER_CSS = `body {
  font-family: system-ui, sans-serif;
  padding: 16px;
}
button {
  padding: 8px 16px;
  border-radius: 8px;
}
`;

const STARTER_JS = `document.getElementById('go').addEventListener('click', () => {
  document.getElementById('out').textContent = 'Hello from ByteShaw!';
});
`;

/**
 * HTML page (CompshawV7's HTML App widget): a page with its own CSS,
 * JavaScript and pictures, edited in a code editor with a live preview.
 */
export const htmlWidget: WidgetDefinition = {
  type: 'html',
  label: 'HTML page',
  description: 'Upload or paste an HTML file (slides, tick sheets, worksheets, interactive activities), with a code editor and live preview.',
  category: 'Interactive',
  icon: FileCode2,
  create: () => ({
    title: '',
    content: '',
    htmlAppData: { html: STARTER, height: 260 },
    codeFiles: { 'style.css': STARTER_CSS, 'script.js': STARTER_JS },
  }),
  View: HtmlViewer,
  Editor: HtmlEditor,
  editorReplacesView: true,
};
