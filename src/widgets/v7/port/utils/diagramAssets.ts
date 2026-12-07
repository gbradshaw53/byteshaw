/**
 * High-quality SVG diagram assets encoded for Computer Science assessment questions
 */

// 1. Scratch Visual Programming Script Diagram
export const SCRATCH_DIAGRAM_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 260" width="100%" height="100%">
  <rect width="100%" height="100%" fill="#f8fafc" rx="12" />
  
  <!-- Scratch Header Badge -->
  <rect x="20" y="15" width="110" height="24" rx="12" fill="#ffab19" />
  <text x="75" y="31" font-family="sans-serif" font-weight="bold" font-size="11" fill="#ffffff" text-anchor="middle">SCRATCH 3.0</text>
  
  <!-- Hat Block (When Green Flag Clicked) -->
  <path d="M 30,55 C 60,35 110,35 140,55 L 240,55 A 12,12 0 0,1 252,67 L 252,85 C 240,85 240,95 230,95 L 70,95 C 60,95 60,85 50,85 L 30,85 Z" fill="#ffbf00" stroke="#e6ac00" stroke-width="2" />
  <circle cx="50" cy="72" r="8" fill="#4cbc42" />
  <polygon points="47,68 47,76 54,72" fill="#ffffff" />
  <text x="68" y="76" font-family="sans-serif" font-weight="bold" font-size="13" fill="#ffffff">when green flag clicked</text>

  <!-- Forever Loop C-Block -->
  <path d="M 30,95 C 40,95 40,105 50,105 L 230,105 C 240,105 240,95 250,95 L 260,95 A 10,10 0 0,1 270,105 L 270,225 A 10,10 0 0,1 260,235 L 80,235 C 70,235 70,245 60,245 L 40,245 A 10,10 0 0,1 30,235 Z" fill="#ffab19" stroke="#e69a00" stroke-width="2" />
  <text x="50" y="122" font-family="sans-serif" font-weight="bold" font-size="13" fill="#ffffff">forever</text>

  <!-- Inner Motion Block: move 10 steps -->
  <g transform="translate(50, 132)">
    <rect x="0" y="0" width="180" height="32" rx="6" fill="#4c97ff" stroke="#3373cc" stroke-width="2" />
    <text x="12" y="21" font-family="sans-serif" font-weight="bold" font-size="12" fill="#ffffff">move</text>
    <rect x="55" y="6" width="30" height="20" rx="10" fill="#ffffff" />
    <text x="70" y="20" font-family="sans-serif" font-weight="bold" font-size="12" fill="#4c97ff" text-anchor="middle">10</text>
    <text x="92" y="21" font-family="sans-serif" font-weight="bold" font-size="12" fill="#ffffff">steps</text>
  </g>

  <!-- Inner Looks Block: say Hello! for 2 secs -->
  <g transform="translate(50, 172)">
    <rect x="0" y="0" width="195" height="32" rx="6" fill="#9966ff" stroke="#7742e6" stroke-width="2" />
    <text x="10" y="21" font-family="sans-serif" font-weight="bold" font-size="12" fill="#ffffff">say</text>
    <rect x="38" y="6" width="52" height="20" rx="10" fill="#ffffff" />
    <text x="64" y="20" font-family="sans-serif" font-weight="bold" font-size="11" fill="#9966ff" text-anchor="middle">Hello!</text>
    <text x="96" y="21" font-family="sans-serif" font-weight="bold" font-size="12" fill="#ffffff">for</text>
    <rect x="118" y="6" width="24" height="20" rx="10" fill="#ffffff" />
    <text x="130" y="20" font-family="sans-serif" font-weight="bold" font-size="12" fill="#9966ff" text-anchor="middle">2</text>
    <text x="148" y="21" font-family="sans-serif" font-weight="bold" font-size="12" fill="#ffffff">secs</text>
  </g>

  <!-- Scratch Mascot Placeholder / Watermark -->
  <g transform="translate(300, 70)">
    <circle cx="60" cy="60" r="50" fill="#ffbf00" opacity="0.15" />
    <text x="60" y="55" font-family="sans-serif" font-weight="black" font-size="28" fill="#ffab19" text-anchor="middle">🐱</text>
    <text x="60" y="80" font-family="sans-serif" font-weight="bold" font-size="12" fill="#d97706" text-anchor="middle">Sprite Stage</text>
  </g>
</svg>
`)}`;

