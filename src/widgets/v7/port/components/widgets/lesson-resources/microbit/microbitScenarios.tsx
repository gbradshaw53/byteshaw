import React from 'react';

export interface Scenario {
  id: string;
  title: string;
  category: string;
  description: string;
  componentsUsed: string[];
  pythonCode: string;
  blockCode: React.ReactNode;
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'pedometer',
    title: '🏃 School Sports Day Step Counter',
    category: 'Fitness & Sensors',
    description: 'Track how many steps you take during PE lessons or walking to school! Every time you take a step, the accelerometer detects the motion and increases your counter score.',
    componentsUsed: ['Accelerometer', '5x5 LED Matrix', 'Button A (Reset)'],
    pythonCode: `from microbit import *

steps = 0
display.show(Image.HEART)

while True:
    if accelerometer.was_gesture('shake'):
        steps += 1
        display.scroll(str(steps))
    if button_a.was_pressed():
        steps = 0
        display.show(Image.YES)`,
    blockCode: (
      <div className="flex flex-col gap-2 font-mono text-sm font-bold text-white shadow-inner bg-slate-950 p-4 rounded-xl max-h-[350px] overflow-y-auto">
        <div className="bg-blue-500 rounded-t-xl rounded-br-xl px-4 py-2 w-fit border-l-4 border-blue-700 shadow-sm">
          on start
        </div>
        <div className="bg-red-500 rounded-md px-4 py-2 w-fit ml-6 border-l-4 border-red-700 shadow-sm flex items-center gap-2">
          set <span className="bg-red-600 px-2 py-0.5 rounded-full text-xs">steps</span> to <span className="bg-white text-black px-2 py-0.5 rounded-full text-xs">0</span>
        </div>
        <div className="bg-blue-500 rounded-md px-4 py-2 w-fit ml-6 border-l-4 border-blue-700 shadow-sm mb-4">
          show icon ❤️
        </div>

        <div className="bg-pink-500 rounded-t-xl rounded-br-xl px-4 py-2 w-fit border-l-4 border-pink-700 shadow-sm">
          on shake
        </div>
        <div className="bg-red-500 rounded-md px-4 py-2 w-fit ml-6 border-l-4 border-red-700 shadow-sm flex items-center gap-2">
          change <span className="bg-red-600 px-2 py-0.5 rounded-full text-xs">steps</span> by <span className="bg-white text-black px-2 py-0.5 rounded-full text-xs">1</span>
        </div>
        <div className="bg-blue-500 rounded-md px-4 py-2 w-fit ml-6 border-l-4 border-blue-700 shadow-sm mb-4 flex items-center gap-2">
          show number <span className="bg-red-600 px-2 py-0.5 rounded-full text-xs">steps</span>
        </div>

        <div className="bg-pink-500 rounded-t-xl rounded-br-xl px-4 py-2 w-fit border-l-4 border-pink-700 shadow-sm">
          on button A pressed
        </div>
        <div className="bg-red-500 rounded-md px-4 py-2 w-fit ml-6 border-l-4 border-red-700 shadow-sm flex items-center gap-2">
          set <span className="bg-red-600 px-2 py-0.5 rounded-full text-xs">steps</span> to <span className="bg-white text-black px-2 py-0.5 rounded-full text-xs">0</span>
        </div>
        <div className="bg-blue-500 rounded-md px-4 py-2 w-fit ml-6 border-l-4 border-blue-700 shadow-sm">
          show icon ✔️
        </div>
      </div>
    )
  },
  {
    id: 'rps',
    title: '✂️ Rock, Paper, Scissors Battle Game',
    category: 'Gaming & Randomness',
    description: 'Challenge your friends anytime! Shake your micro:bit to randomly display Rock, Paper, or Scissors on the LED matrix screen.',
    componentsUsed: ['Accelerometer (Shake)', '5x5 LED Matrix', 'Speaker'],
    pythonCode: `from microbit import *
import random

while True:
    if accelerometer.was_gesture('shake'):
        choice = random.randint(1, 3)
        audio.play(Sound.SPRING)
        if choice == 1:
            display.show("R") # Rock
        elif choice == 2:
            display.show("P") # Paper
        else:
            display.show("S") # Scissors`,
    blockCode: (
      <div className="flex flex-col gap-2 font-mono text-sm font-bold text-white shadow-inner bg-slate-950 p-4 rounded-xl max-h-[350px] overflow-y-auto">
        <div className="bg-pink-500 rounded-t-xl rounded-br-xl px-4 py-2 w-fit border-l-4 border-pink-700 shadow-sm">
          on shake
        </div>
        <div className="bg-red-500 rounded-md px-4 py-2 w-fit ml-6 border-l-4 border-red-700 shadow-sm flex items-center gap-2">
          set <span className="bg-red-600 px-2 py-0.5 rounded-full text-xs">choice</span> to <span className="bg-purple-500 px-2 py-0.5 rounded-full text-xs">pick random 1 to 3</span>
        </div>
        <div className="bg-teal-500 rounded-md px-4 py-2 w-fit ml-6 border-l-4 border-teal-700 shadow-sm flex items-center gap-2">
          if <span className="bg-red-600 px-2 py-0.5 rounded-full text-xs">choice</span> = <span className="bg-white text-black px-2 py-0.5 rounded-full text-xs">1</span> then
        </div>
        <div className="bg-blue-500 rounded-md px-4 py-2 w-fit ml-12 border-l-4 border-blue-700 shadow-sm">
          show icon 🪨
        </div>
        <div className="bg-teal-500 rounded-md px-4 py-2 w-fit ml-6 border-l-4 border-teal-700 shadow-sm flex items-center gap-2">
          else if <span className="bg-red-600 px-2 py-0.5 rounded-full text-xs">choice</span> = <span className="bg-white text-black px-2 py-0.5 rounded-full text-xs">2</span> then
        </div>
        <div className="bg-blue-500 rounded-md px-4 py-2 w-fit ml-12 border-l-4 border-blue-700 shadow-sm">
          show icon 📄
        </div>
        <div className="bg-teal-500 rounded-md px-4 py-2 w-fit ml-6 border-l-4 border-teal-700 shadow-sm">
          else
        </div>
        <div className="bg-blue-500 rounded-md px-4 py-2 w-fit ml-12 border-l-4 border-blue-700 shadow-sm">
          show icon ✂️
        </div>
      </div>
    )
  },
  {
    id: 'pet',
    title: '🐾 Digital Pet (Bitagotchi)',
    category: 'Simulation & State',
    description: 'Adopt your very own virtual micro-pet! Feed it with Button A, make it happy with Button B, and watch its face smile or frown based on how well you look after it.',
    componentsUsed: ['Buttons A & B', '5x5 LED Matrix', 'Onboard Speaker'],
    pythonCode: `from microbit import *

happiness = 5

while True:
    if button_a.was_pressed():
        happiness += 1
        display.show(Image.HAPPY)
        audio.play(Sound.HAPPY)
    elif button_b.was_pressed():
        display.show(str(happiness))

    sleep(100)`,
    blockCode: (
      <div className="flex flex-col gap-2 font-mono text-sm font-bold text-white shadow-inner bg-slate-950 p-4 rounded-xl max-h-[350px] overflow-y-auto">
        <div className="bg-blue-500 rounded-t-xl rounded-br-xl px-4 py-2 w-fit border-l-4 border-blue-700 shadow-sm">
          on start
        </div>
        <div className="bg-red-500 rounded-md px-4 py-2 w-fit ml-6 border-l-4 border-red-700 shadow-sm flex items-center gap-2 mb-4">
          set <span className="bg-red-600 px-2 py-0.5 rounded-full text-xs">happiness</span> to <span className="bg-white text-black px-2 py-0.5 rounded-full text-xs">5</span>
        </div>

        <div className="bg-pink-500 rounded-t-xl rounded-br-xl px-4 py-2 w-fit border-l-4 border-pink-700 shadow-sm">
          on button A pressed
        </div>
        <div className="bg-red-500 rounded-md px-4 py-2 w-fit ml-6 border-l-4 border-red-700 shadow-sm flex items-center gap-2">
          change <span className="bg-red-600 px-2 py-0.5 rounded-full text-xs">happiness</span> by <span className="bg-white text-black px-2 py-0.5 rounded-full text-xs">1</span>
        </div>
        <div className="bg-blue-500 rounded-md px-4 py-2 w-fit ml-6 border-l-4 border-blue-700 shadow-sm mb-4">
          show icon 🙂
        </div>

        <div className="bg-pink-500 rounded-t-xl rounded-br-xl px-4 py-2 w-fit border-l-4 border-pink-700 shadow-sm">
          on button B pressed
        </div>
        <div className="bg-blue-500 rounded-md px-4 py-2 w-fit ml-6 border-l-4 border-blue-700 shadow-sm mb-4 flex items-center gap-2">
          show number <span className="bg-red-600 px-2 py-0.5 rounded-full text-xs">happiness</span>
        </div>
      </div>
    )
  },
  {
    id: 'alarm',
    title: '🌡️ Classroom Temperature Warning Alarm',
    category: 'Environmental Monitoring',
    description: 'Monitor the classroom environment! If the temperature climbs too high during summer or experiments, the micro:bit flashes a warning symbol and sounds an alarm.',
    componentsUsed: ['Temperature Sensor', 'Onboard Speaker', 'LED Matrix'],
    pythonCode: `from microbit import *

while True:
    temp = temperature()
    if temp > 28:
        display.show(Image.SKULL)
        audio.play(Sound.WAWAWAWAA)
    else:
        display.show(Image.HAPPY)
    sleep(5000)`,
    blockCode: (
      <div className="flex flex-col gap-2 font-mono text-sm font-bold text-white shadow-inner bg-slate-950 p-4 rounded-xl max-h-[350px] overflow-y-auto">
        <div className="bg-green-500 rounded-t-xl rounded-br-xl px-4 py-2 w-fit border-l-4 border-green-700 shadow-sm">
          forever
        </div>
        <div className="bg-teal-500 rounded-md px-4 py-2 w-fit ml-6 border-l-4 border-teal-700 shadow-sm flex items-center gap-2">
          if <span className="bg-pink-500 px-2 py-0.5 rounded-full text-xs">temperature (°C)</span> &gt; <span className="bg-white text-black px-2 py-0.5 rounded-full text-xs">28</span> then
        </div>
        <div className="bg-blue-500 rounded-md px-4 py-2 w-fit ml-12 border-l-4 border-blue-700 shadow-sm">
          show icon 💀
        </div>
        <div className="bg-red-400 rounded-md px-4 py-2 w-fit ml-12 border-l-4 border-red-600 shadow-sm">
          play sound 🚨 until done
        </div>
        <div className="bg-teal-500 rounded-md px-4 py-2 w-fit ml-6 border-l-4 border-teal-700 shadow-sm">
          else
        </div>
        <div className="bg-blue-500 rounded-md px-4 py-2 w-fit ml-12 border-l-4 border-blue-700 shadow-sm mb-4">
          show icon 🙂
        </div>
      </div>
    )
  }
];
