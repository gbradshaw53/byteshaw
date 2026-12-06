/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PyBasicsItem } from './pyBasicsContent';

// A second batch of extra practice exercises for each week, filed under the
// Bonus tier same as pyBasicsMoreExercises.ts's own set — one lesson a week
// is 75 minutes (10-15 of that is intro/presentation), nowhere near enough
// for 12+ required exercises, so these are optional extra practice for a
// student who finishes the four required core ones early. Each set has a
// second "Fix the bug" that is a LOGIC error (the program runs but gives
// the wrong answer), not a crash.

export const PY_BASICS_W1_MORE2: PyBasicsItem[] = [
  {
    id: 'w1_ex9',
    title: 'Pocket Money Planner',
    type: 'bonus',
    instructions: `Ask how much pocket money someone gets **each week**. Work out and print how much they get in a **year** (52 weeks) and, on average, in a **month** (a year divided by 12).

Use **round(value, 2)** for the monthly amount, so it shows pounds and pence.`,
    initialCode: `weekly = float(input("Pocket money each week: £"))

# yearly = ...
# monthly = ...

`,
    hints: ['yearly = weekly * 52', 'monthly = yearly / 12', 'print("Each month: £", round(monthly, 2))'],
    expectedOutputContains: ['calculates yearly (x52) and average monthly (/12) amounts, rounded'],
    stars: 2,
  },
  {
    id: 'w1_ex10',
    title: 'Swap Shop',
    type: 'bonus',
    instructions: `Two variables hold two drinks. Write code that **swaps** them, so a holds what b had and b holds what a had. Print them before and after.

**Puzzle:** \`a = b\` then \`b = a\` doesn't work. Why not? (Hint: you need a third, temporary variable.)`,
    initialCode: `a = "orange juice"
b = "milk"
print("Before:", a, b)

# Swap them here

print("After:", a, b)
`,
    hints: ['After a = b, the orange juice is lost: nothing remembers it any more.', 'temp = a, then a = b, then b = temp'],
    expectedOutputContains: ['swaps the two values correctly using a temporary variable (or a, b = b, a)'],
    stars: 2,
  },
  {
    id: 'w1_ex11',
    title: '🐞 Fix the Bug: The Wrong Average',
    type: 'bonus',
    instructions: `This program should find the average of three test scores. It runs without an error, but the answer is **wrong**: try 10, 10 and 10 (the average should be 10).

Work out why, and fix it. **Clue:** in maths, which happens first, + or ÷?`,
    initialCode: `a = int(input("Score 1: "))
b = int(input("Score 2: "))
c = int(input("Score 3: "))

average = a + b + c / 3
print("Average:", average)
`,
    hints: ['Python does / before +, just like BIDMAS.', 'So only c is being divided by 3.', 'Put brackets round the adding: (a + b + c) / 3'],
    expectedOutputContains: ['brackets added so the whole total is divided by 3'],
    stars: 2,
  },
  {
    id: 'w1_ex12',
    title: 'Film Night',
    type: 'bonus',
    instructions: `Ask for the lengths of **three films** in minutes. Print the total length in **hours and minutes**, e.g. \`5 hours and 17 minutes\`.

Two operators split a total into hours and minutes:
\`\`\`
317 // 60   # whole hours → 5
317 % 60    # minutes left over → 17
\`\`\`

Then: if the film night starts at 6 pm, roughly what time will it finish? (Just the hour is fine.)`,
    initialCode: `film1 = int(input("Film 1 (minutes): "))
film2 = int(input("Film 2 (minutes): "))
film3 = int(input("Film 3 (minutes): "))

# total, then hours (//) and minutes (%)

`,
    hints: ['total = film1 + film2 + film3', 'hours = total // 60 and minutes = total % 60', 'Finish hour: 6 + hours (in pm)'],
    expectedOutputContains: ['adds three times and converts the total to hours and minutes with // and %'],
    stars: 2,
  },
];

