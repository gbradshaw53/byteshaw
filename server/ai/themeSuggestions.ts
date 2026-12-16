/** School theme strands for a lesson or unit: Gemini's paragraphs, or V7's built-in ones (copied from CompshawV7). */
import { generateJson } from './vertex';

export interface ThemePoint {
  label: string;
  description: string;
}

export interface ThemeMapping {
  point: string;
  rationale: string;
}

export function cleanPoints(raw: unknown): ThemePoint[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((p): p is { label: unknown; description?: unknown } => !!p && typeof p === 'object' && typeof (p as any).label === 'string')
    .map((p) => ({ label: (p.label as string).trim(), description: typeof p.description === 'string' ? p.description.trim() : '' }))
    .filter((p) => p.label.length > 0);
}

// Topic-aware action matrix for generating rich, multi-sentence pedagogical paragraph rationales
const TOPIC_ACTION_BANK: {
  keywords: string[];
  strandActions: Record<string, string>;
}[] = [
  {
    keywords: ['computational thinking', 'algorithm', 'decompose', 'decomposition', 'abstraction', 'flowchart', 'pseudocode', 'trace', 'sort', 'search'],
    strandActions: {
      collaboration: 'Students conduct paired trace-table reviews and structured algorithm walkthroughs. By alternating between analytical and validation roles, learners interrogate logic steps, explain control flow to their partner, and collaboratively isolate edge cases.',
      aspiration: 'Students tackle complex algorithmic optimisation challenges that extend beyond baseline specifications. They evaluate the time and space complexity of sorting routines, benchmarking performance trade-offs to develop university and industry-level analytical thinking.',
      'outward looking': 'Students evaluate the wider ethical, societal, and economic implications of automated algorithms. They examine how algorithmic bias influences credit scoring, judicial recommendations, and content feeds, reflecting critically on the civic responsibility of software designers.',
      global: 'Learners investigate how international algorithmic standards and open-source data structures underpin global communications. They explore cross-border digital equity and the impact of automated systems across diverse cultures and economies.',
      communication: 'Students articulate step-by-step logic through standardised pseudocode and formal flowchart conventions. They practice defending their algorithmic decisions verbally and in writing, translating abstract mathematical models into clear technical documentation.',
      oracy: 'Learners participate in structured technical dry-runs, narrating the execution of variables and loop conditions aloud to peers. This verbalisation clarifies complex control flow and cultivates rigorous precision in computer science vocabulary.',
      resilience: 'Students develop persistent debugging habits through iterative dry-running and trace validation. When logic errors or infinite loops occur, learners systematically track state changes across iterations rather than resorting to guesswork.',
      'problem solving': 'Students decompose multifaceted problems into modular sub-tasks, applying abstraction to strip away non-essential information. They synthesise bespoke search and sort strategies to structure efficient, verifiable computational solutions.',
      'critical thinking': 'Learners critically appraise the efficiency and suitability of linear versus binary searching and merge versus bubble sorting. They justify their algorithmic choices based on dataset constraints and memory footprint.',
      creativity: 'Students design novel problem-solving representations, transforming real-world scenarios into custom flowcharts and interactive pseudocode games. They experiment with alternative algorithmic pathways to discover elegant, unconventional solutions.',
      curiosity: 'Students investigate the underlying mathematical mechanisms powering everyday technologies, from pathfinding algorithms in navigation apps to recommendation engines, driving independent inquiry into advanced computing concepts.',
      independence: 'Learners independently formulate and execute step-by-step algorithmic strategies. They utilise self-scaffolding resources, syntax guides, and dry-run sheets to verify solutions autonomously without immediate teacher intervention.',
    },
  },
  {
    keywords: ['architecture', 'cpu', 'von neumann', 'hardware', 'system', 'registers', 'cache', 'alu', 'fde', 'fetch', 'memory', 'ram', 'rom'],
    strandActions: {
      collaboration: 'Students collaboratively simulate and roleplay the CPU fetch-decode-execute cycle. Working in small groups acting as the Control Unit, ALU, and Registers, they trace the physical movement of data along system buses to build shared conceptual models.',
      aspiration: 'Students investigate advanced microarchitecture concepts, exploring superscalar pipelines, multicore cache coherence, and instruction-level parallelism. They compare historical Von Neumann bottlenecks with modern GPU and TPU accelerator designs.',
      'outward looking': 'Students analyse the global environmental costs and ethical considerations of hardware manufacturing, semiconductor supply chains, and electronic waste disposal. They assess energy efficiency in modern datacentres and explore sustainable chip design.',
      global: 'Learners explore the international geopolitics of semiconductor fabrication, rare-earth mineral extraction, and global chip shortages. They examine how international hardware standards facilitate seamless worldwide computing interoperability.',
      communication: 'Students present the precise functional roles of registers, buses, and execution units using rigorous engineering terminology. They create annotated system architecture diagrams to communicate hardware workflows clearly.',
      oracy: 'Learners engage in structured debates evaluating performance trade-offs, such as increasing clock speed versus expanding cache levels or adding physical cores, articulating nuanced technical justifications to their peers.',
      resilience: 'Students persevere through low-level machine state tracing, accurately mapping program counter increments, memory address register fetches, and accumulator updates across multiple clock cycles without skipping details.',
      'problem solving': 'Students diagnose hardware bottlenecks within simulated computer systems, calculating optimal RAM, cache, and storage configurations to satisfy demanding enterprise workloads and constraints.',
      'critical thinking': 'Learners critically evaluate the performance metrics of contrasting computer architectures, dissecting manufacturer specifications to distinguish between raw clock frequency and true instruction throughput.',
      creativity: 'Students architect custom computer configurations tailored to specialised edge cases, designing balanced embedded systems that optimise for power consumption, form factor, and thermal thresholds.',
      curiosity: 'Learners investigate cutting-edge computing paradigms, researching quantum qubits, neuromorphic silicon, and optical interconnects to understand how future hardware will transcend classical physical limits.',
      independence: 'Students conduct autonomous investigations into memory hierarchies and secondary storage technologies, producing comparative technical reports grounded in self-directed research.',
    },
  },
  {
    keywords: ['python', 'programming', 'code', 'coding', 'variable', 'iteration', 'loop', 'selection', 'function', 'subroutine', 'array', 'list'],
    strandActions: {
      collaboration: 'Students practice structured pair programming, rotating between the driver and navigator roles to author clean, modular code. They conduct peer code reviews, providing actionable feedback on code structure, readability, and naming conventions.',
      aspiration: 'Students push beyond basic procedural syntax to implement modular software architectures with robust exception handling and comprehensive input validation, aligning their programming style with professional software development standards.',
      'outward looking': 'Students develop software solutions that address real-world community and environmental needs. They explore how open-source software and digital accessibility principles ensure inclusive technological solutions for diverse users.',
      global: 'Learners examine open-source collaboration across international software repositories. They discuss how global development standards, version control, and universal character encodings allow software to serve international audiences.',
      communication: 'Students write self-documenting code accompanied by meaningful variable identifiers and concise docstrings. They present their program structures to the class, explaining how parameters and return values flow between subroutines.',
      oracy: 'Learners conduct live code explanations, walking classmates through complex nested iterations and conditional branches to justify their algorithmic implementation and logic design choices.',
      resilience: 'Students build resilience by diagnosing runtime and logic exceptions through systematic debugging. They use breakpoints, variable inspection, and iterative testing to isolate faults calmly rather than rewriting code from scratch.',
      'problem solving': 'Students decompose complex software specifications into modular subroutines, designing robust data pipelines utilising lists, dictionaries, and structured control flow to solve multifaceted programming challenges.',
      'critical thinking': 'Learners evaluate multiple coding implementations for the same problem, refactoring code to optimise for clarity, maintainability, and computational efficiency while eliminating redundancy.',
      creativity: 'Students express creative flair by architecting original interactive applications and simulations, designing bespoke user interfaces, logic branches, and customised features that showcase personal ingenuity.',
      curiosity: 'Students explore advanced language features and external libraries beyond the core syllabus, experimenting with data science packages and automation scripts to expand their software engineering horizon.',
      independence: 'Learners autonomously translate algorithmic requirements into functional Python scripts, relying on language documentation and debugging stack traces to troubleshoot issues independently.',
    },
  },
  {
    keywords: ['network', 'security', 'cyber', 'threat', 'malware', 'phishing', 'firewall', 'encryption', 'protocol', 'tcp', 'ip', 'dns', 'topology'],
    strandActions: {
      collaboration: 'Students collaborate in red-team/blue-team network security simulations, working together to model attack vectors and coordinate multi-layered defence strategies across simulated enterprise topologies.',
      aspiration: 'Students investigate enterprise-grade cybersecurity frameworks, analysing penetration testing methodologies, public-key cryptographic handshakes, and zero-trust network architectures used in high-security industries.',
      'outward looking': 'Students examine the societal impact of state-sponsored cyber warfare, data breaches, and privacy legislation like GDPR. They reflect on the critical role of digital security in safeguarding democratic infrastructure.',
      global: 'Learners explore the worldwide architecture of the internet, analysing how global undersea cables, decentralised DNS routing, and standardised TCP/IP protocols facilitate reliable transnational communication.',
      communication: 'Students draft professional security advisory reports and incident response playbooks, translating complex threat analyses into clear, actionable guidance for non-technical stakeholders.',
      oracy: 'Learners debate the balance between state surveillance for national security and individual rights to end-to-end encryption, articulating well-reasoned arguments grounded in legal and technical principles.',
      resilience: 'Students trace multi-hop packet routing and troubleshoot simulated transmission errors, methodically examining each layer of the TCP/IP stack to identify connectivity failures.',
      'problem solving': 'Students audit vulnerable network configurations, engineering comprehensive security solutions that combine firewalls, VLAN segmentation, and multi-factor authentication to neutralise potential exploits.',
      'critical thinking': 'Learners critically evaluate competing encryption algorithms and authentication protocols, assessing vulnerability trade-offs between computational overhead and cryptographic strength.',
      creativity: 'Students design resilient, fault-tolerant network topologies, creating innovative hybrid star-mesh configurations that balance cost, throughput, and failover capabilities for complex physical environments.',
      curiosity: 'Students research emerging cyber threats, quantum decryption risks, and post-quantum cryptographic standards, exploring how security engineers stay ahead of evolving attack methodologies.',
      independence: 'Learners conduct autonomous vulnerability assessments of simulated networks, documenting security postures and implementing remediation steps independently.',
    },
  },
  {
    keywords: ['data', 'binary', 'hex', 'hexadecimal', 'ascii', 'unicode', 'compression', 'image', 'sound', 'logic gate', 'truth table'],
    strandActions: {
      collaboration: 'Students work in pairs to verify complex Boolean logic circuits and binary arithmetic calculations, cross-checking truth table states and logic gate combinations through structured peer collaboration.',
      aspiration: 'Students master advanced data representation concepts, analysing floating-point representations, lossless Run-Length Encoding vs Huffman coding trees, and multi-byte character mapping at an advanced academic level.',
      'outward looking': 'Students explore how universal character sets like Unicode enable global digital inclusion, bridging linguistic divides and preserving cultural heritage in the digital sphere across every spoken language.',
      global: 'Learners investigate international standards for multimedia encoding and global data transmission, exploring how optimised compression algorithms make digital media accessible in regions with limited network bandwidth.',
      communication: 'Students produce explanatory diagrams illustrating digital sampling rates, bit depths, and colour palettes, clearly communicating how continuous analogue phenomena are quantised into discrete binary states.',
      oracy: 'Learners explain the mathematical logic of two’s complement arithmetic and Boolean logic equivalence aloud, using precise technical vocabulary to justify intermediate calculation steps.',
      resilience: 'Students persevere through lengthy multi-step number base conversions and truth table derivations, developing meticulous attention to detail to ensure zero calculation errors.',
      'problem solving': 'Students calculate exact storage savings and transmission rates across competing compression formats, determining the optimal balance between perceptual fidelity and bandwidth utilisation.',
      'critical thinking': 'Learners critically evaluate the trade-offs between lossless and lossy compression across various media types, assessing when data discarding is imperceptible versus when absolute fidelity is required.',
      creativity: 'Students design custom pixel-art assets to experimentally model how metadata, colour depth, and resolution interact, discovering creative aesthetic possibilities within technical binary constraints.',
      curiosity: 'Students investigate how binary abstractions represent complex modern virtual environments, from 3D shaders to neural network weights, inspiring deeper curiosity into data representation.',
      independence: 'Learners work through rigorous self-checking binary arithmetic and logic gate problems, utilising systematic checking algorithms to validate their own solutions independently.',
    },
  },
  {
    keywords: ['ethics', 'impact', 'ai', 'artificial intelligence', 'law', 'legislation', 'environment', 'privacy', 'copyright', 'gdpr'],
    strandActions: {
      collaboration: 'Students participate in structured parliamentary-style debates on ethical dilemmas in artificial intelligence, collaborating in teams to formulate balanced policy proposals on automated decision-making and digital rights.',
      aspiration: 'Students formulate ethical governance frameworks for future autonomous technologies, applying philosophical principles and emerging global AI regulations to address complex technological challenges.',
      'outward looking': 'Students critically examine the societal consequences of automated surveillance, biometric tracking, and data harvesting, developing a heightened civic consciousness regarding technology’s role in society.',
      global: 'Learners explore how disparate legal systems handle cybercrime and intellectual property across borders, investigating the global challenges of enforcing digital legislation on multinational platforms.',
      communication: 'Students author structured essays and policy memos evaluating compliance with the Data Protection Act, Computer Misuse Act, and Copyright Designs and Patents Act using persuasive, evidence-based prose.',
      oracy: 'Learners engage in high-level oral discourse regarding algorithmic bias in employment screening and criminal justice, articulating multifaceted perspectives with maturity and technical nuance.',
      resilience: 'Students navigate nuanced moral and legal grey areas where technology outpaces existing legislation, learning to construct well-supported arguments even in the absence of simple binary answers.',
      'problem solving': 'Students analyse enterprise privacy policies and system architectures to engineer technical solutions that protect user privacy by design while preserving product functionality.',
      'critical thinking': 'Learners deconstruct algorithmic fairness and training data provenance, critically assessing how historical biases become embedded in predictive machine learning models.',
      creativity: 'Students envision innovative technological solutions designed specifically to address UN Sustainable Development Goals, designing ethical systems that promote social and environmental progress.',
      curiosity: 'Students explore philosophical questions surrounding machine consciousness, artificial general intelligence, and the future relationship between humans and autonomous systems.',
      independence: 'Learners conduct self-directed investigations into landmark legal cases involving digital copyright and computer misuse, synthesising independent conclusions supported by case law.',
    },
  },
];

