"""
BS CS Semester 1: Digital Logic Design (CS-102)
Unit 5: Decoders, Encoders, Multiplexers & De-Multiplexers
Exhaustive high-yield notes, 5 solved PU/FAST/NUST past paper long questions,
engineering cheat sheet, 10 viva flashcards, and 25 explained MCQs.
"""

UNIT_5 = {
    "unit_number": 5,
    "title": "Decoders, Encoders, Multiplexers & De-Multiplexers",
    "estimated_read_time": "30 mins",
    "exam_frequency_tag": "Repeated 7x in PU, FAST & NUST Midterms",
    "is_high_yield": True,
    "is_free_preview": False,
    "notes_markdown": r"""# Unit 5: Decoders, Encoders, Multiplexers & De-Multiplexers

Combinational logic circuits can be classified into **Small-Scale Integration (SSI)** circuits (basic logic gates: AND, OR, NOT) and **Medium-Scale Integration (MSI)** functional building blocks. MSI components encapsulate complex, standardized logic networks into single integrated circuits (ICs) containing between 10 to 100 logic gates.

In computer systems architecture, four MSI devices form the foundational backbone for memory address decoding, input/output device selection, bus routing, and ALU operand multiplexing:
1. **Decoders**: Convert an $n$-bit binary coded input into a maximum of $2^n$ unique output lines.
2. **Encoders**: Convert an active input line selected from $2^n$ lines into an $n$-bit binary code.
3. **Multiplexers (MUX / Data Selectors)**: Direct one of $2^n$ data inputs to a single output line based on $n$ select control lines.
4. **De-Multiplexers (DEMUX / Data Distributors)**: Route a single data input to one of $2^n$ output lines based on $n$ select lines.

---

## 1. Binary Decoders

A **decoder** is a combinational circuit that detects the presence of a specific combination of binary inputs. For an input of $n$ bits, there are $2^n$ possible input combinations; therefore, a standard binary decoder has $n$ inputs and up to $2^n$ outputs.

### 1.1 The 2-to-4 Line Decoder with Enable
A 2-to-4 line decoder takes two binary inputs ($A_1, A_0$) and produces four outputs ($Y_0, Y_1, Y_2, Y_3$). An **Enable ($E$)** input controls whether the decoder is active.

#### Truth Table (Active-HIGH Enable and Active-HIGH Outputs)
| Enable ($E$) | Input $A_1$ | Input $A_0$ | $Y_3$ | $Y_2$ | $Y_1$ | $Y_0$ | Active Output |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| 0 | X | X | 0 | 0 | 0 | 0 | Disabled (None) |
| 1 | 0 | 0 | 0 | 0 | 0 | 1 | $Y_0 = m_0 = \overline{A_1}\overline{A_0}$ |
| 1 | 0 | 1 | 0 | 0 | 1 | 0 | $Y_1 = m_1 = \overline{A_1}A_0$ |
| 1 | 1 | 0 | 0 | 1 | 0 | 0 | $Y_2 = m_2 = A_1\overline{A_0}$ |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 | $Y_3 = m_3 = A_1 A_0$ |

#### Logic Equations:
$$Y_0 = E \cdot \overline{A_1} \cdot \overline{A_0}$$
$$Y_1 = E \cdot \overline{A_1} \cdot A_0$$
$$Y_2 = E \cdot A_1 \cdot \overline{A_0}$$
$$Y_3 = E \cdot A_1 \cdot A_0$$

### 1.2 Commercial Decoders & Active-LOW Outputs
In commercial TTL and CMOS decoders (e.g., the industry-standard **74138 3-to-8 Decoder**), outputs are generated using **NAND gates**, making the outputs **Active-LOW** ($\overline{Y_i} = \overline{m_i}$). The selected output produces a logic $0$ (LOW), while all unselected outputs remain logic $1$ (HIGH). Active-LOW outputs are preferred because TTL bipolar logic can sink more current ($I_{OL}$) than it can source ($I_{OH}$).

The 74138 IC features three enable pins ($G_1$ Active-HIGH, $\overline{G_{2A}}$ Active-LOW, $\overline{G_{2B}}$ Active-LOW). The decoder is enabled only when:
$$\text{Enable} = G_1 \cdot \overline{G_{2A}} \cdot \overline{G_{2B}} = 1$$

### 1.3 Decoder Expansion (Building Larger Decoders)
Any $n$-to-$2^n$ decoder can be constructed by cascading smaller decoders using their Enable pins.
* To construct a **3-to-8 Decoder** from two **2-to-4 Decoders**:
  - The most significant input bit ($A_2$) is connected directly to the Enable input of the second 2-to-4 decoder and through an inverter ($\overline{A_2}$) to the Enable input of the first decoder.
  - The lower two address lines ($A_1, A_0$) are connected in parallel to both decoders.
  - When $A_2 = 0$, the first decoder is active ($Y_0 - Y_3$ generated).
  - When $A_2 = 1$, the second decoder is active ($Y_4 - Y_7$ generated).
* To construct a **4-to-16 Decoder** from five **2-to-4 Decoders**:
  - One 2-to-4 decoder acts as the control pre-decoder, decoding the upper two bits ($A_3, A_2$) to activate one of the four secondary 2-to-4 decoders via their enable lines.
  - The secondary decoders share the lower address bits ($A_1, A_0$).

### 1.4 Boolean Function Realization Using Decoders
Because an $n$-to-$2^n$ decoder with active-HIGH outputs generates all $2^n$ minterms of its $n$ input variables:
* **Any Boolean function in canonical Sum of Minterms (SOP) form can be implemented using an $n$-to-$2^n$ active-HIGH decoder and an external OR gate**:
  $$F(A, B, C) = \sum m(1, 3, 5, 7) \implies \text{Connect outputs } Y_1, Y_3, Y_5, Y_7 \text{ to an OR gate}.$$
* **For an active-LOW output decoder (e.g., 74138), a NAND gate is used instead of an OR gate**:
  By De Morgan's laws:
  $$F = \sum m_i = \overline{\prod \overline{m_i}} = \text{NAND}(\overline{Y_i})$$

---

## 2. BCD-to-7-Segment Decoders / Drivers

A 7-segment display consists of seven light-emitting diodes arranged in a figure-8 pattern (labeled $a, b, c, d, e, f, g$) plus an optional decimal point ($dp$).

### 2.1 Display Configurations
* **Common Anode (CA)**: The anodes of all seven LEDs are tied to $+V_{CC}$. A segment illuminates when its cathode is driven **LOW ($0$)**. Driven by the **7447 IC** (active-LOW outputs).
* **Common Cathode (CC)**: The cathodes of all seven LEDs are tied to ground ($GND$). A segment illuminates when its anode is driven **HIGH ($1$)**. Driven by the **7448 IC** (active-HIGH outputs).

### 2.2 Segment Truth Table for BCD Digits 0 to 9
| Digit | BCD ($D C B A$) | $a$ | $b$ | $c$ | $d$ | $e$ | $f$ | $g$ |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| 0 | 0000 | 1 | 1 | 1 | 1 | 1 | 1 | 0 |
| 1 | 0001 | 0 | 1 | 1 | 0 | 0 | 0 | 0 |
| 2 | 0010 | 1 | 1 | 0 | 1 | 1 | 0 | 1 |
| 3 | 0011 | 1 | 1 | 1 | 1 | 0 | 0 | 1 |
| 4 | 0100 | 0 | 1 | 1 | 0 | 0 | 1 | 1 |
| 5 | 0101 | 1 | 0 | 1 | 1 | 0 | 1 | 1 |
| 6 | 0110 | 1 | 0 | 1 | 1 | 1 | 1 | 1 |
| 7 | 0111 | 1 | 1 | 1 | 0 | 0 | 0 | 0 |
| 8 | 1000 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| 9 | 1001 | 1 | 1 | 1 | 1 | 0 | 1 | 1 |
| 10-15 | 1010 to 1111 | X | X | X | X | X | X | X |

*(Note: In common-anode 7447, active outputs are $0$; in common-cathode 7448, active outputs are $1$).*

---

## 3. Encoders & Priority Encoders

An **encoder** performs the inverse operation of a decoder. It accepts $2^n$ (or fewer) input lines and generates an $n$-bit binary code output.

### 3.1 Limitations of Standard Binary Encoders
1. **Multiple Active Inputs Ambiguity**: If two or more inputs are simultaneously asserted HIGH, a standard encoder produces an invalid, corrupted output.
2. **All-Zeros Ambiguity**: When all inputs are $0$, the output is binary $00...0$, which is indistinguishable from input $D_0$ being actively asserted.

### 3.2 The Priority Encoder
A **priority encoder** resolves both ambiguities by establishing a strict priority hierarchy among inputs. If two or more inputs are asserted simultaneously, the output code reflects only the input with the **highest priority**. Furthermore, a **Valid ($V$)** output flag is generated:
* $V = 1$: At least one input is active.
* $V = 0$: No inputs are active (all inputs are $0$).

#### Truth Table: 4-to-2 Priority Encoder (Input $D_3$ has highest priority)
| $D_3$ | $D_2$ | $D_1$ | $D_0$ | Output $A_1$ | Output $A_0$ | Valid Bit ($V$) |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| 0 | 0 | 0 | 0 | X | X | 0 |
| 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| 0 | 0 | 1 | X | 0 | 1 | 1 |
| 0 | 1 | X | X | 1 | 0 | 1 |
| 1 | X | X | X | 1 | 1 | 1 |

#### K-Map Derivations for 4-to-2 Priority Encoder:
* Valid Bit:
  $$V = D_3 + D_2 + D_1 + D_0$$
* Output $A_1$:
  $$A_1 = D_3 + D_2$$
* Output $A_0$:
  $$A_0 = D_3 + D_1 \overline{D_2}$$

### 3.3 Commercial Priority Encoders
* **74148**: 8-to-3 line Priority Encoder (Active-LOW inputs and outputs).
* **74147**: 10-line-to-4-line (Decimal-to-BCD) Priority Encoder. Used in numeric keypads where pressing multiple keys must register only the highest decimal digit.

---

## 4. Multiplexers (Data Selectors)

A **multiplexer (MUX)** is a combinational circuit that selects one of $2^n$ data inputs and routes it to a single output line. The selection of a particular input line is controlled by $n$ selection lines.

$$\text{Inputs} = 2^n, \quad \text{Select Lines} = n, \quad \text{Output} = 1$$

### 4.1 Multiplexer Architectures
* **2-to-1 MUX**: 2 data inputs ($I_0, I_1$), 1 select line ($S$).
  $$Y = \overline{S} I_0 + S I_1$$
* **4-to-1 MUX**: 4 data inputs ($I_0, I_1, I_2, I_3$), 2 select lines ($S_1, S_0$).
  $$Y = \overline{S_1}\overline{S_0} I_0 + \overline{S_1}S_0 I_1 + S_1\overline{S_0} I_2 + S_1 S_0 I_3$$
* **8-to-1 MUX (IC 74151)**: 8 data inputs ($I_0 - I_7$), 3 select lines ($S_2, S_1, S_0$).
  $$Y = \sum_{k=0}^{7} m_k I_k$$
* **Quad 2-to-1 MUX (IC 74157)**: Four 2-to-1 MUX units sharing a single select line and enable input, used for 4-bit bus switching.
* **Dual 4-to-1 MUX (IC 74153)**: Two independent 4-to-1 MUX units sharing select lines $S_1, S_0$.

---

## 5. Boolean Function Synthesis Using Multiplexers

Multiplexers are universal combinational logic elements. By virtue of **Shannon's Expansion Theorem**, any Boolean function of $n$ variables can be implemented using an MSI multiplexer without requiring external logic gates (or with minimal inverters).

### 5.1 General Rules for Function Implementation
1. **Using a $2^n$-to-1 MUX for an $n$-Variable Function**:
   - Connect the $n$ function variables directly to the $n$ select lines of the MUX.
   - For every minterm present in the function, connect the corresponding data input $I_k$ to logic $1$ ($V_{CC}$).
   - For minterms absent from the function, connect $I_k$ to logic $0$ ($GND$).
   - *Example*: Implementing $F(A, B, C) = \sum m(1, 2, 6, 7)$ using an 8-to-1 MUX:
     - Set $S_2 = A, S_1 = B, S_0 = C$.
     - Connect $I_1, I_2, I_6, I_7 = 1$. Connect $I_0, I_3, I_4, I_5 = 0$.

2. **Using a $2^{n-1}$-to-1 MUX for an $n$-Variable Function (Folding Technique)**:
   - This saves hardware by using a smaller MUX.
   - Connect $(n-1)$ variables to the select inputs.
   - The remaining variable (e.g., $Z$) is applied to the data inputs in one of four states: $0, 1, Z, \text{ or } \overline{Z}$.
   - **Procedure**:
     1. Construct a truth table listing all $2^n$ combinations.
     2. Group rows in pairs sharing identical select combinations.
     3. For each pair, express the output $F$ in terms of the remaining variable:
        - If $F=0$ for both: $I_k = 0$.
        - If $F=1$ for both: $I_k = 1$.
        - If $F$ matches $Z$: $I_k = Z$.
        - If $F$ is inverted relative to $Z$: $I_k = \overline{Z}$.

---

## 6. De-Multiplexers (DEMUX)

A **de-multiplexer** receives binary information on a single input line and transmits it to one of $2^n$ possible output lines, determined by $n$ select lines.
* **Relationship to Decoders**: A 1-to-$2^n$ de-multiplexer is functionally identical to an $n$-to-$2^n$ decoder with an Enable input.
  - The single data input ($D_{in}$) of the DEMUX is connected to the Enable ($E$) input of the decoder.
  - The $n$ select lines of the DEMUX are connected to the address input lines of the decoder.

---

## 7. Comparative Summary of MSI Combinational Devices

| Device | Number of Inputs | Number of Outputs | Primary System Application |
|:---|:---:|:---:|:---|
| **Decoder** | $n$ address lines (+ Enable) | $2^n$ lines | Memory chip select, instruction decoding |
| **Encoder** | $2^n$ input request lines | $n$ binary lines | Interrupt prioritization, keyboard encoding |
| **Multiplexer** | $2^n$ data lines + $n$ select lines | 1 data output | Bus multiplexing, data serialization, ALU routing |
| **De-Multiplexer** | 1 data line + $n$ select lines | $2^n$ data lines | Serial-to-parallel routing, memory bank write enable |
""",
    "past_papers_markdown": r"""# Solved Past Paper Long Questions: Decoders, Encoders & MUX

---

### [Question 1] Punjab University (PU) — 10 Marks
**Q: Design a 4-to-16 line decoder using five 2-to-4 line decoders with Enable inputs. Clearly draw the hierarchical block diagram, describe the truth table routing, and explain how the upper and lower address bits are decoded.**

#### Model Answer & Marking Scheme:
* **(a) Architectural Concept & Hierarchy (3 Marks)**:
  - A 4-to-16 decoder has 4 input address lines ($A_3, A_2, A_1, A_0$), 1 master Enable ($E$), and 16 active-HIGH outputs ($Y_0$ to $Y_{15}$).
  - To implement this with 2-to-4 decoders (which have 2 inputs, 1 Enable, and 4 outputs):
    - **One 2-to-4 Decoder** serves as the **Tree Pre-Decoder (Driver)**: It decodes the two Most Significant Bits ($A_3, A_2$) to selectively activate one of the four secondary decoders.
    - **Four 2-to-4 Decoders** serve as the **Output Decoders**: They decode the two Least Significant Bits ($A_1, A_0$) and produce the final 16 outputs.

* **(b) Signal Interconnections (4 Marks)**:
  1. **Pre-Decoder (Decoder 0)**:
     - Inputs: $A_3$ connected to input 1, $A_2$ connected to input 0.
     - Enable: Connected to Master System Enable $E$.
     - Outputs:
       - Output $P_0$ connects to Enable of Decoder 1 ($Y_0 - Y_3$).
       - Output $P_1$ connects to Enable of Decoder 2 ($Y_4 - Y_7$).
       - Output $P_2$ connects to Enable of Decoder 3 ($Y_8 - Y_{11}$).
       - Output $P_3$ connects to Enable of Decoder 4 ($Y_{12} - Y_{15}$).
  2. **Secondary Decoders (Decoders 1, 2, 3, 4)**:
     - All four secondary decoders share the lower address lines: $A_1$ connects to input 1, and $A_0$ connects to input 0 on all four chips.
     - Only the secondary decoder whose Enable pin is driven HIGH by the pre-decoder will activate its corresponding 4 outputs. The remaining 12 outputs remain LOW ($0$).

* **(c) Operation Example (3 Marks)**:
  - Let input address be $A_3 A_2 A_1 A_0 = 1010_2$ ($10_{10}$, so output $Y_{10}$ must be $1$):
    - Pre-decoder receives $A_3 A_2 = 10_2$. Output $P_2$ is asserted HIGH, while $P_0, P_1, P_3 = 0$.
    - Decoder 1, Decoder 2, and Decoder 4 are disabled ($E=0 \implies Y_0-Y_7 = 0$ and $Y_{12}-Y_{15} = 0$).
    - Decoder 3 is enabled ($E=1$). It receives $A_1 A_0 = 10_2$.
    - Decoder 3 asserts its 2nd output line ($Y_2$ relative to itself, which corresponds to system output $Y_{10} = 1$). All other outputs are $0$. Q.E.D.

---

### [Question 2] FAST-NUCES Semester Examination — 10 Marks
**Q: Implement the Boolean function $F(A, B, C, D) = \sum m(1, 3, 4, 11, 12, 13, 14, 15)$ using:**
**(a) An 8-to-1 Multiplexer with $A, B, C$ connected to the select lines.**
**(b) A 4-to-1 Multiplexer with $A, B$ connected to select lines and external logic gates.**

#### Model Answer & Marking Scheme:
* **(a) 8-to-1 Multiplexer Implementation (5 Marks)**:
  - Inputs: 4 variables ($A, B, C, D$). MUX select lines: 3 lines ($S_2 = A, S_1 = B, S_0 = C$).
  - Remaining variable: $D$. The MUX inputs $I_0$ through $I_7$ must be expressed as functions of $D \in \{0, 1, D, \overline{D}\}$.
  - We analyze minterm pairs $(m_{2k}, m_{2k+1})$ where $k$ is the select value ($ABC$):

  | Select $ABC$ | Minterm Pair | $F$ values for $(D=0, D=1)$ | Data Input $I_k$ |
  |:---:|:---:|:---:|:---:|
  | $000$ ($k=0$) | $m_0, m_1$ | $F(0)=0, F(1)=1$ | $I_0 = D$ |
  | $001$ ($k=1$) | $m_2, m_3$ | $F(2)=0, F(3)=1$ | $I_1 = D$ |
  | $010$ ($k=2$) | $m_4, m_5$ | $F(4)=1, F(5)=0$ | $I_2 = \overline{D}$ |
  | $011$ ($k=3$) | $m_6, m_7$ | $F(6)=0, F(7)=0$ | $I_3 = 0$ |
  | $100$ ($k=4$) | $m_8, m_9$ | $F(8)=0, F(9)=0$ | $I_4 = 0$ |
  | $101$ ($k=5$) | $m_{10}, m_{11}$ | $F(10)=0, F(11)=1$ | $I_5 = D$ |
  | $110$ ($k=6$) | $m_{12}, m_{13}$ | $F(12)=1, F(13)=1$ | $I_6 = 1$ |
  | $111$ ($k=7$) | $m_{14}, m_{15}$ | $F(14)=1, F(15)=1$ | $I_7 = 1$ |

  - **Final Hardware Wiring**:
    - Connect $S_2 = A, S_1 = B, S_0 = C$.
    - $I_0 = D, I_1 = D, I_2 = \overline{D}, I_3 = 0, I_4 = 0, I_5 = D, I_6 = 1, I_7 = 1$.
    - Only a single inverter for $\overline{D}$ is required externally.

* **(b) 4-to-1 Multiplexer Implementation (5 Marks)**:
  - Select lines: $S_1 = A, S_0 = B$.
  - Data inputs: $I_0, I_1, I_2, I_3$ as functions of remaining variables $C, D$.
    1. For $AB = 00$ ($m_0, m_1, m_2, m_3$): $F = m_1 + m_3 = \overline{C}D + CD = D$.
       $$\implies I_0 = D$$
    2. For $AB = 01$ ($m_4, m_5, m_6, m_7$): $F = m_4 = \overline{C}\overline{D}$.
       $$\implies I_1 = \overline{C}\overline{D} = \overline{C + D} \text{ (NOR gate)}$$
    3. For $AB = 10$ ($m_8, m_9, m_{10}, m_{11}$): $F = m_{11} = CD$.
       $$\implies I_2 = CD \text{ (AND gate)}$$
    4. For $AB = 11$ ($m_{12}, m_{13}, m_{14}, m_{15}$): $F = m_{12} + m_{13} + m_{14} + m_{15} = 1$.
       $$\implies I_3 = 1 \text{ ($V_{CC}$)}$$

---

### [Question 3] NUST Entry & Semester Examination — 10 Marks
**Q: Design a 4-to-2 Priority Encoder where input $D_3$ has the highest priority and $D_0$ has the lowest priority. Include a Valid ($V$) output bit.**
**(a) Derive the truth table with don't-care conditions.**
**(b) Obtain minimal SOP expressions for outputs $A_1, A_0$ and $V$ using Karnaugh Maps.**
**(c) Draw the logic gate schematic.**

#### Model Answer & Marking Scheme:
* **(a) Truth Table (3 Marks)**:
  | $D_3$ | $D_2$ | $D_1$ | $D_0$ | $A_1$ | $A_0$ | $V$ |
  |:---:|:---:|:---:|:---:|:---:|:---:|:---:|
  | 0 | 0 | 0 | 0 | X | X | 0 |
  | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
  | 0 | 0 | 1 | X | 0 | 1 | 1 |
  | 0 | 1 | X | X | 1 | 0 | 1 |
  | 1 | X | X | X | 1 | 1 | 1 |

* **(b) K-Map Minimization (4 Marks)**:
  - **Valid Bit $V$**: $V$ is $0$ only when $D_3=D_2=D_1=D_0=0$. In all other 15 cases, $V=1$.
    $$V = D_3 + D_2 + D_1 + D_0$$
  - **Output $A_1$**:
    - $A_1 = 1$ when $D_3=1$ (8 minterms) OR when $D_3=0$ and $D_2=1$ (4 minterms).
    - Minimization yields:
      $$A_1 = D_3 + D_2$$
  - **Output $A_0$**:
    - $A_0 = 1$ when $D_3=1$ (8 minterms) OR when $D_3=0, D_2=0, D_1=1$ (2 minterms).
    - Grouping on 4-variable K-map yields:
      $$A_0 = D_3 + \overline{D_2} D_1$$

* **(c) Circuit Implementation (3 Marks)**:
  - $V$: A single 4-input OR gate taking $D_3, D_2, D_1, D_0$.
  - $A_1$: A single 2-input OR gate taking $D_3, D_2$.
  - $A_0$: One inverter for $\overline{D_2}$, one 2-input AND gate for $\overline{D_2}D_1$, and one 2-input OR gate combining $D_3$ and $\overline{D_2}D_1$.

---

### [Question 4] Punjab University (PU) — 10 Marks
**Q: Explain the working of a BCD-to-7-Segment Decoder for a Common-Anode display. Construct the truth table for digits 0 through 9, treat invalid BCD states (10–15) as don't-cares, and derive the minimal SOP expression for segment $a$ and segment $e$.**

#### Model Answer & Marking Scheme:
* **(a) Common-Anode Display Working Principle (2 Marks)**:
  - In a common-anode 7-segment display, all LED anodes are connected to $+5\text{V}$.
  - To turn an LED segment ON, its cathode must be driven **LOW ($0$)**.
  - Therefore, segment outputs are active-LOW: **Logic 0 turns the segment ON, Logic 1 turns it OFF**.

* **(b) Truth Table for Common-Anode Segments $a$ and $e$ (Active-0) (3 Marks)**:
  | Digit | $A$ | $B$ | $C$ | $D$ (MSB) | Segment $a$ | Segment $e$ |
  |:---:|:---:|:---:|:---:|:---:|:---:|:---:|
  | 0 | 0 | 0 | 0 | 0 | 0 (ON) | 0 (ON) |
  | 1 | 1 | 0 | 0 | 0 | 1 (OFF) | 1 (OFF) |
  | 2 | 0 | 1 | 0 | 0 | 0 (ON) | 0 (ON) |
  | 3 | 1 | 1 | 0 | 0 | 0 (ON) | 1 (OFF) |
  | 4 | 0 | 0 | 1 | 0 | 1 (OFF) | 1 (OFF) |
  | 5 | 1 | 0 | 1 | 0 | 0 (ON) | 1 (OFF) |
  | 6 | 0 | 1 | 1 | 0 | 0 (ON) | 0 (ON) |
  | 7 | 1 | 1 | 1 | 0 | 0 (ON) | 1 (OFF) |
  | 8 | 0 | 0 | 0 | 1 | 0 (ON) | 0 (ON) |
  | 9 | 1 | 0 | 0 | 1 | 0 (ON) | 1 (OFF) |
  | 10-15 | X | X | X | X | X | X |

* **(c) K-Map Minimization for Segment $a$ (Active-LOW: 0 turns ON) (2.5 Marks)**:
  - Segment $a$ is OFF ($1$) for digits 1 and 4 (minterms $m_1, m_4$).
  - Mapping $0$s on the K-map or minimizing the OFF state $a_{\text{OFF}} = m_1 + m_4 + d(10-15)$:
    - $a_{\text{OFF}} = \overline{D}\,\overline{C}\,\overline{B}A + \overline{D}C\overline{B}\overline{A} = \overline{B}(\overline{C}A + C\overline{A}) = \overline{B}(A \oplus C)$.
  - Inverted for active-LOW driver:
    $$\overline{a} = B + (A \odot C) + D$$

* **(d) K-Map Minimization for Segment $e$ (Active-LOW: 0 turns ON) (2.5 Marks)**:
  - Segment $e$ is ON ($0$) only for digits 0, 2, 6, 8.
  - Segment $e$ is OFF ($1$) for digits 1, 3, 4, 5, 7, 9 ($m_1, m_3, m_4, m_5, m_7, m_9$).
  - Don't cares at $m_{10}, m_{11}, m_{12}, m_{13}, m_{14}, m_{15}$.
  - Plotting the $1$s (OFF states) on the K-map:
    - Group 1: Cells $(1, 3, 5, 7, 9, 11, 13, 15)$ combine to give $A$.
    - Group 2: Cells $(4, 5, 12, 13)$ combine to give $C\overline{B}$.
  - Thus, the OFF equation is:
    $$e_{\text{OFF}} = A + C\overline{B}$$
  - For active-LOW segment $e$:
    $$e = \overline{A} \cdot (\overline{C} + B)$$

---

### [Question 5] NUST / GIKI Engineering Examination — 10 Marks
**Q: Implement a Full Subtractor (Difference $D$ and Borrow-Out $B_{out}$) using:**
**(a) A single 3-to-8 line decoder with Active-LOW outputs and external NAND gates.**
**(b) Two 4-to-1 Multiplexers.**

#### Model Answer & Marking Scheme:
* **(a) Decoder Implementation (5 Marks)**:
  - Truth table of Full Subtractor with inputs $X$ (minuend), $Y$ (subtrahend), $B_{in}$ (borrow-in):
    - Difference $D = \sum m(1, 2, 4, 7)$
    - Borrow-Out $B_{out} = \sum m(1, 2, 3, 7)$
  - The 3-to-8 line decoder (e.g., 74138) has active-LOW outputs: $\overline{Y_k} = \overline{m_k}$.
  - Applying De Morgan's Law:
    $$D = m_1 + m_2 + m_4 + m_7 = \overline{\overline{m_1} \cdot \overline{m_2} \cdot \overline{m_4} \cdot \overline{m_7}} = \overline{\overline{Y_1} \cdot \overline{Y_2} \cdot \overline{Y_4} \cdot \overline{Y_7}}$$
    $$B_{out} = m_1 + m_2 + m_3 + m_7 = \overline{\overline{m_1} \cdot \overline{m_2} \cdot \overline{m_3} \cdot \overline{m_7}} = \overline{\overline{Y_1} \cdot \overline{Y_2} \cdot \overline{Y_3} \cdot \overline{Y_7}}$$
  - **Circuit**:
    - Connect $X \to A_2, Y \to A_1, B_{in} \to A_0$ on the 74138 decoder.
    - Connect outputs $\overline{Y_1}, \overline{Y_2}, \overline{Y_4}, \overline{Y_7}$ to a 4-input NAND gate to generate $D$.
    - Connect outputs $\overline{Y_1}, \overline{Y_2}, \overline{Y_3}, \overline{Y_7}$ to another 4-input NAND gate to generate $B_{out}$.

* **(b) Multiplexer Implementation (5 Marks)**:
  - Connect $X$ to select $S_1$ and $Y$ to select $S_0$. The remaining variable is $B_{in}$.
  - **Difference $D$ Analysis**:
    - $XY = 00$: $D = B_{in} \implies I_0 = B_{in}$
    - $XY = 01$: $D = \overline{B_{in}} \implies I_1 = \overline{B_{in}}$
    - $XY = 10$: $D = \overline{B_{in}} \implies I_2 = \overline{B_{in}}$
    - $XY = 11$: $D = B_{in} \implies I_3 = B_{in}$
  - **Borrow-Out $B_{out}$ Analysis**:
    - $XY = 00$: $B_{out} = B_{in} \implies I_0 = B_{in}$
    - $XY = 01$: $B_{out} = 1 \implies I_1 = 1$
    - $XY = 10$: $B_{out} = 0 \implies I_2 = 0$
    - $XY = 11$: $B_{out} = B_{in} \implies I_3 = B_{in}$
  - Both MUX 1 (Difference) and MUX 2 (Borrow-Out) share select lines $S_1=X, S_0=Y$ and require only one external inverter for $\overline{B_{in}}$.
""",
    "cheat_sheet_markdown": r"""# Engineering Quick Cheat Sheet: Decoders, Encoders & MUX

### 1. MSI Device Selection Matrix
| Function Required | Recommended MSI Device | Standard IC |
|:---|:---|:---|
| Memory address decoding | 3-to-8 Line Decoder | **74138** |
| Dual 2-to-4 address decoding | Dual 2-to-4 Line Decoder | **74139** |
| Keyboard / Interrupt encoder | 8-to-3 Priority Encoder | **74148** |
| 10-key numeric keypad encoding | Decimal-to-BCD Priority Encoder | **74147** |
| 8-channel data selection | 8-to-1 Multiplexer | **74151** |
| Dual 4-channel data routing | Dual 4-to-1 Multiplexer | **74153** |
| Quad 2-channel bus switching | Quad 2-to-1 Multiplexer | **74157** |
| Common-anode 7-segment display | BCD-to-7-Segment Decoder/Driver | **7447** |
| Common-cathode 7-segment display | BCD-to-7-Segment Decoder/Driver | **7448** |

### 2. Decoder & MUX Formulas
* **Decoder Output Capacity**: $n$ inputs $\implies 2^n$ outputs.
* **Decoder Tree Sizing**: To build an $N$-to-$2^N$ decoder from $k$-to-$2^k$ decoders:
  $$\text{Number of decoders needed} = \lceil \frac{2^N}{2^k} \rceil + \text{pre-decoder stages}$$
* **Multiplexer Sizing**: $2^n$ data inputs $\implies n$ select lines.
* **Shannon's Expansion**:
  $$F(x_1, x_2, \dots, x_n) = \overline{x_1} \cdot F(0, x_2, \dots, x_n) + x_1 \cdot F(1, x_2, \dots, x_n)$$

### 3. Active-LOW vs Active-HIGH Rules
* **Active-HIGH Decoder**: Combine required minterm outputs with an **OR** gate.
* **Active-LOW Decoder**: Combine required minterm outputs with a **NAND** gate.
* **Common Anode 7-segment**: Requires Active-LOW driver (0 turns segment ON).
* **Common Cathode 7-segment**: Requires Active-HIGH driver (1 turns segment ON).
""",
    "flashcards": [
        {"q": "What is the primary architectural difference between a decoder and a multiplexer?", "a": "A decoder has n inputs and activates one of 2^n output lines. A multiplexer has 2^n data inputs, n select lines, and routes exactly one chosen data input to a single output line."},
        {"q": "Why do commercial decoders like the 74138 have active-LOW outputs?", "a": "They use NAND gates internally. In TTL logic, circuits can sink significantly more current (I_OL) than they can source (I_OH), providing better noise margins and driving capability."},
        {"q": "How many 2-to-4 line decoders are required to construct a 4-to-16 line decoder?", "a": "Five decoders: four secondary decoders to generate the 16 outputs and one pre-decoder to selectively enable one secondary decoder."},
        {"q": "What two critical ambiguities exist in a standard binary encoder that a priority encoder resolves?", "a": "1) Multiple simultaneously active inputs producing corrupted codes; 2) Inability to distinguish between input D0 being active vs no inputs being active (resolved by the Valid output flag)."},
        {"q": "Which external gate is required to implement a Boolean sum-of-minterms function using an active-LOW decoder?", "a": "A NAND gate (by De Morgan's Law, ANDing active-LOW minterms produces the canonical OR function)."},
        {"q": "What is the function of the Valid (V) pin on a priority encoder like the 74148?", "a": "It indicates whether at least one input is currently asserted (V=1) or if all inputs are inactive (V=0)."},
        {"q": "Can any n-variable Boolean function be implemented using a 2^(n-1)-to-1 multiplexer without logic gates?", "a": "Yes, by connecting (n-1) variables to select lines and feeding the remaining variable as 0, 1, Z, or Z' to the data inputs (at most requiring an inverter)."},
        {"q": "What type of 7-segment display requires the 7447 decoder/driver IC?", "a": "Common Anode (CA) displays, because the 7447 has active-LOW open-collector outputs that sink current from the common +5V supply."},
        {"q": "How can a decoder with an Enable input be operated as a De-Multiplexer?", "a": "Connect the single serial data input to the Enable pin, and connect the select control lines to the decoder address inputs."},
        {"q": "What is the commercial IC number for an 8-to-1 Multiplexer?", "a": "The 74151 (or 74HC151 in CMOS)."}
    ],
    "mcqs": [
        {
            "stem": "How many select lines are required for a 32-to-1 multiplexer?",
            "option_a": "4",
            "option_b": "5",
            "option_c": "6",
            "option_d": "8",
            "correct_option": "B",
            "explanation": "For a multiplexer with $2^n$ data inputs, $n$ select lines are required. Since $32 = 2^5$, exactly 5 select lines are needed.",
            "past_paper_ref": "PU 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "A 3-to-8 line decoder with active-LOW outputs has inputs A=1, B=0, C=1 (where A is MSB). Which output pin will be at logic 0?",
            "option_a": "Y3",
            "option_b": "Y4",
            "option_c": "Y5",
            "option_d": "Y6",
            "correct_option": "C",
            "explanation": "The binary input $101_2$ corresponds to decimal 5. For an active-LOW decoder, the selected output line ($Y_5$) is driven LOW (0) while all other outputs remain HIGH (1).",
            "past_paper_ref": "FAST 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "To implement the function F(A, B, C) = ∑m(1, 3, 5, 6) using an active-LOW 74138 decoder, which gate must combine the decoder outputs?",
            "option_a": "4-input OR gate",
            "option_b": "4-input AND gate",
            "option_c": "4-input NAND gate",
            "option_d": "4-input NOR gate",
            "correct_option": "C",
            "explanation": "The 74138 outputs are inverted minterms ($Y_k' = m_k'$). By De Morgan's Law, $\\sum m_k = (m_1' \\cdot m_3' \\cdot m_5' \\cdot m_6')'$. Combining them through a NAND gate directly produces the canonical sum of minterms.",
            "past_paper_ref": "NUST 2023",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "In a 4-to-2 priority encoder where D3 has highest priority and D0 lowest, what is the output (A1 A0) when inputs D3 D2 D1 D0 = 0 1 1 1?",
            "option_a": "00",
            "option_b": "01",
            "option_c": "10",
            "option_d": "11",
            "correct_option": "C",
            "explanation": "Since D3 is 0, the next highest priority active input is D2. The binary code for input 2 is 10 (A1=1, A0=0). Lower priority inputs D1 and D0 are ignored.",
            "past_paper_ref": "PU 2023",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "How many 3-to-8 line decoders are required to construct a 5-to-32 line decoder without using extra logic gates?",
            "option_a": "4",
            "option_b": "5",
            "option_c": "6",
            "option_d": "8",
            "correct_option": "B",
            "explanation": "Four 3-to-8 decoders produce the 32 outputs ($4 \\times 8 = 32$). A fifth 3-to-8 decoder is required as a pre-decoder to enable one of the four output decoders based on the upper 2 address bits.",
            "past_paper_ref": "FAST 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Which integrated circuit is an industry-standard BCD-to-7-Segment Decoder/Driver with active-LOW open-collector outputs for Common-Anode displays?",
            "option_a": "7447",
            "option_b": "7448",
            "option_c": "74138",
            "option_d": "74151",
            "correct_option": "A",
            "explanation": "The 7447 is designed specifically for Common-Anode displays with active-LOW outputs capable of sinking current from +5V through the display anodes.",
            "past_paper_ref": "UET 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In an 8-to-1 multiplexer, if inputs I0 through I7 are connected to 0, 1, 0, 1, 0, 1, 0, 1 respectively, what function of select lines (S2, S1, S0) is realized?",
            "option_a": "S2",
            "option_b": "S1",
            "option_c": "S0",
            "option_d": "S0'",
            "correct_option": "C",
            "explanation": "The output is 1 whenever the index is odd (1, 3, 5, 7). In binary, odd numbers have S0 = 1. Therefore, the output simplifies directly to S0.",
            "past_paper_ref": "NUST 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "A De-multiplexer can be constructed using which of the following?",
            "option_a": "A priority encoder with active-HIGH outputs",
            "option_b": "A binary decoder equipped with an Enable input",
            "option_c": "A binary comparator",
            "option_d": "A full adder array",
            "correct_option": "B",
            "explanation": "By applying the data input to the Enable pin of a decoder and using the decoder's address inputs as select lines, the decoder functions as a de-multiplexer.",
            "past_paper_ref": "PU 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the commercial IC number of the 8-line to 3-line Priority Encoder?",
            "option_a": "74138",
            "option_b": "74147",
            "option_c": "74148",
            "option_d": "74157",
            "correct_option": "C",
            "explanation": "The 74148 is the standard 8-to-3 line priority encoder. The 74147 is a 10-line to 4-line (decimal-to-BCD) priority encoder.",
            "past_paper_ref": "FAST 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "How many 2-to-1 multiplexers are required to construct a 4-to-1 multiplexer?",
            "option_a": "2",
            "option_b": "3",
            "option_c": "4",
            "option_d": "5",
            "correct_option": "B",
            "explanation": "Two 2-to-1 MUXes are used in the first stage (selecting between I0/I1 and I2/I3 using S0), and a third 2-to-1 MUX is used in the second stage (selected by S1). Total = 3.",
            "past_paper_ref": "GIKI 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Which Boolean function is realized by connecting all minterms of F(A, B) = A ⊕ B to a 4-to-1 MUX with S1=A, S0=B?",
            "option_a": "I0=0, I1=1, I2=1, I3=0",
            "option_b": "I0=1, I1=0, I2=0, I3=1",
            "option_c": "I0=0, I1=0, I2=1, I3=1",
            "option_d": "I0=1, I1=1, I2=0, I3=0",
            "correct_option": "A",
            "explanation": "A ⊕ B is 1 for minterms m1 (01) and m2 (10), and 0 for m0 (00) and m3 (11). Thus I0=0, I1=1, I2=1, I3=0.",
            "past_paper_ref": "PU 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In the 74138 3-to-8 decoder, what condition must the enable pins (G1, G2A', G2B') satisfy for the outputs to be active?",
            "option_a": "G1=0, G2A'=0, G2B'=0",
            "option_b": "G1=1, G2A'=0, G2B'=0",
            "option_c": "G1=1, G2A'=1, G2B'=1",
            "option_d": "G1=0, G2A'=1, G2B'=1",
            "correct_option": "B",
            "explanation": "G1 is active-HIGH, while G2A' and G2B' are active-LOW. Thus, the chip is enabled only when G1=1 and G2A'=0 and G2B'=0.",
            "past_paper_ref": "COMSATS 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "To implement any n-variable Boolean function using Shannon's expansion theorem, what is the minimum multiplexer size required without external logic gates?",
            "option_a": "2^(n-2) to 1",
            "option_b": "2^(n-1) to 1",
            "option_c": "2^n to 1",
            "option_d": "2^(n+1) to 1",
            "correct_option": "B",
            "explanation": "A 2^(n-1)-to-1 MUX can implement any n-variable function using (n-1) variables for selection and the nth variable (or its complement, 0, or 1) on the data inputs.",
            "past_paper_ref": "NUST 2021",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Which of the following describes the function of the 74157 integrated circuit?",
            "option_a": "Dual 4-to-1 Multiplexer",
            "option_b": "Quad 2-to-1 Multiplexer",
            "option_c": "8-to-1 Multiplexer",
            "option_d": "16-to-1 Multiplexer",
            "correct_option": "B",
            "explanation": "The 74157 contains four 2-to-1 multiplexers sharing a single select line, ideal for multiplexing 4-bit nibbles or buses.",
            "past_paper_ref": "FAST 2020",
            "difficulty": "Easy",
            "is_high_yield": False
        },
        {
            "stem": "If all inputs to an 8-to-3 priority encoder are inactive (0), what will be the state of its Valid (V) output line?",
            "option_a": "1",
            "option_b": "0",
            "option_c": "High-Impedance",
            "option_d": "Oscillating",
            "correct_option": "B",
            "explanation": "The Valid bit V is driven HIGH only when at least one input is actively asserted. When all inputs are 0, V drops to 0.",
            "past_paper_ref": "PU 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "When driving a Common-Cathode 7-segment display, which logic level turns a segment ON?",
            "option_a": "Logic 0 (LOW)",
            "option_b": "Logic 1 (HIGH)",
            "option_c": "Open-collector pull-down",
            "option_d": "Negative voltage (-5V)",
            "correct_option": "B",
            "explanation": "In a Common-Cathode display, cathodes are grounded. Therefore, applying Logic 1 (+5V) to the anode forward-biases the LED segment.",
            "past_paper_ref": "UET 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "How many outputs does a decimal-to-BCD encoder possess?",
            "option_a": "10",
            "option_b": "9",
            "option_c": "4",
            "option_d": "2",
            "correct_option": "C",
            "explanation": "A decimal-to-BCD encoder takes 10 input lines (digits 0 to 9) and generates a 4-bit BCD code (2^4 = 16 capacity).",
            "past_paper_ref": "GIKI 2021",
            "difficulty": "Easy",
            "is_high_yield": False
        },
        {
            "stem": "In an 8-to-1 MUX implementing F(A, B, C, D) with select lines S2=A, S1=B, S0=C, if m4=1 and m5=1, what must be applied to data input I2?",
            "option_a": "0",
            "option_b": "1",
            "option_c": "D",
            "option_d": "D'",
            "correct_option": "B",
            "explanation": "For select input ABC = 010 (index 2), the minterms are m4 (D=0) and m5 (D=1). Since both m4=1 and m5=1, F is 1 regardless of D. Hence I2 = 1.",
            "past_paper_ref": "NUST 2023",
            "difficulty": "Hard",
            "is_high_yield": True
        },
        {
            "stem": "What is the primary function of a multiplexer in computer bus architectures?",
            "option_a": "Memory data retention",
            "option_b": "Allowing multiple data sources to share a single common transmission channel",
            "option_c": "Generating parity bits for error detection",
            "option_d": "Converting analog sensor voltages to digital registers",
            "correct_option": "B",
            "explanation": "A multiplexer acts as a digital switch, selecting one of कई data sources to transmit over a shared bus, saving physical wiring.",
            "past_paper_ref": "FAST 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "A 4-to-16 line decoder is constructed using two 3-to-8 line decoders. How is the most significant input bit (A3) connected?",
            "option_a": "Connected directly to select lines of both chips",
            "option_b": "Connected to Enable of the 2nd chip and through an inverter to Enable of the 1st chip",
            "option_c": "ORed with A0 to drive both chip enables",
            "option_d": "Connected to data input D0 of both chips",
            "correct_option": "B",
            "explanation": "When A3=0, the inverter asserts Enable on the first 3-to-8 decoder (outputs 0-7). When A3=1, the second decoder is enabled directly (outputs 8-15).",
            "past_paper_ref": "PU 2021",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Which of the following is equivalent to a 1-to-4 De-multiplexer?",
            "option_a": "A 2-to-4 decoder with an Enable input",
            "option_b": "A 4-to-2 priority encoder",
            "option_c": "A 4-bit binary ripple counter",
            "option_d": "A 4-bit comparator",
            "correct_option": "A",
            "explanation": "Applying the single serial input to the Enable line of a 2-to-4 decoder routes the data to the output selected by the 2 address lines, creating a 1-to-4 DEMUX.",
            "past_paper_ref": "COMSATS 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In the standard 7-segment display layout, which segment occupies the middle horizontal bar?",
            "option_a": "Segment a",
            "option_b": "Segment d",
            "option_c": "Segment g",
            "option_d": "Segment f",
            "correct_option": "C",
            "explanation": "Segment a is top horizontal, d is bottom horizontal, and g is the middle horizontal bar.",
            "past_paper_ref": "PU 2020",
            "difficulty": "Easy",
            "is_high_yield": False
        },
        {
            "stem": "If an 8-to-1 MUX has select inputs S2 S1 S0 = 1 1 0, which input is routed to the output Y?",
            "option_a": "I3",
            "option_b": "I5",
            "option_c": "I6",
            "option_d": "I7",
            "correct_option": "C",
            "explanation": "Binary 110 equals decimal 6. Therefore, data input I6 is connected to output Y.",
            "past_paper_ref": "FAST 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the total number of AND gates in the internal circuit of an n-to-2^n active-HIGH binary decoder?",
            "option_a": "n",
            "option_b": "2^n",
            "option_c": "n * 2^n",
            "option_d": "2^(n-1)",
            "correct_option": "B",
            "explanation": "Each of the 2^n outputs corresponds to a unique minterm generated by a dedicated n-input AND gate. Thus, exactly 2^n AND gates are used.",
            "past_paper_ref": "NUST 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Why are open-collector outputs commonly used in BCD-to-7-segment driver ICs like the 7447?",
            "option_a": "To allow direct connection to higher supply voltages and higher LED current sink demands",
            "option_b": "To eliminate the need for ground connections",
            "option_c": "To enable infinite switching speed",
            "option_d": "To eliminate all propagation delays",
            "correct_option": "A",
            "explanation": "Open-collector outputs can sink higher current (up to 40mA in 7447) and tolerate collector voltages up to 15V (e.g. driving larger multi-LED displays) via external current-limiting resistors.",
            "past_paper_ref": "PU 2023",
            "difficulty": "Hard",
            "is_high_yield": True
        }
    ]
}

