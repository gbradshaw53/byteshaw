/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PyBasicsWeek } from './pyBasicsContent';
import { PY_BASICS_W2_MORE } from './pyBasicsMoreExercises';
import { PY_BASICS_W2_MORE2 } from './pyBasicsMoreExercises2';

export const PY_BASICS_WEEK2: PyBasicsWeek = {
    id: 'week2',
    weekNumber: 2,
    title: 'Decisions & Working With Text',
    theme: 'if / elif / else, booleans, and string methods',
    badgeId: 'badge_week2',
    badgeName: 'Decision Maker',
    badgeEmoji: '🤔',
    items: [
      {
        id: 'w2_lesson',
        title: 'If, Elif, Else, and Text Tricks',
        type: 'lesson',
        instructions: `**if** lets your program make decisions:

\`\`\`
age = int(input("How old are you? "))
if age >= 13:
    print("You are a teenager!")
else:
    print("You are not a teenager yet.")
\`\`\`

Notice the **indentation** (the spaces before print) — Python uses this to know what belongs inside the if.

Strings have useful built-in methods too:
\`\`\`
word = "Hello"
print(word.upper())   # HELLO
print(word.lower())   # hello
print(len(word))      # 5
\`\`\`

Run the code, then try changing the age and the word.`,
        initialCode: `age = int(input("How old are you? "))
if age >= 13:
    print("You are a teenager!")
else:
    print("You are not a teenager yet.")

word = "Hello"
print(word.upper())
print(word.lower())
print(len(word))`,
        hints: ['>= means "greater than or equal to".', '.upper() and .lower() are called ON a string with a dot.'],
        expectedOutputContains: [],
        stars: 0,
      },
      {
        id: 'w2_ex1',
        title: 'Even or Odd',
        type: 'exercise',
        instructions: `Ask the user for a whole number. Use the **%** (modulo/remainder) operator to work out if it's even or odd, and print which one it is.

A number is even if \`number % 2 == 0\`.`,
        initialCode: `number = int(input("Enter a whole number: "))

# Check if it's even or odd and print the result

`,
        hints: ['number % 2 gives the remainder after dividing by 2.', '== means "is equal to" (two equals signs, not one!).'],
        expectedOutputContains: ['correctly reports even or odd using the modulo operator'],
        stars: 1,
      },
      {
        id: 'w2_ex2',
        title: 'Grade Checker',
        type: 'exercise',
        instructions: `Ask the user for a test score out of 100. Print a message using **if/elif/else** with FOUR bands:
- 90 or above: "Outstanding!"
- 70 to 89: "Great work!"
- 50 to 69: "Good effort!"
- Below 50: "Keep practising!"`,
        initialCode: `score = int(input("Enter your test score: "))

# Use if / elif / else with four bands to print the right message

`,
        hints: ['elif means "else, if" — check the highest range first.', 'if score >= 90: ... elif score >= 70: ...'],
        expectedOutputContains: ['one of the four correct grade band messages depending on score'],
        stars: 2,
      },
      {
        id: 'w2_ex3',
        title: 'Username Checker',
        type: 'exercise',
        instructions: `Ask the user to choose a username. If it's **6 characters or longer**, print it in UPPERCASE with a "Username accepted!" message. If it's too short, print "Username too short — try again!"`,
        initialCode: `username = input("Choose a username: ")

# Check the length and respond using .upper() if it's long enough

`,
        hints: ['len(username) gives you how many characters it has.', 'username.upper() converts it to capitals.'],
        expectedOutputContains: ['accepts long usernames in uppercase, rejects short ones'],
        stars: 2,
      },
      {
        id: 'w2_ex4',
        title: 'Simple Login Check',
        type: 'exercise',
        instructions: `Set TWO fixed variables: \`correct_username = "admin"\` and \`correct_password = "python123"\`. Ask the user to type a username and a password. Use **and** to check BOTH match, and print "Access granted!" or "Access denied!" accordingly.`,
        initialCode: `correct_username = "admin"
correct_password = "python123"

typed_username = input("Username: ")
typed_password = input("Password: ")

# Check BOTH match using "and"

`,
        hints: ['if typed_username == correct_username and typed_password == correct_password:', 'Try it with both right, then with one wrong, to check it really works.'],
        expectedOutputContains: ['grants access only when both username and password are correct'],
        stars: 2,
      },
      ...PY_BASICS_W2_MORE,
      ...PY_BASICS_W2_MORE2,
      {
        // Moved here from Week 1's bonus tier — it requires if/elif/else,
        // which isn't taught until this week's own lesson (w2_lesson).
        // Kept its original id so students who'd already completed it back
        // when it lived in Week 1 don't lose that star or completion mark.
        id: 'w1_bonus2',
        title: '🌟 Bonus: Find the Biggest (No max!)',
        type: 'bonus',
        instructions: `Ask the user for THREE different numbers. Without using Python's built-in \`max()\` function, use **if/elif/else** logic to work out and print which of the three is the largest.`,
        initialCode: `a = int(input("First number: "))
b = int(input("Second number: "))
c = int(input("Third number: "))

# Work out which is biggest WITHOUT using max()

`,
        hints: ['You\'ll need to compare a to b, and the winner of that to c.', 'if a > b and a > c: ... is a good starting point.'],
        expectedOutputContains: ['correctly identifies the largest of the three numbers using comparisons, not max()'],
        stars: 3,
      },
      {
        id: 'w2_bonus1',
        title: '🌟 Bonus: Rock, Paper, Scissors Judge',
        type: 'bonus',
        instructions: `Ask for Player 1's choice (rock, paper, or scissors) and Player 2's choice. Use if/elif/else to work out and print who wins using the normal rules, or print "It's a draw!" if they chose the same thing.`,
        initialCode: `# Rock, Paper, Scissors Judge


`,
        hints: ['Start by checking if both choices are the same — that\'s a draw.', 'You\'ll need several elif lines, one per winning combination.'],
        expectedOutputContains: ['correctly judges a winner or draw for rock paper scissors'],
        stars: 3,
      },
      {
        id: 'w2_bonus2',
        title: '🌟🌟 Bonus: Reading Pace Checker',
        type: 'bonus',
        instructions: `Ask for how many pages someone read and how many minutes it took. Calculate their reading pace (pages per minute). Then use if/elif/else to print a category: "Taking your time" (under 0.5 pages per minute), "Steady reader" (0.5 to 1.5), or "Speed reader" (above 1.5).`,
        initialCode: `pages = float(input("Pages read: "))
minutes = float(input("Minutes spent reading: "))

# Calculate pace (pages per minute) and print the correct category

`,
        hints: ['pace = pages / minutes', 'Round your pace for a tidier print: round(pace, 2)'],
        expectedOutputContains: ['calculates reading pace and prints the correct category'],
        stars: 3,
      },
      {
        id: 'w2_bonus3',
        title: '🌟🌟🌟 Bonus: Secret Letter Shift',
        type: 'bonus',
        instructions: `Every letter has a number code — \`ord("A")\` gives you that number, and \`chr(65)\` turns a number back into a letter. Ask the user for a SINGLE uppercase letter, then print the letter that comes immediately AFTER it in the alphabet (shift it by one), using ord() and chr().`,
        initialCode: `letter = input("Enter a single uppercase letter: ")

# Use ord() and chr() to shift it forward by one letter

`,
        hints: ['code = ord(letter) gets the number.', 'chr(code + 1) turns it back into the next letter.'],
        expectedOutputContains: ['shifts the entered letter forward by one using ord and chr'],
        stars: 4,
      },
      {
        id: 'w2_ext1',
        title: '🏆 Extension: Password Strength Checker',
        type: 'extension',
        instructions: `Only for those who've finished everything else! Ask the user to enter a password. Check it meets ALL of these rules using if logic: at least 8 characters long, contains at least one digit, and contains at least one uppercase letter. Print "Strong password!" only if ALL three are true, otherwise tell them exactly which rule(s) they failed.

Hint: you'll need to loop through the password character by character to check for a digit/uppercase letter — a character is a digit if \`char.isdigit()\` is True, and uppercase if \`char.isupper()\` is True.`,
        initialCode: `password = input("Choose a password: ")

has_digit = False
has_upper = False

# Loop through each character in the password, updating has_digit and has_upper

# Then check length, has_digit, and has_upper all together

`,
        hints: ['for char in password: loops over every single character.', 'if char.isdigit(): has_digit = True'],
        expectedOutputContains: ['checks password length digit and uppercase requirements by looping through characters'],
        stars: 6,
      },
      {
        id: 'w2_ext2',
        title: '🏆🏆 Extension: Leap Year Checker',
        type: 'extension',
        instructions: `Only for those who've finished everything else! A year is a leap year if it's divisible by 4, UNLESS it's also divisible by 100 — in which case it's NOT a leap year, UNLESS it's ALSO divisible by 400, in which case it IS a leap year after all. (E.g. 2000 was a leap year, 1900 was not, 2024 is.)

Ask the user for a year and correctly print whether it's a leap year, handling ALL three rules properly — this one looks simple but most people get it wrong on their first try!`,
        initialCode: `year = int(input("Enter a year: "))

# Correctly apply all three leap year rules

`,
        hints: ['Start with: if year % 400 == 0: (always a leap year)', 'Then: elif year % 100 == 0: (NOT a leap year)', 'Then: elif year % 4 == 0: (IS a leap year)'],
        expectedOutputContains: ['correctly applies all three leap year rules including the century exception'],
        stars: 6,
      },
    ],
  };
