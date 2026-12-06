import { Milestone } from '../curriculumTypes';

export const MILESTONES_Y10CD: Milestone[] = [
  {
    "id": "y10c",
    "lessonNumber": "Lessons 7\u20139",
    "title": "Iteration \u2014 Repeating Code with Count & Condition Loops",
    "timePlan": "Y10 Wks 8\u201310",
    "targets": [
      "Use count-controlled 'for' loops with range(start, stop, step)",
      "Use condition-controlled 'while' loops with dynamic stopping conditions",
      "Maintain running totals, accumulators, loop counters, and averages",
      "Construct nested loops for coordinate grids, multiplication tables, and ASCII patterns",
      "Apply loops to binary conversions and media file size calculations",
      "Trace loop execution variables using manual trace tables"
    ],
    "exercises": [
      {
        "id": "y10c_ex1",
        "title": "Counting with for Loops (Range & Steps)",
        "instructions": "Use a for loop to print numbers 1 to 10. Then write a second loop that prints even numbers from 2 to 20 using range(2, 21, 2).",
        "initialCode": "# Counting With For Loops\n# TODO: for loop printing 1 to 10\n# TODO: for loop printing even numbers 2 to 20\n",
        "type": "lesson"
      },
      {
        "id": "y10c_ex2",
        "title": "Running Total & Average Calculator",
        "instructions": "Ask how many scores will be entered (N). Use a for loop to input N decimal numbers, calculate the running total, and print the total and mean average.",
        "initialCode": "# Running Total & Mean\ncount = int(input(\"How many scores? \"))\ntotal = 0.0\n# TODO: loop count times, input score, add to total\n# TODO: print final total and average\n",
        "type": "exercise"
      },
      {
        "id": "y10c_ex3",
        "title": "Times Table Generator",
        "instructions": "Ask for a number and print out its multiplication table from 1 to 12 in the format: '5 x 1 = 5'.",
        "initialCode": "# Times Table\nnumber = int(input(\"Enter a number: \"))\n# TODO: write a for loop to print 1 to 12\n",
        "type": "exercise"
      },
      {
        "id": "y10c_ex4",
        "title": "Factorial Maths Calculator (N!)",
        "instructions": "Input a positive integer N. Use a loop to multiply all numbers from 1 up to N together (N!) and display the answer.",
        "initialCode": "# Factorial Calculator\nn = int(input(\"Enter positive integer: \"))\nfactorial = 1\n# TODO: for loop calculating factorial\nprint(\"Factorial:\", factorial)\n",
        "type": "exercise"
      },
      {
        "id": "y10c_ex5",
        "title": "Rocket Countdown Timer (While Loop)",
        "instructions": "Start at 10. Use a while loop to count down to 1, decrementing by 1 each step, then print 'Blast off!'.",
        "initialCode": "# Countdown Timer\ncount = 10\n# TODO: while loop counting down to 1\nprint(\"Blast off!\")\n",
        "type": "exercise"
      },
      {
        "id": "y10c_ex6",
        "title": "Sentinel Loop Accumulator (Stop on -1)",
        "instructions": "Continuously prompt the user for positive exam marks. When the user enters -1, stop the loop and output the count of marks and the highest mark seen.",
        "initialCode": "# Sentinel Loop\nhighest = 0\ncount = 0\nscore = int(input(\"Enter score (-1 to exit): \"))\n# TODO: while score != -1, update stats and ask for next score\n",
        "type": "exercise"
      },
      {
        "id": "y10c_ex7",
        "title": "Power of 2 Table Generator",
        "instructions": "Use a for loop with exponentiation (`**`) to output a table of powers of 2 from 2^0 up to 2^16 (1, 2, 4, 8, ... 65536).",
        "initialCode": "# Powers of 2 Table\n# TODO: loop from exponent 0 to 16 and print '2 ^ exp = value'\n",
        "type": "exercise"
      },
      {
        "id": "y10c_ex8",
        "title": "Nested Loops: Grid Coordinate Matrix",
        "instructions": "Use nested for loops (rows 1 to 5, columns 1 to 5) to print a coordinate grid in format '(row, col)'.",
        "initialCode": "# Coordinate Grid Generator\n# TODO: nested loops for row in range(1, 6) and col in range(1, 6)\n",
        "type": "exercise"
      },
      {
        "id": "y10c_ex9",
        "title": "Fibonacci Sequence Generator",
        "instructions": "Input N (number of terms, min 3). Use a loop to generate the first N numbers of the Fibonacci sequence (0, 1, 1, 2, 3, 5, 8, 13...).",
        "initialCode": "# Fibonacci Generator\nn = int(input(\"How many terms? \"))\na = 0\nb = 1\n# TODO: loop n times, print a, and update a, b = b, a + b\n",
        "type": "exercise"
      },
      {
        "id": "y10c_ex10",
        "title": "Bitmap Image File Size Loop by Color Depth",
        "instructions": "Formula: `File Size (KB) = (width * height * color_depth) / 8 / 1024`.\nInput image width and height in pixels. Use a for loop over color depths [1, 8, 16, 24, 32] bpp to output a comparison table of file sizes in KB.",
        "initialCode": "# Bitmap Size Loop\nwidth = int(input(\"Width (px): \"))\nheight = int(input(\"Height (px): \"))\ncolor_depths = [1, 8, 16, 24, 32]\n# TODO: loop over color_depths and output KB for each\n",
        "type": "exercise"
      },
      {
        "id": "y10c_ex11",
        "title": "Binary to Denary Place Value Accumulator",
        "instructions": "Input an 8-bit binary string (e.g. '10110010'). Use a for loop over place values [128, 64, 32, 16, 8, 4, 2, 1] to calculate and print its denary equivalent.",
        "initialCode": "# Binary to Denary Converter\nbits = input(\"Enter 8-bit binary string: \")\nplace_values = [128, 64, 32, 16, 8, 4, 2, 1]\ntotal = 0\n# TODO: loop over 8 bit positions and accumulate total\nprint(\"Denary:\", total)\n",
        "type": "exercise"
      },
      {
        "id": "y10c_ex12_challenge",
        "title": "Challenge: Higher/Lower Guessing Game with Limited Attempts",
        "instructions": "Generate a secret random number between 1 and 100. Give the user exactly 7 attempts using a while loop. Output 'Too High', 'Too Low', or 'Correct!'.",
        "initialCode": "# Challenge: Guessing Game\nimport random\nsecret = random.randint(1, 100)\nattempts = 0\nMAX = 7\n# TODO: while loop with attempt counter and win condition\n",
        "type": "challenge"
      },
      {
        "id": "y10c_ex13_ninja",
        "title": "Ninja Extension: Collatz Conjecture Orbit Tracing (3N + 1)",
        "instructions": "Input a positive integer N. Follow rules: If N is even, N = N // 2. If N is odd, N = 3*N + 1. Repeat until N == 1. Print every step in the sequence, total step count, and the maximum peak number reached.",
        "initialCode": "# Ninja Extension: Collatz Conjecture\nn = int(input(\"Enter starting integer: \"))\nsteps = 0\npeak = n\n# TODO: while n != 1, update peak and count steps\n",
        "type": "challenge"
      },
      {
        "id": "y10c_ex14_review",
        "title": "Unit 3 Review: Prime Number Sieve & Factor Analysis",
        "instructions": "Input an integer N > 1. (1) Find and count all factors of N. (2) Check if N is prime (has exactly 2 factors). (3) Use nested loops to find and print all prime numbers between 2 and N.",
        "initialCode": "# Unit 3 Comprehensive Review: Prime Number Analysis\nn = int(input(\"Enter integer greater than 1: \"))\n# TODO: factor finder, prime tester, and sieve loop up to n\n",
        "type": "challenge"
      }
    ],
    "examQuestions": [
      {
        "id": "y10c_eq1",
        "title": "Exam Question: Rocket Launch Countdown Loop (Q02 Style)",
        "questionText": "Amend Q02.py: import time, take integer 1-10, validate range with relational/logical operators, loop down to 1 with time.sleep(1.5), and print 'Ignition - lift off!'. [10 marks]",
        "initialCode": "# -------------------------------------------------------------------\n# Import libraries\n# -------------------------------------------------------------------\n# =====> Add a line to import the time library\n\n\n# -------------------------------------------------------------------\n# Constants\n# -------------------------------------------------------------------\nWAIT_TIME = 1.5\n\n# -------------------------------------------------------------------\n# Global variables\n# -------------------------------------------------------------------\n# =====> Add a line to create a variable named countDown and\n#        set it to 0\n\n\n# -------------------------------------------------------------------\n# Main program\n# -------------------------------------------------------------------\n\n# =====> Complete the line to take the input from the user and \n#        convert it to an integer\ncountDown = \n\n# =====> Complete the line to ensure the number inputted is valid\n#        Use two relational operators and one logical operator\nif ((countDown        10)         (countDown         0)):\n\n    # =====> Complete the condition to ensure the loop\n    #        stops when it reaches 0\n    while (           ):\n\n        # =====> Add a line to display countDown for the user\n        \n\n        # =====> Complete the line to call a function in the time library\n        #        to pause the program for WAIT_TIME\n        time.\n\n        # =====> Complete the line to reduce countDown by 1\n        countDown = \n\n    # =====> Add a line to display \"Ignition - lift off!\" for the user\n",
        "maxMarks": 10,
        "markScheme": [
          "1 mark for import time",
          "2 marks for input conversion and validation",
          "3 marks for condition while loop",
          "2 marks for time.sleep pause",
          "2 marks for decrement and lift off message"
        ]
      }
    ]
  },
  {
    "id": "y10d",
    "lessonNumber": "Lessons 10\u201311",
    "title": "Validation & Defensive Programming",
    "timePlan": "Y10 Wks 11\u201312",
    "targets": [
      "Understand the purpose of input validation in preventing software crashes",
      "Construct while loops enforcing range checks, length checks, and lookup checks",
      "Implement presence checks and whitespace sanitization (.strip())",
      "Use format validation with .isdigit() and try...except blocks",
      "Validate complex real-world data formats (IPv4 addresses, calendar dates, bank cards)"
    ],
    "exercises": [
      {
        "id": "y10d_ex1",
        "title": "Number Range Validation Loop",
        "instructions": "Write a while loop that keeps prompting the user until they enter an integer between 1 and 10 inclusive.",
        "initialCode": "# Range Validation\nvalid = False\nwhile not valid:\n    n = int(input(\"Enter number (1-10): \"))\n    # TODO: check if 1 <= n <= 10\n\nprint(\"Accepted:\", n)\n",
        "type": "lesson"
      },
      {
        "id": "y10d_ex2",
        "title": "Password Length & Complexity Check",
        "instructions": "Ensure a password is at least 8 characters long AND contains at least one numeric digit. Keep asking until valid.",
        "initialCode": "# Password Length Check\nvalid = False\nwhile not valid:\n    pwd = input(\"Enter password (min 8 chars, 1 digit): \")\n    # TODO: check len(pwd) >= 8 and any(c.isdigit() for c in pwd)\n",
        "type": "exercise"
      },
      {
        "id": "y10d_ex3",
        "title": "Menu Option Lookup Validation",
        "instructions": "Ask the user to choose 'A' (Add), 'D' (Delete), or 'Q' (Quit). Keep asking until one of the valid options is provided (case-insensitive).",
        "initialCode": "# Lookup Check\nchoice = \"\"\n# TODO: while choice not in ['A', 'D', 'Q'], prompt user\nprint(\"Option selected:\", choice)\n",
        "type": "exercise"
      },
      {
        "id": "y10d_ex4",
        "title": "Exam Mark Range Checker (0\u2013100)",
        "instructions": "Continuously prompt for an exam percentage mark until a value between 0.0 and 100.0 is entered.",
        "initialCode": "# Exam Mark Range\nmark = -1.0\n# TODO: while loop until 0.0 <= mark <= 100.0\nprint(\"Recorded mark:\", mark)\n",
        "type": "exercise"
      },
      {
        "id": "y10d_ex5",
        "title": "4-Digit PIN Code Check with .isdigit()",
        "instructions": "A bank PIN must be exactly 4 characters long and only contain digits. Validate with len(pin) == 4 and pin.isdigit().",
        "initialCode": "# PIN Validator\npin = \"\"\n# TODO: while not (len(pin) == 4 and pin.isdigit()): prompt for PIN\nprint(\"PIN Verified\")\n",
        "type": "exercise"
      },
      {
        "id": "y10d_ex6",
        "title": "Presence Check & Non-Blank Stripping",
        "instructions": "Ensure a student surname is not blank and does not contain only spaces using .strip().",
        "initialCode": "# Presence Check\nsurname = \"\"\n# TODO: while surname.strip() == \"\": prompt for surname\nprint(\"Surname:\", surname.strip())\n",
        "type": "exercise"
      },
      {
        "id": "y10d_ex7",
        "title": "Crash-Proof Integer Parsing with try-except",
        "instructions": "Prevent program crashes when a user types letters instead of numbers. Use try...except ValueError inside a while True loop.",
        "initialCode": "# Crash-Proof Input\nwhile True:\n    try:\n        num = int(input(\"Enter a number: \"))\n        break\n    except ValueError:\n        print(\"Error: digits only please!\")\n\nprint(\"Valid integer:\", num)\n",
        "type": "exercise"
      },
      {
        "id": "y10d_ex8",
        "title": "IPv4 Address Format Validator",
        "instructions": "An IPv4 address has 4 numbers separated by dots (e.g. 192.168.1.1). Verify there are 4 parts and each part is 0-255.",
        "initialCode": "# IP Validator\nip_str = input(\"Enter IPv4 address: \")\nparts = ip_str.split('.')\n# TODO: validate 4 parts and each integer between 0 and 255\n",
        "type": "exercise"
      },
      {
        "id": "y10d_ex9",
        "title": "Calendar Date Validator",
        "instructions": "Input day (1-31), month (1-12), and year. Verify the day is valid for the given month (accounting for 30-day months and Feb 28/29).",
        "initialCode": "# Date Validation\nday = int(input(\"Day: \"))\nmonth = int(input(\"Month: \"))\nyear = int(input(\"Year: \"))\n# TODO: validate date according to calendar rules\n",
        "type": "exercise"
      },
      {
        "id": "y10d_ex10",
        "title": "UK Postcode Format Checker",
        "instructions": "Validate basic UK postcode structure: Length must be between 6 and 8 characters with a space. Must start with 1-2 letters and end with 1 digit followed by 2 letters.",
        "initialCode": "# Postcode Validator\npostcode = input(\"Enter UK Postcode: \").strip().upper()\n# TODO: validate basic length and structure\n",
        "type": "exercise"
      },
      {
        "id": "y10d_ex11_challenge",
        "title": "Challenge: Safe Theme Park Ticketing",
        "instructions": "Prompt for visitor age, enforcing range 1 to 120 with validation. Then prompt for ride tier ('Standard' or 'FastTrack'). Calculate final price and display ticket confirmation.",
        "initialCode": "# Challenge: Ticket Validator\n# TODO: validate age (1-120) and ride tier\n# TODO: compute price (\u00a310 child, \u00a318 adult, FastTrack +\u00a38)\n",
        "type": "challenge"
      },
      {
        "id": "y10d_ex12_ninja",
        "title": "Ninja Extension: Luhn Algorithm Bank Card Checksum",
        "instructions": "Implement the Luhn Checksum algorithm on a 16-digit card number: (1) Double every second digit from right to left, (2) If doubled value > 9, subtract 9, (3) Sum all digits, (4) If sum % 10 == 0, card number is VALID.",
        "initialCode": "# Ninja Extension: Luhn Checksum\ncard_number = input(\"Enter 16-digit card number: \").replace(\" \", \"\")\n# TODO: implement Luhn formula verification\n",
        "type": "challenge"
      },
      {
        "id": "y10d_ex13_review",
        "title": "Unit 4 Review: Bank ATM Defensive Cash Withdrawal",
        "instructions": "Simulate an ATM cash withdrawal. Balance = \u00a3500.00, Daily Limit = \u00a3300.00.\nValidation rules: (1) Must be positive, (2) Multiple of \u00a310, (3) <= Balance, (4) <= Daily Limit. Keep prompting until valid, then update and print new balance.",
        "initialCode": "# Unit 4 Comprehensive Review: ATM Cash Withdrawal\nbalance = 500.00\nDAILY_LIMIT = 300.00\n# TODO: defensive validation loop for withdrawal\n",
        "type": "challenge"
      }
    ],
    "examQuestions": [
      {
        "id": "y10d_eq1",
        "title": "Exam Question: Prism Volume and Input Validation (Q05 Style)",
        "questionText": "Amend Q05.py: input base, height, length as floats; validate all > 0; compute area (`0.5*b*h`) and volume (`A*l`); format volume in 8 columns with 2 d.p. followed by 'cubic units'; always print goodbye message. [15 marks]",
        "initialCode": "# -------------------------------------------------------------------\n# Global variables\n# -------------------------------------------------------------------\n# =====> Write your code here\nb = 0.0\nh = 0.0\nl = 0.0\nA = 0.0\nV = 0.0\n\n# -------------------------------------------------------------------\n# Main program\n# -------------------------------------------------------------------\n# =====> Write your code here\n# Take three decimal inputs from the user\n\n# Check for invalid inputs, using relational and logical operators\n\n# Display an error message if any input is invalid\n# Invalid input should not be processed\n\n# Process all valid inputs\n# Calculate the area of the triangle\n\n# Display the area of the triangle, rounded to two decimal places\n\n# Calculate the volume of the prism\n\n# Display the volume of the prism using the <string>.format() function\n# in eight columns with two decimal places\n\n# In all cases, display a goodbye message just before terminating\n",
        "maxMarks": 15,
        "markScheme": [
          "3 marks for float inputs and compound validation",
          "3 marks for rejecting negative/zero values",
          "3 marks for area and volume calculations",
          "3 marks for {:8.2f} string formatting",
          "3 marks for unconditional exit message"
        ]
      }
    ]
  }
];