// Fallback strand rationales when topic is broad/unmatched
const GENERIC_STRAND_ACTIONS: Record<string, string> = {
  collaboration: 'Students engage in structured paired problem solving and constructive peer reviews, communicating their reasoning clearly and collaboratively refining their computational solutions.',
  aspiration: 'Students tackle higher-order extension challenges that extend beyond foundational expectations, cultivating advanced technical proficiency and striving for academic excellence in computer science.',
  'outward looking': 'Students connect classroom concepts to real-world industry practices and wider societal impacts, examining how computational tools transform modern communities and industries.',
  global: 'Students explore international perspectives and global technological developments, considering the worldwide implications of interconnected systems and digital innovation.',
  communication: 'Students articulate technical concepts using precise, subject-specific vocabulary, writing clear documentation and explaining technical processes effectively in both oral and written formats.',
  oracy: 'Students participate in active classroom dialogue and structured technical discussions, justifying their design choices and explaining complex concepts clearly to their peers.',
  resilience: 'Students demonstrate persistence and emotional resilience during iterative problem solving, systematically diagnosing faults and refining their work when encountering unexpected challenges.',
  'problem solving': 'Students apply computational thinking methodologies to decompose complex problems, designing structured, logical steps to arrive at effective and verifiable solutions.',
  'critical thinking': 'Students critically evaluate competing approaches and technical trade-offs, making evidence-based decisions to optimise performance, usability, and reliability.',
  creativity: 'Students design innovative, bespoke solutions to open-ended challenges, experimenting with original ideas and expressing personal creativity through technology.',
  curiosity: 'Students pursue independent inquiry into the underlying mechanisms of technology, asking probing questions to understand how computational systems operate behind the scenes.',
  independence: 'Students take ownership of their learning journey, utilising scaffolds, documentation, and systematic testing strategies to make autonomous progress on complex tasks.',
};