// 2. CPU Architecture (Von Neumann Model) Diagram
export const CPU_DIAGRAM_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 280" width="100%" height="100%">
  <rect width="100%" height="100%" fill="#0f172a" rx="12" />
  
  <text x="260" y="28" font-family="sans-serif" font-weight="bold" font-size="15" fill="#38bdf8" text-anchor="middle">VON NEUMANN CPU ARCHITECTURE</text>

  <!-- Central Processing Unit Box -->
  <rect x="20" y="45" width="310" height="215" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6,4" />
  <text x="35" y="68" font-family="sans-serif" font-weight="bold" font-size="12" fill="#94a3b8">CENTRAL PROCESSING UNIT (CPU)</text>

  <!-- Control Unit -->
  <rect x="35" y="80" width="130" height="75" rx="6" fill="#0284c7" stroke="#38bdf8" stroke-width="1.5" />
  <text x="100" y="105" font-family="sans-serif" font-weight="bold" font-size="13" fill="#ffffff" text-anchor="middle">Control Unit (CU)</text>
  <text x="100" y="125" font-family="sans-serif" font-size="10" fill="#e0f2fe" text-anchor="middle">Decodes Instructions</text>

  <!-- Arithmetic Logic Unit -->
  <rect x="185" y="80" width="130" height="75" rx="6" fill="#0d9488" stroke="#2dd4bf" stroke-width="1.5" />
  <text x="250" y="100" font-family="sans-serif" font-weight="bold" font-size="12" fill="#ffffff" text-anchor="middle">Arithmetic Logic</text>
  <text x="250" y="116" font-family="sans-serif" font-weight="bold" font-size="12" fill="#ffffff" text-anchor="middle">Unit (ALU)</text>
  <text x="250" y="135" font-family="sans-serif" font-size="10" fill="#ccfbf1" text-anchor="middle">Math &amp; Logic</text>

  <!-- Registers Box -->
  <rect x="35" y="170" width="280" height="75" rx="6" fill="#334155" stroke="#64748b" stroke-width="1.5" />
  <text x="175" y="188" font-family="sans-serif" font-weight="bold" font-size="11" fill="#f1f5f9" text-anchor="middle">REGISTERS (PC | MAR | MDR | ACC)</text>
  
  <rect x="45" y="198" width="60" height="36" rx="4" fill="#475569" />
  <text x="75" y="220" font-family="sans-serif" font-weight="bold" font-size="11" fill="#38bdf8" text-anchor="middle">PC</text>

  <rect x="113" y="198" width="60" height="36" rx="4" fill="#475569" />
  <text x="143" y="220" font-family="sans-serif" font-weight="bold" font-size="11" fill="#38bdf8" text-anchor="middle">MAR</text>

  <rect x="181" y="198" width="60" height="36" rx="4" fill="#475569" />
  <text x="211" y="220" font-family="sans-serif" font-weight="bold" font-size="11" fill="#38bdf8" text-anchor="middle">MDR</text>

  <rect x="249" y="198" width="60" height="36" rx="4" fill="#475569" />
  <text x="279" y="220" font-family="sans-serif" font-weight="bold" font-size="11" fill="#38bdf8" text-anchor="middle">ACC</text>

  <!-- Main Memory (RAM) -->
  <rect x="370" y="45" width="130" height="215" rx="10" fill="#1e1b4b" stroke="#818cf8" stroke-width="2" />
  <text x="435" y="75" font-family="sans-serif" font-weight="bold" font-size="13" fill="#a5b4fc" text-anchor="middle">MAIN MEMORY</text>
  <text x="435" y="93" font-family="sans-serif" font-weight="bold" font-size="12" fill="#818cf8" text-anchor="middle">(RAM)</text>
  
  <!-- Memory Addresses -->
  <rect x="385" y="110" width="100" height="25" rx="4" fill="#312e81" />
  <text x="435" y="127" font-family="sans-serif" font-size="10" fill="#c7d2fe" text-anchor="middle">Address 0000</text>

  <rect x="385" y="145" width="100" height="25" rx="4" fill="#312e81" />
  <text x="435" y="162" font-family="sans-serif" font-size="10" fill="#c7d2fe" text-anchor="middle">Address 0001</text>

  <rect x="385" y="180" width="100" height="25" rx="4" fill="#312e81" />
  <text x="435" y="197" font-family="sans-serif" font-size="10" fill="#c7d2fe" text-anchor="middle">Address 0010</text>

  <!-- System Buses Arrow -->
  <line x1="330" y1="120" x2="370" y2="120" stroke="#f59e0b" stroke-width="4" />
  <polygon points="368,114 378,120 368,126" fill="#f59e0b" />
  <text x="350" y="112" font-family="sans-serif" font-weight="bold" font-size="9" fill="#fbbf24" text-anchor="middle">BUS</text>
