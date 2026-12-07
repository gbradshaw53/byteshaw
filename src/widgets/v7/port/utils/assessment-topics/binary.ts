/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BINARY_REGISTER_DIAGRAM_SVG } from '../diagramAssets';
import { TopicPool } from './types';

export const BINARY_POOL: TopicPool = {
  name: "Binary & Data Representation",
  mcqs: [
    {
      question: "What is the decimal equivalent of the 8-bit binary number 00001010?",
      imageUrl: BINARY_REGISTER_DIAGRAM_SVG,
      correctOption: "10",
      distractors: ["12", "8", "16"],
      explanation: "Binary 00001010 = 8 + 2 = 10."
    },
    {
      question: "How many bits make up a single Nibble?",
      correctOption: "4 bits",
      distractors: ["8 bits", "2 bits", "16 bits"],
      explanation: "A nibble is half a byte, consisting of 4 bits."
    },
    {
      question: "What is the hexadecimal representation of the decimal number 15?",
      correctOption: "F",
      distractors: ["E", "10", "FF"],
      explanation: "Hexadecimal uses digits 0-9 and letters A-F, where F represents 15."
    },
    {
      question: "Which compression method preserves 100% of the original file data when uncompressed?",
      correctOption: "Lossless Compression",
      distractors: ["Lossy Compression", "ZIP Destruction", "Sampling Compression"],
      explanation: "Lossless compression reduces file size without throwing away any data."
    },
    {
      question: "What happens to a binary number when you perform a logical left shift by 1 position?",
      correctOption: "The number is multiplied by 2",
      distractors: ["The number is divided by 2", "The number is increased by 1", "The number stays the same"],
      explanation: "Shifting binary digits one place to the left doubles the represented value."
    },
    {
      question: "How many unique characters can standard 7-bit ASCII represent?",
      correctOption: "128 characters",
      distractors: ["256 characters", "64 characters", "1024 characters"],
      explanation: "2 raised to the power of 7 equals 128 unique character codes."
    },
    {
      question: "What does 'sampling rate' refer to in digital sound recording?",
      correctOption: "The number of audio samples taken per second",
      distractors: ["The loudness of the recorded audio signal", "The total storage capacity of the sound file", "The speed of light in optical cables"],
      explanation: "Sampling rate is measured in Hertz (Hz) and measures samples taken per second."
    },
    {
      question: "Which term describes the number of bits allocated to store each pixel's color in a bitmap image?",
      correctOption: "Color Depth",
      distractors: ["Resolution", "Sample Rate", "Aspect Ratio"],
      explanation: "Color depth (bit depth) determines the number of distinct colors a pixel can display."
    }
  ],
  texts: [
    {
      question: "Convert the decimal number 45 into an 8-bit binary number, showing your working.",
      placeholder: "Show place values (128, 64, 32, 16, 8, 4, 2, 1) and calculation...",
      sampleAnswer: "Place values: 128=0, 64=0, 32=1 (remainder 13), 16=0, 8=1 (remainder 5), 4=1 (remainder 1), 2=0, 1=1. Result: 00101101."
    },
    {
      question: "Explain why computers use binary (1s and 0s) internally rather than decimal numbers.",
      placeholder: "Discuss electronic transistors and voltage states...",
      sampleAnswer: "Computers consist of millions of microscopic electronic transistors that act as switches. It is reliable and cheap to distinguish between two physical states (ON/OFF or High/Low Voltage), which naturally map to binary 1 and 0."
    },
    {
      question: "Compare Lossy and Lossless compression. State one suitable file type for each and justify your choice.",
      placeholder: "Compare lossless vs lossy compression...",
      sampleAnswer: "Lossy compression removes non-essential data to drastically reduce file size (ideal for MP3 audio or JPEG photos where human eyes/ears won't notice minor quality loss). Lossless keeps all original data intact (ideal for text files, executable code, or PNG graphics where losing data breaks the file)."
    }
  ],
  dragDrops: [
    {
      instruction: "Classify these computer storage units into smaller vs larger than 1 Megabyte (MB).",
      zones: ["Smaller than 1 MB", "1 MB or Larger"],
      items: [
        { text: "500 Kilobytes (KB)", correctZone: "Smaller than 1 MB" },
        { text: "8,000 Bits", correctZone: "Smaller than 1 MB" },
        { text: "2 Gigabytes (GB)", correctZone: "1 MB or Larger" },
        { text: "1 Terabyte (TB)", correctZone: "1 MB or Larger" }
      ]
    },
    {
      instruction: "Sort these compression examples into Lossy vs Lossless.",
      zones: ["Lossy Compression", "Lossless Compression"],
      zoneExplanations: {
        "Lossy Compression": "Permanently discards some data to shrink file size further.",
        "Lossless Compression": "Shrinks file size while keeping all original data intact."
      },
      items: [
        { text: "MP3 Audio File", correctZone: "Lossy Compression" },
        { text: "JPEG Photo", correctZone: "Lossy Compression" },
        { text: "PNG Image", correctZone: "Lossless Compression" },
        { text: "ZIP Archive", correctZone: "Lossless Compression" }
      ]
    }
  ],
  matchers: [
    {
      instruction: "Match each data representation term to its correct definition.",
      pairs: [
        { keyword: "Bit", definition: "The smallest unit of data in computing, representing 0 or 1." },
        { keyword: "Byte", definition: "A group of 8 bits used to store a single character." },
        { keyword: "Unicode", definition: "A character encoding standard supporting thousands of international symbols." },
        { keyword: "Pixel", definition: "The smallest individual picture element in a raster image grid." }
      ]
    },
    {
      instruction: "Match each binary/data term to its correct definition.",
      pairs: [
        { keyword: "Denary", definition: "The standard base-10 number system used in everyday counting." },
        { keyword: "Hexadecimal", definition: "A base-16 number system often used as shorthand for binary values." },
        { keyword: "Overflow", definition: "An error occurring when a calculation produces a result too large to store." },
        { keyword: "ASCII", definition: "A character encoding standard representing English letters, digits, and symbols." }
      ]
    }
  ]
};