export const PY_BASICS_W2_MORE2: PyBasicsItem[] = [
  {
    id: 'w2_ex9',
    title: 'Positive, Negative or Zero?',
    type: 'bonus',
    instructions: `Ask for a number (it can have decimals). Print whether it is **positive**, **negative** or **zero**.

Test all three cases, including 0 and a negative decimal like -2.5.`,
    initialCode: `number = float(input("Type a number: "))

# if / elif / else

`,
    hints: ['if number > 0:', 'elif number < 0:', 'else: must be zero'],
    expectedOutputContains: ['correctly says positive, negative or zero with if/elif/else'],
    stars: 2,
  },
  {
    id: 'w2_ex10',
    title: 'Initials Maker',
    type: 'bonus',
    instructions: `Ask for someone's **first name** and **last name**. Print their initials in capitals with full stops, e.g. \`ada lovelace\` → \`A.L.\`

Remember \`word[0]\` gives the first letter, and \`.upper()\` makes capitals.`,
    initialCode: `first = input("First name: ")
last = input("Last name: ")

# Build the initials

`,
    hints: ['first[0] is the first letter of the first name.', 'initials = first[0].upper() + "." + last[0].upper() + "."'],
    expectedOutputContains: ['prints capital initials with full stops using indexing and upper()'],
    stars: 2,
  },
  {
    id: 'w2_ex11',
    title: '🐞 Fix the Bug: Everyone Gets a Pass',
    type: 'bonus',
    instructions: `This grade checker runs, but **a score of 95 says "Pass"** instead of "Distinction". Nobody ever gets Merit or Distinction!

It's a **logic** bug: the code works, but in the wrong order. Fix it, then test with 95, 75, 55 and 30.`,
    initialCode: `score = int(input("Score: "))

if score >= 50:
    print("Pass")
elif score >= 70:
    print("Merit")
elif score >= 90:
    print("Distinction")
else:
    print("Not yet")
`,
    hints: ['Python stops at the FIRST true condition. Is 95 >= 50?', 'Check the highest score first: if score >= 90 … elif score >= 70 … elif score >= 50'],
    expectedOutputContains: ['conditions reordered from highest to lowest so each grade can be reached'],
    stars: 2,
  },
  {
    id: 'w2_ex12',
    title: 'Theme Park Ride Check',
    type: 'bonus',
    instructions: `A ride has two rules: you must be **at least 140 cm tall** AND **at least 10 years old**. Ask for height and age, then print "You can ride!" or explain **which** rule they didn't meet.

Use **and**, and test someone tall but too young, and someone old enough but too short.`,
    initialCode: `height = int(input("Height in cm: "))
age = int(input("Age: "))

# Check both rules, and say which one failed

`,
    hints: ['if height >= 140 and age >= 10: print("You can ride!")', 'elif height < 140: print("Sorry, you need to be 140 cm or taller.")', 'else: the age must be the problem'],
    expectedOutputContains: ['uses and to check both rules and explains which rule was not met'],
    stars: 2,
  },
];

export const PY_BASICS_W3_MORE2: PyBasicsItem[] = [
  {
    id: 'w3_ex9',
    title: 'Add Up to N',
    type: 'bonus',
    instructions: `Ask for a number **n**. Use a loop to add up every number from 1 to n, and print the total.

For n = 10 the answer is 55. Try n = 100: a famous mathematician, Gauss, did this in his head as a child!`,
    initialCode: `n = int(input("Add up to: "))

total = 0
# loop from 1 to n, adding each number to total

print("Total:", total)
`,
    hints: ['for number in range(1, n + 1):', 'total = total + number', 'range stops BEFORE its end number, so use n + 1'],
    expectedOutputContains: ['loops from 1 to n inclusive and prints the correct running total'],
    stars: 2,
  },
  {
    id: 'w3_ex10',
    title: 'Backwards Writer',
    type: 'bonus',
    instructions: `Ask for a word and use a **for** loop to build it **backwards**, one letter at a time. \`python\` → \`nohtyp\`.

Then check: is the word a **palindrome** (the same backwards, like "level" or "racecar")?`,
    initialCode: `word = input("Type a word: ")

backwards = ""
for letter in word:
    # put each letter at the FRONT of backwards

print(backwards)
`,
    hints: ['backwards = letter + backwards (the new letter goes in front)', 'if backwards == word: print("Palindrome!")'],
    expectedOutputContains: ['builds the reversed word with a loop and checks for a palindrome'],
    stars: 2,
  },
  {
    id: 'w3_ex11',
    title: '🐞 Fix the Bug: One Short',
    type: 'bonus',
    instructions: `This program should print the 7 times table from **1 × 7 up to 10 × 7**, then the total of all ten answers (which should be 385). It runs, but it **stops one early** and the total is wrong.

Find the logic bug and fix it.`,
    initialCode: `total = 0
for i in range(1, 10):
    answer = i * 7
    print(i, "x 7 =", answer)
    total = total + answer
print("Total:", total)
`,
    hints: ['range(1, 10) gives 1 to 9: it stops BEFORE 10.', 'Use range(1, 11) to include 10.'],
    expectedOutputContains: ['range fixed to include 10, printing ten lines and a total of 385'],
    stars: 2,
  },
  {
    id: 'w3_ex12',
    title: 'Class Register',
    type: 'bonus',
    instructions: `Make a **list** of at least 6 names. Ask the user for a letter, then loop through the list and print every name that **starts with** that letter. At the end, say how many there were (or "Nobody!" if none).`,
    initialCode: `names = ["Amara", "Ben", "Chloe", "Alfie", "Bea", "Dev"]
letter = input("Which letter? ").upper()

count = 0
# loop through names; if a name starts with letter, print it and add 1 to count

`,
    hints: ['for name in names:', 'if name[0] == letter:', 'After the loop: if count == 0: print("Nobody!")'],
    expectedOutputContains: ['loops through a list printing names that start with the chosen letter, with a count'],
    stars: 2,
  },
];

