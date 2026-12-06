/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PyBasicsWeek } from './pyBasicsContent';
import { PY_BASICS_W3_MORE } from './pyBasicsMoreExercises';
import { PY_BASICS_W3_MORE2 } from './pyBasicsMoreExercises2';

export const PY_BASICS_WEEK3: PyBasicsWeek = {
    id: 'week3',
    weekNumber: 3,
    title: 'Loops & Lists',
    theme: 'for loops, while loops, and storing collections of data',
    badgeId: 'badge_week3',
    badgeName: 'Loop Legend',
    badgeEmoji: '🔁',
    items: [
      {
        id: 'w3_lesson',
        title: 'Repeating With Loops, and Lists',
        type: 'lesson',
        instructions: `A **for loop** repeats code a fixed number of times:
\`\`\`
for i in range(5):
    print("Loop number", i)
\`\`\`

A **list** stores a collection of values together:
\`\`\`
fruits = ["apple", "banana", "cherry"]
print(fruits[0])       # apple - lists count from 0
for fruit in fruits:
    print(fruit)
\`\`\`

A **while loop** repeats as long as something stays true:
\`\`\`
count = 3
while count > 0:
    print(count)
    count = count - 1
\`\`\`

Run the code, then try changing the numbers and the list.`,
        initialCode: `for i in range(5):
    print("Loop number", i)

fruits = ["apple", "banana", "cherry"]
print(fruits[0])
for fruit in fruits:
    print(fruit)

count = 3
while count > 0:
    print(count)
    count = count - 1`,
        hints: ['range(5) gives 5 numbers: 0, 1, 2, 3, 4.', 'Lists are indexed from 0 — the first item is list[0].'],
        expectedOutputContains: [],
        stars: 0,
      },
      {
        id: 'w3_ex1',
        title: 'Times Table Generator',
        type: 'exercise',
        instructions: `Ask the user for a number. Use a **for loop** to print its times table from 1 to 12, like:

\`\`\`
1 x 7 = 7
2 x 7 = 14
...
\`\`\``,
        initialCode: `number = int(input("Which times table? "))

# Use a for loop to print the times table from 1 to 12

`,
        hints: ['for i in range(1, 13): counts 1 to 12.', 'The answer for each line is i * number.'],
        expectedOutputContains: ['prints the full 1 to 12 times table for the entered number'],
        stars: 1,
      },
      {
        id: 'w3_ex3',
        title: 'Favourites List',
        type: 'exercise',
        instructions: `Create a list called \`favourites\` with FIVE of your favourite things in it. Use a **for loop** to print each one with its position number, like:

\`\`\`
1. Minecraft
2. Pizza
...
\`\`\`

(Hint: a for loop over \`range(len(favourites))\` gives you both the position and the item.)`,
        initialCode: `favourites = ["", "", "", "", ""]

# Loop through and print each one numbered 1 to 5

`,
        hints: ['for i in range(len(favourites)): lets you use both i and favourites[i].', 'Print i + 1 so numbering starts at 1, not 0.'],
        expectedOutputContains: ['prints all five list items with position numbers'],
        stars: 2,
      },
      {
        id: 'w3_ex4',
        title: 'Total and Average (No Shortcuts!)',
        type: 'exercise',
        instructions: `Given the fixed list of numbers below, use a **for loop** to add up the total YOURSELF (don't use the built-in \`sum()\` function), then calculate and print the average.`,
        initialCode: `scores = [55, 72, 68, 90, 61, 77]
total = 0

# Loop through scores, adding each one to total
# Then calculate and print the total and the average

`,
        hints: ['total = total + score inside the loop builds up the sum.', 'average = total / len(scores)'],
        expectedOutputContains: ['calculates the correct total and average by looping, not using sum()'],
        stars: 2,
      },
      ...PY_BASICS_W3_MORE,
      ...PY_BASICS_W3_MORE2,
      {
        // Moved here from the core list — while loops are a third new
        // concept on top of for loops and lists, which the core exercises
        // already cover; kept its original id so nobody's progress is lost.
        id: 'w3_ex2',
        title: '🌟 Bonus: Countdown Launch',
        type: 'bonus',
        instructions: `Use a **while loop** to count down from 10 to 1, printing each number. When it reaches 0, print "Blast off! 🚀" instead.`,
        initialCode: `count = 10

# Count down from 10 to 1, then print Blast off!

`,
        hints: ['while count > 0: keeps going until count is 0.', 'Don\'t forget to reduce count by 1 each time round the loop!'],
        expectedOutputContains: ['counts down to zero then prints blast off'],
        stars: 2,
      },
      {
        id: 'w3_bonus1',
        title: '🌟 Bonus: Number Guessing Game',
        type: 'bonus',
        instructions: `Pick a secret number yourself (e.g. \`secret = 7\`). Use a while loop to keep asking the player to guess, telling them "Too high" or "Too low" using if/elif/else, until they guess correctly — then print how many guesses it took.`,
        initialCode: `secret = 7
attempts = 0

# Keep asking for guesses until they get it right

`,
        hints: ['Use a while loop that keeps going until the guess is correct.', 'guess = int(input("Guess: ")) — input() gives text, and you can\'t compare text to a number.', 'Count attempts by adding 1 each time round the loop.'],
        expectedOutputContains: ['loops asking for guesses, giving too high or too low hints, until correct'],
        stars: 3,
      },
      {
        id: 'w3_bonus2',
        title: '🌟🌟 Bonus: Find the Highest Score (No max!)',
        type: 'bonus',
        instructions: `Create an empty list. Use a **for loop** to ask the user for 5 scores one at a time and add each one to the list using \`.append()\`. Then, WITHOUT using the built-in \`max()\` function, loop through the list to find and print the highest score.`,
        initialCode: `scores = []

# Ask for 5 scores, appending each to the list
for i in range(5):
    pass  # replace this line

# Now find the highest score yourself, without max()

`,
        hints: ['scores.append(new_score) adds to the end of the list.', 'Keep a variable "highest" that updates whenever you find a bigger score.'],
        expectedOutputContains: ['collects five scores into a list then finds the highest without using max()'],
        stars: 3,
      },
      {
        id: 'w3_bonus3',
        title: '🌟🌟🌟 Bonus: FizzBuzz',
        type: 'bonus',
        instructions: `A classic coding challenge! Loop through the numbers 1 to 30. For each number:
- If it divides exactly by 3 AND 5, print "FizzBuzz"
- Else if it divides exactly by 3, print "Fizz"
- Else if it divides exactly by 5, print "Buzz"
- Otherwise, print the number itself`,
        initialCode: `for i in range(1, 31):
    # Use % to check divisibility and if/elif/else to decide what to print
    pass

`,
        hints: ['i % 3 == 0 checks if i divides exactly by 3.', 'Check the "divides by both" case FIRST, before the single-number checks.'],
        expectedOutputContains: ['correctly prints fizzbuzz fizz buzz or the number for 1 to 30'],
        stars: 4,
      },
      {
        id: 'w3_ext1',
        title: '🏆 Extension: Prime Number Checker',
        type: 'extension',
        instructions: `Only for those who've finished everything else! A number is **prime** if it's only divisible by 1 and itself (e.g. 2, 3, 5, 7, 11, 13...). Ask the user for a whole number and work out whether it's prime, using a loop to test whether anything between 2 and the number itself divides into it exactly.`,
        initialCode: `number = int(input("Enter a whole number: "))
is_prime = True

# Loop through possible factors and check if any divide number exactly
# (if any do, it's not prime)

`,
        hints: ['A number under 2 is never prime.', 'for factor in range(2, number): if number % factor == 0: is_prime = False'],
        expectedOutputContains: ['correctly determines whether the entered number is prime by testing factors'],
        stars: 6,
      },
      {
        id: 'w3_ext2',
        title: '🏆🏆 Extension: Sort a List Yourself (Bubble Sort)',
        type: 'extension',
        instructions: `Only for those who've finished everything else! Given the list of numbers below, sort it into ascending order YOURSELF — without using Python's built-in \`.sort()\` or \`sorted()\` — using the **Bubble Sort** method: repeatedly go through the list comparing each pair of neighbours, swapping them if they're in the wrong order, until a full pass makes no swaps. Print the sorted list at the end.

This is a real, famous sorting algorithm — you'll meet it properly again later this year.`,
        initialCode: `numbers = [64, 25, 12, 22, 11]

# Implement bubble sort: repeatedly swap neighbouring out-of-order pairs

print(numbers)`,
        hints: ['Use a nested loop: an outer loop for passes, an inner loop comparing neighbours.', 'To swap: numbers[i], numbers[i+1] = numbers[i+1], numbers[i]'],
        expectedOutputContains: ['sorts the list into ascending order using a manual bubble sort, not the built in sort'],
        stars: 7,
      },
    ],
  };
