/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PyBasicsWeek } from './pyBasicsContent';
import { PY_BASICS_W4_MORE } from './pyBasicsMoreExercises';
import { PY_BASICS_W4_MORE2 } from './pyBasicsMoreExercises2';

export const PY_BASICS_WEEK4: PyBasicsWeek = {
    id: 'week4',
    weekNumber: 4,
    title: 'Functions & Mini-Project',
    theme: 'def, parameters, return values, and building something real',
    badgeId: 'badge_week4',
    badgeName: 'Function Master',
    badgeEmoji: '⚡',
    items: [
      {
        id: 'w4_lesson',
        title: 'Writing Your Own Functions',
        type: 'lesson',
        instructions: `A **function** is a reusable block of code you can run whenever you need it — you've already been USING functions like print() and len(). Now you'll write your own.

\`\`\`
def greet(name):
    return "Hello, " + name + "!"

message = greet("Sam")
print(message)
print(greet("Alex"))
\`\`\`

\`def\` starts a function, the bit in brackets is a **parameter** (input), and \`return\` sends a value back out. Functions let you write the logic ONCE and reuse it as many times as you like.

Run the code, then try calling greet() with your own name.`,
        initialCode: `def greet(name):
    return "Hello, " + name + "!"

message = greet("Sam")
print(message)
print(greet("Alex"))`,
        hints: ['A function only runs when you CALL it by name with brackets, e.g. greet("Sam").', 'return sends a value back to wherever the function was called from.'],
        expectedOutputContains: [],
        stars: 0,
      },
      {
        id: 'w4_ex1',
        title: 'Your First Function',
        type: 'exercise',
        instructions: `Write a function called \`square(number)\` that **returns** that number multiplied by itself. Call it with three different numbers and print each result.`,
        initialCode: `def square(number):
    # return the number multiplied by itself


# Call square() with three different numbers and print each result

`,
        hints: ['return number * number', 'Remember to CALL the function: print(square(4))'],
        expectedOutputContains: ['defines and calls a square function correctly for three numbers'],
        stars: 1,
      },
      {
        id: 'w4_ex2',
        title: 'Area of a Rectangle',
        type: 'exercise',
        instructions: `Write a function \`area(width, height)\` that takes TWO parameters and returns the area (width multiplied by height). Ask the user for a width and height, then call your function and print the result.`,
        initialCode: `def area(width, height):
    # return the area


width = float(input("Width: "))
height = float(input("Height: "))

# Call area() and print the result

`,
        hints: ['A function can take more than one parameter, separated by commas: def area(width, height):', 'print("Area:", area(width, height))'],
        expectedOutputContains: ['defines an area function taking two parameters and prints the correct result'],
        stars: 2,
      },
      {
        id: 'w4_ex3',
        title: 'Is It Even? (Function + Loop)',
        type: 'exercise',
        instructions: `Write a function \`is_even(number)\` that **returns True or False**. Then use a for loop to call it for every number from 1 to 10, printing whether each one is even or odd.`,
        initialCode: `def is_even(number):
    # return True if even, False if odd


for i in range(1, 11):
    # call is_even(i) and print the right message

    pass

`,
        hints: ['return number % 2 == 0 already gives True or False directly!', 'if is_even(i): print(i, "is even") else: print(i, "is odd")'],
        expectedOutputContains: ['uses an is_even function inside a loop to correctly label 1 to 10'],
        stars: 2,
      },
      {
        id: 'w4_ex4',
        title: 'Total a List With a Function',
        type: 'exercise',
        instructions: `Write a function \`total_of(numbers)\` that takes a LIST as its parameter and returns the sum of everything in it (loop through it yourself, don't use the built-in sum()). Test it on the list given.`,
        initialCode: `def total_of(numbers):
    # loop through numbers, adding each one, then return the total


scores = [12, 45, 9, 31, 7]
print("Total:", total_of(scores))`,
        hints: ['Start a running_total = 0 inside the function, before the loop.', 'return running_total at the end, after the loop finishes.'],
        expectedOutputContains: ['defines a total_of function that correctly sums a list using a loop'],
        stars: 2,
      },
      ...PY_BASICS_W4_MORE,
      ...PY_BASICS_W4_MORE2,
      {
        id: 'w4_bonus1',
        title: '🌟 Bonus: Mini Quiz Game',
        type: 'bonus',
        instructions: `Write a function \`ask_question(question, correct_answer)\` that prints the question, takes the user's answer, and returns True if it matches the correct answer. Use it to ask the player THREE different questions, keeping a score of how many they got right out of 3.`,
        initialCode: `def ask_question(question, correct_answer):
    # print the question, get the answer, return True/False


score = 0
# Call ask_question() three times with different questions, updating score

`,
        hints: ['answer = input(question) inside the function.', 'if ask_question(...): score = score + 1'],
        expectedOutputContains: ['runs a three question quiz using a reusable function and tracks the score'],
        stars: 3,
      },
      {
        id: 'w4_bonus2',
        title: '🌟🌟 Bonus: Keyword Chatbot',
        type: 'bonus',
        instructions: `Write a function \`respond(message)\` that returns a different reply depending on words found in the message (use \`.lower()\` and \`in\`) — e.g. if "hello" is in the message, reply with a greeting; if "bye" is in it, reply with a farewell; otherwise reply "I don't understand that yet!" Ask the user for THREE messages in a row and print the chatbot's reply to each.`,
        initialCode: `def respond(message):
    message = message.lower()
    # check for keywords and return the right reply


for i in range(3):
    user_message = input("You: ")
    print("Bot:", respond(user_message))`,
        hints: ['if "hello" in message: return "Hi there!"', 'Check several keywords with if/elif/else inside the function.'],
        expectedOutputContains: ['chatbot function replies differently based on keywords across three messages'],
        stars: 4,
      },
      {
        id: 'w4_bonus3',
        title: '🌟🌟🌟 Capstone: Guessing Game, Rebuilt',
        type: 'bonus',
        instructions: `Take the Number Guessing Game idea from Week 3 and rebuild it properly using a FUNCTION: write \`play_guessing_game(secret)\` that runs the whole game (asking for guesses, giving hints, counting attempts) and returns the number of attempts it took. Call your function, then print a final message using the number it returned. This is exactly what functions are for — packaging up logic neatly so it can be reused and read clearly.`,
        initialCode: `def play_guessing_game(secret):
    attempts = 0
    # run the guessing loop here, then return attempts


result_attempts = play_guessing_game(7)
print("You took", result_attempts, "attempts!")`,
        hints: ['This is the Week 3 bonus game\'s logic, just wrapped inside a function with a return at the end.', 'guess = int(input("Guess: ")) — input() gives text, and you can\'t compare text to a number.', 'Everything that used to just print now happens INSIDE the function body.'],
        expectedOutputContains: ['the whole guessing game is packaged into a function that returns the attempt count'],
        stars: 5,
      },
      {
        id: 'w4_ext1',
        title: '🏆 Extension: Recursive Countdown',
        type: 'extension',
        instructions: `Only for those who've finished everything else! A **recursive** function is one that calls ITSELF. Write a function \`countdown(n)\` that prints \`n\`, then calls \`countdown(n - 1)\` — UNLESS \`n\` is 0, in which case it prints "Liftoff!" instead of calling itself again (this is called the "base case", and without it your function would call itself forever). Call \`countdown(5)\` to test it.`,
        initialCode: `def countdown(n):
    if n == 0:
        print("Liftoff!")
    else:
        print(n)
        # call countdown() again with a smaller number here


countdown(5)`,
        hints: ['Without the "if n == 0" base case, the function would call itself forever and crash.', 'countdown(n - 1) is the function calling itself.'],
        expectedOutputContains: ['counts down recursively from 5 to liftoff using the function calling itself'],
        stars: 7,
      },
      {
        id: 'w4_ext2',
        title: '🏆🏆 Extension: Dictionary Lookup',
        type: 'extension',
        instructions: `Only for those who've finished everything else! A **dictionary** stores key-value pairs — a bit like a list, but you look things up by NAME instead of position:

\`\`\`
capitals = {"France": "Paris", "Japan": "Tokyo", "Egypt": "Cairo"}
print(capitals["France"])
\`\`\`

Build your OWN dictionary of at least 5 key-value pairs on a topic of your choice (e.g. countries and capitals, words and definitions, characters and their powers). Ask the user to type a key, and print its value — handle the case where they type a key that isn't in your dictionary too, using \`in\`.`,
        initialCode: `# Build your own dictionary with at least 5 key-value pairs
my_dictionary = {

}

search_key = input("What would you like to look up? ")

# Check if search_key is "in" my_dictionary, then print its value or a not-found message

`,
        hints: ['if search_key in my_dictionary: print(my_dictionary[search_key])', 'else: print("Not found!")'],
        expectedOutputContains: ['looks up a key in a custom dictionary of at least five pairs and handles a missing key'],
        stars: 7,
      },
    ],
  };
