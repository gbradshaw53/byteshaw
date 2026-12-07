/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BalloonQuestion {
  id: string;
  category: 'office' | 'files' | 'security';
  level: number; // 1 to 5
  topic: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  points: number;
}

export const BALLOON_QUESTIONS: BalloonQuestion[] = [
  // LEVEL 1: Office Suite Basics (Word, Excel, PowerPoint)
  {
    id: 'off-1',
    category: 'office',
    level: 1,
    topic: 'Word Processing',
    question: 'Which software application is best suited for writing an essay, formal letter, or school report?',
    options: ['Microsoft Word / Google Docs', 'Microsoft Excel / Google Sheets', 'Microsoft Access', 'Windows Calculator'],
    correctAnswer: 0,
    explanation: 'Word processors (like Word and Docs) are designed for formatting, editing, and producing text documents.',
    points: 100
  },
  {
    id: 'off-2',
    category: 'office',
    level: 1,
    topic: 'Spreadsheets',
    question: 'In a spreadsheet, what mathematical symbol must every formula begin with?',
    options: ['=', '+', '#', '$'],
    correctAnswer: 0,
    explanation: 'In Excel and Google Sheets, every formula or calculation must start with an equals sign (=), e.g. =SUM(A1:A5).',
    points: 100
  },
  {
    id: 'off-3',
    category: 'office',
    level: 1,
    topic: 'Spreadsheets',
    question: 'What is the intersection of a column and a row in a spreadsheet called?',
    options: ['A Cell', 'A Box', 'A Sector', 'A Pivot'],
    correctAnswer: 0,
    explanation: 'A cell is identified by its column letter and row number, such as B4 or C12.',
    points: 100
  },
  {
    id: 'off-4',
    category: 'office',
    level: 1,
    topic: 'Presentations',
    question: 'Which software is designed for creating slideshows with bullet points, transitions, and audio-visual media?',
    options: ['PowerPoint / Google Slides', 'Microsoft Paint', 'Notepad', 'Excel'],
    correctAnswer: 0,
    explanation: 'Presentation software like PowerPoint and Slides allows users to build visual slideshows for audiences.',
    points: 100
  },
  {
    id: 'off-5',
    category: 'office',
    level: 1,
    topic: 'Formatting',
    question: 'Which keyboard shortcut is universally used to copy highlighted text to the clipboard?',
    options: ['Ctrl + C (Cmd + C on Mac)', 'Ctrl + V', 'Ctrl + Z', 'Ctrl + S'],
    correctAnswer: 0,
    explanation: 'Ctrl + C copies the selected item, while Ctrl + V pastes it.',
    points: 100
  },
  {
    id: 'off-6',
    category: 'office',
    level: 1,
    topic: 'Formatting',
    question: 'Which keyboard shortcut instantly undoes your last mistake in an office program?',
    options: ['Ctrl + Z (Cmd + Z)', 'Ctrl + U', 'Ctrl + Y', 'Ctrl + P'],
    correctAnswer: 0,
    explanation: 'Ctrl + Z is the universal shortcut to Undo an accidental deletion or change.',
    points: 100
  },

  // LEVEL 2: File Formats & Organization
  {
    id: 'file-1',
    category: 'files',
    level: 2,
    topic: 'File Extensions',
    question: 'What is the default file extension for a modern Microsoft Word document?',
    options: ['.docx', '.xlsx', '.pptx', '.mp3'],
    correctAnswer: 0,
    explanation: '.docx stands for Office Open XML Document, used by Microsoft Word.',
    points: 150
  },
  {
    id: 'file-2',
    category: 'files',
    level: 2,
    topic: 'File Extensions',
    question: 'Which file extension represents an image file format known for high compression and wide compatibility on the web?',
    options: ['.jpg / .png', '.exe', '.docx', '.csv'],
    correctAnswer: 0,
    explanation: '.jpg (JPEG) and .png (Portable Network Graphics) are standard raster image formats.',
    points: 150
  },
  {
    id: 'file-3',
    category: 'files',
    level: 2,
    topic: 'File Organization',
    question: 'Why is it important to organize files into named subfolders rather than saving everything on the Desktop?',
    options: [
      'It makes finding files faster and prevents accidental overwrites or clutter',
      'It makes the computer run out of memory',
      'It deletes older versions automatically',
      'It makes files take up double the storage space'
    ],
    correctAnswer: 0,
    explanation: 'A hierarchical folder structure (e.g. School > Year 7 > Computing > Unit 1) keeps work organized and accessible.',
    points: 150
  },
  {
    id: 'file-4',
    category: 'files',
    level: 2,
    topic: 'File Sizes',
    question: 'Put these storage units in ascending order (smallest to largest):',
    options: [
      'Byte → Kilobyte (KB) → Megabyte (MB) → Gigabyte (GB) → Terabyte (TB)',
      'Megabyte → Kilobyte → Gigabyte → Terabyte → Byte',
      'Gigabyte → Megabyte → Terabyte → Kilobyte → Byte',
      'Byte → Gigabyte → Megabyte → Kilobyte → Terabyte'
    ],
    correctAnswer: 0,
    explanation: '1 KB ≈ 1,000 Bytes, 1 MB ≈ 1,000 KB, 1 GB ≈ 1,000 MB, 1 TB ≈ 1,000 GB.',
    points: 150
  },
  {
    id: 'file-5',
    category: 'files',
    level: 2,
    topic: 'File Extensions',
    question: 'What type of file is represented by the extension .pdf?',
    options: [
      'Portable Document Format (viewable on any device without changing layout)',
      'Python Data File',
      'PowerPoint Design Format',
      'Pixel Digital Font'
    ],
    correctAnswer: 0,
    explanation: 'PDF files preserve document fonts, images, and exact layouts across any operating system or printer.',
    points: 150
  },
  {
    id: 'file-6',
    category: 'files',
    level: 2,
    topic: 'File Management',
    question: 'Which character is NOT allowed in Windows file names because it is reserved for system directory paths?',
    options: ['/', 'a', '-', '_'],
    correctAnswer: 0,
    explanation: 'Slashes (/ and \\) are reserved separators in file path directory structures.',
    points: 150
  },

  // LEVEL 3: Cloud Storage & Collaboration
  {
    id: 'cld-1',
    category: 'files',
    level: 3,
    topic: 'Cloud Storage',
    question: 'What is "Cloud Storage" (such as OneDrive, Google Drive, or iCloud)?',
    options: [
      'Saving files on secure remote internet servers so you can access them anywhere',
      'Saving files directly onto the school monitor screen',
      'Storing files in temporary RAM memory that vanishes when you shut down',
      'A physical USB stick kept inside a drawer'
    ],
    correctAnswer: 0,
    explanation: 'Cloud storage keeps your files on remote data centers accessible via the internet.',
    points: 200
  },
  {
    id: 'cld-2',
    category: 'office',
    level: 3,
    topic: 'Real-Time Collaboration',
    question: 'What is a major advantage of real-time collaborative editing in modern office web apps?',
    options: [
      'Multiple teammates can edit the exact same document simultaneously without emailing attachments',
      'It prevents other people from ever seeing your document',
      'It deletes all previous versions so you cannot restore mistakes',
      'It requires you to save a separate file for every single sentence'
    ],
    correctAnswer: 0,
    explanation: 'Live co-authoring shows cursors and edits in real-time, eliminating messy email attachment versions.',
    points: 200
  },
  {
    id: 'cld-3',
    category: 'files',
    level: 3,
    topic: 'Backup Strategy',
    question: 'What is the recommended "3-2-1" backup rule for important data?',
    options: [
      'Keep 3 copies of your data on 2 different media types, with 1 copy stored offsite/cloud',
      'Save the file 3 times on 1 USB stick over 2 minutes',
      'Only keep files for 3 weeks before deleting them',
      'Share the file with 3 friends using 2 passwords'
    ],
    correctAnswer: 0,
    explanation: 'The 3-2-1 backup rule ensures maximum resilience against hardware failures, fires, and ransomware.',
    points: 200
  },
  {
    id: 'cld-4',
    category: 'office',
    level: 3,
    topic: 'Version History',
    question: 'If a classmate accidentally deletes an entire paragraph from a shared group presentation, how can you fix it?',
    options: [
      'Open Version History / Revision History and restore the previous saved timestamp',
      'Start the entire project from scratch',
      'Turn the monitor off and on again',
      'Email the school technician to buy a new laptop'
    ],
    correctAnswer: 0,
    explanation: 'Cloud apps track every edit in Version History so you can review and restore any previous version.',
    points: 200
  },

  // LEVEL 4: Cyber Security & Passwords
  {
    id: 'sec-1',
    category: 'security',
    level: 4,
    topic: 'Strong Passwords',
    question: 'Which of the following is the STRONGEST password example?',
    options: [
      'Tr@in#Purple!9278 (16 characters, mix of uppercase, lowercase, numbers, symbols)',
      'password123',
      'HarryPotter',
      '12345678'
    ],
    correctAnswer: 0,
    explanation: 'Strong passwords are long (12+ characters), use passphrases with mixed symbols/numbers, and avoid dictionary words or personal names.',
    points: 250
  },
  {
    id: 'sec-2',
    category: 'security',
    level: 4,
    topic: 'Phishing',
    question: 'You receive an urgent email saying: "Your gaming account will be deleted in 10 minutes unless you click this link and type your password!" What is this an example of?',
    options: [
      'A Phishing scam attempt to steal your credentials',
      'A genuine message from customer support',
      'An automatic Windows system upgrade',
      'A free bonus gift'
    ],
    correctAnswer: 0,
    explanation: 'Phishing emails use artificial urgency, threats, or prizes to trick you into entering credentials on fake websites.',
    points: 250
  },
  {
    id: 'sec-3',
    category: 'security',
    level: 4,
    topic: 'Two-Factor Authentication',
    question: 'What is Two-Factor Authentication (2FA / MFA)?',
    options: [
      'A security process requiring two independent pieces of evidence (e.g. password + phone code)',
      'Typing your password twice in uppercase',
      'Having two different accounts on the same computer',
      'A virus that infects two computers at once'
    ],
    correctAnswer: 0,
    explanation: '2FA stops hackers from logging in even if they know your password, because they lack the physical second factor.',
    points: 250
  },
  {
    id: 'sec-4',
    category: 'security',
    level: 4,
    topic: 'Malware & Ransomware',
    question: 'What is Ransomware?',
    options: [
      'Malicious software that encrypts/locks your files and demands payment to unlock them',
      'A software that makes your internet download faster',
      'A type of wireless router',
      'A spreadsheet formula for calculating school grades'
    ],
    correctAnswer: 0,
    explanation: 'Ransomware holds user files hostage using strong encryption until a ransom is paid.',
    points: 250
  },
  {
    id: 'sec-5',
    category: 'security',
    level: 4,
    topic: 'School Network Rules',
    question: 'Why should you always lock your computer screen (Windows Key + L) when leaving your school desk?',
    options: [
      'To prevent anyone else from accessing your work, sending messages as you, or viewing private data',
      'To make the computer cool down',
      'To turn off the classroom lights',
      'To save printer paper'
    ],
    correctAnswer: 0,
    explanation: 'Locking your terminal prevents unauthorized access or impersonation while you are away.',
    points: 250
  },

  // LEVEL 5: Master Cyber Threat Challenge
  {
    id: 'boss-1',
    category: 'security',
    level: 5,
    topic: 'Social Engineering',
    question: 'A stranger calls you pretending to be the school IT technician and asks for your login password to "fix a server glitch". What should you do?',
    options: [
      'Never give your password to anyone, hang up, and immediately inform your teacher',
      'Give them your password so they can fix the server quickly',
      'Give them your friend’s password instead',
      'Post your password on a public forum'
    ],
    correctAnswer: 0,
    explanation: 'Legitimate IT staff will NEVER ask for your password. This is a classic social engineering pretexting attack.',
    points: 300
  },
  {
    id: 'boss-2',
    category: 'files',
    level: 5,
    topic: 'Executable Risk',
    question: 'You download a game named "RobloxFreeCoins.docx.exe". Why is this file dangerous?',
    options: [
      'It has a disguised executable extension (.exe) that can run malicious code on your computer',
      'Because Word documents cannot open on Tuesdays',
      'Because it will take up too much cloud storage',
      'It is not dangerous at all'
    ],
    correctAnswer: 0,
    explanation: 'Attackers use double extensions (e.g. .docx.exe) to trick users into running dangerous executable (.exe) malware.',
    points: 300
  },
  {
    id: 'boss-3',
    category: 'security',
    level: 5,
    topic: 'HTTPS & Encryption',
    question: 'What does the padlock icon and "HTTPS" in your web browser address bar signify?',
    options: [
      'The data transmitted between your browser and the website is securely encrypted in transit',
      'The website is 100% free of all advertisements',
      'You are browsing in offline airplane mode',
      'The website is owned by the government'
    ],
    correctAnswer: 0,
    explanation: 'HTTPS encrypts communication using TLS/SSL, preventing attackers on public Wi-Fi from eavesdropping on passwords.',
    points: 300
  },
  {
    id: 'boss-4',
    category: 'office',
    level: 5,
    topic: 'Spreadsheet Logic',
    question: 'In Excel, what result does the formula `=AVERAGE(10, 20, 30)` return?',
    options: ['20', '60', '30', '10'],
    correctAnswer: 0,
    explanation: '(10 + 20 + 30) / 3 = 60 / 3 = 20.',
    points: 300
  }
];