</svg>
`)}`;

// 3. Logic Gates Diagram (AND, OR, NOT)
export const LOGIC_GATES_DIAGRAM_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 240" width="100%" height="100%">
  <rect width="100%" height="100%" fill="#ffffff" rx="12" stroke="#e2e8f0" stroke-width="2" />
  <text x="250" y="26" font-family="sans-serif" font-weight="bold" font-size="15" fill="#0f172a" text-anchor="middle">LOGIC GATES &amp; TRUTH TABLES</text>

  <!-- AND Gate -->
  <g transform="translate(30, 45)">
    <text x="60" y="15" font-family="sans-serif" font-weight="bold" font-size="13" fill="#2563eb" text-anchor="middle">AND Gate</text>
    <!-- Inputs -->
    <line x1="10" y1="35" x2="40" y2="35" stroke="#334155" stroke-width="2" />
    <text x="5" y="38" font-family="sans-serif" font-weight="bold" font-size="11" fill="#475569">A</text>
    <line x1="10" y1="55" x2="40" y2="55" stroke="#334155" stroke-width="2" />
    <text x="5" y="58" font-family="sans-serif" font-weight="bold" font-size="11" fill="#475569">B</text>
    <!-- Gate Body -->
    <path d="M 40,25 L 65,25 A 20,20 0 0,1 65,65 L 40,65 Z" fill="#dbeafe" stroke="#2563eb" stroke-width="2" />
    <!-- Output -->
    <line x1="85" y1="45" x2="115" y2="45" stroke="#334155" stroke-width="2" />
    <text x="120" y="49" font-family="sans-serif" font-weight="bold" font-size="11" fill="#1e40af">Q = A · B</text>
  </g>

  <!-- OR Gate -->
  <g transform="translate(190, 45)">
    <text x="60" y="15" font-family="sans-serif" font-weight="bold" font-size="13" fill="#059669" text-anchor="middle">OR Gate</text>
    <!-- Inputs -->
    <line x1="10" y1="35" x2="40" y2="35" stroke="#334155" stroke-width="2" />
    <text x="5" y="38" font-family="sans-serif" font-weight="bold" font-size="11" fill="#475569">A</text>
    <line x1="10" y1="55" x2="40" y2="55" stroke="#334155" stroke-width="2" />
    <text x="5" y="58" font-family="sans-serif" font-weight="bold" font-size="11" fill="#475569">B</text>
    <!-- Gate Body -->
    <path d="M 40,25 C 50,25 60,30 80,45 C 60,60 50,65 40,65 C 50,50 50,40 40,25 Z" fill="#d1fae5" stroke="#059669" stroke-width="2" />
    <!-- Output -->
    <line x1="80" y1="45" x2="110" y2="45" stroke="#334155" stroke-width="2" />
    <text x="115" y="49" font-family="sans-serif" font-weight="bold" font-size="11" fill="#065f46">Q = A + B</text>
  </g>

  <!-- NOT Gate -->
  <g transform="translate(350, 45)">
    <text x="50" y="15" font-family="sans-serif" font-weight="bold" font-size="13" fill="#d97706" text-anchor="middle">NOT Gate</text>
    <!-- Input -->
    <line x1="10" y1="45" x2="35" y2="45" stroke="#334155" stroke-width="2" />
    <text x="5" y="48" font-family="sans-serif" font-weight="bold" font-size="11" fill="#475569">A</text>
    <!-- Triangle Gate -->
    <polygon points="35,25 70,45 35,65" fill="#fef3c7" stroke="#d97706" stroke-width="2" />
    <circle cx="74" cy="45" r="4" fill="#ffffff" stroke="#d97706" stroke-width="2" />
    <!-- Output -->
    <line x1="78" y1="45" x2="105" y2="45" stroke="#334155" stroke-width="2" />
    <text x="110" y="49" font-family="sans-serif" font-weight="bold" font-size="11" fill="#92400e">Q = NOT A</text>
  </g>

  <!-- Truth Table Summary -->
  <g transform="translate(40, 135)">
    <rect x="0" y="0" width="420" height="85" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
    <text x="210" y="20" font-family="sans-serif" font-weight="bold" font-size="12" fill="#334155" text-anchor="middle">AND GATE TRUTH TABLE</text>

    <!-- Table Header -->
    <rect x="30" y="28" width="360" height="20" fill="#e2e8f0" />
    <text x="70" y="42" font-family="sans-serif" font-weight="bold" font-size="11" fill="#475569">Input A</text>
    <text x="170" y="42" font-family="sans-serif" font-weight="bold" font-size="11" fill="#475569">Input B</text>
    <text x="310" y="42" font-family="sans-serif" font-weight="bold" font-size="11" fill="#1e40af">Output Q (A AND B)</text>

    <text x="70" y="60" font-family="sans-serif" font-size="11" fill="#334155">1</text>
    <text x="170" y="60" font-family="sans-serif" font-size="11" fill="#334155">1</text>
    <text x="310" y="60" font-family="sans-serif" font-weight="bold" font-size="11" fill="#16a34a">1 (TRUE)</text>

    <text x="70" y="76" font-family="sans-serif" font-size="11" fill="#334155">1</text>
    <text x="170" y="76" font-family="sans-serif" font-size="11" fill="#334155">0</text>
    <text x="310" y="76" font-family="sans-serif" font-weight="bold" font-size="11" fill="#dc2626">0 (FALSE)</text>
  </g>