export const PY_BASICS_W4_MORE2: PyBasicsItem[] = [
  {
    id: 'w4_ex9',
    title: 'Temperature Table',
    type: 'bonus',
    instructions: `Write a function **to_fahrenheit(celsius)** that **returns** the temperature in Fahrenheit (you met the formula in week 1).

Then use a **loop** to print a table for 0, 10, 20 … 100 °C, calling your function each time.`,
    initialCode: `def to_fahrenheit(celsius):
    # return the converted temperature

for c in range(0, 101, 10):
    # print c and to_fahrenheit(c)

`,
    hints: ['return celsius * 9 / 5 + 32', 'print(c, "°C =", to_fahrenheit(c), "°F")'],
    expectedOutputContains: ['a returning conversion function used inside a loop to print a table from 0 to 100'],
    stars: 2,
  },
  {
    id: 'w4_ex10',
    title: 'Vowel Counter Function',
    type: 'bonus',
    instructions: `Write a function **is_vowel(letter)** that **returns True** if the letter is a vowel and **False** otherwise (it should work for capitals too).

Then ask for a sentence and use your function in a loop to **count the vowels**.`,
    initialCode: `def is_vowel(letter):
    # return True or False

sentence = input("Type a sentence: ")
count = 0
# loop through sentence, using is_vowel

print("Vowels:", count)
`,
    hints: ['return letter.lower() in "aeiou"', 'for ch in sentence: if is_vowel(ch): count = count + 1'],
    expectedOutputContains: ['a function returning True/False is used in a loop to count vowels'],
    stars: 2,
  },
  {
    id: 'w4_ex11',
    title: '🐞 Fix the Bug: The Function That Quits Early',
    type: 'bonus',
    instructions: `\`total(numbers)\` should add up every number in a list, so \`total([4, 5, 6])\` should be **15**. It runs, but it gives back **4**.

It's a **logic** bug about where **return** is. Remember: return ends the function **immediately**.`,
    initialCode: `def total(numbers):
    running = 0
    for n in numbers:
        running = running + n
        return running

print(total([4, 5, 6]))
`,
    hints: ['return is inside the loop, so the function ends after the first number.', 'Move return running back one level, so it runs AFTER the loop finishes.'],
    expectedOutputContains: ['return moved outside the loop so the function returns 15'],
    stars: 2,
  },
  {
    id: 'w4_ex12',
    title: 'Mini Calculator Menu',
    type: 'bonus',
    instructions: `Write two functions, **add(a, b)** and **multiply(a, b)**, that **return** their answers. Then make a menu:

\`\`\`
1. Add
2. Multiply
\`\`\`

Ask for a choice and two numbers, call the right function, and print the answer. If the choice isn't 1 or 2, say so.`,
    initialCode: `def add(a, b):
    # return the sum

def multiply(a, b):
    # return the product

print("1. Add")
print("2. Multiply")
choice = input("Choose 1 or 2: ")
x = float(input("First number: "))
y = float(input("Second number: "))

# call the right function and print the answer

`,
    hints: ['if choice == "1": print(add(x, y))', 'elif choice == "2": print(multiply(x, y))', 'else: print("Please choose 1 or 2")'],
    expectedOutputContains: ['two returning functions chosen from a menu with if/elif/else'],
    stars: 2,
  },
];
