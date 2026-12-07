// --- Turtle Studio Challenge Data & Sound FX ---

const challenges = [
    { title: "1.1 The Square", desc: "A square has 4 equal sides and 4 corner angles. Drag 4 forwards and 4 right turns to draw it. <br><br><strong>Hint:</strong> 360° ÷ 4 sides = 90°", targetSides: 4, targetAngle: 90,
      shape: `<svg viewBox="0 0 100 100"><polygon points="20,20 80,20 80,80 20,80" fill="none" stroke="#3b82f6" stroke-width="5" stroke-linejoin="round"/></svg>` },
    { title: "1.2 The Rectangle", desc: "A rectangle has 2 long sides and 2 short sides. Use different lengths for your 'forward' blocks, but keep the angles 90°!", targetSides: 4, targetAngle: 90, rectangle: true,
      shape: `<svg viewBox="0 0 100 100"><polygon points="10,32 90,32 90,68 10,68" fill="none" stroke="#3b82f6" stroke-width="5" stroke-linejoin="round"/></svg>` },
    { title: "2.1 The Triangle Trap", desc: "Draw an equilateral triangle (3 equal sides). Be careful: the turtle turns on the <strong>exterior</strong> angle! <br><br><strong>Formula:</strong> 360 ÷ 3 sides = 120°", targetSides: 3, targetAngle: 120,
      shape: `<svg viewBox="0 0 100 100"><polygon points="50,15 80,68 20,68" fill="none" stroke="#f59e0b" stroke-width="5" stroke-linejoin="round"/></svg>` },
    { title: "2.2 The Pentagon", desc: "A regular pentagon has 5 sides. <br><br><strong>Formula:</strong> 360 ÷ 5 sides = 72°", targetSides: 5, targetAngle: 72,
      shape: `<svg viewBox="0 0 100 100"><polygon points="50,15 83,39 71,78 29,78 17,39" fill="none" stroke="#f59e0b" stroke-width="5" stroke-linejoin="round"/></svg>` },
    { title: "3.1 Efficient Hexagon", desc: "A hexagon has 6 sides. Don't drag 12 blocks! Drag ONE 'for loop', and put just ONE forward and ONE turn inside it. Set loop to repeat 6 times.", targetSides: 6, targetAngle: 60, requireLoop: true,
      shape: `<svg viewBox="0 0 100 100"><polygon points="50,15 80,33 80,68 50,85 20,68 20,33" fill="none" stroke="#d946ef" stroke-width="5" stroke-linejoin="round"/></svg>` },
    { title: "4.1 Dashed Line", desc: "Draw a dashed line across the stage! Inside a loop, alternate <strong>penup()</strong> and <strong>pendown()</strong> between two forward() moves — lifting the pen skips a gap. <br><br><strong>Try:</strong> repeat 5 times → forward(15), penup(), forward(10), pendown().", requireLoop: true, minStrokes: 3, requirePenup: true, requirePendown: true,
      shape: `<svg viewBox="0 0 100 100"><line x1="8" y1="50" x2="92" y2="50" stroke="#10b981" stroke-width="6" stroke-linecap="round" stroke-dasharray="10 8"/></svg>` },
    { title: "4.2 Jump & Draw", desc: "Draw two separate squares that don't touch! Draw the first square, then <strong>penup()</strong>, move forward, <strong>pendown()</strong>, and draw a second square in the new spot.", targetSides: 8, targetAngle: 90, shapes: 2, requirePenup: true, requirePendown: true,
      shape: `<svg viewBox="0 0 100 100"><rect x="8" y="30" width="30" height="30" fill="none" stroke="#3b82f6" stroke-width="5"/><rect x="60" y="30" width="30" height="30" fill="none" stroke="#3b82f6" stroke-width="5"/></svg>` },
    { title: "5.1 Filled Square", desc: "Pick a colour block, call <strong>begin_fill()</strong>, draw a square, then call <strong>end_fill()</strong> to fill the shape solid!", targetSides: 4, targetAngle: 90, requireFill: true, requireColor: true,
      shape: `<svg viewBox="0 0 100 100"><rect x="20" y="20" width="60" height="60" fill="#3b82f6" stroke="#93c5fd" stroke-width="4"/></svg>` },
    { title: "5.2 Filled Star", desc: "Choose a colour, <strong>begin_fill()</strong>, draw a 5-pointed star (turn 144° between points), then <strong>end_fill()</strong>.", targetSides: 5, targetAngle: 144, requireFill: true, requireColor: true,
      shape: `<svg viewBox="0 0 100 100"><polygon points="50,8 61,38 93,38 67,57 77,88 50,69 23,88 33,57 7,38 39,38" fill="#facc15" stroke="#fde68a" stroke-width="3"/></svg>` },
    { title: "6.1 Nested Loop Blossom", desc: "Loops inside loops! Build an <strong>inner loop</strong> that draws one small square (4× forward + right turns), then wrap it in an <strong>outer loop</strong> that repeats it 6 times, turning 60° between each — like petals on a flower.", requireLoop: true, requireNestedLoop: true, minMoves: 24, endAtStart: true,
      shape: `<svg viewBox="0 0 100 100"><g fill="none" stroke="#d946ef" stroke-width="3">
                <rect x="41" y="8" width="18" height="18" transform="rotate(0 50 50)"/>
                <rect x="41" y="8" width="18" height="18" transform="rotate(60 50 50)"/>
                <rect x="41" y="8" width="18" height="18" transform="rotate(120 50 50)"/>
                <rect x="41" y="8" width="18" height="18" transform="rotate(180 50 50)"/>
                <rect x="41" y="8" width="18" height="18" transform="rotate(240 50 50)"/>
                <rect x="41" y="8" width="18" height="18" transform="rotate(300 50 50)"/>
              </g></svg>` },
    { title: "7.1 Mastery Sandbox", desc: "Experiment! Try the <strong>Rainbow Pen</strong>, fills, pen control, nested loops, choose a new character avatar, or try drawing a 5-pointed star (Turn 144°).", sandbox: true,
      shape: `<svg viewBox="0 0 100 100"><polygon points="50,8 61,38 93,38 67,57 77,88 50,69 23,88 33,57 7,38 39,38" fill="none" stroke="#facc15" stroke-width="5" stroke-linejoin="round"/></svg>` }
];

const mascotEmoji = { turtle: '🐢', rocket: '🚀', magic: '🪄', bug: '🐛', python: '🐍', robot: '🤖' };

function playFanfareSound() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const now = audioCtx.currentTime;
        const notes = [261.63, 329.63, 392.00, 523.25];
        notes.forEach((freq, i) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.frequency.value = freq;
            osc.type = 'triangle';
            gain.gain.setValueAtTime(0.15, now + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.3);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now + i * 0.1);
            osc.stop(now + i * 0.1 + 0.3);
        });
    } catch (e) {}
}
