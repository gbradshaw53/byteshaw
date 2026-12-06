/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PyBasicsItem } from './pyBasicsContent';

// Extra practice exercises for each week, for a student who finishes the
// four required core exercises early — filed under the Bonus tier rather
// than the required core list (a 75-minute lesson doesn't have time for
// 12+ required exercises). Each week includes one "Fix the bug" exercise:
// reading and correcting code.

export const PY_BASICS_W1_MORE: PyBasicsItem[] = [
  {
    id: 'w1_ex5',
    title: '🐞 Fix the Bug: Age Next Year',
    type: 'bonus',
    instructions: `This program should ask for your age and tell you how old you'll be next year, but it **crashes**. Run it, read the error message, then fix it.

**Clue:** what type of value does **input()** always give you?`,
    initialCode: `age = input("How old are you? ")
next_year = age + 1
print("Next year you will be", next_year)
`,
    hints: ['input() gives you text, and you cannot add 1 to text.', 'Wrap the input in int(...) so age is a whole number.'],
    expectedOutputContains: ['the bug is fixed using int() and it prints the age next year'],
    stars: 2,
  },
  {
    id: 'w1_ex6',
    title: 'Pizza Party',
    type: 'bonus',
    instructions: `A pizza has **8 slices**. Ask how many pizzas there are and how many people are at the party. Work out how many **whole slices each person gets**, and how many slices are **left over**.

Two new operators help:
\`\`\`
17 // 5   # whole-number division → 3
17 % 5    # the remainder → 2
\`\`\``,
    initialCode: `pizzas = int(input("How many pizzas? "))
people = int(input("How many people? "))

slices = pizzas * 8
# Use // for slices each, and % for the leftovers

`,
    hints: ['each = slices // people', 'leftover = slices % people', 'print("Each person gets", each, "slices and", leftover, "are left over")'],
    expectedOutputContains: ['uses // for slices each and % for leftover slices'],
    stars: 2,
  },
  {
    id: 'w1_ex7',
    title: 'Seconds Converter',
    type: 'bonus',
    instructions: `Ask for a number of **seconds** (e.g. 200). Print how many **minutes and seconds** that is (200 seconds is 3 minutes and 20 seconds).

Two operators do the splitting for you:
\`\`\`
200 // 60   # whole minutes → 3
200 % 60    # seconds left over → 20
\`\`\`

Then extend it: also work out **hours**, minutes and seconds for big numbers like 5000.`,
    initialCode: `total_seconds = int(input("How many seconds? "))

# minutes = ...   (use //)
# seconds = ...   (use %)

`,
    hints: ['There are 60 seconds in a minute: minutes = total_seconds // 60', 'The seconds left over are total_seconds % 60', 'For hours: hours = total_seconds // 3600'],
    expectedOutputContains: ['converts seconds into minutes and remaining seconds using // and %'],
    stars: 2,
  },
  {
    id: 'w1_ex8',
    title: 'Room Planner',
    type: 'bonus',
    instructions: `Ask for the **length** and **width** of a room in metres (decimals allowed). Print:
- the **area** (length × width) in square metres
- the **perimeter** (all four sides added up)
- how many **tiles** you'd need if each tile covers 0.25 m²

Use **round(value, 2)** so the answers have at most 2 decimal places.`,
    initialCode: `length = float(input("Length (m): "))
width = float(input("Width (m): "))

# area, perimeter, and tiles needed

`,
    hints: ['area = length * width', 'perimeter = 2 * (length + width)', 'tiles = area / 0.25, and print(round(tiles, 2))'],
    expectedOutputContains: ['calculates area, perimeter and number of tiles from the dimensions'],
    stars: 2,
  },
];

export const PY_BASICS_W1_MORE_BONUS: PyBasicsItem[] = [
  {
    id: 'w1_bonus3',
    title: '🌟🌟🌟 Bonus: Savings Planner',
    type: 'bonus',
    instructions: `You want to buy something. Ask for its **price**, how much you've **already saved**, and how much pocket money you save **each week**. Print how many **weeks** it will take to afford it.

Careful: if you need £25 and save £10 a week, that's **3 weeks**, not 2.5! Think about how to round **up**.`,
    initialCode: `price = float(input("Price of the item: £"))
saved = float(input("Already saved: £"))
weekly = float(input("Saved each week: £"))

# How much more do you need? How many whole weeks will that take?

`,
    hints: ['still_needed = price - saved', 'weeks = still_needed / weekly gives a decimal: you need the next whole number up.', 'One trick: weeks = int(still_needed // weekly), then add 1 if there is any remainder (still_needed % weekly > 0).'],
    expectedOutputContains: ['works out the number of whole weeks needed, rounding up'],
    stars: 4,
  },
];

