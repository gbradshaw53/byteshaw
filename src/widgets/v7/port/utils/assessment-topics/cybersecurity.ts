/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TopicPool } from './types';

export const CYBERSECURITY_POOL: TopicPool = {
  name: "Cybersecurity & Online Safety",
  mcqs: [
    {
      question: "What is the primary mechanism of a Phishing attack?",
      correctOption: "Sending fake emails or messages pretending to be a trustworthy organization to steal credentials",
      distractors: ["Overloading a server with fake web traffic", "Physical theft of hard drives from a server room", "Cracking passwords using brute-force dictionary scripts"],
      explanation: "Phishing uses deceptive communication to trick users into revealing sensitive passwords or financial details."
    },
    {
      question: "What type of malware encrypts victim files and demands a ransom payment to decrypt them?",
      correctOption: "Ransomware",
      distractors: ["Spyware", "Adware", "Trojan"],
      explanation: "Ransomware locks user files using strong encryption and demands payment for the decryption key."
    },
    {
      question: "What does Two-Factor Authentication (2FA) require?",
      correctOption: "Two distinct evidence factors (e.g. password + SMS/Authenticator code)",
      distractors: ["Two different passwords entered consecutively", "Logging in from two different devices simultaneously", "Changing your password twice every month"],
      explanation: "2FA combines something you know (password) with something you have (phone/token) or are (biometric)."
    },
    {
      question: "What is the main function of a network Firewall?",
      correctOption: "Monitors and filters incoming and outgoing network traffic based on security rules",
      distractors: ["Physically cools down overheating server racks", "Backs up files automatically to cloud drives", "Speeds up internet connection throughput"],
      explanation: "Firewalls inspect data packets entering or leaving a network and block unauthorized connections."
    },
    {
      question: "What is Social Engineering in cybersecurity?",
      correctOption: "Manipulating human beings into breaking security procedures or revealing secret information",
      distractors: ["Building social media algorithms to boost engagement", "Writing computer code in team environments", "Designing secure physical office buildings"],
      explanation: "Social engineering targets human psychology rather than technical software bugs."
    }
  ],
  texts: [
    {
      question: "Describe three key indicators that can help a user identify a phishing email.",
      placeholder: "List 3 indicators of phishing...",
      sampleAnswer: "1. Generic greetings (e.g. 'Dear Customer'). 2. Mismatched or suspicious sender domain addresses. 3. Sense of urgent pressure or threat (e.g., 'Account closed in 24 hours'). 4. Suspicious links or unexpected attachments."
    },
    {
      question: "Explain the difference between a Virus and a Worm in terms of malware propagation.",
      placeholder: "Compare virus vs worm...",
      sampleAnswer: "A Virus requires human action or an existing host file to attach to and spread (e.g., opening an infected attachment). A Worm is standalone malware that self-replicates and spreads automatically across computer networks without human interaction."
    }
  ],
  dragDrops: [
    {
      instruction: "Classify these security measures into Technical Controls vs Human / Policy Controls.",
      zones: ["Technical Controls", "Human / Policy Controls"],
      items: [
        { text: "Firewall Packet Filtering", correctZone: "Technical Controls" },
        { text: "Biometric Fingerprint Scanner", correctZone: "Technical Controls" },
        { text: "Staff Anti-Phishing Training", correctZone: "Human / Policy Controls" },
        { text: "Clean Desk & Password Policy", correctZone: "Human / Policy Controls" }
      ]
    },
    {
      instruction: "Sort these into Malware Types vs Social Engineering Techniques.",
      zones: ["Malware Types", "Social Engineering Techniques"],
      zoneExplanations: {
        "Malware Types": "Malicious software that runs on and damages a device.",
        "Social Engineering Techniques": "Tricking a person into giving up information or access."
      },
      items: [
        { text: "Ransomware", correctZone: "Malware Types" },
        { text: "Trojan Horse", correctZone: "Malware Types" },
        { text: "Phishing Email", correctZone: "Social Engineering Techniques" },
        { text: "Shoulder Surfing", correctZone: "Social Engineering Techniques" }
      ]
    }
  ],
  matchers: [
    {
      instruction: "Match each cybersecurity threat to its correct description.",
      pairs: [
        { keyword: "Malware", definition: "Malicious software designed to damage or gain unauthorized access to a system." },
        { keyword: "Brute Force Attack", definition: "Systematically trying every possible password combination until the correct one is found." },
        { keyword: "DDoS Attack", definition: "Flooding a network or website with traffic from multiple botnets to take it offline." },
        { keyword: "Encryption", definition: "Scrambling plain text into unreadable ciphertext using a mathematical key." }
      ]
    },
    {
      instruction: "Match each cybersecurity defence to what it protects against.",
      pairs: [
        { keyword: "Firewall", definition: "Monitors and filters incoming/outgoing network traffic based on security rules." },
        { keyword: "Anti-Malware Software", definition: "Detects, blocks, and removes malicious software from a device." },
        { keyword: "Two-Factor Authentication", definition: "Requires a second proof of identity in addition to a password." },
        { keyword: "Regular Software Updates", definition: "Patches known security vulnerabilities before attackers can exploit them." }
      ]
    }
  ]
};
