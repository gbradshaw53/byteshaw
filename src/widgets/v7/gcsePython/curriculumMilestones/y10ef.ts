import { Milestone } from '../curriculumTypes';

export const MILESTONES_Y10EF: Milestone[] = [
  {
    "id": "y10e",
    "lessonNumber": "Lessons 12\u201315",
    "title": "Strings \u2014 Slicing, Methods & Cryptography (7 Weeks Extended)",
    "timePlan": "Y10 Wks 13\u201320",
    "targets": [
      "Extract characters and slices using index notation [start:stop:step]",
      "Transform text using built-in methods: .upper(), .lower(), .strip(), .replace(), .find()",
      "Parse multi-field text records with .split() and join strings with .join()",
      "Encode and decode ASCII characters using ord() and chr()",
      "Implement Caesar cipher, anagram testing, and Run-Length string compression",
      "Complete Mid-Year Examination & Revision"
    ],
    "exercises": [
      {
        "id": "y10e_ex1",
        "title": "String Indexing & Slicing",
        "instructions": "Given phrase = 'Computer Science', print: (1) First char, (2) Last char using [-1], (3) First 8 chars [:8], (4) 'Science' using [9:].",
        "initialCode": "# String Slicing\nphrase = \"Computer Science\"\n# TODO: print first, last, first 8, and 'Science'\n",
        "type": "lesson"
      },
      {
        "id": "y10e_ex2",
        "title": "Case Methods & Length",
        "instructions": "Input a phrase. Print it in UPPERCASE, lowercase, and display its total character length with len().",
        "initialCode": "# String Methods\ntext = input(\"Enter a phrase: \")\n# TODO: print .upper(), .lower(), and len()\n",
        "type": "exercise"
      },
      {
        "id": "y10e_ex3",
        "title": "Vowel Counter with Loop",
        "instructions": "Ask for a sentence. Use a for loop to check each character and count how many vowels (a, e, i, o, u) it contains.",
        "initialCode": "# Vowel Counter\nsentence = input(\"Enter sentence: \").lower()\nvowels = 0\n# TODO: loop over sentence and count vowels\nprint(\"Total vowels:\", vowels)\n",
        "type": "exercise"
      },
      {
        "id": "y10e_ex4",
        "title": "String Reverser & Palindrome Checker",
        "instructions": "Ask for a word. Reverse it using slice [::-1]. Check if the word is a palindrome (e.g. 'radar').",
        "initialCode": "# Palindrome Checker\nword = input(\"Enter word: \").lower()\nreversed_word = word[::-1]\n# TODO: check if word == reversed_word\n",
        "type": "exercise"
      },
      {
        "id": "y10e_ex5",
        "title": "ASCII Code Converter (ord & chr)",
        "instructions": "Input a single letter and print its ASCII integer code using ord(). Then loop from 65 to 90 and print the uppercase alphabet using chr().",
        "initialCode": "# ASCII Explorer\nchar_in = input(\"Enter letter: \")\n# TODO: print ord(char_in)\n# TODO: loop 65 to 90 with chr()\n",
        "type": "exercise"
      },
      {
        "id": "y10e_ex6",
        "title": "Word Count & Longest Word (.split)",
        "instructions": "Input a sentence. Split into words using .split(), print total word count, and find the longest word.",
        "initialCode": "# Word Analysis\nsentence = input(\"Enter sentence: \")\nwords = sentence.split()\n# TODO: find word count and longest word\n",
        "type": "exercise"
      },
      {
        "id": "y10e_ex7",
        "title": "Search & Replace (.find & .replace)",
        "instructions": "Given a sentence, search for a target word using .find(). If found, replace it with another word using .replace() and display the result.",
        "initialCode": "# Search and Replace\ntext = \"The quick brown fox jumps over the lazy dog\"\n# TODO: find position of 'fox' and replace with 'cat'\n",
        "type": "exercise"
      },
      {
        "id": "y10e_ex8",
        "title": "Caesar Cipher Encryptor (+3 Shift)",
        "instructions": "Encrypt an uppercase message by shifting each letter forward by 3 positions using ord() and chr(). Wrap 'Z' to 'C' with modulo. Leave spaces unchanged.",
        "initialCode": "# Caesar Cipher (+3)\nmsg = input(\"Enter uppercase message: \").upper()\nencrypted = \"\"\n# TODO: shift letters using ord/chr\nprint(\"Encrypted:\", encrypted)\n",
        "type": "exercise"
      },
      {
        "id": "y10e_ex9",
        "title": "Network Packet Header Parser",
        "instructions": "Given packet = 'SRC:192.168.1.5|DST:10.0.0.1|PORT:80|LEN:256', split by '|' and display each field labeled cleanly.",
        "initialCode": "# Packet Header Parser\npacket = \"SRC:192.168.1.5|DST:10.0.0.1|PORT:80|LEN:256\"\n# TODO: parse and display fields\n",
        "type": "exercise"
      },
      {
        "id": "y10e_ex10",
        "title": "Anagram Verifier",
        "instructions": "Input two words. Ignore case and spaces. Check if they are Anagrams (contain the exact same letters in a different order, e.g. 'listen' and 'silent').",
        "initialCode": "# Anagram Checker\nword1 = input(\"Word 1: \").lower().replace(\" \", \"\")\nword2 = input(\"Word 2: \").lower().replace(\" \", \"\")\n# TODO: check if sorted(word1) == sorted(word2)\n",
        "type": "exercise"
      },
      {
        "id": "y10e_ex11",
        "title": "Scrabble Word Score Calculator",
        "instructions": "Calculate Scrabble score for an input word:\n1 pt: E,A,I,O,N,R,T,L,S,U | 2 pts: D,G | 3 pts: B,C,M,P | 4 pts: F,H,V,W,Y | 5 pts: K | 8 pts: J,X | 10 pts: Q,Z.",
        "initialCode": "# Scrabble Score\nword = input(\"Word: \").upper()\nscore = 0\n# TODO: loop over letters and accumulate score\nprint(\"Score:\", score)\n",
        "type": "exercise"
      },
      {
        "id": "y10e_ex12",
        "title": "DNA Base-Pair Complement Generator",
        "instructions": "In bioinformatics, DNA strands pair: 'A' <-> 'T' and 'C' <-> 'G'.\nInput a DNA strand (e.g. 'ATTGCAT'). Generate and display its complementary strand ('TAACGTA').",
        "initialCode": "# DNA Complement\nstrand = input(\"DNA Strand (A, T, C, G): \").upper()\ncomplement = \"\"\n# TODO: map base pairs to complement\nprint(\"Complement:\", complement)\n",
        "type": "exercise"
      },
      {
        "id": "y10e_ex13",
        "title": "Leetspeak Encoder",
        "instructions": "Translate a message into Leetspeak by substituting letters: 'A'->'4', 'E'->'3', 'I'->'1', 'O'->'0', 'S'->'5', 'T'->'7'.",
        "initialCode": "# Leetspeak Translator\nmsg = input(\"Message: \").upper()\n# TODO: replace characters according to leet mapping\n",
        "type": "exercise"
      },
      {
        "id": "y10e_ex14",
        "title": "Run-Length Encoding (RLE) String Compressor",
        "instructions": "In data compression, RLE compresses repeated characters: 'AAAAABBBCCDAA' -> '5A3B2C1D2A'.\nWrite a loop to calculate and output the RLE compressed string.",
        "initialCode": "# RLE Compression\nraw_text = input(\"Raw string to compress: \")\ncompressed = \"\"\n# TODO: implement RLE compression loop\nprint(\"Compressed:\", compressed)\n",
        "type": "exercise"
      },
      {
        "id": "y10e_ex15_challenge",
        "title": "Challenge: School Username Generator",
        "instructions": "Input surname, firstname, and admission year. Create username: first 3 letters of surname in UPPERCASE + first letter of firstname in lowercase + last 2 digits of year. Output in 10-char field.",
        "initialCode": "# Challenge: Username Generator\nsurname = input(\"Surname: \")\nfirstname = input(\"Firstname: \")\nyear = input(\"Year: \")\n# TODO: slice, format cases, and assemble\n",
        "type": "challenge"
      },
      {
        "id": "y10e_ex16_ninja",
        "title": "Ninja Extension: Vigen\u00e8re Polyalphabetic Cipher",
        "instructions": "Implement a full Vigen\u00e8re Cipher using a repeating keyword (e.g. key = 'KEY'). Shift each character of plaintext by the corresponding key letter's alphabetical offset (0-25).",
        "initialCode": "# Ninja Extension: Vigenere Cipher\nplaintext = input(\"Plaintext (UPPERCASE): \").upper().replace(\" \", \"\")\nkey = input(\"Keyword: \").upper()\n# TODO: implement polyalphabetic shift\n",
        "type": "challenge"
      },
      {
        "id": "y10e_ex17_review",
        "title": "Unit 5 Review: Steganography Secret Message Decoder",
        "instructions": "A secret word is hidden in a sentence by taking the 1st letter of word 1, 2nd letter of word 2, 3rd letter of word 3, etc.\nWrite a loop to extract and print the hidden message string.",
        "initialCode": "# Unit 5 Comprehensive Review: Steganography Decoder\nsentence = input(\"Enter sentence: \")\nwords = sentence.split()\nhidden = \"\"\n# TODO: extract secret message\nprint(\"Secret:\", hidden)\n",
        "type": "challenge"
      }
    ],
    "examQuestions": [
      {
        "id": "y10e_eq1",
        "title": "Exam Question: Student ID Formatter & String Slicer (Exam Spec Style)",
        "questionText": "Amend Q_Strings.py: input credentials, check len(year)==4 and len(surname)>=3, generate ID (surname[:3].upper() + firstname[0].lower() + year[-2:]), format in 10-character field width. [10 marks]",
        "initialCode": "# -------------------------------------------------------------------\n# Global variables\n# -------------------------------------------------------------------\nsurname = \"\"\nfirstname = \"\"\nyear = \"\"\nlogonID = \"\"\n\n# -------------------------------------------------------------------\n# Main program\n# -------------------------------------------------------------------\nsurname = input (\"Enter surname: \")\nfirstname = input (\"Enter firstname: \")\nyear = input (\"Enter 4-digit admission year: \")\n\n# =====> Add validation to ensure year is 4 characters and surname >= 3 characters\nif (                                      ):\n    print (\"Invalid credentials entered\")\nelse:\n    # =====> Extract first 3 letters of surname in uppercase\n    part1 = \n    # =====> Extract first letter of firstname in lowercase\n    part2 = \n    # =====> Extract last 2 digits of year\n    part3 = \n    \n    logonID = part1 + part2 + part3\n    \n    # =====> Display logonID in a field width of 10 characters\n    print (                                   )\n",
        "maxMarks": 10,
        "markScheme": [
          "2 marks for input length validation",
          "3 marks for slicing surname, firstname, and year",
          "2 marks for case formatting",
          "3 marks for {:10} output field width formatting"
        ]
      }
    ]
  },
  {
    "id": "y10f",
    "lessonNumber": "Lessons 16\u201320",
    "title": "Functions & Structured Programming",
    "timePlan": "Y10 Wks 21\u201322",
    "targets": [
      "Define subroutines using def and understand procedural abstraction",
      "Pass parameters and arguments into functions",
      "Return calculated values to the main program using return",
      "Differentiate between local and global variable scope",
      "Decompose monolithic programs into modular architectures with a main() loop"
    ],
    "exercises": [
      {
        "id": "y10f_ex1",
        "title": "Your First Custom Function",
        "instructions": "Define a procedure greet(name) that prints a personalized greeting. Call it with three different names.",
        "initialCode": "# First Function\ndef greet(name):\n    # TODO: print greeting\n    pass\n\n# TODO: call greet 3 times\n",
        "type": "lesson"
      },
      {
        "id": "y10f_ex2",
        "title": "Returning Calculated Values (Square)",
        "instructions": "Write a function square(number) that returns number * number. Capture the return value in a variable and print it.",
        "initialCode": "# Return Values\ndef square(number):\n    # TODO: return square\n    pass\n\nval = float(input(\"Enter number: \"))\nresult = square(val)\nprint(\"Square:\", result)\n",
        "type": "exercise"
      },
      {
        "id": "y10f_ex3",
        "title": "Area of Rectangle Function",
        "instructions": "Write a function calculate_area(width, length) that returns width * length. Handle float values.",
        "initialCode": "# Area Function\ndef calculate_area(width, length):\n    # TODO: return area\n    pass\n\nprint(\"Area:\", calculate_area(4.5, 6.0))\n",
        "type": "exercise"
      },
      {
        "id": "y10f_ex4",
        "title": "Finding Maximum of 3 Numbers",
        "instructions": "Write a function get_max(a, b, c) that returns the largest number using if/elif/else without using built-in max().",
        "initialCode": "# Maximum Function\ndef get_max(a, b, c):\n    # TODO: return largest value\n    pass\n\nprint(\"Max:\", get_max(15, 82, 44))\n",
        "type": "exercise"
      },
      {
        "id": "y10f_ex5",
        "title": "Currency Exchange with Default Parameter",
        "instructions": "Write gbp_to_usd(gbp, rate=1.28) that converts GBP to USD rounded to 2 d.p. Test with default rate and custom rate.",
        "initialCode": "# Currency Converter\ndef gbp_to_usd(gbp, rate=1.28):\n    # TODO: return converted amount\n    pass\n\nprint(\"USD:\", gbp_to_usd(100))\n",
        "type": "exercise"
      },
      {
        "id": "y10f_ex6",
        "title": "Predicate Boolean Function (is_even)",
        "instructions": "Write is_even(n) returning True if even, False if odd. Use it in the main program to filter numbers.",
        "initialCode": "# Predicate Function\ndef is_even(n):\n    # TODO: return boolean\n    pass\n\nnum = int(input(\"Enter number: \"))\nif is_even(num):\n    print(\"Even\")\nelse:\n    print(\"Odd\")\n",
        "type": "exercise"
      },
      {
        "id": "y10f_ex7",
        "title": "Network Download Time Function Suite",
        "instructions": "Define: (1) mb_to_bits(mb) -> returns mb * 8, (2) calc_download_time(mb, speed_mbps) -> returns seconds. Test with a 4500 MB file at 50 Mbps.",
        "initialCode": "# Download Calculator Module\ndef mb_to_bits(mb):\n    return mb * 8\n\ndef calc_download_time(mb, speed_mbps):\n    # TODO: return download duration\n    pass\n\nprint(\"Seconds:\", calc_download_time(4500, 50))\n",
        "type": "exercise"
      },
      {
        "id": "y10f_ex8",
        "title": "Multi-Return Tuple Function (calc_stats)",
        "instructions": "Write calc_stats(a, b, c) returning a tuple (sum, mean, range). Unpack the tuple in main program.",
        "initialCode": "# Multi-Return Stats\ndef calc_stats(a, b, c):\n    # TODO: return total, mean, range_val\n    pass\n\ns, m, r = calc_stats(10, 25, 40)\nprint(f\"Sum: {s}, Mean: {m}, Range: {r}\")\n",
        "type": "exercise"
      },
      {
        "id": "y10f_ex9",
        "title": "Menu-Driven Parameterised Function Dispatcher",
        "instructions": "Build a modular calculator with functions add(a,b), subtract(a,b), multiply(a,b), divide(a,b). Use a menu loop to dispatch.",
        "initialCode": "# Menu Dispatcher\ndef add(a, b): return a + b\ndef subtract(a, b): return a - b\ndef multiply(a, b): return a * b\ndef divide(a, b): return a / b if b != 0 else 0\n\n# TODO: interactive menu\n",
        "type": "exercise"
      },
      {
        "id": "y10f_ex10",
        "title": "3D Geometry Function Library",
        "instructions": "Define functions: sphere_volume(r), cone_volume(r, h), cylinder_volume(r, h). Create a test menu allowing users to compute 3D shapes.",
        "initialCode": "# 3D Geometry Suite\nPI = 3.14159\ndef sphere_volume(r): return (4/3) * PI * (r**3)\ndef cone_volume(r, h): return (1/3) * PI * (r**2) * h\ndef cylinder_volume(r, h): return PI * (r**2) * h\n# TODO: interactive test harness\n",
        "type": "exercise"
      },
      {
        "id": "y10f_ex11_challenge",
        "title": "Challenge: Structured Top-Down Program with def main()",
        "instructions": "Refactor a monolithic quiz program into discrete functions: display_menu(), get_user_choice(), check_answer(), calc_score(), and def main().",
        "initialCode": "# Challenge: Structured Program\ndef display_menu(): pass\ndef get_user_choice(): pass\ndef check_answer(user_ans, correct): pass\ndef main(): pass\n\nif __name__ == '__main__':\n    main()\n",
        "type": "challenge"
      },
      {
        "id": "y10f_ex12_ninja",
        "title": "Ninja Extension: Recursive Factorial & Fibonacci Functions",
        "instructions": "Implement recursive functions in Python:\n(1) factorial_rec(n): if n <= 1 return 1, else return n * factorial_rec(n - 1)\n(2) fib_rec(n): if n <= 1 return n, else return fib_rec(n-1) + fib_rec(n-2).",
        "initialCode": "# Ninja Extension: Recursion\ndef factorial_rec(n):\n    # TODO: base case and recursive call\n    pass\n\ndef fib_rec(n):\n    # TODO: base case and recursive call\n    pass\n",
        "type": "challenge"
      },
      {
        "id": "y10f_ex13_review",
        "title": "Unit 6 Review: Modular E-Commerce Shopping Cart System",
        "instructions": "Build an e-commerce checkout with modular functions:\n\u2022 display_catalog()\n\u2022 calculate_subtotal(items, prices)\n\u2022 apply_promo_discount(subtotal, promo_code)\n\u2022 add_vat_and_delivery(net_subtotal, country)\nAssemble in main().",
        "initialCode": "# Unit 6 Comprehensive Review: Modular Checkout\n# TODO: implement modular shopping cart functions and main workflow\n",
        "type": "challenge"
      }
    ],
    "examQuestions": [
      {
        "id": "y10f_eq1",
        "title": "Exam Question: Bus Fare Calculator Subroutines (Q03 Style)",
        "questionText": "Amend Q03.py: order constants, format fare with {:4.2f}, complete getUserChoice() with while validation, complete calcFare(category) conditional blocks, and assemble main loop until 'Q'. [15 marks]",
        "initialCode": "# -------------------------------------------------------------------\n# Constants\n# -------------------------------------------------------------------\n# ===> Order the jumbled lines\nCONCESSION = RETIRED * 2 / 10 * 4\nFULL_FARE = 1.50\nRETIRED = 2 * STUDENT\nSTUDENT = 0.25\nCHILD = 0.0\n# Finished jumbled lines\n\n# -------------------------------------------------------------------\n# Global variables\n# -------------------------------------------------------------------\n# ===> Choose one line\n# layout = \"Your fare is {:4.2f}\"\n# layout = \"Your fare is {:4.4f}\"\n\nchoice = \"\"\nfare = 0.0\n\n# -------------------------------------------------------------------\n# Subprograms\n# -------------------------------------------------------------------\ndef showMenu ():\n    print (\"----- Fares -----\")\n    print (\"A - Full fare\")\n    print (\"B - Student fare (8 - 16 years)\")\n    print (\"C - Child fare (0 - 7 years)\")\n    print (\"D - Retired (65+ years)\")\n    print (\"E - Other concession\")\n    print (\"Q - Quit\")\n\ndef getUserChoice ():\n    userChoice = \"\"\n    validChoice = False\n\n    # ===> Choose one line\n    #while (validChoice):\n    #while (not validChoice):\n        userChoice = input (\"Please choose a fare: \")\n        userChoice = userChoice.upper ()\n        # ===> Choose one long statement of 3 lines\n        #if ((userChoice != \"Q\") and (userChoice != \"A\") and\n        #        (userChoice != \"B\") and (userChoice != \"C\") and\n        #        (userChoice != \"D\") and (userChoice != \"E\")):\n        #if ((userChoice == \"Q\") or (userChoice == \"A\") or\n        #        (userChoice == \"B\") or (userChoice == \"C\") or\n        #        (userChoice == \"D\") or (userChoice == \"E\")):\n            print (\"Invalid entry\")\n        else:\n            # Choose one line\n            #validChoice = False\n            #validChoice = True\n\n    return (userChoice)\n\ndef calcFare (pCategory):\n    theFare = 0.0\n\n    # ===> Order and indent the jumbled lines\n    else:\n    elif (pCategory == \"C\"):\n    if (pCategory == \"A\"):\n    elif (pCategory == \"B\"):\n    elif (pCategory == \"D\"):\n    theFare = CONCESSION * FULL_FARE\n    theFare = STUDENT * FULL_FARE\n    theFare = FULL_FARE\n    theFare = CHILD * FULL_FARE\n    theFare = RETIRED * FULL_FARE\n    # Finished jumbled lines\n\n    return (theFare)\n\n# -------------------------------------------------------------------\n# Main program\n# -------------------------------------------------------------------\n# ===> Order the lines by moving them into their correct location\n",
        "maxMarks": 15,
        "markScheme": [
          "2 marks for constant dependency order",
          "4 marks for subroutine design and return values",
          "3 marks for loop validation logic",
          "3 marks for {:4.2f} layout format",
          "3 marks for main loop control and exit"
        ]
      }
    ]
  }
];
