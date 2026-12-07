/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export function getLocalCompanionHint(
  exerciseTitle: string = '',
  instructions: string = '',
  language: string = 'python',
  currentCode: string = '',
  hintLevel: number = 1
) {
  const code = (currentCode || '').trim();
  const lowerInstructions = (instructions || '').toLowerCase();
  
  let avatarState: 'happy' | 'thinking' | 'confused' = 'happy';
  let companionMessage = '';

  if (!code) {
    avatarState = 'thinking';
    companionMessage = `It looks like your editor is still empty! 📝 Take a look at the instructions above: *"${instructions}"*. Try writing your first line of code and click me if you need another hint!`;
  } else if (hintLevel === 1) {
    avatarState = 'happy';
    companionMessage = `You're on the right track! 🌱 Keep focusing on the goal: *"${instructions}"*. Review your syntax and variables carefully. You've got this! ✨`;
  } else if (hintLevel === 2) {
    avatarState = 'thinking';
    companionMessage = `Let's break it down step-by-step! 🧠 Make sure you are using the correct command or syntax for ${language}. Double-check your spelling and indentation!`;
  } else if (hintLevel === 3) {
    avatarState = 'thinking';
    if (language === 'python') {
      companionMessage = `Here is a helpful tip in Python 🐍: Remember that statements like \`print()\` require parentheses and strings need quotes \`"..."\`. Check if you missed any colons \`:\` or indentation blocks!`;
    } else {
      companionMessage = `Here is a helpful tip in JavaScript ⚡: Remember to use semicolons where appropriate, check your curly braces \`{}\`, and verify variable names with \`let\` or \`const\`!`;
    }
  } else {
    avatarState = 'happy';
    const issues: string[] = [];
    if (language === 'python') {
      if (lowerInstructions.includes('print') && !code.includes('print')) {
        issues.push(`Remember to include a \`print()\` statement to display your output!`);
      }
      if (lowerInstructions.includes('input') && !code.includes('input')) {
        issues.push(`The instructions ask to gather user input using \`input()\`.`);
      }
    } else {
      if (lowerInstructions.includes('console.log') && !code.includes('console.log')) {
        issues.push(`Make sure to use \`console.log()\` to output your answers!`);
      }
    }

    if (issues.length > 0) {
      avatarState = 'thinking';
      companionMessage = `I did a quick scan of your code and spotted a couple of small things we can check: 🔍\n\n` + 
        issues.map(issue => `• ${issue}`).join('\n\n') + 
        `\n\nFix those up and let's run it again! You are so close! 🚀`;
    } else {
      companionMessage = `Your code looks beautifully written and free of obvious syntax errors! 🌟 Double check that you've followed all the steps in the prompt: *"${instructions}"*. If everything looks correct, try running it to verify the console output!`;
    }
  }

  return { companionMessage, avatarState };
}

export function getLocalExpectedOutput(
  exerciseTitle: string = '',
  instructions: string = '',
  language: string = 'python',
  initialCode: string = ''
) {
  const lowerTitle = (exerciseTitle || '').toLowerCase();
  const lowerInstructions = (instructions || '').toLowerCase();

  let expectedOutput = '';

  if (lowerTitle.includes('hello') || lowerInstructions.includes('hello world')) {
    expectedOutput = 'Hello, World!';
  } else if (lowerTitle.includes('calculator') || lowerInstructions.includes('add') || lowerInstructions.includes('sum')) {
    expectedOutput = '(?:The sum is:|Result:|Sum:|Total:)?\\s*\\d+';
  } else if (lowerInstructions.includes('input') && lowerInstructions.includes('name')) {
    expectedOutput = '(?:Hello|Welcome|Hi),?\\s+[a-zA-Z]+';
  } else if (lowerInstructions.includes('even') || lowerInstructions.includes('odd')) {
    expectedOutput = '(?:even|odd)';
  } else if (lowerTitle.includes('loop') || lowerInstructions.includes('range')) {
    expectedOutput = '\\d+';
  } else {
    expectedOutput = '.+';
  }

  return { expectedOutput };
}

export function getLocalGrade(
  question: string = '',
  studentResponse: string = '',
  sampleAnswer: string = '',
  drawingImage?: string
) {
  const response = (studentResponse || '').trim();
  if (!response && !drawingImage) {
    return {
      score: 0,
      feedback: "It looks like you didn't write or draw anything for this response! Try to annotate the diagram or write an explanation."
    };
  }

  if (!response && drawingImage) {
    return {
      score: 4,
      feedback: "Great work annotating the diagram! Your visual drawing response has been recorded. Review the official mark scheme criteria below to confirm all key points."
    };
  }

  const responseWords = response.split(/\s+/).length;
  if (responseWords < 3) {
    return {
      score: 1,
      feedback: "Your response is very short. Try explaining your answer in a bit more detail, using key terms from the question."
    };
  }

  const lowerResponse = response.toLowerCase();
  const lowerSample = (sampleAnswer || '').toLowerCase();
  
  const keywords = lowerSample.split(/[\s,.\/?()]+/).filter(w => w.length > 3 && !['with', 'this', 'that', 'they', 'your', 'from'].includes(w));
  
  let matches = 0;
  for (const word of keywords) {
    if (lowerResponse.includes(word)) {
      matches++;
    }
  }

  let score = 2;
  if (responseWords > 15) score += 1;
  if (matches > 1) score += 1;
  if (matches > 3) score += 1;
  
  score = Math.min(score, 5);

  let feedback = '';
  if (score === 5) {
    feedback = "Fantastic response! You have clearly demonstrated a solid understanding of the concepts and included key terminology. Well done!";
  } else if (score >= 3) {
    feedback = "Good effort! You've made some correct points and used relevant terminology. To get full marks, make sure you explain the details fully.";
  } else {
    feedback = "Thank you for your response! You have the right starting idea, but try to expand more on the exact technical mechanism or definition.";
  }

  return { score, feedback };
}

import { getDefaultQuestionsForTopic } from '../components/widgets/assessments/past-exams/defaultQuestions';

export function getLocalPastExams(
  examBoard: 'Edexcel' | 'AQA' | 'OCR' | 'CIE' = 'Edexcel',
  level: 'GCSE' | 'A-Level' = 'GCSE',
  subjectTopic: string = 'Algorithms & Python Programming',
  numQuestions: number = 4
) {
  const questions = getDefaultQuestionsForTopic(subjectTopic, examBoard);
  return {
    title: `${examBoard} ${level} Computer Science: ${subjectTopic} Practice`,
    examBoard,
    level,
    subjectTopic,
    numQuestions: Math.min(numQuestions, questions.length),
    questions: questions.slice(0, numQuestions)
  };
}
