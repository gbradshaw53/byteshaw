/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Split out of PythonCommandGuide.tsx (which was over the project's
// 500-line convention) — the command reference data, with no dependency
// on the component that renders it.

export interface PythonCommand {
  id: string;
  category: 'io' | 'vars_math' | 'selection' | 'loops' | 'strings' | 'lists' | 'functions' | 'files';
  categoryLabel: string;
  title: string;
  syntax: string;
  description: string;
  example: string;
  expectedOutput?: string;
  examTip?: string;
}

export const GCSE_PYTHON_COMMANDS: PythonCommand[] = [
  // 1. Input & Output
  {
    id: 'print_basic',
    category: 'io',
    categoryLabel: 'Input & Output',
    title: 'print() — Output text or variables',
    syntax: 'print("Your message here")',
    description: 'Displays text, numbers, or variable values to the console.',
    example: 'name = "Alex"\nprint("Welcome to GCSE Python,", name)',
    expectedOutput: 'Welcome to GCSE Python, Alex',
    examTip: 'You can print multiple items separated by commas — Python adds a space between them automatically.'
  },
  {
    id: 'f_strings',
    category: 'io',
    categoryLabel: 'Input & Output',
    title: 'f-strings — Formatted string output',
    syntax: 'print(f"Message {variable}")',
    description: 'Embeds variables and calculations directly inside string quotes using curly braces {}.',
    example: 'score = 45\nmax_score = 50\nprint(f"You scored {score}/{max_score} ({(score/max_score)*100}%)")',
    expectedOutput: 'You scored 45/50 (90.0%)',
    examTip: 'f-strings are the cleanest and modern standard for GCSE Python formatting.'
  },
  {
    id: 'input_text',
    category: 'io',
    categoryLabel: 'Input & Output',
    title: 'input() — Read text from user',
    syntax: 'user_val = input("Prompt: ")',
    description: 'Prompts the user for input and always returns a string (text).',
    example: 'player_name = input("Enter your username: ")\nprint(f"Hello {player_name}!")',
    expectedOutput: 'Enter your username: Sam\nHello Sam!',
    examTip: 'input() ALWAYS returns a string! If you need numbers, wrap it in int() or float().'
  },
  {
    id: 'input_int',
    category: 'io',
    categoryLabel: 'Input & Output',
    title: 'int(input()) — Read whole integer',
    syntax: 'num = int(input("Enter whole number: "))',
    description: 'Converts typed input into an integer for maths and calculations.',
    example: 'age = int(input("Enter your age: "))\nyears_left = 18 - age\nprint(f"Years until 18: {years_left}")',
    expectedOutput: 'Enter your age: 15\nYears until 18: 3',
    examTip: 'Common GCSE exam bug: forgetting int() causes TypeError when multiplying or adding numbers.'
  },
  {
    id: 'input_float',
    category: 'io',
    categoryLabel: 'Input & Output',
    title: 'float(input()) — Read decimal number',
    syntax: 'price = float(input("Enter decimal: "))',
    description: 'Converts typed input into a floating-point decimal number.',
    example: 'price = float(input("Enter item price: £"))\ntotal = price * 1.20 # +20% VAT\nprint(f"Total with VAT: £{round(total, 2)}")',
    expectedOutput: 'Enter item price: £10.00\nTotal with VAT: £12.0',
    examTip: 'Use float() for prices, measurements, weights, temperatures, and averages.'
  },

  // 2. Variables & Maths
  {
    id: 'arithmetic_div_mod',
    category: 'vars_math',
    categoryLabel: 'Maths & Operators',
    title: '// (DIV) and % (MOD) — Quotient & Remainder',
    syntax: 'quotient = a // b\nremainder = a % b',
    description: '// gives the integer quotient (DIV). % gives the remainder (MOD).',
    example: 'total_sweets = 23\nchildren = 5\n\nper_child = total_sweets // children\nleftover = total_sweets % children\n\nprint(f"Each child gets: {per_child}")\nprint(f"Leftover sweets: {leftover}")',
    expectedOutput: 'Each child gets: 4\nLeftover sweets: 3',
    examTip: 'Frequently examined in OCR & AQA! Remember % is remainder (e.g. n % 2 == 0 checks for even numbers).'
  },
  {
    id: 'math_round_power',
    category: 'vars_math',
    categoryLabel: 'Maths & Operators',
    title: 'round() & ** (Power / Exponent)',
    syntax: 'rounded = round(number, decimals)\npower = base ** exponent',
    description: 'Rounds numbers to specified decimal places and computes powers.',
    example: 'radius = 3.5\npi = 3.14159\narea = pi * (radius ** 2)\nprint(f"Area: {round(area, 2)}")',
    expectedOutput: 'Area: 38.48',
    examTip: 'Use ** for exponentiation (e.g. 2**3 is 8). In Python, ^ is bitwise XOR, NOT power!'
  },
  {
    id: 'random_randint',
    category: 'vars_math',
    categoryLabel: 'Maths & Operators',
    title: 'random.randint() — Generate random numbers',
    syntax: 'import random\nroll = random.randint(min_val, max_val)',
    description: 'Generates a random integer inclusive of both endpoints.',
    example: 'import random\n\ndice1 = random.randint(1, 6)\ndice2 = random.randint(1, 6)\nprint(f"You rolled: {dice1} and {dice2} (Total: {dice1 + dice2})")',
    expectedOutput: 'You rolled: 4 and 6 (Total: 10)',
    examTip: 'Unlike range(), random.randint(1, 6) INCLUDES the upper boundary 6.'
  },

  // 3. Selection (If / Else)
  {
    id: 'if_elif_else',
    category: 'selection',
    categoryLabel: 'Selection (If / Else)',
    title: 'if / elif / else — Making decisions',
    syntax: 'if condition:\n    # code\nelif other_condition:\n    # code\nelse:\n    # code',
    description: 'Executes different branches of code based on Boolean conditions.',
    example: 'mark = int(input("Enter exam score: "))\n\nif mark >= 80:\n    grade = "9"\nelif mark >= 65:\n    grade = "7"\nelif mark >= 50:\n    grade = "5"\nelse:\n    grade = "U"\n\nprint(f"Your Grade: {grade}")',
    expectedOutput: 'Enter exam score: 72\nYour Grade: 7',
    examTip: 'Remember colon (:) at the end of if/elif/else statements and indent 4 spaces!'
  },
  {
    id: 'logical_and_or_not',
    category: 'selection',
    categoryLabel: 'Selection (If / Else)',
    title: 'and / or / not — Logical operators',
    syntax: 'if (cond1 and cond2) or not cond3:',
    description: 'Combines multiple conditions together.',
    example: 'age = 16\nhas_ticket = True\nis_banned = False\n\nif (age >= 14 and has_ticket) and not is_banned:\n    print("Access Granted")\nelse:\n    print("Access Denied")',
    expectedOutput: 'Access Granted',
    examTip: 'Use == for comparison (is equal to) and = for variable assignment.'
  },

  // 4. Loops (For / While)
  {
    id: 'for_range_count',
    category: 'loops',
    categoryLabel: 'Iteration & Loops',
    title: 'for i in range(stop) — Count-controlled loop',
    syntax: 'for i in range(start, stop, step):',
    description: 'Repeats a block of code a set number of times.',
    example: '# Times tables generator\nfor i in range(1, 6):\n    print(f"{i} x 7 = {i * 7}")',
    expectedOutput: '1 x 7 = 7\n2 x 7 = 14\n3 x 7 = 21\n4 x 7 = 28\n5 x 7 = 35',
    examTip: 'range(1, 6) generates numbers 1, 2, 3, 4, 5 — it STOPS before the upper number 6.'
  },
  {
    id: 'for_each_item',
    category: 'loops',
    categoryLabel: 'Iteration & Loops',
    title: 'for item in list — Iterate through sequence',
    syntax: 'for item in items_list:\n    print(item)',
    description: 'Iterates through each element in a list, string, or collection.',
    example: 'scores = [12, 45, 67, 89]\ntotal = 0\nfor s in scores:\n    total += s\nprint(f"Total: {total}, Average: {total / len(scores)}")',
    expectedOutput: 'Total: 213, Average: 53.25',
    examTip: 'Great for accumulating running totals, finding minimums/maximums, and linear searches.'
  },
  {
    id: 'while_loop',
    category: 'loops',
    categoryLabel: 'Iteration & Loops',
    title: 'while condition — Condition-controlled loop',
    syntax: 'while condition:\n    # code\n    # must update condition variable',
    description: 'Repeats as long as a boolean condition remains True.',
    example: 'password = ""\nattempts = 0\nwhile password != "secret" and attempts < 3:\n    password = input("Enter password: ")\n    attempts += 1\n\nif password == "secret":\n    print("Unlocked!")\nelse:\n    print("Locked out!")',
    expectedOutput: 'Unlocked!',
    examTip: 'Make sure your loop has a way to end, or it will become an infinite loop!'
  },

  // 5. Strings
  {
    id: 'string_len_case',
    category: 'strings',
    categoryLabel: 'String Manipulation',
    title: 'len(), .upper(), .lower() & .strip()',
    syntax: 'length = len(text)\nupper_text = text.upper()\nlower_text = text.lower()',
    description: 'Calculates string length, converts case, and removes whitespace.',
    example: 'email = "  STUDENT@School.ac.uk  "\\nclean_email = email.strip().lower()\\nprint(f"Clean: {clean_email} (Length: {len(clean_email)})")',
    expectedOutput: 'Clean: student@school.ac.uk (Length: 20)',
    examTip: 'Use .lower() when comparing user input to ignore uppercase/lowercase differences (e.g. ans.lower() == "yes").'
  },
  {
    id: 'string_slicing_index',
    category: 'strings',
    categoryLabel: 'String Manipulation',
    title: 'String Indexing & Slicing [start:stop]',
    syntax: 'char = text[0]\nsubstring = text[start:stop]',
    description: 'Extracts single characters or substring slices from text.',
    example: 'postcode = "SW1A 1AA"\narea = postcode[0:4] # characters at index 0, 1, 2, 3\nprint(f"Area code: {area}")',
    expectedOutput: 'Area code: SW1A',
    examTip: 'Python uses 0-based indexing: text[0] is the 1st character, text[-1] is the last.'
  },

  // 6. Lists & Arrays
  {
    id: 'list_operations',
    category: 'lists',
    categoryLabel: 'Lists & 1D Arrays',
    title: 'List creation, .append(), .pop() & len()',
    syntax: 'items = ["a", "b", "c"]\nitems.append("d")\nitems.pop(0)',
    description: 'Stores ordered collections of data that can be added to or removed from.',
    example: 'inventory = ["Torch", "Map"]\ninventory.append("Compass") # Add to end\nprint("Items:", inventory)\nprint("Total items:", len(inventory))',
    expectedOutput: 'Items: ["Torch", "Map", "Compass"]\nTotal items: 3',
    examTip: '.append() adds to the end of a list. len(list) gives the total number of elements.'
  },
  {
    id: 'list_2d_arrays',
    category: 'lists',
    categoryLabel: 'Lists & 2D Arrays',
    title: '2D Lists / Arrays (Grid & Matrix)',
    syntax: 'grid = [[1, 2], [3, 4]]\nval = grid[row][col]',
    description: 'A list of lists used to represent tables, tic-tac-toe boards, and pixel grids.',
    example: 'tic_tac_toe = [\n    ["X", "O", "X"],\n    ["O", "X", "O"],\n    ["O", "O", "X"]\n]\n\n# Access row 0, col 1 (which is "O")\nprint("Top middle cell:", tic_tac_toe[0][1])',
    expectedOutput: 'Top middle cell: O',
    examTip: '2D Arrays are indexed as [row][column]. First index picks the row list, second picks the column inside it.'
  },

  // 7. Subroutines (Functions & Procedures)
  {
    id: 'def_function',
    category: 'functions',
    categoryLabel: 'Subroutines & Functions',
    title: 'def function_name(params): return value',
    syntax: 'def calculate(a, b):\n    return a + b',
    description: 'Reusable block of code that takes inputs (arguments) and returns an output.',
    example: 'def calculate_vat(price, rate=0.20):\n    vat_amount = price * rate\n    return round(vat_amount, 2)\n\nitem_vat = calculate_vat(50.00)\nprint(f"VAT to pay: £{item_vat}")',
    expectedOutput: 'VAT to pay: £10.0',
    examTip: 'A function returns a value using return. A procedure performs an action without returning a value.'
  },

  // 8. File Handling
  {
    id: 'file_read_write',
    category: 'files',
    categoryLabel: 'File Handling (Text/CSV)',
    title: 'with open("file.txt", "r/w/a") as f:',
    syntax: 'with open("filename.txt", "r") as f:\n    content = f.read()',
    description: 'Opens files safely for reading ("r"), writing ("w"), or appending ("a").',
    example: '# Writing to a file\nwith open("scores.txt", "w") as file:\n    file.write("Alice: 95\nBob: 82\n")\n\n# Reading back from file\nwith open("scores.txt", "r") as file:\n    lines = file.readlines()\n    for line in lines:\n        print(line.strip())',
    expectedOutput: 'Alice: 95\nBob: 82',
    examTip: 'Using "with open(...) as f:" ensures the file is automatically closed when done!'
  }
];
