/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TopicPool } from './types';

export const PYTHON_POOL: TopicPool = {
  name: "Python Programming",
  mcqs: [
    {
      question: "Which built-in Python function converts a string or float into an integer?",
      correctOption: "int()",
      distractors: ["str()", "float()", "parseInteger()"],
      explanation: "int() converts numerical strings or floating-point numbers to integers by truncating decimals."
    },
    {
      question: "What is the output of type([1, 2, 3]) in Python?",
      correctOption: "<class 'list'>",
      distractors: ["<class 'array'>", "<class 'tuple'>", "<class 'dictionary'>"],
      explanation: "Square brackets [] in Python denote a list object."
    },
    {
      question: "Which of the following is a mutable data structure in Python?",
      correctOption: "List",
      distractors: ["Tuple", "String", "Integer"],
      explanation: "Lists are mutable, meaning their elements can be changed, added, or removed after creation."
    },
    {
      question: "What does the len() function return when passed a string?",
      correctOption: "The total number of characters in the string",
      distractors: ["The memory address of the string", "The number of words separated by spaces", "The byte size of the variable"],
      explanation: "len() counts all characters in a sequence, including whitespace and punctuation."
    },
    {
      question: "Which keyword is used to define a custom function in Python?",
      correctOption: "def",
      distractors: ["function", "func", "define"],
      explanation: "In Python, 'def' is the reserved keyword used to start a function header."
    },
    {
      question: "What is the result of 10 // 3 in Python floor division?",
      correctOption: "3",
      distractors: ["3.333", "1", "3.0"],
      explanation: "The // operator performs floor division, rounding down to the nearest integer."
    },
    {
      question: "Which operator is used for exponentiation (power) in Python?",
      correctOption: "**",
      distractors: ["^", "^^", "exp()"],
      explanation: "In Python, 2 ** 3 calculates 2 raised to the power of 3 (8)."
    },
    {
      question: "How do you append the item 'apple' to a list named fruits?",
      correctOption: "fruits.append('apple')",
      distractors: ["fruits.add('apple')", "fruits.push('apple')", "fruits.insertEnd('apple')"],
      explanation: "append() adds a single element to the end of an existing list."
    },
    {
      question: "Which statement is used to exit early from a loop in Python?",
      correctOption: "break",
      distractors: ["exit", "stop", "continue"],
      explanation: "The 'break' statement terminates the current loop execution immediately."
    },
    {
      question: "What does the strip() method do when called on a string variable?",
      correctOption: "Removes leading and trailing whitespace",
      distractors: ["Deletes all vowels from the string", "Converts the string to lowercase", "Splits the string into a list"],
      explanation: "strip() removes spaces, tabs, and newlines from the beginning and end of a string."
    },
    {
      question: "Which python keyword is used for conditional checks after an 'if' statement?",
      correctOption: "elif",
      distractors: ["else if", "elseif", "case"],
      explanation: "In Python, 'elif' is short for 'else if' and handles additional conditional branches."
    },
    {
      question: "Which data type in Python stores key-value pairs inside curly braces?",
      correctOption: "Dictionary (dict)",
      distractors: ["Set", "List", "Tuple"],
      explanation: "Dictionaries map unique keys to values using syntax like {'key': 'value'}."
    }
  ],
  texts: [
    {
      question: "Explain the difference between a 'for' loop and a 'while' loop in Python. Provide a clear situation where you would choose one over the other.",
      placeholder: "Write your comparison here...",
      sampleAnswer: "A 'for' loop iterates a fixed number of times over a sequence (e.g., list or range), whereas a 'while' loop continues as long as a boolean condition remains True. Use 'for' when the number of iterations is known, and 'while' when waiting for an unknown event (like user input)."
    },
    {
      question: "What is variable scope in Python? Describe the difference between a local variable and a global variable.",
      placeholder: "Explain local vs global scope...",
      sampleAnswer: "Variable scope determines where in the program a variable can be accessed. A local variable is created inside a function and exists only within that function, while a global variable is defined outside functions and can be read throughout the file."
    },
    {
      question: "Describe what a Python syntax error is, compared to a logical error. Give one example of each.",
      placeholder: "Compare syntax errors and logic errors...",
      sampleAnswer: "A syntax error occurs when code violates Python's grammatical rules (e.g., missing colon after an 'if' statement) and prevents execution. A logical error runs without crashing but produces incorrect results (e.g., using '+' instead of '*' when calculating area)."
    },
    {
      question: "How do parameters and arguments work in Python functions? Explain why using functions makes code cleaner and more reusable.",
      placeholder: "Explain functions, parameters, and code modularity...",
      sampleAnswer: "Parameters are placeholder variables listed in a function definition, while arguments are the actual values passed in during a call. Functions eliminate code duplication, improve readability, and allow modular testing."
    },
    {
      question: "Write out the step-by-step logic to read a list of student marks and calculate their average score in Python.",
      placeholder: "Detail the algorithm steps...",
      sampleAnswer: "1. Sum all marks in the list using sum() or a loop. 2. Get the number of marks using len(). 3. Divide total sum by count. 4. Store and print the calculated average."
    }
  ],
  dragDrops: [
    {
      instruction: "Classify these Python data types into Mutable (can be modified) or Immutable (cannot be modified after creation).",
      zones: ["Mutable Types", "Immutable Types"],
      items: [
        { text: "List [1, 2, 3]", codeSnippet: "numbers = [1, 2, 3]\nnumbers.append(4)", correctZone: "Mutable Types" },
        { text: "Dictionary {'a': 1}", codeSnippet: "user = {'name': 'Alice'}\nuser['age'] = 14", correctZone: "Mutable Types" },
        { text: "Tuple (1, 2, 3)", codeSnippet: "coords = (10, 20)\n# tuple immutable", correctZone: "Immutable Types" },
        { text: "String 'Hello'", codeSnippet: "greeting = 'Hello'\n# string immutable", correctZone: "Immutable Types" }
      ]
    },
    {
      instruction: "Sort these code snippets into 'Valid Python Syntax' and 'Syntax Errors'.",
      zones: ["Valid Python Syntax", "Syntax Errors"],
      items: [
        { text: "if x > 5:", codeSnippet: "if score >= 50:\n  print('Pass!')", correctZone: "Valid Python Syntax" },
        { text: "print('Hello World')", codeSnippet: "print('Hello World')", correctZone: "Valid Python Syntax" },
        { text: "if x > 5", codeSnippet: "if x > 5\n  # Missing colon error!", correctZone: "Syntax Errors" },
        { text: "def myfunc()", codeSnippet: "def myfunc()\n  # Missing colon error!", correctZone: "Syntax Errors" }
      ]
    }
  ],
  matchers: [
    {
      instruction: "Match each Python term to its correct definition.",
      pairs: [
        { keyword: "Variable", definition: "A named location in memory used to store data that can change." },
        { keyword: "Boolean", definition: "A data type that evaluates to either True or False." },
        { keyword: "Indentation", definition: "Spaces at the start of a line used to define code blocks in Python." },
        { keyword: "Parameter", definition: "A variable in a function definition that receives a value when called." }
      ]
    },
    {
      instruction: "Match the Python method to what it performs on a list.",
      pairs: [
        { keyword: ".append(x)", definition: "Adds element x to the end of the list." },
        { keyword: ".pop()", definition: "Removes and returns the last item in the list." },
        { keyword: ".sort()", definition: "Rearranges the items in ascending numerical or alphabetical order." },
        { keyword: ".len()", definition: "Built-in function returning the total count of items." }
      ]
    }
  ]
};
