"""
BS CS Semester 1: Digital Logic Design (CS-102)
Unit 8: Shift Registers & Finite State Machines (FSM)
Exhaustive high-yield notes, 5 solved PU/FAST/NUST past paper long questions,
engineering cheat sheet, 10 viva flashcards, and 25 explained MCQs.
"""

UNIT_8 = {
    "unit_number": 8,
    "title": "Shift Registers & Finite State Machines (FSM)",
    "estimated_read_time": "35 mins",
    "exam_frequency_tag": "Repeated 8x in PU, FAST, NUST & GIKI Finals",
    "is_high_yield": True,
    "is_free_preview": False,
    "notes_markdown": r"""# Unit 8: Shift Registers & Finite State Machines (FSM)

Digital systems require mechanisms to temporarily store, reorder, serialize, and deserialize multi-bit binary words. A **register** is a collection of binary storage cells (flip-flops) operating collectively to hold an $n$-bit binary word. When equipped with internal gating to shift stored data bits laterally along adjacent positions, it is termed a **Shift Register**.

At the architectural control level, all complex digital systems—ranging from memory controllers and bus arbiters to CPU control units—are modeled and synthesized as **Finite State Machines (FSMs)**.

---

## 1. Classification of Shift Registers

Based on how data is loaded into the register and retrieved from it, shift registers are categorized into four fundamental operational modes:

### 1.1 Serial-In Serial-Out (SISO)
- Data is shifted into the register one bit at a time on consecutive clock pulses through a single serial input pin ($D_{in}$).
- Data exits the register one bit at a time from the output of the final stage ($Q_N$).
- **Latency**: For an $n$-bit register, **$n$ clock pulses** are required to load an $n$-bit word, and an additional **$n-1$ clock pulses** are required to retrieve it serially.
- **Application**: Digital time-delay lines and serial communication buffers.

### 1.2 Serial-In Parallel-Out (SIPO)
- Data enters serially bit-by-bit on consecutive clock pulses.
- Once all $n$ bits are loaded, all $n$ flip-flop outputs ($Q_1, Q_2, \dots, Q_n$) are tapped simultaneously in parallel.
- **Latency**: Requires **$n$ clock pulses** to load; retrieval is **instantaneous ($O(1)$ clock cycle)**.
- **Application**: Serial-to-parallel conversion (e.g., UART receiver converting a serial RS-232 bitstream into byte-wide data for the CPU data bus).

### 1.3 Parallel-In Serial-Out (PISO)
- All $n$ data bits are loaded simultaneously into the flip-flops during a single clock pulse using a **Shift / $\overline{\text{Load}}$** control line.
- When placed in Shift mode, data is shifted out serially one bit per clock pulse through the final output pin.
- **Latency**: Loading takes **1 clock pulse**; serial unloading takes **$n-1$ clock pulses**.
- **Application**: Parallel-to-serial conversion (e.g., UART transmitter converting an 8-bit bus word into a serial transmission bitstream).

### 1.4 Parallel-In Parallel-Out (PIPO)
- All $n$ bits are loaded in parallel on an active clock edge and read in parallel from the outputs.
- **Latency**: Loading takes **1 clock cycle**; reading takes **0 additional cycles**.
- **Application**: General-purpose CPU working registers, pipeline stages, and bus buffer registers.

---

## 2. The Universal Shift Register (IC 74194)

A **Universal Shift Register** is an MSI device capable of operating in all four data-movement configurations. The industry-standard **74194 4-bit Bidirectional Universal Shift Register** features two mode-control select inputs ($S_1, S_0$) that govern an internal 4-to-1 multiplexer at each flip-flop stage.

### 2.1 Mode Control Function Table
| Select $S_1$ | Select $S_0$ | Register Operating Mode | Functional Description |
|:---:|:---:|:---|:---|
| 0 | 0 | **Inhibit / Hold** | Flip-flops retain current state; clock pulses have no effect ($D_i = Q_i$). |
| 0 | 1 | **Shift Right** | Data shifts towards LSB ($Q_3 \to Q_2 \to Q_1 \to Q_0$); serial input $SR_{in}$ enters $Q_3$. |
| 1 | 0 | **Shift Left** | Data shifts towards MSB ($Q_0 \to Q_1 \to Q_2 \to Q_3$); serial input $SL_{in}$ enters $Q_0$. |
| 1 | 1 | **Parallel Load** | All 4 inputs ($I_3, I_2, I_1, I_0$) are loaded simultaneously into flip-flops. |

---

## 3. Advanced Shift Register Applications

### 3.1 Linear Feedback Shift Registers (LFSR)
An LFSR is a shift register whose input bit is a linear function (exclusive-OR) of two or more of its previous states (called **taps**).
- When configured with a **primitive polynomial** (e.g., $P(x) = x^4 + x^3 + 1$), an $n$-bit LFSR cycles through a maximal length sequence of:
  $$\text{Cycle Length} = 2^n - 1 \text{ states (all states except the all-zeros state)}$$
- **Applications**:
  - Pseudo-Random Binary Sequence (PRBS) generation.
  - Built-In Self-Test (BIST) pattern generation in VLSI chips.
  - Cyclic Redundancy Check (CRC) error detection in Ethernet and PCIe frames.
  - Cryptographic stream ciphers.

---

## 4. Finite State Machines (FSM) Foundations

A **Finite State Machine (FSM)** is an abstract mathematical formulation of a synchronous sequential circuit. It consists of:
1. **Primary Inputs ($X$)**: External stimulus signals.
2. **State Memory**: An array of $k$ flip-flops storing the present state $S(t)$, representing $2^k$ possible states.
3. **Next-State Logic**: Combinational circuit computing $S(t+1) = \delta(S(t), X(t))$.
4. **Output Logic**: Combinational circuit generating primary system outputs $Z(t)$.

---

## 5. Mealy Machine vs. Moore Machine

The foundational distinction in sequential architecture lies in how outputs are formulated:

```
                  +----------------------------------------------+
                  |                                              | (Mealy Output Direct Path)
                  v                                              |
Inputs (X) ---> [ Next-State Logic ] ---> [ State Register ] ---> [ Output Logic ] ---> Outputs (Z)
       |               ^                         |
       +---------------+-------------------------+
```

### 5.1 Moore Machine
- Primary outputs depend **solely upon the present internal state**:
  $$Z(t) = \lambda(S(t))$$
- **Glitch Immunity**: External input noise or combinational hazards cannot propagate directly to outputs; outputs change synchronously only on active clock edges.
- **State Count**: Typically requires **$N+1$ states** to detect a sequence of length $N$.
- **Response Time**: Output responds **one clock cycle later** relative to input arrival.

### 5.2 Mealy Machine
- Primary outputs depend on **both the present state AND primary inputs**:
  $$Z(t) = \lambda(S(t), X(t))$$
- **Fewer States**: Typically requires only **$N$ states** to detect a sequence of length $N$.
- **Faster Response**: Output can change asynchronously within the same clock period in which the input changes.
- **Glitch Vulnerability**: Spurious glitches or transitions on input lines during the clock period propagate directly to the outputs.

### 5.3 Comparative Architectural Matrix
| Feature | Moore Machine | Mealy Machine |
|:---|:---|:---|
| **Output Dependency** | Present State only ($Z = \lambda(S)$) | Present State AND Inputs ($Z = \lambda(S, X)$) |
| **Output Synchronization** | Strictly synchronized to clock | Asynchronous with respect to inputs |
| **Input Glitch Susceptibility** | Completely glitch-free | Vulnerable to input glitches |
| **State Complexity** | Higher state count ($N+1$) | Lower state count ($N$) |
| **Hardware Realization** | Simpler output logic | More complex output logic |
| **Standard Applications** | Safety-critical control, CPU state sequencing | High-speed bus arbitration, packet parsers |

---

## 6. Classical FSM Synthesis Workflow

The systematic transformation of an algorithmic word specification into a physical gate-level circuit proceeds through seven rigorous phases:

1. **State Diagram Formulation**: Construct directed graph where vertices represent internal states and directed edges represent input conditions and resulting outputs.
2. **State Transition Table**: Tabulate Present State, Primary Inputs, Next State, and Outputs.
3. **State Reduction**: Eliminate redundant, equivalent states to minimize flip-flop count:
   - Two states $S_i$ and $S_j$ are **equivalent** if and only if for every possible input sequence, they produce identical outputs and transition to identical (or equivalent) next states.
   - Performed systematically using the **Implication Chart / Table Method**.
4. **State Assignment (Encoding)**: Assign unique binary codes to symbolic states:
   - **Binary Encoding**: Uses minimal flip-flops ($k = \lceil \log_2 N \rceil$).
   - **Gray Code Encoding**: Minimizes state switching power.
   - **One-Hot Encoding**: Uses $N$ flip-flops for $N$ states; exactly one flip-flop is HIGH at any time. Eliminates next-state decoding K-maps; ideal for FPGAs with abundant flip-flops.
5. **Excitation Table Derivation**: Determine required flip-flop inputs (D, JK, or T) for each state transition.
6. **K-Map Optimization**: Minimize Boolean expressions for each flip-flop input and primary output.
7. **Schematic Implementation**: Interconnect flip-flops with logic gates.

---

## 7. Sequence Detector Design Principles

A **Sequence Detector** evaluates a serial bitstream arriving on input $X$ and asserts output $Z = 1$ when a predetermined sequence of bits has been detected.

### 7.1 Overlapping vs. Non-Overlapping Sequences
- Consider detecting the sequence **`101`** in the stream `1 0 1 0 1`:
  - **Overlapping**: Output asserts on the 3rd bit (`101`) AND on the 5th bit (`101`), reusing the last bit `1` of the first match as the first bit of the second match. (Generates two pulses).
  - **Non-Overlapping**: Output asserts on the 3rd bit (`101`), then resets completely to state $S_0$. (Generates only one pulse).
""",
    "past_papers_markdown": r"""# Solved Past Paper Long Questions: Shift Registers & FSMs

---

### [Question 1] Punjab University (PU) — 10 Marks
**Q: Design a Mealy-model Sequence Detector that detects the serial binary sequence `1011` with overlapping capability using D Flip-Flops. Draw the complete state diagram, state transition table, excitation K-maps, and gate schematic.**

#### Model Answer & Marking Scheme:
* **(a) State Diagram & Identification (3 Marks)**:
  - Sequence length $N = 4$ (`1011`). In an overlapping Mealy machine, exactly **$N = 4$ states** are required:
    - $S_0$: Reset / Initial State (No matching bits).
    - $S_1$: First bit `1` matched.
    - $S_2$: Prefix `10` matched.
    - $S_3$: Prefix `101` matched.
  - State Transitions for Input $X \in \{0, 1\}$:
    - From $S_0$: If $X=1 \to S_1/0$; If $X=0 \to S_0/0$.
    - From $S_1$: If $X=0 \to S_2/0$; If $X=1 \to S_1/0$ (retains last `1`).
    - From $S_2$: If $X=1 \to S_3/0$; If $X=0 \to S_0/0$ (resets).
    - From $S_3$: If $X=1 \to$ Sequence `1011` completed! Output $Z=1$, transitions to $S_1/1$ (since the terminating `1` serves as the first `1` of the next sequence). If $X=0 \to S_2/0$ (since prefix `10` is preserved).

* **(b) State Assignment & Transition Table (3 Marks)**:
  - With 4 states, $k = 2$ D flip-flops ($Q_1, Q_0$) are needed:
    $S_0 = 00, \quad S_1 = 01, \quad S_2 = 10, \quad S_3 = 11$.
  - For D flip-flops, $D_1 = Q_1^+$ and $D_0 = Q_0^+$.

  | Present State $Q_1 Q_0$ | Input $X$ | Next State $Q_1^+ Q_0^+$ | Output $Z$ | Flip-Flop Inputs $D_1 D_0$ |
  |:---:|:---:|:---:|:---:|:---:|
  | 00 ($S_0$) | 0 | 00 | 0 | 00 |
  | 00 ($S_0$) | 1 | 01 | 0 | 01 |
  | 01 ($S_1$) | 0 | 10 | 0 | 10 |
  | 01 ($S_1$) | 1 | 01 | 0 | 01 |
  | 10 ($S_2$) | 0 | 00 | 0 | 00 |
  | 10 ($S_2$) | 1 | 11 | 0 | 11 |
  | 11 ($S_3$) | 0 | 10 | 0 | 10 |
  | 11 ($S_3$) | 1 | 01 | 1 | 01 |

* **(c) K-Map Minimization (3 Marks)**:
  - **For $D_1(Q_1, Q_0, X)$**:
    - Minterms ($1$s): $m_2 (010), m_5 (101), m_6 (110)$.
    - Minimal SOP:
      $$D_1 = Q_0 \overline{X} + Q_1 \overline{Q_0} X$$
  - **For $D_0(Q_1, Q_0, X)$**:
    - Minterms ($1$s): $m_1 (001), m_3 (011), m_5 (101), m_7 (111)$.
    - Notice $D_0 = 1$ whenever $X=1$ for all states!
    - Minimal SOP:
      $$D_0 = X$$
  - **For Output $Z(Q_1, Q_0, X)$**:
    - Minterms ($1$s): $m_7 (111)$ only.
    - Minimal SOP:
      $$Z = Q_1 Q_0 X$$

* **(d) Circuit Implementation (1 Mark)**:
  - Connect $X$ directly to $D_0$.
  - Drive $D_1$ using two 2-input AND gates and one 2-input OR gate implementing $Q_0 \overline{X} + Q_1 \overline{Q_0} X$.
  - Drive output $Z$ using a 3-input AND gate taking $Q_1, Q_0, X$. Both flip-flops share common $CLK$.

---

### [Question 2] FAST-NUCES Semester Examination — 10 Marks
**Q: Design a Moore-model Sequence Detector for the sequence `1101` (non-overlapping). Compare the required state count with an equivalent Mealy machine and derive minimal next-state and output equations.**

#### Model Answer & Marking Scheme:
* **(a) State Count Comparison & Identification (3 Marks)**:
  - For sequence length $N = 4$ (`1101`):
    - **Mealy Machine**: Requires $N = 4$ states.
    - **Moore Machine**: Requires $N + 1 = 5$ states (because the output is tied to the state itself, requiring a dedicated recognition state).
  - States for Moore Model:
    - $S_0$: Reset / Initial ($Z=0$).
    - $S_1$: Got `1` ($Z=0$).
    - $S_2$: Got `11` ($Z=0$).
    - $S_3$: Got `110` ($Z=0$).
    - $S_4$: Got `1101` (Recognition state, $Z=1$).
  - Because it is **non-overlapping**, from $S_4$ any subsequent bit resets to $S_0$ (if $X=0$) or $S_1$ (if $X=1$).

* **(b) State Transition & Output Table (4 Marks)**:
  - Since there are 5 states, $k = 3$ flip-flops ($Q_2, Q_1, Q_0$) are required:
    $S_0=000, S_1=001, S_2=010, S_3=011, S_4=100$. Unused states: $101, 110, 111$.

  | Present State | $X=0$ Next State | $X=1$ Next State | Output $Z$ |
  |:---:|:---:|:---:|:---:|
  | $S_0 (000)$ | $S_0 (000)$ | $S_1 (001)$ | 0 |
  | $S_1 (001)$ | $S_0 (000)$ | $S_2 (010)$ | 0 |
  | $S_2 (010)$ | $S_3 (011)$ | $S_2 (010)$ | 0 |
  | $S_3 (011)$ | $S_0 (000)$ | $S_4 (100)$ | 0 |
  | $S_4 (100)$ | $S_0 (000)$ | $S_1 (001)$ | 1 |

* **(c) Boolean Equations (3 Marks)**:
  - Output equation is strictly state-dependent:
    $$Z = Q_2 \overline{Q_1} \overline{Q_0} \quad (\text{or simply } Z = Q_2 \text{ if unused states are don't cares})$$
  - Next state equations:
    - $D_2 = Q_1 Q_0 X$
    - $D_1 = \overline{Q_2}\overline{Q_1}Q_0 X + \overline{Q_2}Q_1\overline{Q_0}$
    - $D_0 = \overline{Q_1}\overline{Q_0}X + Q_2\overline{Q_1}\overline{Q_0}X$

---

### [Question 3] NUST Semester Examination — 10 Marks
**Q: Explain the architecture of the 74194 4-bit Universal Shift Register. Show how it executes: (a) Parallel Load, (b) Shift Right, (c) Shift Left, and (d) Hold/Inhibit. Draw the internal logic diagram for one bit stage.**

#### Model Answer & Marking Scheme:
* **(a) Architectural Overview (3 Marks)**:
  - The 74194 contains 4 edge-triggered D flip-flops with common clock and active-LOW asynchronous clear ($\overline{CLR}$).
  - Each flip-flop is preceded by a **4-to-1 Multiplexer** controlled by mode select lines $S_1$ and $S_0$.
  - The multiplexer selects between four possible inputs to feed to the flip-flop's $D$ terminal on the next active clock edge.

* **(b) Operation Modes & Logic Steering (4 Marks)**:
  1. **Hold / Inhibit ($S_1 S_0 = 00$)**:
     - Multiplexer selects channel 0 ($I_0$).
     - Channel 0 is connected to the flip-flop's own output $Q_i$.
     - On the clock edge, the flip-flop re-loads its existing value ($D_i = Q_i$). State remains unchanged.
  2. **Shift Right ($S_1 S_0 = 01$)**:
     - Multiplexer selects channel 1 ($I_1$).
     - Channel 1 of stage $i$ is connected to the output of stage $i+1$ ($Q_{i+1}$). Stage 3 receives the external serial input $SR_{in}$.
     - Data shifts towards the LSB ($Q_3 \to Q_2 \to Q_1 \to Q_0$).
  3. **Shift Left ($S_1 S_0 = 10$)**:
     - Multiplexer selects channel 2 ($I_2$).
     - Channel 2 of stage $i$ is connected to the output of stage $i-1$ ($Q_{i-1}$). Stage 0 receives the external serial input $SL_{in}$.
     - Data shifts towards the MSB ($Q_0 \to Q_1 \to Q_2 \to Q_3$).
  4. **Parallel Load ($S_1 S_0 = 11$)**:
     - Multiplexer selects channel 3 ($I_3$).
     - Channel 3 is connected directly to external parallel data input pin $I_i$.
     - All 4 bits ($I_3, I_2, I_1, I_0$) are loaded into flip-flops simultaneously.

* **(c) Internal Single-Bit Logic Circuit (3 Marks)**:
  - For stage $i$:
    $$D_i = \overline{S_1}\overline{S_0} Q_i + \overline{S_1}S_0 Q_{i+1} + S_1\overline{S_0} Q_{i-1} + S_1 S_0 I_i$$
  - Realized by four 3-input AND gates feeding into a single 4-input OR gate driving the $D$ input of flip-flop $i$.

---

### [Question 4] Punjab University (PU) — 10 Marks
**Q: Explain the Implication Chart method for state reduction in synchronous sequential circuits. Given an 8-state state table, explain how equivalent states are identified and eliminated, and justify why state reduction reduces circuit area and cost.**

#### Model Answer & Marking Scheme:
* **(a) Theoretical Foundation of State Equivalence (3 Marks)**:
  - In FSM design, word specifications often yield redundant states that perform identical functions.
  - Two states $S_a$ and $S_b$ are **equivalent** ($S_a \equiv S_b$) if and only if:
    1. For every input condition $X$, they generate **identical outputs**: $Z(S_a, X) = Z(S_b, X)$.
    2. For every input condition $X$, their next states are either identical or equivalent: $Next(S_a, X) \equiv Next(S_b, X)$.
  - Any state equivalent to another can be eliminated and replaced by its counterpart throughout the system.

* **(b) Step-by-Step Implication Chart Algorithm (4 Marks)**:
  1. Construct a triangular grid chart where row headings represent states $S_1$ to $S_n$ and column headings represent states $S_0$ to $S_{n-1}$.
  2. For every pair of states $(S_i, S_j)$:
     - **Initial Elimination**: If outputs for any input differ ($Z(S_i, X) \ne Z(S_j, X)$), cross out the cell with an **$\times$** (states are incompatible).
     - **Conditional Equivalence**: If outputs are identical, write down the implied next-state pairs in the cell (e.g., $(S_a, S_b)$). If next states are already identical, place a checkmark ($\checkmark$).
  3. **Iterative Refinement (Passes)**:
     - Scan through the chart repeatedly. If a cell contains an implied pair that has already been crossed out elsewhere in the chart, cross out this cell too.
     - Repeat until a complete pass occurs with no new cross-outs.
  4. **Grouping**: The remaining uncrossed cells identify valid equivalent state pairs. Combine them into single merged equivalence classes.

* **(c) Benefits of State Reduction (3 Marks)**:
  - **Flip-Flop Reduction**: If reducing states decreases the required flip-flop count $k = \lceil \log_2 N \rceil$, hardware savings are immediate.
  - **Combinational Logic Simplification**: Fewer states mean larger Don't-Care groupings in K-maps, reducing the number of logic gates, silicon area, dynamic switching power, and propagation delay.

---

### [Question 5] FAST-NUCES Semester Examination — 10 Marks
**Q: Compare One-Hot Encoding, Gray Code Encoding, and Binary State Encoding for FSM synthesis. Explain why One-Hot Encoding is universally preferred in FPGA architectures while Binary Encoding is favored in standard-cell ASICs.**

#### Model Answer & Marking Scheme:
* **(a) Comparative Encoding Matrix (4 Marks)**:
  | Metric | Binary Encoding | Gray Code Encoding | One-Hot Encoding |
  |:---|:---|:---|:---|
  | **Flip-Flops Required ($N$ states)** | $\lceil \log_2 N \rceil$ (Minimal) | $\lceil \log_2 N \rceil$ (Minimal) | $N$ (Maximum: 1 per state) |
  | **Active Bits per State** | Arbitrary | Arbitrary | Exactly one bit is `1` |
  | **Bit Transitions per Step** | Up to $\log_2 N$ bits | Exactly 1 bit | Exactly 2 bits (1 turns OFF, 1 turns ON) |
  | **Next-State Logic Complexity** | Complex multi-variable K-maps | Moderate | Extremely simple (wide OR gates) |
  | **Critical Path Delay ($T_{comb}$)** | High | Moderate | Very Low (Fastest clock speed) |

* **(b) Why One-Hot is Preferred in FPGAs (3 Marks)**:
  - Modern FPGA architectures (e.g., AMD Xilinx Artix/Kintex, Intel Cyclone) consist of Configurable Logic Blocks (CLBs) packed with an abundant surplus of **dedicated flip-flops** paired with small Look-Up Tables (4-input or 6-input LUTs).
  - One-Hot encoding uses more flip-flops (which are virtually free and already present in every CLB) in exchange for drastically simplifying combinational next-state decoding.
  - Each next-state equation reduces to a simple OR of preceding state bits, easily fitting inside a single LUT level ($O(1)$ logic depth). This yields **maximal clock frequencies ($f_{max} > 400\text{ MHz}$)**.

* **(c) Why Binary Encoding is Preferred in ASICs (3 Marks)**:
  - In custom silicon standard-cell ASICs, silicon die area and routing metal tracks are at a premium.
  - Flip-flops consume significant silicon area (typically 6 to 10 times more transistors than a simple 2-input NAND gate).
  - Binary encoding minimizes the total transistor count and routing congestion, minimizing manufacturing cost and silicon die footprint.
""",
    "cheat_sheet_markdown": r"""# Engineering Quick Cheat Sheet: Shift Registers & FSMs

### 1. Shift Register Latency Formulas
* **SISO**: Load = $n$ clocks; Read = $n-1$ clocks; Total = $2n-1$ clocks.
* **SIPO**: Load = $n$ clocks; Read = Instantaneous ($0$ clocks).
* **PISO**: Load = $1$ clock; Read = $n-1$ clocks.
* **PIPO**: Load = $1$ clock; Read = Instantaneous ($0$ clocks).

### 2. Universal Shift Register (74194) Mode Table
| $S_1$ | $S_0$ | Operation | Next State Logic |
|:---:|:---:|:---|:---|
| 0 | 0 | **Hold** | $D_i = Q_i$ |
| 0 | 1 | **Shift Right** | $D_i = Q_{i+1} \quad (D_3 = SR_{in})$ |
| 1 | 0 | **Shift Left** | $D_i = Q_{i-1} \quad (D_0 = SL_{in})$ |
| 1 | 1 | **Parallel Load** | $D_i = I_i$ |

### 3. Mealy vs Moore Summary
* **Moore**: Output depends only on Present State ($Z = \lambda(S)$). Glitch-free. $N+1$ states for sequence length $N$.
* **Mealy**: Output depends on Present State AND Inputs ($Z = \lambda(S, X)$). Faster response. $N$ states for sequence length $N$.

### 4. LFSR Maximal Cycle Length
$$\text{Max States} = 2^n - 1 \quad \text{(Excludes the all-zeros lock state)}$$
""",
    "flashcards": [
        {"q": "How many clock pulses are required to load an 8-bit word into a SISO shift register?", "a": "8 clock pulses."},
        {"q": "What is the primary application of a SIPO shift register in computer architecture?", "a": "Serial-to-parallel conversion, such as in UART receivers converting an incoming serial bitstream into byte-wide parallel data for the CPU."},
        {"q": "What are the mode select inputs (S1, S0) for parallel load in the 74194 Universal Shift Register?", "a": "S1 = 1, S0 = 1."},
        {"q": "What is the maximum cycle length of an 8-bit maximal-length LFSR?", "a": "2^8 - 1 = 255 states (all combinations except 00000000)."},
        {"q": "In a Moore machine, what does the output depend on?", "a": "Strictly on the Present State of the machine (Z = lambda(S))."},
        {"q": "In a Mealy machine, what does the output depend on?", "a": "On both the Present State AND the Primary Inputs (Z = lambda(S, X))."},
        {"q": "Why is a Moore machine immune to combinational glitches from external inputs?", "a": "Because its outputs are generated purely from internal flip-flop state registers, isolating outputs from input transients."},
        {"q": "For a sequence of length N, how many states are required in a Moore machine vs a Mealy machine?", "a": "A Moore machine requires N+1 states; a Mealy machine requires N states."},
        {"q": "What is One-Hot state encoding?", "a": "An encoding scheme that uses N flip-flops for N states, where exactly one flip-flop is HIGH (1) in any given state."},
        {"q": "Why is One-Hot encoding preferred in FPGA designs?", "a": "FPGAs have abundant flip-flops; One-Hot encoding simplifies next-state logic to single-level Look-Up Tables (LUTs), achieving maximum clock frequencies."}
    ],
    "mcqs": [
        {
            "stem": "How many clock cycles are required to transfer a 16-bit word from a PISO register to a SIPO register?",
            "option_a": "1",
            "option_b": "8",
            "option_c": "16",
            "option_d": "32",
            "correct_option": "C",
            "explanation": "Loading into the PISO register takes 1 cycle, and shifting out the 16 bits into the SIPO register takes 16 clock pulses.",
            "past_paper_ref": "PU 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In the 74194 4-bit Universal Shift Register, which control code selects the Shift-Right operation?",
            "option_a": "S1 = 0, S0 = 0",
            "option_b": "S1 = 0, S0 = 1",
            "option_c": "S1 = 1, S0 = 0",
            "option_d": "S1 = 1, S0 = 1",
            "correct_option": "B",
            "explanation": "S1=0, S0=1 selects Shift Right; S1=1, S0=0 selects Shift Left; S1=1, S0=1 selects Parallel Load; S1=0, S0=0 selects Hold.",
            "past_paper_ref": "FAST 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the defining characteristic of a Moore Finite State Machine?",
            "option_a": "Outputs depend only on current inputs",
            "option_b": "Outputs depend exclusively on the present state",
            "option_c": "Outputs change on both clock edges",
            "option_d": "It requires zero flip-flops",
            "correct_option": "B",
            "explanation": "In a Moore machine, output Z is a function strictly of the present state: Z = λ(S).",
            "past_paper_ref": "NUST 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "To detect a 4-bit sequence using a Moore state machine, what is the minimum number of states required?",
            "option_a": "3",
            "option_b": "4",
            "option_c": "5",
            "option_d": "8",
            "correct_option": "C",
            "explanation": "A Moore machine requires N + 1 states to detect a sequence of length N, because a dedicated final state is needed to assert the output. For N=4, 4 + 1 = 5 states.",
            "past_paper_ref": "PU 2023",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Which state encoding scheme uses 8 flip-flops to represent an 8-state machine?",
            "option_a": "Binary Encoding",
            "option_b": "Gray Code Encoding",
            "option_c": "One-Hot Encoding",
            "option_d": "Johnson Encoding",
            "correct_option": "C",
            "explanation": "One-Hot encoding allocates one flip-flop per state, where only one flip-flop is asserted HIGH (1) at any given time. For 8 states, 8 flip-flops are used.",
            "past_paper_ref": "FAST 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the primary operational advantage of a Mealy machine over a Moore machine?",
            "option_a": "Complete immunity to input glitches",
            "option_b": "Fewer states and faster response to input changes",
            "option_c": "It uses no clock signal",
            "option_d": "Zero power dissipation",
            "correct_option": "B",
            "explanation": "Mealy machines typically require fewer states (N instead of N+1) and can change outputs immediately within the current clock cycle when inputs change.",
            "past_paper_ref": "UET 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "An 8-bit Linear Feedback Shift Register (LFSR) with a primitive feedback polynomial can generate a maximal sequence length of:",
            "option_a": "64",
            "option_b": "128",
            "option_c": "255",
            "option_d": "256",
            "correct_option": "C",
            "explanation": "The maximum sequence length of an n-bit LFSR is 2^n - 1. For n=8, 2^8 - 1 = 255 states (excluding the all-zeros lockout state).",
            "past_paper_ref": "NUST 2023",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "In the Implication Chart method for state reduction, when are two states marked incompatible with an X?",
            "option_a": "When their outputs for the same input condition differ",
            "option_b": "When they have different state names",
            "option_c": "When they are both reset states",
            "option_d": "When both next states are identical",
            "correct_option": "A",
            "explanation": "For two states to be equivalent, they must produce identical outputs for all input combinations. If outputs differ, they are fundamentally incompatible.",
            "past_paper_ref": "PU 2021",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "What type of shift register serves as the core internal buffer in a UART transmitter?",
            "option_a": "SISO",
            "option_b": "SIPO",
            "option_c": "PISO",
            "option_d": "PIPO",
            "correct_option": "C",
            "explanation": "A UART transmitter accepts parallel byte data from the CPU data bus and transmits it serially over a single wire, which is a Parallel-In Serial-Out (PISO) operation.",
            "past_paper_ref": "GIKI 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Why can Mealy machine outputs produce false glitches in high-speed systems?",
            "option_a": "Because inputs feed directly into the output combinational logic without clock register isolation",
            "option_b": "Because flip-flops have infinite setup time",
            "option_c": "Because power rails fluctuate at 50 Hz",
            "option_d": "Because of thermal noise in pull-up resistors",
            "correct_option": "A",
            "explanation": "In a Mealy machine, output Z = λ(S, X). Any transient hazards or glitches on input X propagate through combinational gates directly to output Z.",
            "past_paper_ref": "COMSATS 2023",
            "difficulty": "Hard",
            "is_high_yield": True
        },
        {
            "stem": "How many flip-flops are needed to represent 12 states using Binary Encoding?",
            "option_a": "3",
            "option_b": "4",
            "option_c": "6",
            "option_d": "12",
            "correct_option": "B",
            "explanation": "k = ceil(log2 12). Since 2^3 = 8 < 12 and 2^4 = 16 >= 12, exactly 4 flip-flops are needed.",
            "past_paper_ref": "FAST 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In sequence detection, what distinguishes overlapping from non-overlapping detection for pattern '11' in stream '111'?",
            "option_a": "Overlapping detects two occurrences; non-overlapping detects only one",
            "option_b": "Overlapping requires twice the clock frequency",
            "option_c": "Non-overlapping uses no flip-flops",
            "option_d": "Overlapping only works with negative logic",
            "correct_option": "A",
            "explanation": "In stream '111', overlapping reuses the middle '1', detecting '11' at bits 1-2 and bits 2-3 (2 detections). Non-overlapping resets after bits 1-2 (1 detection).",
            "past_paper_ref": "PU 2020",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Which state encoding scheme is predominantly chosen by synthesis tools for FPGA designs?",
            "option_a": "Binary Encoding",
            "option_b": "One-Hot Encoding",
            "option_c": "Excess-3 Encoding",
            "option_d": "BCD Encoding",
            "correct_option": "B",
            "explanation": "FPGAs have abundant flip-flops; One-Hot encoding minimizes combinational LUT levels, achieving maximum clock frequencies and reducing routing congestion.",
            "past_paper_ref": "NUST 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the commercial IC number for a 4-bit Bidirectional Universal Shift Register?",
            "option_a": "7474",
            "option_b": "74138",
            "option_c": "74151",
            "option_d": "74194",
            "correct_option": "D",
            "explanation": "The 74194 is the classic 4-bit bidirectional universal shift register IC with parallel load, shift right, shift left, and hold modes.",
            "past_paper_ref": "FAST 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In an LFSR, why must the all-zeros state (00...0) be avoided when using XOR feedback gates?",
            "option_a": "Because XOR of 0 and 0 is 0, locking the register permanently into all zeros",
            "option_b": "Because it blows the internal fuse",
            "option_c": "Because it draws infinite power",
            "option_d": "Because it reverses the clock polarity",
            "correct_option": "A",
            "explanation": "If all flip-flops are 0, XOR feedback produces 0, shifting in 0 continuously; the LFSR enters an inescapable lockout state.",
            "past_paper_ref": "PU 2022",
            "difficulty": "Hard",
            "is_high_yield": True
        },
        {
            "stem": "What type of register allows writing all bits simultaneously and reading all bits simultaneously?",
            "option_a": "SISO",
            "option_b": "SIPO",
            "option_c": "PISO",
            "option_d": "PIPO",
            "correct_option": "D",
            "explanation": "A Parallel-In Parallel-Out (PIPO) register provides parallel data inputs and parallel data outputs, acting as a high-speed buffer register.",
            "past_paper_ref": "UET 2021",
            "difficulty": "Easy",
            "is_high_yield": False
        },
        {
            "stem": "In an FSM state table, two states S1 and S2 have identical outputs and next states (S1->S3, S2->S3 for X=0; S1->S4, S2->S4 for X=1). What does this imply?",
            "option_a": "S1 and S2 are strictly equivalent and one can be eliminated",
            "option_b": "The state machine is impossible to implement",
            "option_c": "The clock frequency must be halved",
            "option_d": "Both states must be duplicated",
            "correct_option": "A",
            "explanation": "States with identical outputs and identical next states for all inputs satisfy the Row Equivalence property and can be merged into a single state.",
            "past_paper_ref": "GIKI 2023",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "How many states are required in a Mealy machine to detect the sequence '10101' with overlapping?",
            "option_a": "4",
            "option_b": "5",
            "option_c": "6",
            "option_d": "10",
            "correct_option": "B",
            "explanation": "A Mealy machine requires exactly N states for a sequence of length N. For sequence length 5, exactly 5 states are needed.",
            "past_paper_ref": "NUST 2023",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "What is the primary benefit of Gray Code state assignment in low-power VLSI design?",
            "option_a": "Exactly one bit changes per state transition, minimizing dynamic CMOS switching power",
            "option_b": "It eliminates the need for flip-flops",
            "option_c": "It uses negative supply voltages",
            "option_d": "It doubles the logic levels",
            "correct_option": "A",
            "explanation": "Dynamic CMOS power dissipation occurs during 0->1 and 1->0 switching (P = C * V^2 * f). Gray code guarantees only 1 bit switches per transition.",
            "past_paper_ref": "PU 2021",
            "difficulty": "Hard",
            "is_high_yield": True
        },
        {
            "stem": "What is a Barrel Shifter?",
            "option_a": "A combinational logic circuit that can shift or rotate a data word by an arbitrary number of bit positions in a single clock cycle",
            "option_b": "A mechanical rotary counter",
            "option_c": "A serial memory drum",
            "option_d": "An analog delay filter",
            "correct_option": "A",
            "explanation": "A barrel shifter uses multiplexer networks to shift or rotate data by any specified number of bit positions within O(1) clock cycles, vital in modern ALUs.",
            "past_paper_ref": "FAST 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "In the 74194 Universal Shift Register, when S1=0 and S0=0, what happens on the rising clock edge?",
            "option_a": "The register clears to 0000",
            "option_b": "The register retains its current contents without change (Hold mode)",
            "option_c": "Data shifts left by 1 position",
            "option_d": "All outputs toggle",
            "correct_option": "B",
            "explanation": "When S1=0 and S0=0, the internal multiplexers route Q_i back to D_i, maintaining state without alteration (Inhibit/Hold mode).",
            "past_paper_ref": "COMSATS 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Which component in an FSM stores the state information?",
            "option_a": "K-map decoder",
            "option_b": "Synchronous flip-flop register array",
            "option_c": "Multiplexer tree",
            "option_d": "Open-collector buffer",
            "correct_option": "B",
            "explanation": "The present state of an FSM is held within an array of synchronous edge-triggered flip-flops (state register).",
            "past_paper_ref": "UET 2020",
            "difficulty": "Easy",
            "is_high_yield": False
        },
        {
            "stem": "If a sequence detector requires 6 states in a Moore implementation, how many states would an equivalent Mealy implementation typically require?",
            "option_a": "5",
            "option_b": "6",
            "option_c": "7",
            "option_d": "12",
            "correct_option": "A",
            "explanation": "A Moore machine requires N+1 states, so N = 5. A Mealy machine requires N states, which is 5 states.",
            "past_paper_ref": "PU 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the primary role of Cyclic Redundancy Check (CRC) circuits based on LFSRs?",
            "option_a": "Data compression",
            "option_b": "Detecting transmission burst errors across communication links",
            "option_c": "Voltage regulation",
            "option_d": "Audio amplification",
            "correct_option": "B",
            "explanation": "CRC generates polynomial checksum bits using an LFSR; receivers recompute the remainder to detect bit errors and transmission corruption.",
            "past_paper_ref": "NUST 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Why are asynchronous Mealy outputs typically passed through an output register before driving external off-chip buses?",
            "option_a": "To eliminate combinational glitches and synchronize output transitions to the system clock",
            "option_b": "To invert the signal polarity",
            "option_c": "To reduce the supply voltage",
            "option_d": "To eliminate the need for ground pins",
            "correct_option": "A",
            "explanation": "Registering the outputs converts raw Mealy outputs into clean, glitch-free synchronous signals, preventing false triggers on external buses.",
            "past_paper_ref": "FAST 2023",
            "difficulty": "Hard",
            "is_high_yield": True
        }
    ]
}

