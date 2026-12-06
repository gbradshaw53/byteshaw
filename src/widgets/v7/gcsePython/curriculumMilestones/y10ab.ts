import { Milestone } from '../curriculumTypes';

export const MILESTONES_Y10AB: Milestone[] = [
  {
    "id": "y10a",
    "lessonNumber": "Lessons 1\u20133",
    "title": "Python Introduction, Variables, Input/Output & Arithmetic",
    "timePlan": "Y10 Wks 1\u20133",
    "targets": [
      "Explain what an IDE is and compare development environments (IDLE, VS Code, Thonny)",
      "Declare and use variables and constants using UPPERCASE naming standards",
      "Collect and convert user inputs using int(), float(), and str() type casting",
      "Perform calculations with arithmetic operators: divide (/), floor division (//), modulo (%), and powers (**)",
      "Apply hardware & system metrics (CPU clock frequency, memory capacity) to calculations",
      "Design formatted outputs using string concatenation, f-strings, and escape characters"
    ],
    "exercises": [
      {
        "id": "y10a_ex1",
        "title": "Hello World & Multi-Line Output",
        "instructions": "Create a program that prints 'Hello, World!' followed by your name, form group, and favourite computing topic on separate lines using print().",
        "initialCode": "# Hello World & Output\n# TODO: Output 'Hello, World!'\n# TODO: Print your name, form group (e.g. 10A), and favourite topic\n",
        "type": "lesson"
      },
      {
        "id": "y10a_ex2",
        "title": "Greeting & Age Calculator",
        "instructions": "Ask for the user's name and birth year. Calculate their approximate age (2026 - birth_year) and print: 'Hello <name>, you are roughly <age> years old!'\nRemember to cast the birth year to an integer with int().",
        "initialCode": "# Greeting and Age\n# TODO: ask for name (str) and birth year (int)\n# TODO: calculate approximate age (2026 - birth_year)\n# TODO: print 'Hello <name>, you are roughly <age> years old!'\n",
        "type": "lesson"
      },
      {
        "id": "y10a_ex3",
        "title": "Rectangle Area & Perimeter",
        "instructions": "Input the length and width of a room as decimals (floats). Calculate and display: Area (`length * width`) and Perimeter (`2 * (length + width)`).",
        "initialCode": "# Rectangle Calculator\n# TODO: input length (float) and width (float)\n# TODO: calculate area and perimeter\n# TODO: display both values clearly\n",
        "type": "exercise"
      },
      {
        "id": "y10a_ex4",
        "title": "Pizza Slice Sharer (Floor Division & Modulo)",
        "instructions": "Input total pizza slices and the number of friends sharing. Use whole division (//) to find slices per person, and remainder (%) for leftover slices.",
        "initialCode": "# Pizza Sharer\nslices = int(input(\"Total slices: \"))\nfriends = int(input(\"Number of friends: \"))\n\n# TODO: use // to find slices per person\n# TODO: use % to find leftover slices\n",
        "type": "exercise"
      },
      {
        "id": "y10a_ex5",
        "title": "Time Converter (Seconds to Hours, Mins & Secs)",
        "instructions": "Input total duration in seconds. Use // and % to calculate: whole hours (// 3600), remaining minutes ((% 3600) // 60), and remaining seconds (% 60). Format as 'H hours, M mins, S secs'.",
        "initialCode": "# Time Breakdown\ntotal_seconds = int(input(\"Enter duration in seconds: \"))\n\n# TODO: calculate hours, minutes, and seconds\n# TODO: print formatted as 'H hours, M mins, S secs'\n",
        "type": "exercise"
      },
      {
        "id": "y10a_ex6",
        "title": "Cash Machine Note Dispenser",
        "instructions": "Input a cash withdrawal amount in whole pounds. Calculate how many \u00a320, \u00a310, and \u00a35 notes are needed, plus leftover \u00a31 coins using // and %.",
        "initialCode": "# Cash Dispenser\namount = int(input(\"Enter total \u00a3 amount: \"))\n\n# TODO: calculate count of \u00a320, \u00a310, \u00a35 notes and \u00a31 coins\n",
        "type": "exercise"
      },
      {
        "id": "y10a_ex7",
        "title": "Cylinder Volume Calculator (Constants & Powers)",
        "instructions": "Define a constant PI = 3.14159 in UPPERCASE. Input cylinder radius and height as floats. Calculate volume = `PI * (radius ** 2) * height` and print rounded to 2 decimal places.",
        "initialCode": "# Cylinder Volume\nPI = 3.14159\n# TODO: input radius (float) and height (float)\n# TODO: calculate volume using PI * (radius ** 2) * height\n",
        "type": "exercise"
      },
      {
        "id": "y10a_ex8",
        "title": "Circle Area & Circumference",
        "instructions": "Define PI = 3.14159. Input circle radius (float). Calculate: (1) Circumference = `2 * PI * radius`, (2) Area = `PI * (radius ** 2)`. Output both rounded to 2 decimal places with clear labels.",
        "initialCode": "# Circle Calculator\nPI = 3.14159\n# TODO: calculate circumference and area\n",
        "type": "exercise"
      },
      {
        "id": "y10a_ex9",
        "title": "Temperature Converter (Fahrenheit to Celsius)",
        "instructions": "Input temperature in Fahrenheit as float. Convert to Celsius using the formula: C = (F - 32) * (5 / 9). Print the result rounded to 1 decimal place.",
        "initialCode": "# Fahrenheit to Celsius Converter\n# TODO: input fahrenheit (float) and convert to celsius\n",
        "type": "exercise"
      },
      {
        "id": "y10a_ex10",
        "title": "Byte & Megabyte Storage Calculator",
        "instructions": "Input file size in Megabytes (MB) as float. Calculate: (1) Kilobytes (`MB * 1024`), (2) Bytes (`KB * 1024`), (3) Bits (`Bytes * 8`). Format numbers with commas.",
        "initialCode": "# Storage Unit Converter\nmb = float(input(\"Enter file size in MB: \"))\n# TODO: calculate KB, Bytes, and Bits\n",
        "type": "exercise"
      },
      {
        "id": "y10a_ex11",
        "title": "CPU Clock Speed & Instruction Timing",
        "instructions": "In CPU theory, Clock Cycle Time = 1 / Frequency. Input CPU clock speed in GHz (e.g. 3.2 GHz). Calculate: (1) Frequency in Hz (`GHz * 10**9`), (2) Single cycle time in nanoseconds, (3) Total instructions executed in 10 seconds assuming 1.2 cycles per instruction.",
        "initialCode": "# CPU Frequency & Instruction Estimator\nghz = float(input(\"CPU Clock Speed in GHz: \"))\n# TODO: compute Hz, nanoseconds per cycle, and 10-second instruction capacity\n",
        "type": "exercise"
      },
      {
        "id": "y10a_ex12",
        "title": "Trip Fuel Cost Estimator",
        "instructions": "A car travels D miles, consuming fuel at MPG (miles per gallon). Fuel costs P pence per litre (1 gallon = 4.546 litres).\nInput distance, MPG, and fuel price per litre. Calculate total fuel in litres needed and total trip cost in \u00a3.",
        "initialCode": "# Fuel Cost Estimator\nLITRES_PER_GALLON = 4.546\n# TODO: input distance, mpg, price_per_litre\n# TODO: calculate gallons, litres, and total cost in pounds\n",
        "type": "exercise"
      },
      {
        "id": "y10a_ex13_challenge",
        "title": "Challenge: Receipt with VAT & Multi-Item Discount",
        "instructions": "Input item 1 (name, price, qty) and item 2 (name, price, qty). Calculate subtotal, apply a 10% discount if subtotal exceeds \u00a350, add 20% VAT, and print a formatted receipt.",
        "initialCode": "# Challenge: VAT Receipt\nVAT_RATE = 0.20\n# TODO: input details for two items, calculate totals, VAT, and print\n",
        "type": "challenge"
      },
      {
        "id": "y10a_ex14_ninja",
        "title": "Ninja Extension: Compound Interest & Savings Growth",
        "instructions": "Calculate compound savings growth: Total = `Principal * ((1 + (Rate / 100)) ** Years)`. Input principal amount (\u00a3), annual interest rate (%), and number of years (int). Output final balance and total interest earned rounded to 2 d.p.",
        "initialCode": "# Ninja Extension: Compound Interest\n# TODO: input principal, annual rate, and years\n# TODO: calculate final balance using power operator (**)\n",
        "type": "challenge"
      },
      {
        "id": "y10a_ex15_review",
        "title": "Unit 1 Review: School IT Lab Budget Planner",
        "instructions": "A school buys N desktop computers and M monitors.\nInput: computer count, unit price (\u00a3), monitor count, unit price (\u00a3), delivery fee (\u00a3).\nCalculate: hardware subtotal, 5% educational discount, 20% VAT on discounted subtotal, total expenditure, and average cost per workstation.",
        "initialCode": "# Unit 1 Comprehensive Review: Budget Planner\nVAT_RATE = 0.20\nDISCOUNT_RATE = 0.05\n# TODO: collect inputs, perform arithmetic with constants, and output detailed summary\n",
        "type": "challenge"
      }
    ],
    "examQuestions": [
      {
        "id": "y10a_eq1",
        "title": "Exam Question: Fix and Complete Bill Calculator (Q01 Style)",
        "questionText": "Suggested time: 20 minutes\nA programmer is developing a program to calculate the split bill for a group at a restaurant.\n\nOpen file Q01_Bill.py\nAmend the code to:\n\u2022 fix the syntax error on line 5\n\u2022 fix the NameError on line 8\n\u2022 change the identifier n to a more meaningful name representing the number of people\n\u2022 fix the syntax error on line 18\n\u2022 add a comment on line 21 to describe why float() is needed\n\u2022 prompt the user for the total bill amount and accept input as a decimal\n\u2022 calculate the amount each person pays by dividing the total bill by the number of people\n\u2022 fix the logic error on line 32 so the program calculates individual share correctly.\n\nDo not add any additional functionality.\nSave your amended code as Q01FINISHED.py\n[10 marks]",
        "initialCode": "# -------------------------------------------------------------------\n# Global variables\n# -------------------------------------------------------------------\n# ===> Fix the syntax error\ntotal_bill == 0.0\n\n# ===> Fix the NameError\npeople_count == 0\nshare = 0.0\n\n# ===> Change the name of the variable 'n' to be more meaningful\nn = 0\n\n# -------------------------------------------------------------------\n# Main program\n# -------------------------------------------------------------------\n# ===> Fix the syntax error\nprint \"--- Restaurant Bill Splitter ---\")\n\n# ===> Add a comment to describe why float() is needed\n\ntotal_bill = float (input (\"Enter total bill amount: \"))\n\n# ===> Ask the user for the number of people and store the value\n#      in your renamed variable\n\n\n# ===> Calculate share by dividing total_bill by the number of people\n\n\n# ===> Fix the logic error on output calculation\nprint (\"Each person pays: \", total_bill * n)\n",
        "maxMarks": 10,
        "markScheme": [
          "1 mark for fixing assignment syntax",
          "1 mark for meaningful identifier naming",
          "1 mark for float casting with explanation",
          "1 mark for integer casting",
          "2 marks for correct share division arithmetic",
          "4 marks for execution without errors"
        ]
      }
    ]
  },
  {
    "id": "y10b",
    "lessonNumber": "Lessons 4\u20136",
    "title": "Selection \u2014 Making Decisions in Code & Flowcharts",
    "timePlan": "Y10 Wks 4\u20137",
    "targets": [
      "Construct relational expressions using ==, !=, <, >, <=, >=",
      "Build branching decision trees with if, elif, and else statements",
      "Combine compound conditions using Boolean operators: AND, OR, and NOT",
      "Implement nested selection logic with proper Python indentation",
      "Map and trace flowchart decision diamonds to working Python code"
    ],
    "exercises": [
      {
        "id": "y10b_ex1",
        "title": "Odd or Even Number Check",
        "instructions": "Ask the user for a whole number. Use the modulo operator (%) to check if number % 2 is 0 ('Even') or 1 ('Odd').",
        "initialCode": "# Odd or Even?\nnumber = int(input(\"Enter a whole number: \"))\n# TODO: if number % 2 is 0, print \"Even\", otherwise print \"Odd\"\n",
        "type": "lesson"
      },
      {
        "id": "y10b_ex2",
        "title": "GCSE Grade Boundary Calculator",
        "instructions": "Ask for an exam mark out of 100. Print 'Grade 9' for 85+, 'Grade 7' for 70-84, 'Grade 5' for 50-69, 'Grade 4' for 40-49, and 'U' for under 40.",
        "initialCode": "# Grade Calculator\nmark = int(input(\"Enter a mark out of 100: \"))\n# TODO: use if, elif, and else to print the correct grade\n",
        "type": "exercise"
      },
      {
        "id": "y10b_ex3",
        "title": "Cinema Ticket Discount (OR Operator)",
        "instructions": "A cinema gives a discounted ticket if you are under 12 OR 65 and over. Ask for an age and print 'Discount Ticket' or 'Standard Ticket'.",
        "initialCode": "# Cinema Ticket\nage = int(input(\"Enter your age: \"))\n# TODO: use 'or' to check the age rules\n",
        "type": "exercise"
      },
      {
        "id": "y10b_ex4",
        "title": "Positive, Negative, or Zero",
        "instructions": "Ask for a number and print whether it is positive (> 0), negative (< 0), or exactly zero (== 0).",
        "initialCode": "# Positive, Negative, or Zero\nnum = float(input(\"Enter a number: \"))\n# TODO: use if, elif, else to check and print\n",
        "type": "exercise"
      },
      {
        "id": "y10b_ex5",
        "title": "Driving Licence Eligibility (AND Operator)",
        "instructions": "To qualify for a full licence, a driver must be 17 or older AND have passed the theory test. Check both conditions and print eligibility.",
        "initialCode": "# Driving Checker\nage = int(input(\"Enter age: \"))\npassed_theory = input(\"Passed theory test? (y/n): \").lower() == 'y'\n# TODO: check age >= 17 and passed_theory is True\n",
        "type": "exercise"
      },
      {
        "id": "y10b_ex6",
        "title": "Leap Year Logic (Compound Century Rule)",
        "instructions": "A year is a leap year if divisible by 4, but century years (divisible by 100) are only leap years if also divisible by 400. Write the logical condition.",
        "initialCode": "# Leap Year Logic\nyear = int(input(\"Enter a year: \"))\n# TODO: use compound logic ((year % 4 == 0 and year % 100 != 0) or (year % 400 == 0))\n",
        "type": "exercise"
      },
      {
        "id": "y10b_ex7",
        "title": "Theme Park Ride Height & Adult Supervision",
        "instructions": "A roller coaster rules: Height >= 140cm: can ride alone. Height 120cm - 139cm: can ride only with an accompanying adult. Height < 120cm: cannot ride.",
        "initialCode": "# Theme Park Ride Checker\nheight = int(input(\"Enter height in cm: \"))\n# TODO: implement nested conditions checking height and adult supervision\n",
        "type": "exercise"
      },
      {
        "id": "y10b_ex8",
        "title": "Triangle Inequality & Classifier (Nested IFs)",
        "instructions": "Input 3 side lengths (a, b, c). First verify triangle validity (a + b > c and a + c > b and b + c > a). If valid, classify as Equilateral, Isosceles, or Scalene.",
        "initialCode": "# Triangle Classifier\na = float(input(\"Side A: \"))\nb = float(input(\"Side B: \"))\nc = float(input(\"Side C: \"))\n# TODO: check triangle validity then classify shape\n",
        "type": "exercise"
      },
      {
        "id": "y10b_ex9",
        "title": "Flowchart Selection Mapping: Speed Camera Alert",
        "instructions": "Map a speed camera flowchart into code:\nSpeed limit = 50 mph. If speed <= 50: 'Within limit'. If 51-59: 'Warning notice'. If 60-75: 'Speed awareness course or \u00a3100 fine'. If > 75: 'Court summons'.",
        "initialCode": "# Speed Camera Decision Flow\nspeed = int(input(\"Recorded vehicle speed (mph): \"))\n# TODO: translate flowchart decision diamonds into if-elif-else\n",
        "type": "exercise"
      },
      {
        "id": "y10b_ex10",
        "title": "Shipping Cost Calculator with Weight & Express Options",
        "instructions": "Calculate parcel delivery cost:\nUnder 1kg: \u00a32.50. 1kg to 5kg: \u00a34.50. Over 5kg: \u00a38.00.\nThen ask if express delivery is requested (adds \u00a33.00) and if insurance is required (adds \u00a31.50).",
        "initialCode": "# Parcel Shipping Calculator\nweight = float(input(\"Parcel weight in kg: \"))\nexpress = input(\"Express delivery? (y/n): \").lower() == 'y'\ninsurance = input(\"Include insurance? (y/n): \").lower() == 'y'\n# TODO: calculate base cost, then add optional extras\n",
        "type": "exercise"
      },
      {
        "id": "y10b_ex11",
        "title": "OS Memory Management & RAM Paging Alert",
        "instructions": "In operating systems, memory management prevents system lockups.\nInput total RAM installed (GB) and current RAM in use (GB).\nCalculate % used. If >= 90%: 'CRITICAL: Trigger Virtual Memory Paging'. If 75-89%: 'WARNING: High RAM usage'. Otherwise: 'HEALTHY: Normal operations'.",
        "initialCode": "# OS Memory Alert System\ntotal_ram = float(input(\"Total RAM installed (GB): \"))\nused_ram = float(input(\"RAM currently in use (GB): \"))\n# TODO: calculate percentage and output threshold alert\n",
        "type": "exercise"
      },
      {
        "id": "y10b_ex12",
        "title": "Quadratic Equation Discriminant & Root Classifier",
        "instructions": "Input coefficients a, b, c for quadratic equation (ax^2 + bx + c = 0).\nCalculate discriminant `D = (b**2) - (4*a*c)`. If D > 0: print 'Two distinct real roots'. If D == 0: print 'One repeated real root'. If D < 0: print 'No real roots (Complex roots)'.",
        "initialCode": "# Quadratic Root Classifier\na = float(input(\"a: \"))\nb = float(input(\"b: \"))\nc = float(input(\"c: \"))\n# TODO: compute discriminant D = b**2 - 4*a*c and classify roots\n",
        "type": "exercise"
      },
      {
        "id": "y10b_ex13_challenge",
        "title": "Challenge: Multi-Factor Secure Login System",
        "instructions": "Implement a 3-step security check:\n(1) Username must equal 'admin'. If wrong, output 'Unknown user'.\n(2) Password must equal 'Secret99'. If wrong, output 'Invalid password'.\n(3) 2FA PIN must equal 4821. If wrong, output '2FA verification failed'.\nIf all 3 pass, output 'Access Granted'.",
        "initialCode": "# Challenge: Multi-Factor Login\nuser = input(\"Username: \")\npwd = input(\"Password: \")\n# TODO: use nested if statements to test credentials\n",
        "type": "challenge"
      },
      {
        "id": "y10b_ex14_ninja",
        "title": "Ninja Extension: Rock Paper Scissors Lizard Spock",
        "instructions": "Build an extended Rock-Paper-Scissors-Lizard-Spock referee using nested selection rules (Scissors cuts Paper, Paper covers Rock, Rock crushes Lizard, Lizard poisons Spock, Spock smashes Scissors, Scissors decapitates Lizard, Lizard eats Paper, Paper disproves Spock, Spock vaporizes Rock, Rock crushes Scissors).",
        "initialCode": "# Ninja Extension: RPSLS Referee\np1 = input(\"Player 1 choice: \").lower()\np2 = input(\"Player 2 choice: \").lower()\n# TODO: implement complete rule matrix with selection\n",
        "type": "challenge"
      },
      {
        "id": "y10b_ex15_review",
        "title": "Unit 2 Review: Network Firewall Rule Evaluator",
        "instructions": "Simulate a network packet filter checking 4 rules:\n\u2022 Block if Port == 23 (Telnet - unencrypted) or Port > 65535\n\u2022 Block if Protocol == 'UDP' and Packet Size > 1500 KB (DDoS risk)\n\u2022 Block if Source IP starts with '10.99.' (blacklisted range)\n\u2022 Otherwise print 'PACKET FORWARDED' with destination details.",
        "initialCode": "# Unit 2 Comprehensive Review: Firewall Rule Evaluator\nip = input(\"Source IP: \")\nport = int(input(\"Port number: \"))\nprotocol = input(\"Protocol (TCP/UDP/ICMP): \").upper()\nsize = float(input(\"Packet size in KB: \"))\n# TODO: implement compound Boolean filtering\n",
        "type": "challenge"
      }
    ],
    "examQuestions": [
      {
        "id": "y10b_eq1",
        "title": "Exam Question: Item Purchase Calculator with Selection (Q04 Style)",
        "questionText": "Amend Q04.py: validate category (1 count, 5 weight), cast inputs, compute total cost, check negative values, and output total cost. [10 marks]",
        "initialCode": "# -------------------------------------------------------------------\n# Constants\n# -------------------------------------------------------------------\nPURCHASE_TYPE_ITEM = 1\nPURCHASE_TYPE_WEIGHT = 5\n\nPRICE_PER_KILOGRAM = 3.45\nPRICE_PER_ITEM = 1.23\n\n# -------------------------------------------------------------------\n# Global variables\n# -------------------------------------------------------------------\nweight = 0.0\ncount = 0\ntotalCost = 0.0\n\n# =====> Create an integer variable named purchaseType and set it to 0\n\n\n# -------------------------------------------------------------------\n# Main program\n# -------------------------------------------------------------------\npurchaseType = int (input (\"Enter a purchase type (1 or 5) \"))\n\n# =====> Complete the line with the correct logical operator and the correct constant\nif ((purchaseType !=         )          (purchaseType != PURCHASE_TYPE_WEIGHT)):\n    print (\"Invalid purchase type\")\n\n# =====> Complete the line with the correct constant\nelif (purchaseType ==         ):\n\n    # =====> Complete the line to accept a real value for the weight in kilograms\n    weight =         (input (\"Enter weight in kilograms \"))\n    if (weight <= 0):\n        print (\"Invalid weight\")\n    else:\n        # =====> Complete the line to calculate the total cost based on weight\n        totalCost = weight      PRICE_PER_KILOGRAM\nelse:\n    count = int (input (\"Enter count of items \"))\n    # =====> Complete the line to check for a 0 or negative count of items\n    if (count         ):\n        print (\"Invalid number of items\")\n    else:\n        totalCost = count * PRICE_PER_ITEM\n\n# =====> Complete the line with the correct relational operator\nif (totalCost          0.0):\n\n    # =====> Add a line to display an informative message and the total cost\n",
        "maxMarks": 10,
        "markScheme": [
          "1 mark for variable initialization",
          "2 marks for purchase type logical validation",
          "2 marks for weight float validation and calculation",
          "2 marks for item count validation and calculation",
          "3 marks for output matching mark scheme"
        ]
      }
    ]
  }
];