function resolveStrandAction(strandLabel: string, combinedText: string): string {
  const normStrand = strandLabel.toLowerCase().trim();
  const text = combinedText.toLowerCase();

  // 1. Check if any topic bank matches the lesson text
  for (const topic of TOPIC_ACTION_BANK) {
    const isTopicMatch = topic.keywords.some((kw) => text.includes(kw));
    if (isTopicMatch) {
      // Find matching strand key
      for (const [sKey, action] of Object.entries(topic.strandActions)) {
        if (normStrand.includes(sKey) || sKey.includes(normStrand)) {
          return action;
        }
      }
    }
  }

  // 2. Generic strand matching
  for (const [sKey, action] of Object.entries(GENERIC_STRAND_ACTIONS)) {
    if (normStrand.includes(sKey) || sKey.includes(normStrand)) {
      return action;
    }
  }

  // 3. Fallback to clean description or punchy synthesis
  return `Students actively apply and cultivate ${strandLabel.toLowerCase()} through hands-on practical inquiry, technical discussions, and rigorous problem-solving exercises tailored to this topic.`;
}

/**
 * Offline / Fallback theme-mapping generator:
 * Always produces sensible, comprehensive pedagogical paragraph rationales for the school's strands.
 */
export function getLocalThemeMappingSuggestions(title: string, context: string, points: ThemePoint[]): ThemeMapping[] {
  if (points.length === 0) return [];
  const combinedText = `${title} ${context}`.toLowerCase();
  const searchWords = Array.from(new Set(combinedText.split(/\W+/).filter((w) => w.length > 2)));

  const scored = points.map((p) => {
    const pointWords = `${p.label} ${p.description}`.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
    const overlap = pointWords.filter((pw) => searchWords.some((sw) => pw.includes(sw) || sw.includes(pw))).length;
    return { p, overlap };
  });

  const matching = scored.filter((s) => s.overlap > 0).sort((a, b) => b.overlap - a.overlap);
  const selected = matching.length > 0 ? matching.slice(0, Math.min(3, matching.length)) : scored.slice(0, Math.min(3, scored.length));

  return selected.map(({ p }) => ({
    point: p.label,
    rationale: resolveStrandAction(p.label, combinedText),
  }));
}

