/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PyBasicsWeek } from './pyBasicsContent';
import { PY_BASICS_W1_MORE, PY_BASICS_W1_MORE_BONUS } from './pyBasicsMoreExercises';
import { PY_BASICS_W1_MORE2 } from './pyBasicsMoreExercises2';

export const PY_BASICS_WEEK1: PyBasicsWeek = {
    id: 'week1',
    weekNumber: 1,
    title: 'Fast Track: Variables & Arithmetic',
    theme: 'print(), variables, input(), and real calculations',
    badgeId: 'badge_week1',
    badgeName: 'First Steps',
    badgeEmoji: '🐣',
    items: [
      {
        id: 'w1_lesson',
        title: 'What is Python?',
        type: 'lesson',
        instructions: `Python is a programming language — a way of giving a computer exact instructions.

Click Run on the code on the right. It should print several messages. A line starting with # is a **comment** — the computer ignores it completely.

A **variable** is a labelled box that stores a value so you can use it again:
\`\`\`
name = "Sam"
age = 13
print(name, "is", age, "years old")
\`\`\`

Try changing the values, then click Run again.`,
        initialCode: `# This is a comment - the computer ignores this line
print("Hello, Python!")

name = "Sam"
age = 13
print(name, "is", age, "years old")`,
        hints: ['Click the green Run button to run your code.', 'print(a, b, c) prints several things separated by spaces automatically.'],
        expectedOutputContains: [],
        stars: 0,
      },
      {
        id: 'w1_ex1',
        title: 'About You — Four Variables',
        type: 'exercise',
        instructions: `Create FOUR variables: your **name**, your **age**, your **favourite_subject**, and your **house** (as in your school House). Print all four using ONE print() that lists them all, separated by commas, like:

\`\`\`
print(name, age, favourite_subject, house)
\`\`\``,
        initialCode: `# Create your four variables, then print them all in one line
name = ""
age = 0
favourite_subject = ""
house = ""

`,
        hints: [
          'A variable is created like this: my_variable = "some value"',
          'Numbers don\'t need speech marks: age = 13',
          'print(a, b, c, d) prints several variables on one line.',
        ],
        expectedOutputContains: ['name and age and subject and house printed together'],
        stars: 1,
      },
      {
        id: 'w1_ex2',
        title: 'Simple Calculator',
        type: 'exercise',
        instructions: `**input()** always gives you back TEXT (called a **string**), even if the person types a number — so \`input("Age: ")\` gives you the text \`"13"\`, not the number 13. You can't do maths with text, so Python needs you to **convert** it into a real number first:
- **int(...)** converts text into a whole number
- **float(...)** converts text into a number with decimals

Once you have real numbers, Python's maths symbols work just like you'd expect:
- \`+\` adds (sum)
- \`-\` subtracts (difference)
- \`*\` multiplies (product) — note it's a star, not an x
- \`/\` divides

Ask the user for TWO whole numbers using **input()**, wrapped in **int()** so they become real numbers, then print their **sum**, **difference**, and **product**.

\`\`\`
first = int(input("First number: "))
second = int(input("Second number: "))
\`\`\``,
        initialCode: `first = int(input("First number: "))
second = int(input("Second number: "))

# Now print the sum, difference, and product

`,
        hints: [
          'input() always gives you text — wrap it in int(...) to get a real number.',
          '+ adds, - subtracts, * multiplies.',
          'Example: print("Sum:", first + second)',
        ],
        expectedOutputContains: ['sum', 'difference', 'product'],
        stars: 2,
      },
      {
        id: 'w1_ex3',
        title: 'Temperature Converter',
        type: 'exercise',
        instructions: `Ask the user for a temperature in **Celsius**. Convert it to **Fahrenheit** using the real formula and print the result:

\`\`\`
fahrenheit = (celsius * 9 / 5) + 32
\`\`\`

Print a full sentence, e.g. "20°C is 68.0°F".`,
        initialCode: `celsius = float(input("Enter a temperature in Celsius: "))

# Convert to Fahrenheit using the formula and print a full sentence

`,
        hints: ['Use float() instead of int() here — temperatures can have decimals.', 'Follow the formula exactly: (celsius * 9 / 5) + 32'],
        expectedOutputContains: ['fahrenheit conversion using the formula'],
        stars: 2,
      },
      {
        id: 'w1_ex4',
        title: 'Shopping Receipt',
        type: 'exercise',
        instructions: `Ask the user for the **price of one item** and the **quantity** they're buying. Calculate the subtotal, then add 20% VAT, and print a mini receipt showing the subtotal, the VAT amount, and the total to pay.`,
        initialCode: `price = float(input("Price per item: £"))
quantity = int(input("How many? "))

# Calculate subtotal, VAT (20%), and total, then print a receipt

`,
        hints: ['subtotal = price * quantity', 'VAT amount = subtotal * 0.2', 'total = subtotal + vat_amount'],
        expectedOutputContains: ['subtotal, vat, and total all calculated and printed'],
        stars: 2,
      },
      ...PY_BASICS_W1_MORE,
      ...PY_BASICS_W1_MORE2,
      {
        id: 'w1_bonus1',
        title: '🌟 Bonus: About Me Card',
        type: 'bonus',
        instructions: `Use at least SIX variables to build a proper "About Me" card, printed across several lines with a title and a border, e.g.:

\`\`\`
================
   ABOUT ME
================
Name: Sam
Age: 13
House: ...
Favourite game: Minecraft
Fun fact: I have a pet hamster
Dream job: Game Developer
\`\`\``,
        initialCode: `# Build your About Me card below using at least 6 variables


`,
        hints: ['Use several print() calls for the border and title.', 'One variable per line of information.'],
        expectedOutputContains: ['a decorated about me card with at least six pieces of information'],
        stars: 3,
      },
      ...PY_BASICS_W1_MORE_BONUS,
      {
        id: 'w1_ext1',
        title: '🏆 Extension: Compound Interest',
        type: 'extension',
        instructions: `Only for those who've finished everything else! Ask the user for a starting amount of savings, a yearly interest rate (as a percentage, e.g. 5 for 5%), and a number of years. Calculate what the savings will grow to using:

\`\`\`
final_amount = starting_amount * (1 + rate / 100) ** years
\`\`\`

This uses \`**\`, which means "to the power of" — you haven't been taught it yet, so look it up or experiment to work out how it behaves before you use it here.`,
        initialCode: `starting_amount = float(input("Starting savings: £"))
rate = float(input("Yearly interest rate (%): "))
years = int(input("Number of years: "))

# Calculate the final amount using the compound interest formula

`,
        hints: ['** is Python\'s power operator — try print(2 ** 3) on its own first to see what it does.', 'Follow the formula exactly, including the order of brackets.'],
        expectedOutputContains: ['calculates compound growth correctly using the power operator'],
        stars: 6,
      },
      {
        id: 'w1_ext2',
        title: '🏆🏆 Extension: Quadratic Formula',
        type: 'extension',
        instructions: `Only for those who've finished everything else! A quadratic equation looks like \`ax² + bx + c = 0\`. Its solutions are given by the quadratic formula:

\`\`\`
x = (-b ± √(b² - 4ac)) / (2a)
\`\`\`

Ask the user for a, b, and c. Calculate BOTH possible solutions and print them. You'll need \`import math\` and \`math.sqrt(...)\` to work out a square root — research how to use it.`,
        initialCode: `import math

a = float(input("a: "))
b = float(input("b: "))
c = float(input("c: "))

# Calculate and print both solutions using the quadratic formula

`,
        hints: ['math.sqrt(x) gives you the square root of x.', 'There are TWO solutions — one using + and one using - before the square root.'],
        expectedOutputContains: ['calculates both solutions of the quadratic formula using math.sqrt'],
        stars: 7,
      },
    ],
  };
