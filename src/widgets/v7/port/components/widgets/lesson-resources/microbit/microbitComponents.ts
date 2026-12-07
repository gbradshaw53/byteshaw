export interface ComponentInfo {
  id: string;
  name: string;
  side: 'front' | 'back';
  description: string;
  funFact: string;
  x: number; // percentage coordinate for hotspot
  y: number;
}

export const MICROBIT_COMPONENTS: ComponentInfo[] = [
  {
    id: 'leds',
    name: '5x5 LED Matrix',
    side: 'front',
    description: 'An array of 25 red LEDs that can display text, numbers, graphics, and animations.',
    funFact: 'You can use it as a light sensor too! The LEDs automatically detect room brightness when turned off.',
    x: 50,
    y: 42
  },
  {
    id: 'button-a',
    name: 'Button A',
    side: 'front',
    description: 'A tactile push button on the left side, labelled with the letter A.',
    funFact: 'Combine Button A and B together to unlock secret game menus!',
    x: 18,
    y: 52
  },
  {
    id: 'button-b',
    name: 'Button B',
    side: 'front',
    description: 'A tactile push button on the right side, labelled with the letter B.',
    funFact: 'Often used to confirm choices or make characters jump in games.',
    x: 82,
    y: 52
  },
  {
    id: 'pins',
    name: 'Edge Connector (Pins 0, 1, 2, 3V, GND)',
    side: 'front',
    description: 'Gold pins at the bottom to connect external sensors, motors, and clip alligator leads.',
    funFact: 'You can hook up fruit like bananas to play virtual piano notes!',
    x: 50,
    y: 85
  },
  {
    id: 'usb',
    name: 'USB Connector',
    side: 'back',
    description: 'Plug in a micro-USB cable to transfer your code from computer to micro:bit and power it.',
    funFact: 'It also acts as a virtual drive so you can drag and drop your hex code files directly.',
    x: 50,
    y: 17
  },
  {
    id: 'processor',
    name: 'Main Processor (CPU)',
    side: 'back',
    description: 'The "brain" of the micro:bit that runs your Python or MakeCode programs.',
    funFact: 'It has 512KB of flash memory—plenty of space for dozens of cool mini-games!',
    x: 50,
    y: 48
  },
  {
    id: 'antenna',
    name: 'Bluetooth Antenna',
    side: 'back',
    description: 'Allows your micro:bit to talk wirelessly to tablets, smartphones, and other micro:bits!',
    funFact: 'Used for sending radio messages across the classroom without wires.',
    x: 20,
    y: 22
  },
  {
    id: 'reset',
    name: 'Reset Button',
    side: 'back',
    description: 'Restarts your program from the very beginning.',
    funFact: 'Press this whenever your code gets stuck in an infinite loop!',
    x: 65,
    y: 18
  },
  {
    id: 'battery',
    name: 'Battery Socket',
    side: 'back',
    description: 'Plug in a 2x AAA battery pack to take your micro:bit projects on the go.',
    funFact: 'Lets you wear your step counter or robot on your wrist or clothing!',
    x: 82,
    y: 18
  },
  {
    id: 'speaker',
    name: 'Onboard Speaker',
    side: 'back',
    description: 'Plays melodies, sound effects, and voice alerts directly from your code.',
    funFact: 'You can code it to play your favorite school bell tunes or space laser sounds.',
    x: 35,
    y: 58
  },
  {
    id: 'mic',
    name: 'Microphone & LED Indicator',
    side: 'back',
    description: 'Listens to ambient sound levels and detects claps or loud noises.',
    funFact: 'The tiny red LED lights up when the microphone is actively listening.',
    x: 52,
    y: 32
  },
  {
    id: 'accel',
    name: 'Accelerometer & Compass',
    side: 'back',
    description: 'Detects movement, tilting, shaking, and magnetic heading direction.',
    funFact: 'This is the secret sensor that knows when you shake the micro:bit for games!',
    x: 42,
    y: 45
  }
];