/** Gemini's 1–3 strands, each with a classroom paragraph. Throws if the AI doesn't answer. */
export async function aiThemeMappings(title: string, context: string, themeName: string, points: ThemePoint[]): Promise<ThemeMapping[]> {
    const pointsList = points.map((p) => `- "${p.label}"${p.description ? `: ${p.description}` : ''}`).join('\n');

    const systemInstruction = `You are an expert UK Secondary School Computer Science teacher mapping a lesson or unit to your school's "${themeName}" character/curriculum strands.
The school's strands are:
${pointsList}

Task:
1. Select 1 to 3 strands that best match this Computer Science lesson or unit.
2. For each selected strand, write a rich, high-quality pedagogical paragraph (2 to 4 sentences, roughly 40-70 words) explaining specifically HOW students engage with this theme in the classroom.
3. Detail the concrete student actions, practical exercises, discussions, or technical analysis students conduct, and how this develops deep subject mastery and lifelong habits of mind.
4. If the parent topic already has school themes listed under "Whole Topic Themes", prioritise and explain how this lesson specifically realises and builds upon those overarching themes.
5. NEVER use superficial template phrases like "Strand practiced in title tasks", "Active engagement in tasks", or "Students learn about X".

Examples of excellent pedagogical paragraph rationales:
- Collaboration: "Students conduct paired trace-table reviews and structured algorithm walkthroughs. By alternating between driver and validator roles, learners interrogate logic steps, explain control flow to their partner, and collaboratively isolate tricky edge cases."
- Aspiration: "Students tackle complex algorithmic optimisation challenges that extend beyond baseline specifications. They evaluate the time and space complexity of sorting routines, benchmarking performance trade-offs to develop university-level analytical thinking."
- Outward Looking: "Students evaluate the wider ethical, societal, and environmental implications of datacentres and automated algorithms. They examine how algorithmic bias and hardware manufacturing impact modern communities, reflecting critically on the civic responsibility of computer scientists."
- Resilience: "Students develop persistent debugging habits through iterative dry-running and trace validation. When logic errors or syntax faults occur, learners systematically track state changes across iterations rather than resorting to trial-and-error guesswork."
- Problem Solving: "Students decompose multifaceted specifications into modular subroutines, applying abstraction to filter non-essential details. They synthesise bespoke algorithms and structured pseudocode to build efficient, verifiable computational solutions."

You MUST respond with a valid JSON object ONLY, no markdown code fences.
JSON Schema: { "mappings": [{ "point": "string (must match one of the given strand names)", "rationale": "string (a rich 2-4 sentence pedagogical paragraph explaining the classroom activities and learning impact)" }] }`;

    const userMessage = `Lesson / Unit Title: "${title}"\nTopic & Lesson Context:\n"${context}"\n\nSelect the best 1-3 ${themeName} strands for this lesson, and provide a rich 2-4 sentence paragraph explanation for each:`;

    const result = await generateJson<{ mappings?: unknown }>(systemInstruction, userMessage, 20000);
    const pointLabelMap = new Map<string, string>();
    points.forEach((p) => {
      pointLabelMap.set(p.label.toLowerCase().trim(), p.label);
    });

    const mappings: ThemeMapping[] = Array.isArray(result.mappings)
      ? result.mappings
          .map((m: { point?: unknown; rationale?: unknown } | null) => {
            if (!m || typeof m.point !== 'string') return null;
            const key = m.point.toLowerCase().trim();
            const canonicalLabel =
              pointLabelMap.get(key) ||
              points.find(
                (p) =>
                  p.label.toLowerCase().includes(key) ||
                  key.includes(p.label.toLowerCase())
              )?.label;
            if (!canonicalLabel) return null;
            return {
              point: canonicalLabel,
              rationale:
                typeof m.rationale === 'string' && m.rationale.trim() && !m.rationale.toLowerCase().includes('practiced in')
                  ? m.rationale.trim()
                  : resolveStrandAction(canonicalLabel, `${title} ${context}`),
            };
          })
          .filter((m): m is ThemeMapping => m !== null)
      : [];

    return mappings;
}