export const PY_BASICS_W2_MORE: PyBasicsItem[] = [
  {
    id: 'w2_ex5',
    title: '🐞 Fix the Bug: Pass or Fail',
    type: 'bonus',
    instructions: `This program should say "Pass" for a score of 50 or more and "Fail" otherwise, but it has **three bugs**. Run it, read each error, and fix them one at a time.

**Clues:** look at the **=** sign, the end of the **if** line, and the **spaces** before print.`,
    initialCode: `score = int(input("Your score: "))

if score => 50
print("Pass")
else:
    print("Fail")
`,
    hints: ['"Greater than or equal to" is written >= (in that order).', 'Every if and else line must end with a colon :', 'The line inside the if must be indented (4 spaces).'],
    expectedOutputContains: ['all three bugs fixed: >=, the colon, and the indentation'],
    stars: 2,
  },
  {
    id: 'w2_ex6',
    title: 'Cinema Ticket Prices',
    type: 'bonus',
    instructions: `Ask for the customer's **age** and print their ticket price:

| Age | Price |
|---|---|
| under 5 | Free |
| 5 to 15 | £6 |
| 16 to 64 | £10 |
| 65 and over | £7 |

Use **if / elif / else**. Test it with 4, 5, 15, 16, 64 and 65: the edges are where bugs hide!`,
    initialCode: `age = int(input("How old are you? "))

# if / elif / elif / else

`,
    hints: ['Start with the youngest: if age < 5:', 'elif age <= 15: covers 5 to 15, because younger ages were already caught.', 'elif age <= 64: then else: for 65 and over.'],
    expectedOutputContains: ['prints the correct price for all four age bands using if/elif/else'],
    stars: 2,
  },
  {
    id: 'w2_ex7',
    title: 'Shout, Whisper, Count',
    type: 'bonus',
    instructions: `Ask the user to type a sentence. Then print it:
1. in **CAPITALS** using \`.upper()\`
2. in **lower case** using \`.lower()\`
3. with the **number of characters** using \`len()\`

Finally, if the sentence is longer than 20 characters print "That's a long one!", otherwise "Short and sweet."`,
    initialCode: `sentence = input("Type a sentence: ")

# .upper(), .lower(), len(), then an if

`,
    hints: ['print(sentence.upper())', 'print(len(sentence)) counts every character, including spaces.', 'if len(sentence) > 20:'],
    expectedOutputContains: ['uses upper, lower and len, and an if on the length'],
    stars: 2,
  },
  {
    id: 'w2_ex8',
    title: 'A or An?',
    type: 'bonus',
    instructions: `In English we say "**an** apple" but "**a** banana". Ask the user for a word, and print it with the right one in front.

Check whether the **first letter** is a vowel: \`word[0]\` gives the first letter, and \`in\` checks whether it's in a string of vowels.

Make sure "Apple" (capital A) works too!`,
    initialCode: `word = input("Type a word: ")

first_letter = word[0]
# Is first_letter one of "aeiou"?

`,
    hints: ['if first_letter in "aeiou":', 'For capitals, check first_letter.lower() in "aeiou"', 'print("an", word) or print("a", word)'],
    expectedOutputContains: ['chooses a or an based on whether the first letter is a vowel, handling capitals'],
    stars: 2,
  },
];