</svg>
`)}`;

// 4. Binary 8-Bit Place Value Table
export const BINARY_REGISTER_DIAGRAM_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 200" width="100%" height="100%">
  <rect width="100%" height="100%" fill="#0f172a" rx="12" />
  <text x="240" y="28" font-family="sans-serif" font-weight="bold" font-size="15" fill="#38bdf8" text-anchor="middle">8-BIT BINARY PLACE VALUE REGISTER</text>

  <!-- Byte Box Grid -->
  <g transform="translate(20, 45)">
    <!-- Place values row -->
    <g font-family="sans-serif" font-weight="bold" font-size="12" fill="#94a3b8" text-anchor="middle">
      <rect x="0" y="0" width="52" height="30" rx="4" fill="#1e293b" />
      <text x="26" y="20">128</text>

      <rect x="55" y="0" width="52" height="30" rx="4" fill="#1e293b" />
      <text x="81" y="20">64</text>

      <rect x="110" y="0" width="52" height="30" rx="4" fill="#1e293b" />
      <text x="136" y="20">32</text>

      <rect x="165" y="0" width="52" height="30" rx="4" fill="#1e293b" />
      <text x="191" y="20">16</text>

      <rect x="220" y="0" width="52" height="30" rx="4" fill="#1e293b" />
      <text x="246" y="20">8</text>

      <rect x="275" y="0" width="52" height="30" rx="4" fill="#1e293b" />
      <text x="301" y="20">4</text>

      <rect x="330" y="0" width="52" height="30" rx="4" fill="#1e293b" />
      <text x="356" y="20">2</text>

      <rect x="385" y="0" width="52" height="30" rx="4" fill="#1e293b" />
      <text x="411" y="20">1</text>
    </g>

    <!-- Bits values row: 1 0 0 1 0 1 0 1 = 128 + 16 + 4 + 1 = 149 -->
    <g font-family="sans-serif" font-weight="black" font-size="20" text-anchor="middle">
      <rect x="0" y="38" width="52" height="50" rx="6" fill="#0284c7" stroke="#38bdf8" stroke-width="2" />
      <text x="26" y="70" fill="#ffffff">1</text>

      <rect x="55" y="38" width="52" height="50" rx="6" fill="#334155" stroke="#475569" stroke-width="1.5" />
      <text x="81" y="70" fill="#64748b">0</text>

      <rect x="110" y="38" width="52" height="50" rx="6" fill="#334155" stroke="#475569" stroke-width="1.5" />
      <text x="136" y="70" fill="#64748b">0</text>

      <rect x="165" y="38" width="52" height="50" rx="6" fill="#0284c7" stroke="#38bdf8" stroke-width="2" />
      <text x="191" y="70" fill="#ffffff">1</text>

      <rect x="220" y="38" width="52" height="50" rx="6" fill="#334155" stroke="#475569" stroke-width="1.5" />
      <text x="246" y="70" fill="#64748b">0</text>

      <rect x="275" y="38" width="52" height="50" rx="6" fill="#0284c7" stroke="#38bdf8" stroke-width="2" />
      <text x="301" y="70" fill="#ffffff">1</text>

      <rect x="330" y="38" width="52" height="50" rx="6" fill="#334155" stroke="#475569" stroke-width="1.5" />
      <text x="356" y="70" fill="#64748b">0</text>

      <rect x="385" y="38" width="52" height="50" rx="6" fill="#0284c7" stroke="#38bdf8" stroke-width="2" />
      <text x="411" y="70" fill="#ffffff">1</text>
    </g>
  </g>

  <!-- Calculation Summary -->
  <rect x="20" y="145" width="440" height="38" rx="8" fill="#1e293b" stroke="#334155" stroke-width="1" />
  <text x="240" y="169" font-family="sans-serif" font-weight="bold" font-size="13" fill="#38bdf8" text-anchor="middle">
    Calculation: 128 + 16 + 4 + 1 = 149 (Denary / Decimal)
  </text>
