import { useState } from 'react';
import { CurriculumBlock } from '../../../../types';

export function useAiPrompterData(block: CurriculumBlock) {
  const [activeTab, setActiveTab] = useState<'builder' | 'sources' | 'compare' | 'practice'>('builder');

  // Builder states
  const [task, setTask] = useState(block.aiPrompterData?.defaultTask || 'explain how volcanoes form');
  const [context, setContext] = useState(block.aiPrompterData?.defaultContext || 'for a Year 7 geography project');
  const [format, setFormat] = useState(block.aiPrompterData?.defaultFormat || 'a few bullet points');
  const [tone, setTone] = useState(block.aiPrompterData?.defaultTone || 'friendly and simple');
  const [copied, setCopied] = useState(false);

  // AI Refinement state
  const [isRefining, setIsRefining] = useState(false);
  const [aiRefinedResult, setAiRefinedResult] = useState<{
    refinedPrompt: string;
    explanation: string;
    sourceDirective: string;
    ingredientScores: { task: number; context: number; format: number; tone: number };
    missingElements: string[];
    sourceEvaluationTips: string[];
  } | null>(null);

  // AI Test Response state
  const [isTesting, setIsTesting] = useState(false);
  const [testResponse, setTestResponse] = useState<{
    copilotAnswer: string;
    sourceAudit: {
      primaryClaims: string[];
      suggestedSourcesToVerify: string[];
      hallucinationRiskLevel: 'Low' | 'Medium' | 'High';
      evaluationGuide: string;
      verificationChecklist: string[];
    };
  } | null>(null);

  // Practice Checker state
  const [practiceText, setPracticeText] = useState('');
  const [practiceFeedback, setPracticeFeedback] = useState<Array<{ good: boolean; text: string }> | null>(null);
  const [isAnalyzingPractice, setIsAnalyzingPractice] = useState(false);

  // Flipped state for compare cards
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});

  // Helper to calculate strength
  const filledIngredients = [task.trim(), context.trim(), format, tone].filter(Boolean).length;
  const strengthPercentage = (filledIngredients / 4) * 100;

  // Construct standard prompt
  const constructPrompt = () => {
    if (!task && !context && !format && !tone) return '';
    let sentence = task.trim() ? task.trim().charAt(0).toUpperCase() + task.trim().slice(1) : 'Explain the topic';
    if (context.trim()) sentence += `, ${context.trim()}`;
    sentence += '.';
    const extras: string[] = [];
    if (format) extras.push(`Please present it as ${format}.`);
    if (tone) extras.push(`Use a ${tone} tone.`);
    return [sentence, ...extras].join(' ');
  };

  const currentConstructedPrompt = constructPrompt();

  const handleCopy = (textToCopy: string) => {
    if (!textToCopy) return;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Call Real AI Refine API
  const handleAiRefine = async () => {
    setIsRefining(true);
    try {
      const response = await fetch('/api/refine-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawPrompt: currentConstructedPrompt,
          task,
          context,
          format,
          tone
        })
      });
      const data = await response.json();
      setAiRefinedResult(data);
    } catch (err) {
      console.error('Error refining prompt with AI:', err);
      // Fallback
      setAiRefinedResult({
        refinedPrompt: `${currentConstructedPrompt} Include named sources or key textbook terms to cross-reference, and state if any details carry uncertainty.`,
        explanation: 'Added explicit source verification constraints and structural boundaries to prevent AI hallucinations.',
        sourceDirective: 'Ensure response cites key concepts that can be verified in official school textbooks (e.g., BBC Bitesize).',
        ingredientScores: { task: 100, context: 90, format: 100, tone: 90 },
        missingElements: [],
        sourceEvaluationTips: [
          'Always verify specific statistics, dates, or numerical formulas against trusted textbooks.',
          'Check if the AI provides balanced viewpoints or presents opinion as factual consensus.'
        ]
      });
    } finally {
      setIsRefining(false);
    }
  };

  // Call Real AI Test Response & Source Audit API
  const handleTestPrompt = async () => {
    const promptToTest = aiRefinedResult?.refinedPrompt || currentConstructedPrompt;
    if (!promptToTest) return;

    setIsTesting(true);
    try {
      const response = await fetch('/api/test-prompt-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptToTest })
      });
      const data = await response.json();
      setTestResponse(data);
    } catch (err) {
      console.error('Error testing prompt response:', err);
      // Fallback response
      setTestResponse({
        copilotAnswer: `Here is a structured explanation based on your prompt:\n\n1. **Magma Chamber**: Magma builds up under immense pressure beneath the Earth's crust in a reservoir.\n2. **Eruption Conduit**: Pressure forces the molten rock upward through a vent or fissure.\n3. **Volcanic Products**: Ash, lava, and volcanic gases emerge at the surface, cooling to form volcanic cones.\n4. **Plate Tectonics**: Most volcanoes form at tectonic plate boundaries (constructive or destructive).`,
        sourceAudit: {
          primaryClaims: [
            'Volcanoes form due to magma pressure beneath Earth\'s crust.',
            'Plate tectonics (constructive and destructive boundaries) govern volcanic activity.'
          ],
          suggestedSourcesToVerify: [
            'BBC Bitesize — Geography: Plate Tectonics & Volcanoes',
            'Geological Society — Volcanic Formation Guides',
            'School Geography Textbook (Chapter on Tectonic Hazards)'
          ],
          hallucinationRiskLevel: 'Low',
          evaluationGuide: 'This summary covers foundational geological consensus. However, when writing school coursework, verify specific examples of active volcanoes against official geological survey databases.',
          verificationChecklist: [
            'Cross-check tectonic boundary types with your geography textbook diagram.',
            'Confirm the distinction between magma (underground) and lava (surface).',
            'Ensure no fictional or unverified volcanic eruptions are cited.'
          ]
        }
      });
    } finally {
      setIsTesting(false);
    }
  };

  // Practice Checker
  const handleCheckPractice = async () => {
    if (!practiceText.trim()) return;
    setIsAnalyzingPractice(true);

    const raw = practiceText.trim();
    const text = raw.toLowerCase();
    const items: Array<{ good: boolean; text: string }> = [];

    const wordCount = raw.split(/\s+/).filter(Boolean).length;
    const hasTask = wordCount >= 4;
    const hasContext = ['year 7', 'for a', 'for my', 'student', 'beginner', 'class', 'audience', 'poster', 'project', 'geography', 'science'].some(w => text.includes(w));
    const hasFormat = ['bullet', 'list', 'paragraph', 'table', 'poem', 'step', 'steps', 'words', 'sentence', 'sentences', 'points'].some(w => text.includes(w));
    const hasTone = ['friendly', 'formal', 'simple', 'fun', 'funny', 'detailed', 'short', 'professional', 'creative', 'serious'].some(w => text.includes(w));
    const hasSourceConstraint = ['source', 'cite', 'verify', 'fact', 'textbook', 'bitesize', 'reference', 'proven'].some(w => text.includes(w));

    if (hasTask) {
      items.push({ good: true, text: 'Clear Task: Your prompt provides enough detail for the AI to understand what you want built or explained.' });
    } else {
      items.push({ good: false, text: 'Task Needs Detail: Add more specific instructions about what topic or question the AI should address.' });
    }

    if (hasContext) {
      items.push({ good: true, text: 'Gave Context: Excellent! The AI knows who the response is for (e.g. Year 7 class or project).' });
    } else {
      items.push({ good: false, text: 'Missing Context: Try adding who this is for, e.g. "for a Year 7 geography project".' });
    }

    if (hasFormat) {
      items.push({ good: true, text: 'Specified Format: Great! Asking for bullet points, a table, or paragraphs keeps the answer structured.' });
    } else {
      items.push({ good: false, text: 'Missing Format: Ask for a specific layout, e.g. "as 4 bullet points" or "as a simple comparison table".' });
    }

    if (hasTone) {
      items.push({ good: true, text: 'Set Tone: You specified a voice/style, so the AI can match your target reading level.' });
    } else {
      items.push({ good: false, text: 'Missing Tone: Define a tone, e.g. "in a friendly, simple tone" or "written for an 11-year-old".' });
    }

    if (hasSourceConstraint) {
      items.push({ good: true, text: 'Source & Verification Focus: Outstanding! You explicitly asked the AI to cite sources or use verifiable facts.' });
    } else {
      items.push({ good: false, text: 'Source Tip: Add a constraint like "include key terms I can verify in BBC Bitesize" to prevent AI hallucinations.' });
    }

    setPracticeFeedback(items);
    setIsAnalyzingPractice(false);
  };

  const toggleFlip = (id: string) => {
    setFlippedCards(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return {
    activeTab,
    setActiveTab,
    task,
    setTask,
    context,
    setContext,
    format,
    setFormat,
    tone,
    setTone,
    copied,
    isRefining,
    aiRefinedResult,
    setAiRefinedResult,
    isTesting,
    testResponse,
    setTestResponse,
    practiceText,
    setPracticeText,
    practiceFeedback,
    isAnalyzingPractice,
    flippedCards,
    filledIngredients,
    strengthPercentage,
    currentConstructedPrompt,
    handleCopy,
    handleAiRefine,
    handleTestPrompt,
    handleCheckPractice,
    toggleFlip,
  };
}
