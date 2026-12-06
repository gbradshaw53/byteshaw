import { Milestone } from '../curriculumTypes';

export const MILESTONES_Y10GH: Milestone[] = [
  {
    "id": "y10g",
    "lessonNumber": "Lessons 21\u201324",
    "title": "Lists, Data Structures & Searching/Sorting Algorithms (8 Weeks Extended)",
    "timePlan": "Y10 Wks 23\u201330",
    "targets": [
      "Declare lists and access elements with zero-based indexing and negative indices",
      "Mutate lists dynamically with .append(), .pop(), .insert(), and len()",
      "Implement and trace Linear Search algorithms across datasets",
      "Implement and trace Binary Search algorithms on sorted lists",
      "Implement Bubble Sort and compare algorithm time complexity (O(N) vs O(N^2))",
      "Manipulate 2D grids/matrices and sit GCSE Summer Examinations"
    ],
    "exercises": [
      {
        "id": "y10g_ex1",
        "title": "Your First List & Indexing",
        "instructions": "Create a list of 5 computing terms. Print the first element (index 0), the last element (index -1), and iterate through all elements using a for loop.",
        "initialCode": "# Your First List\nterms = [\"CPU\", \"RAM\", \"ALU\", \"Register\", \"Bus\"]\n# TODO: print first, last, and loop through all\n",
        "type": "lesson"
      },
      {
        "id": "y10g_ex2",
        "title": "Adding, Inserting & Removing (.append, .insert, .pop)",
        "instructions": "Start with an empty list items = []. Collect 3 items using .append(), insert 'VIP' at index 0 using .insert(0, 'VIP'), and remove the last item using .pop().",
        "initialCode": "# List Operations\nitems = []\n# TODO: append 3 items, insert at 0, pop last item\nprint(\"Final list:\", items)\n",
        "type": "exercise"
      },
      {
        "id": "y10g_ex3",
        "title": "Manual List Statistics (Sum, Min, Max, Mean)",
        "instructions": "Given scores = [45, 82, 91, 63, 77, 88], write a loop to calculate sum, lowest score, and highest score without using sum(), min(), or max().",
        "initialCode": "# Manual List Stats\nscores = [45, 82, 91, 63, 77, 88]\n# TODO: loop to compute sum, min, max, average\n",
        "type": "exercise"
      },
      {
        "id": "y10g_ex4",
        "title": "Linear Search Implementation",
        "instructions": "Input a target name. Iterate through names = ['Alice', 'Bob', 'Charlie', 'David', 'Emma'] to find its index. If not found, output 'Not found'.",
        "initialCode": "# Linear Search\nnames = [\"Alice\", \"Bob\", \"Charlie\", \"David\", \"Emma\"]\ntarget = input(\"Enter name to find: \")\n# TODO: linear search implementation\n",
        "type": "exercise"
      },
      {
        "id": "y10g_ex5",
        "title": "Binary Search with Comparison Counter",
        "instructions": "Implement Binary Search on numbers = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]. Count how many comparisons it takes to find the target number.",
        "initialCode": "# Binary Search\nnumbers = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]\ntarget = int(input(\"Target number: \"))\nlow = 0\nhigh = len(numbers) - 1\n# TODO: binary search loop with comparisons counter\n",
        "type": "exercise"
      },
      {
        "id": "y10g_ex6",
        "title": "Linear Search Collecting All Matches",
        "instructions": "Given data = [12, 45, 67, 12, 89, 12, 34], search for a target number and return a list of all index positions where it appears.",
        "initialCode": "# Multiple Match Search\ndata = [12, 45, 67, 12, 89, 12, 34]\ntarget = int(input(\"Number: \"))\nmatches = []\n# TODO: collect all matching indices\nprint(\"Matching indices:\", matches)\n",
        "type": "exercise"
      },
      {
        "id": "y10g_ex7",
        "title": "Optimized Bubble Sort with Early Exit Flag",
        "instructions": "Implement Bubble Sort on a list of integers. Include a 'swapped' boolean flag to exit early if the list becomes sorted before all passes finish.",
        "initialCode": "# Optimized Bubble Sort\nitems = [64, 34, 25, 12, 22, 11, 90]\n# TODO: nested loops with swapped flag\nprint(\"Sorted:\", items)\n",
        "type": "exercise"
      },
      {
        "id": "y10g_ex8",
        "title": "2D Grid Matrix & Tic-Tac-Toe Board",
        "instructions": "Create a 3x3 grid as a list of lists. Print each row. Allow the user to place an 'X' at row, col and re-display the updated grid.",
        "initialCode": "# 2D Matrix Grid\ngrid = [\n    [' ', ' ', ' '],\n    [' ', ' ', ' '],\n    [' ', ' ', ' ']\n]\n# TODO: print grid and update position\n",
        "type": "exercise"
      },
      {
        "id": "y10g_ex9",
        "title": "Merge Two Sorted Lists Routine",
        "instructions": "Given list1 = [3, 8, 15, 22] and list2 = [2, 9, 14, 28, 35], merge them into a single sorted list using two pointer indices in O(N) time.",
        "initialCode": "# Merge Sorted Lists\nlist1 = [3, 8, 15, 22]\nlist2 = [2, 9, 14, 28, 35]\nmerged = []\n# TODO: two-pointer merge\nprint(\"Merged:\", merged)\n",
        "type": "exercise"
      },
      {
        "id": "y10g_ex10",
        "title": "List Deduplication Routine (Preserving Order)",
        "instructions": "Given raw_items = [4, 7, 2, 4, 9, 7, 1, 2, 8], create a new list containing only unique items while preserving their first occurrence order.",
        "initialCode": "# List Deduplication\nraw_items = [4, 7, 2, 4, 9, 7, 1, 2, 8]\nunique_items = []\n# TODO: loop and append only non-duplicates\nprint(\"Unique:\", unique_items)\n",
        "type": "exercise"
      },
      {
        "id": "y10g_ex11",
        "title": "Card Deck Shuffler (Fisher-Yates Algorithm)",
        "instructions": "Create a 52-card deck (e.g. ['AS', '2S'...'KH']). Implement the Fisher-Yates shuffle algorithm by swapping each element with a random index from 0 to i.",
        "initialCode": "# Fisher-Yates Shuffler\nimport random\ndeck = [f\"{r}{s}\" for s in ['H', 'D', 'C', 'S'] for r in ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']]\n# TODO: implement in-place shuffle\nprint(\"Shuffled top 5:\", deck[:5])\n",
        "type": "exercise"
      },
      {
        "id": "y10g_ex12",
        "title": "Frequency Distribution Histogram Printer",
        "instructions": "Given grades = ['A', 'B', 'A', 'C', 'A', 'B', 'U', 'B', 'A'], count occurrences of each grade and print a text bar chart using asterisks (e.g. `A: ****`).",
        "initialCode": "# Histogram Printer\ngrades = ['A', 'B', 'A', 'C', 'A', 'B', 'U', 'B', 'A']\n# TODO: count unique grades and print asterisk bar chart\n",
        "type": "exercise"
      },
      {
        "id": "y10g_ex13",
        "title": "Matrix Transposition (2D List Flip)",
        "instructions": "Given a 3x3 matrix, transpose it so that rows become columns: trans[col][row] = matrix[row][col]. Print original and transposed matrices.",
        "initialCode": "# Matrix Transpose\nmatrix = [\n    [1, 2, 3],\n    [4, 5, 6],\n    [7, 8, 9]\n]\n# TODO: compute transpose matrix\n",
        "type": "exercise"
      },
      {
        "id": "y10g_ex14_challenge",
        "title": "Challenge: Alphabetical Surnames Bubble Sort",
        "instructions": "Sort a list of student surnames alphabetically using Bubble Sort. Display the list state after each outer pass.",
        "initialCode": "# Challenge: String Bubble Sort\nsurnames = [\"Smith\", \"Adams\", \"Taylor\", \"Brown\", \"Clark\", \"Evans\"]\n# TODO: Bubble Sort with pass output\nprint(\"Alphabetical:\", surnames)\n",
        "type": "challenge"
      },
      {
        "id": "y10g_ex15_ninja",
        "title": "Ninja Extension: Connect-4 Horizontal & Vertical Line Detector",
        "instructions": "Given a 6-row by 7-column Connect-4 grid, write an algorithm to detect if 4 consecutive identical counters ('X' or 'O') exist in any horizontal row or vertical column.",
        "initialCode": "# Ninja Extension: Connect-4 Line Detector\ngrid = [\n    ['.', '.', '.', '.', '.', '.', '.'],\n    ['.', '.', '.', '.', '.', '.', '.'],\n    ['.', 'X', 'X', 'X', 'X', '.', '.'],\n    ['.', 'O', 'O', '.', '.', '.', '.'],\n    ['.', '.', '.', '.', '.', '.', '.'],\n    ['.', '.', '.', '.', '.', '.', '.']\n]\n# TODO: check horizontal and vertical 4-in-a-row lines\n",
        "type": "challenge"
      },
      {
        "id": "y10g_ex16_review",
        "title": "Unit 7 Review: High-Scores Leaderboard & Rank Search",
        "instructions": "Manage a leaderboard of players and scores.\nFunctions:\n(1) add_player(name, score)\n(2) sort_leaderboard_descending() using Bubble Sort\n(3) find_rank_by_score(score) using Binary Search\n(4) display_top_5() with medals.",
        "initialCode": "# Unit 7 Comprehensive Review: Leaderboard Manager\nleaderboard = [\n    [\"Alice\", 850],\n    [\"Bob\", 620],\n    [\"Charlie\", 940],\n    [\"David\", 410],\n    [\"Emma\", 780]\n]\n# TODO: sort, search, and display top 5\n",
        "type": "challenge"
      }
    ],
    "examQuestions": [
      {
        "id": "y10g_eq1",
        "title": "Exam Question: Pasta Shapes List & Menu Subprograms (Q06 Style)",
        "questionText": "Amend Q06.py: complete getChoice() menu input, complete getShape(list) picking random index, complete addShape(list) appending string, and manage loop until option 4. [15 marks]",
        "initialCode": "# -------------------------------------------------------------------\n# Import libraries\n# -------------------------------------------------------------------\nimport random\n\n# -------------------------------------------------------------------\n# Constants\n# -------------------------------------------------------------------\nGET = 1\nADD = 2\nSHOW = 3\nEXIT = 4\n\n# -------------------------------------------------------------------\n# Global variables\n# -------------------------------------------------------------------\npastaShapes = [\"Bigoli\", \"Strozzapreti\", \"Trofie\", \"Gigli\", \"Chitarra\",\n               \"Penne\", \"Orecchiette\", \"Tagliatelle\", \"Chonchiglie\",\n               \"Fusilli\"]\n\nshape = \"\"\nchoice = 0\n\n# -------------------------------------------------------------------\n# Subprograms\n# -------------------------------------------------------------------\n# Get a menu item from the user\ndef getChoice ():\n    print (\"1 - get a shape\")\n    print (\"2 - add a shape\")\n    print (\"3 - show the shapes\")\n    print (\"4 - exit program\")\n    # =====> Write your code here\n\n# Display all the shapes\ndef showShapes (pTable):\n    for pasta in pTable:\n        print (pasta)\n\n# Get a random shape\ndef getShape (pTable):\n    # =====> Write your code here\n    pass\n\n# Add a shape\ndef addShape (pTable):\n    # =====> Write your code here\n    pass\n\n# -------------------------------------------------------------------\n# Main program\n# -------------------------------------------------------------------\nchoice = getChoice ()\n# =====> Complete main loop and dispatch logic\n",
        "maxMarks": 15,
        "markScheme": [
          "2 marks for getChoice return value",
          "3 marks for random index pick with getShape",
          "3 marks for list append in addShape",
          "4 marks for loop dispatch logic",
          "3 marks for error handling on invalid choice"
        ]
      }
    ]
  },
  {
    "id": "y10h",
    "lessonNumber": "Lessons 25\u201328",
    "title": "Saving Data (File Handling) & Year 10 Capstone Project",
    "timePlan": "Y10 Wks 31\u201333",
    "targets": [
      "Open, read ('r'), write ('w'), and append ('a') data to permanent text files",
      "Parse and generate CSV (Comma-Separated Values) records with .split(',')",
      "Manage file streams safely and close all open handles properly",
      "Integrate subroutines, lists, validation, and file persistence into unified software",
      "Complete the Year 10 GCSE Mini-Project Tournament Management System"
    ],
    "exercises": [
      {
        "id": "y10h_ex1",
        "title": "Passing Lists to Functions",
        "instructions": "Write a function find_highest(scores) that iterates through a list parameter and returns the maximum value. Test with test_scores = [45, 88, 72, 95, 63].",
        "initialCode": "# Passing Lists to Functions\ndef find_highest(scores):\n    # TODO: return max value\n    pass\n\ntest_scores = [45, 88, 72, 95, 63]\nprint(\"Highest:\", find_highest(test_scores))\n",
        "type": "lesson"
      },
      {
        "id": "y10h_ex2",
        "title": "Filtering Lists in Functions",
        "instructions": "Write get_evens(numbers) that takes a list and returns a new list containing only the even numbers.",
        "initialCode": "# List Filtering\ndef get_evens(numbers):\n    # TODO: return evens list\n    pass\n\nprint(\"Evens:\", get_evens([1, 2, 3, 4, 5, 6]))\n",
        "type": "exercise"
      },
      {
        "id": "y10h_ex3",
        "title": "Writing and Reading Text Files ('w' and 'r')",
        "instructions": "Write 3 lines of notes to 'notes.txt' using write mode ('w'). Close the file, then open it in read mode ('r') and print its contents.",
        "initialCode": "# Basic File I/O\n# TODO: write to 'notes.txt' and close\n# TODO: read from 'notes.txt', print, and close\n",
        "type": "exercise"
      },
      {
        "id": "y10h_ex4",
        "title": "Appending to Log Files ('a' Mode)",
        "instructions": "Open 'log.txt' in append mode ('a') so existing data is preserved. Prompt for a log message and write it with a newline '\\n'.",
        "initialCode": "# Appending to Files\nevent = input(\"Enter log message: \")\n# TODO: open in 'a' mode, write event + '\\n', close\n",
        "type": "exercise"
      },
      {
        "id": "y10h_ex5",
        "title": "Parsing CSV Records with .split(',')",
        "instructions": "Given record = 'Alice,85,Pass', split by comma, cast the score to integer, and print a formatted summary.",
        "initialCode": "# CSV Parsing\nrecord = \"Alice,85,Pass\"\n# TODO: split record and display fields\n",
        "type": "exercise"
      },
      {
        "id": "y10h_ex6",
        "title": "Counting Non-Blank File Lines",
        "instructions": "Read a multi-line text file, count how many lines contain non-whitespace text, and calculate total character count.",
        "initialCode": "# File Line Counter\n# TODO: read 'data.txt' and count non-blank lines\n",
        "type": "exercise"
      },
      {
        "id": "y10h_ex7",
        "title": "CSV Gradebook & Average Score Calculator",
        "instructions": "Simulate reading a CSV gradebook: 'Alice,88\\nBob,74\\nCharlie,95\\nDavid,62'. Calculate total students, class average, and top student name.",
        "initialCode": "# CSV Gradebook Analyzer\ncsv_data = \"\"\"Alice,88\\nBob,74\\nCharlie,95\\nDavid,62\"\"\"\n# TODO: parse CSV lines, compute stats, output summary\n",
        "type": "exercise"
      },
      {
        "id": "y10h_ex8",
        "title": "File-Backed User Authentication Store",
        "instructions": "Implement: (1) register_user(user, pwd) -> appends 'user,pwd\\n' to 'users.txt', (2) login_user(user, pwd) -> reads 'users.txt' and returns True if match found.",
        "initialCode": "# User Authentication File Store\ndef register_user(user, pwd): pass\ndef login_user(user, pwd): pass\n\n# TODO: test registration and login\n",
        "type": "exercise"
      },
      {
        "id": "y10h_ex9",
        "title": "Web Server Access Log Status Counter",
        "instructions": "Given server log lines, parse HTTP response status codes (200, 404, 500) and count the frequency of each error type.",
        "initialCode": "# Log Status Counter\nlogs = \"\"\"192.168.1.1 - 200\\n10.0.0.4 - 404\\n172.16.0.2 - 200\\n192.168.1.5 - 500\"\"\"\n# TODO: count status code occurrences\n",
        "type": "exercise"
      },
      {
        "id": "y10h_ex10",
        "title": "Inventory Stock File Manager (Updating CSV in place)",
        "instructions": "Manage store inventory in 'stock.csv' ('Item,Price,Quantity'). Write a function update_quantity(item_name, delta_qty) that reads the file, updates the item's count, and writes back the updated records.",
        "initialCode": "# Inventory File Updater\ndef update_quantity(item_name, delta_qty):\n    # TODO: parse, update count, and save\n    pass\n",
        "type": "exercise"
      },
      {
        "id": "y10h_ex11_challenge",
        "title": "Challenge: Student Marksheet File Manager",
        "instructions": "Build a menu-driven file system: (1) Add student record to 'scores.txt', (2) View all saved records, (3) Calculate and display class average and highest mark.",
        "initialCode": "# Challenge: Marksheet System\n# TODO: implement file-backed menu system\n",
        "type": "challenge"
      },
      {
        "id": "y10h_ex12_ninja",
        "title": "Ninja Extension: JSON Data Serialization with json.dump/load",
        "instructions": "In modern software development, structured data is stored as JSON.\nWrite functions save_game(state_dict, filename) using json.dump(), and load_game(filename) returning the dictionary using json.load().",
        "initialCode": "# Ninja Extension: JSON Persistence\nimport json\n\ndef save_game(state, filename=\"save.json\"):\n    # TODO: write dictionary as json\n    pass\n\ndef load_game(filename=\"save.json\"):\n    # TODO: read and return json dictionary\n    pass\n",
        "type": "challenge"
      },
      {
        "id": "y10h_ex13_review",
        "title": "Unit 8 Capstone: Year 10 GCSE Mini-Project \u2014 Tournament Manager",
        "instructions": "Build the grand end-of-year Tournament Management System:\n1. Modular subroutines (display_menu, add_team, record_score, sort_teams, save_results)\n2. Lists for team rosters and scores\n3. Validation loops for score entry (0-100)\n4. Bubble Sort to rank teams by points\n5. Binary Search to look up a team's final rank\n6. File I/O writing standings to 'tournament_results.txt'.",
        "initialCode": "# Year 10 Grand Capstone: Tournament Manager\n# TODO: assemble complete tournament management suite with file persistence\n",
        "type": "challenge"
      }
    ],
    "examQuestions": [
      {
        "id": "y10h_eq1",
        "title": "Exam Question: Student Scores File Manager & Subroutines (Exam Spec Style)",
        "questionText": "Amend Q_FileManager.py: complete loadScores(file) reading integer list, complete calcStats(list) returning average and maximum, complete writeSummary(file, avg, max) writing results in 8 columns using explicit open() and close() operations. [15 marks]",
        "initialCode": "# -------------------------------------------------------------------\n# Subprograms\n# -------------------------------------------------------------------\ndef loadScores (pFilename):\n    scores = []\n    # =====> Open file in read mode ('r')\n    # =====> Read lines, strip line breaks, cast to int and append to scores\n    # =====> Close file and return scores\n    return scores\n\ndef calcStats (pList):\n    avgScore = 0.0\n    maxScore = 0\n    # =====> Calculate average and find highest score\n    return avgScore, maxScore\n\ndef writeSummary (pFilename, pAvg, pHigh):\n    # =====> Open file in write mode ('w')\n    # =====> Write formatted summary in 8 columns\n    # =====> Close file\n    pass\n\n# -------------------------------------------------------------------\n# Main program\n# -------------------------------------------------------------------\n# =====> Complete main execution sequence: load data, compute metrics, export summary\n",
        "maxMarks": 15,
        "markScheme": [
          "3 marks for file reading, line casting, and closing file correctly",
          "4 marks for average and maximum calculations",
          "3 marks for opening in 'w' mode, formatting string {:8.2f}, and writing output",
          "2 marks for explicit .close() calls on all file streams",
          "3 marks for overall pipeline orchestration"
        ]
      }
    ]
  }
];