export const PY_BASICS_W3_MORE: PyBasicsItem[] = [
  {
    id: 'w3_ex5',
    title: '🐞 Fix the Bug: The Loop That Never Ends',
    type: 'bonus',
    instructions: `This program should count from 1 to 5, but it **never stops** (press Stop if it gets stuck!). Find out why and fix it.

**Clue:** what has to change each time round a **while** loop so it can finish?`,
    initialCode: `count = 1
while count <= 5:
    print("Count is", count)
print("Finished!")
`,
    hints: ['count is never changed, so count <= 5 is always True.', 'Add count = count + 1 inside the loop (indented).'],
    expectedOutputContains: ['the loop now increases count and stops after printing 1 to 5'],
    stars: 2,
  },
  {
    id: 'w3_ex6',
    title: 'Even Numbers Only',
    type: 'bonus',
    instructions: `Use a **for** loop with **range(start, stop, step)** to print every even number from 2 to 20, then print their **total**.

\`\`\`
range(2, 21, 2)   # 2, 4, 6 ... 20
\`\`\`

Then change it to print the **odd** numbers from 1 to 19 instead.`,
    initialCode: `total = 0
for number in range(2, 21, 2):
    # print the number and add it to total

print("Total:", total)
`,
    hints: ['Inside the loop: print(number)', 'total = total + number', 'For odd numbers: range(1, 20, 2)'],
    expectedOutputContains: ['prints even numbers from 2 to 20 with range steps and their total'],
    stars: 2,
  },
  {
    id: 'w3_ex7',
    title: 'Shopping List Builder',
    type: 'bonus',
    instructions: `Keep asking the user for items to add to a shopping list until they type **done**. Then print:
- how many items are on the list (\`len()\`)
- every item, one per line, with a number in front (1. milk, 2. eggs…)`,
    initialCode: `shopping = []
item = input("Add an item (or 'done'): ")

while item != "done":
    # add item to the list, then ask again

# print how many items, then each one numbered

`,
    hints: ['shopping.append(item)', 'Ask again INSIDE the loop: item = input("Add an item (or \'done\'): ")', 'for i in range(len(shopping)): print(i + 1, shopping[i])'],
    expectedOutputContains: ['builds a list with a while loop until done, then prints the count and numbered items'],
    stars: 2,
  },
  {
    id: 'w3_ex8',
    title: 'Letter Detective',
    type: 'bonus',
    instructions: `Ask the user for a sentence and a single letter. Use a **for** loop to go through the sentence one character at a time and **count** how many times that letter appears.

Print something like: \`The letter 'e' appears 4 times.\`

(Python has a shortcut, \`.count()\`, but write the loop yourself!)`,
    initialCode: `sentence = input("Type a sentence: ")
letter = input("Which letter? ")

count = 0
for character in sentence:
    # if character matches letter, add 1 to count

print("The letter", letter, "appears", count, "times.")
`,
    hints: ['if character == letter:', 'count = count + 1', 'Make it ignore capitals with character.lower() == letter.lower()'],
    expectedOutputContains: ['counts a letter with a for loop over the string, not .count()'],
    stars: 2,
  },
];

export const PY_BASICS_W4_MORE: PyBasicsItem[] = [
  {
    id: 'w4_ex5',
    title: '🐞 Fix the Bug: The Forgetful Function',
    type: 'bonus',
    instructions: `\`double()\` should give back twice a number, so the program can add the results. But it prints **None** and then crashes. Fix the function.

**Clue:** what's the difference between **print**ing a value and **return**ing it?`,
    initialCode: `def double(number):
    print(number * 2)

a = double(5)
b = double(10)
print("Total:", a + b)
`,
    hints: ['print shows the value on screen but does not give it back to the code that called the function.', 'Replace print(number * 2) with return number * 2'],
    expectedOutputContains: ['the function returns the value instead of printing it, so the total is 30'],
    stars: 2,
  },
  {
    id: 'w4_ex6',
    title: 'Greeting Machine',
    type: 'bonus',
    instructions: `Write a function **greet(name, time_of_day)** that **returns** a greeting such as \`"Good morning, Sam!"\`.

Call it three times with different names and times ("morning", "afternoon", "evening") and print each result.`,
    initialCode: `def greet(name, time_of_day):
    # return a greeting string

print(greet("Sam", "morning"))
# two more calls

`,
    hints: ['return "Good " + time_of_day + ", " + name + "!"', 'Or use an f-string: return f"Good {time_of_day}, {name}!"'],
    expectedOutputContains: ['a function with two parameters returns a greeting and is called three times'],
    stars: 2,
  },
  {
    id: 'w4_ex7',
    title: 'Biggest of Three (No max!)',
    type: 'bonus',
    instructions: `Write a function **biggest(a, b, c)** that **returns** the largest of three numbers using **if** statements (not Python's \`max\`).

Test it with: biggest(3, 9, 4), biggest(10, 2, 7), biggest(5, 5, 1), and some negative numbers.`,
    initialCode: `def biggest(a, b, c):
    # compare with if / elif / else and return the largest

print(biggest(3, 9, 4))
print(biggest(10, 2, 7))
print(biggest(5, 5, 1))
print(biggest(-3, -9, -4))
`,
    hints: ['if a >= b and a >= c: return a', 'elif b >= a and b >= c: return b', 'else: return c'],
    expectedOutputContains: ['returns the largest of three numbers using if statements without max'],
    stars: 2,
  },
  {
    id: 'w4_ex8',
    title: 'Times Table Function',
    type: 'bonus',
    instructions: `Write a function **times_table(n)** that **prints** the n times table from 1 × n to 12 × n, like \`3 x 4 = 12\`.

Then ask the user which table they want and call your function with their number. Combine a **function**, a **loop** and **input** in one program!`,
    initialCode: `def times_table(n):
    # a for loop from 1 to 12

choice = int(input("Which times table? "))
times_table(choice)
`,
    hints: ['for i in range(1, 13):', 'print(i, "x", n, "=", i * n)'],
    expectedOutputContains: ['a function with a loop prints a full times table chosen by the user'],
    stars: 2,
  },
];
