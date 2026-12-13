import { Server } from 'lucide-react';
import type { WidgetDefinition } from '../types';
import ServerAppView from './ServerAppView';
import ServerAppEditor from './ServerAppEditor';

/**
 * Server app: an HTML activity with its own Node.js server (live quizzes, decks pupils follow with a
 * code…). Admins upload the code; ByteShaw's app runner (apps-runner/) runs it in a locked-down process.
 */
export const serverAppWidget: WidgetDefinition = {
  type: 'server_app',
  label: 'Server app (live)',
  description: 'An HTML activity with its own Node.js server: live quizzes and lessons pupils join with a code.',
  category: 'Interactive',
  icon: Server,
  create: () => ({ title: '', content: '', serverAppData: { height: 600 } }),
  View: ServerAppView,
  Editor: ServerAppEditor,
};