</svg>
`)}`;

// 5. Flowchart Diagram
export const FLOWCHART_DIAGRAM_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 250" width="100%" height="100%">
  <rect width="100%" height="100%" fill="#f8fafc" rx="12" stroke="#e2e8f0" stroke-width="2" />
  <text x="225" y="24" font-family="sans-serif" font-weight="bold" font-size="14" fill="#0f172a" text-anchor="middle">ALGORITHMIC FLOWCHART</text>

  <!-- Start Terminator -->
  <rect x="175" y="38" width="100" height="30" rx="15" fill="#22c55e" stroke="#16a34a" stroke-width="2" />
  <text x="225" y="58" font-family="sans-serif" font-weight="bold" font-size="12" fill="#ffffff" text-anchor="middle">START</text>

  <line x1="225" y1="68" x2="225" y2="88" stroke="#64748b" stroke-width="2" />
  <polygon points="221,86 225,93 229,86" fill="#64748b" />

  <!-- Input Parallelogram -->
  <polygon points="170,95 290,95 270,125 150,125" fill="#3b82f6" stroke="#2563eb" stroke-width="2" />
  <text x="220" y="114" font-family="sans-serif" font-weight="bold" font-size="11" fill="#ffffff" text-anchor="middle">INPUT score</text>

  <line x1="220" y1="125" x2="220" y2="145" stroke="#64748b" stroke-width="2" />
  <polygon points="216,143 220,150 224,143" fill="#64748b" />

  <!-- Decision Diamond -->
  <polygon points="220,150 280,180 220,210 160,180" fill="#f59e0b" stroke="#d97706" stroke-width="2" />
  <text x="220" y="184" font-family="sans-serif" font-weight="bold" font-size="11" fill="#ffffff" text-anchor="middle">score &gt;= 50?</text>

  <!-- Yes branch -->
  <line x1="280" y1="180" x2="340" y2="180" stroke="#16a34a" stroke-width="2" />
  <polygon points="338,176 345,180 338,184" fill="#16a34a" />
  <text x="300" y="174" font-family="sans-serif" font-weight="bold" font-size="10" fill="#16a34a">YES</text>

  <rect x="345" y="165" width="85" height="30" rx="4" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5" />
  <text x="387" y="184" font-family="sans-serif" font-weight="bold" font-size="11" fill="#15803d" text-anchor="middle">PRINT "PASS"</text>

  <!-- No branch -->
  <line x1="160" y1="180" x2="100" y2="180" stroke="#dc2626" stroke-width="2" />
  <polygon points="102,176 95,180 102,184" fill="#dc2626" />
  <text x="130" y="174" font-family="sans-serif" font-weight="bold" font-size="10" fill="#dc2626">NO</text>

  <rect x="10" y="165" width="85" height="30" rx="4" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5" />
  <text x="52" y="184" font-family="sans-serif" font-weight="bold" font-size="11" fill="#b91c1c" text-anchor="middle">PRINT "FAIL"</text>
</svg>
`)}`;

export const PRESET_DIAGRAMS = [
  { id: 'scratch', title: 'Scratch 3.0 Block Script', url: SCRATCH_DIAGRAM_SVG },
  { id: 'cpu', title: 'Von Neumann CPU Architecture', url: CPU_DIAGRAM_SVG },
  { id: 'logic', title: 'Logic Gates & Truth Table', url: LOGIC_GATES_DIAGRAM_SVG },
  { id: 'binary', title: '8-Bit Binary Place Value Table', url: BINARY_REGISTER_DIAGRAM_SVG },
  { id: 'flowchart', title: 'Algorithmic Flowchart', url: FLOWCHART_DIAGRAM_SVG },
];
