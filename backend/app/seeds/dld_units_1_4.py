"""
Digital Logic Design (BS CS Semester 1, CS-102) - Units 1 to 4
Comprehensive Academic Content with 800+ words notes, tables, 5 solved PU/FAST/NUST past papers,
engineering cheat sheets, 10 viva flashcards, and 25 explained MCQs per unit.
"""

# -------------------------------------------------------------
# UNIT 1: Number Systems, Radix Conversions & Signed 1's/2's Complement
# -------------------------------------------------------------
UNIT_1 = {
    "unit_number": 1,
    "title": "Number Systems, Signed Codes & Binary Arithmetic",
    "estimated_read_time": "45 mins",
    "exam_frequency_tag": "Repeated 9x in PU, FAST & NUST Exams",
    "is_high_yield": True,
    "is_free_preview": True,
    "notes_markdown": """# Unit 1: Number Systems, Signed Codes & Binary Arithmetic

## 1. Positional Number Systems & Radix Conversions
In digital systems and computer architecture, all discrete data, instructions, memory addresses, and arithmetic operations are fundamentally modeled using **positional weighted number systems**. A number $N$ expressed in a positional base (or radix) $r$ is represented as a sequence of coefficients:

$$N_r = (d_{n-1} d_{n-2} \\dots d_1 d_0 . d_{-1} d_{-2} \\dots d_{-m})_r$$

Where each digit $d_i$ is an integer in the range $0 \\le d_i < r$, and the total numerical magnitude is given by the weighted polynomial power expansion:

$$N = \\sum_{i=-m}^{n-1} d_i \\cdot r^i$$

### Primary Radices in Digital Computation
1. **Decimal (Radix 10)**: $d_i \\in \\{0, 1, 2, 3, 4, 5, 6, 7, 8, 9\\}$. Natural human counting system; implemented via Binary Coded Decimal (BCD) in financial and instrumentation processors.
2. **Binary (Radix 2)**: $d_i \\in \\{0, 1\\}$. The native machine language of semiconductor physics, matching the physical cut-off (0) and saturation (1) states of CMOS field-effect transistors.
3. **Octal (Radix 8)**: $d_i \\in \\{0, 1, 2, 3, 4, 5, 6, 7\\}$. Compact shorthand for binary; directly maps to groups of **3 binary bits** ($2^3 = 8$). Extensively utilized in legacy computing and Unix file permissions.
4. **Hexadecimal (Radix 16)**: $d_i \\in \\{0, 1, \\dots, 9, A, B, C, D, E, F\\}$ (where $A=10, B=11, C=12, D=13, E=14, F=15$). Universally used in memory addressing, opcode disassembly, and color encoding. Each hex character corresponds to exactly **4 binary bits (one nibble)** ($2^4 = 16$).

```
Radix Conversion Pathways
├── Decimal to Base-r
│   ├── Integer Part: Successive Division by r (Collect Remainders bottom-to-top, LSB to MSB)
│   └── Fractional Part: Successive Multiplication by r (Collect Integers top-to-bottom, MSB to LSB)
├── Base-r to Decimal
│   └── Polynomial Weight Expansion: Sum of [d_i * r^i]
└── Binary <-> Octal <-> Hexadecimal
    ├── Octal <-> Binary: Direct 3-bit grouping (e.g., (101 110)_2 = 56_8)
    └── Hex <-> Binary: Direct 4-bit nibble grouping (e.g., (1011 0101)_2 = B5_16)
```

| Decimal | Binary (4-bit) | Octal | Hexadecimal | BCD (8421) | Excess-3 | Gray Code |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **0** | `0000` | `0` | `0` | `0000` | `0011` | `0000` |
| **1** | `0001` | `1` | `1` | `0001` | `0100` | `0001` |
| **2** | `0010` | `2` | `2` | `0010` | `0101` | `0011` |
| **3** | `0011` | `3` | `3` | `0011` | `0110` | `0010` |
| **4** | `0100` | `4` | `4` | `0100` | `0111` | `0110` |
| **5** | `0101` | `5` | `5` | `0101` | `1000` | `0111` |
| **6** | `0110` | `6` | `6` | `0110` | `1001` | `0101` |
| **7** | `0111` | `7` | `7` | `0111` | `1010` | `0100` |
| **8** | `1000` | `10` | `8` | `1000` | `1011` | `1100` |
| **9** | `1001` | `11` | `9` | `1001` | `1100` | `1101` |
| **10** | `1010` | `12` | `A` | `0001 0000` | Invalid | `1111` |
| **15** | `1111` | `17` | `F` | `0001 0101` | Invalid | `1000` |

---

## 2. Signed Integer Representations & Complements
In unsigned representation, an $n$-bit binary word can represent non-negative integers in the range $[0, 2^n - 1]$. To represent negative integers, modern microprocessors utilize complement arithmetic, which converts subtractions into additions:

### Comparison of Signed Representations (for $n$ bits)
1. **Signed-Magnitude**:
   - The Most Significant Bit (MSB) is the sign bit ($0 = \\text{positive}$, $1 = \\text{negative}$), while the remaining $(n-1)$ bits represent the absolute magnitude.
   - Range: $[-(2^{n-1}-1), +(2^{n-1}-1)]$.
   - **Severe Disadvantages**: Two distinct representations for zero ($+0 = 0000$, $-0 = 1000$); complex hardware requires separate subtractor logic.
2. **1's Complement (Radix-Minus-One Complement)**:
   - Negative numbers are obtained by bitwise inverting (NOT) all bits of the positive counterpart.
   - Range: $[-(2^{n-1}-1), +(2^{n-1}-1)]$.
   - **Disadvantage**: Still possesses **dual zeros** ($+0 = 0000$, $-0 = 1111$); requires "end-around carry" addition.
3. **2's Complement (Radix Complement)**:
   - Negative numbers are formed by bitwise inverting all bits (1's complement) and **adding 1** to the LSB:
     $$[A]_{2's} = \\overline{A} + 1 = 2^n - A$$
   - *Alternative Shortcut*: Scanning from the LSB toward the MSB, copy all bits unchanged up to and including the first '1'; then invert all remaining bits to the left.
   - Range: **$[-2^{n-1}, +(2^{n-1}-1)]$**. For an 8-bit byte: **$-128\\text{ to }+127$**.
   - **Enormous Advantages**:
     1. **Unique zero representation**: $00000000$ represents only $0$.
     2. Asymmetric extra negative number ($-2^{n-1} = 10000000$).
     3. Subtraction $A - B$ is executed as standard binary addition: $A + (-B) = A + [\\overline{B} + 1]$. Any carry-out from the MSB is simply discarded.

---

## 3. Arithmetic Overflow in 2's Complement Systems
In fixed-width registers ($n$ bits), arithmetic addition can produce an outcome whose mathematical magnitude exceeds the permissible representable range $[-2^{n-1}, +(2^{n-1}-1)]$. This condition is termed **Arithmetic Overflow** ($V$).
* **Golden Rule of Overflow**: Overflow can **ONLY** occur when adding two operands of the **same sign**, yielding an impossible opposite-sign result:
  1. Adding two positive numbers yields a negative result ($(+) + (+) = (-)$).
  2. Adding two negative numbers yields a positive result ($(-) + (-) = (+)$).
  3. Overflow can **NEVER** occur when adding operands of opposite signs ($(+) + (-)$).
* **Hardware Detection Logic**: Overflow occurs if and only if the carry into the sign bit ($C_{in}$) does not equal the carry out of the sign bit ($C_{out}$):

$$\\mathbf{V = C_{n-1} \\oplus C_n}$$

*Where $\\oplus$ is the XOR logic gate*. If $V = 1$, the CPU sets the Overflow Flag (OF), triggering an arithmetic overflow exception.

---

## 4. Digital Alphanumeric & Error Detection Codes
* **Binary Coded Decimal (8421 BCD)**: Each decimal digit (0–9) is encoded individually into its 4-bit binary equivalent. The 6 bit patterns from `1010` (10) to `1111` (15) are strictly **illegal/invalid BCD states**. When binary addition produces an invalid state or a carry-out, a correction of **$+6$ (`0110`)** must be added.
* **Excess-3 (XS-3) Code**: Unweighted code derived by adding $3$ (`0011`) to the BCD value. It is a **self-complementing code**: the 9's complement of a decimal digit is formed by simply bitwise inverting its Excess-3 representation.
* **Gray Code (Reflected Binary Code)**: An unweighted, non-arithmetic cyclic code characterized by the property that **consecutive numerical values differ by exactly ONE single bit position**.
  - Essential in optical shaft encoders, robotics, and asynchronous FIFO pointers, completely eliminating false intermediate glitch states during mechanical rotation.
  - *Binary to Gray Conversion*: $G_n = B_n$; for $i < n$, $G_i = B_{i+1} \\oplus B_i$.
  - *Gray to Binary Conversion*: $B_n = G_n$; for $i < n$, $B_i = B_{i+1} \\oplus G_i$.
* **Parity Bit Error Detection**: A single redundant bit appended to an $n$-bit data packet to detect single-bit transmission errors. In **Even Parity**, the parity bit is chosen such that the total number of 1s in the frame is even ($P_{\\text{even}} = D_0 \\oplus D_1 \\oplus \\dots \\oplus D_{n-1}$).
""",
    "past_papers_markdown": """# Solved Past Papers: Number Systems & Arithmetic (PU / FAST / NUST)

### [Question 1] Punjab University (PU) Annual Examination — 10 Marks
**Q: (a) Convert $(247.625)_{10}$ to Binary, Octal, and Hexadecimal. (b) Perform the subtraction $(35)_{10} - (62)_{10}$ using 8-bit 2's Complement binary arithmetic. Show all steps and explain whether an overflow occurred.**

#### Model Answer:
* **(a) Conversion of $(247.625)_{10}$ (4 Marks)**:
  1. *Integer Part $(247)_{10}$*:
     - $247 \\div 2 = 123$ R **1** (LSB)
     - $123 \\div 2 = 61$ R **1**
     - $61 \\div 2 = 30$ R **1**
     - $30 \\div 2 = 15$ R **0**
     - $15 \\div 2 = 7$ R **1**
     - $7 \\div 2 = 3$ R **1**
     - $3 \\div 2 = 1$ R **1**
     - $1 \\div 2 = 0$ R **1** (MSB)
     - $(247)_{10} = (11110111)_2$
  2. *Fractional Part $(0.625)_{10}$*:
     - $0.625 \\times 2 = \\mathbf{1}.250$ (collect 1, MSB)
     - $0.250 \\times 2 = \\mathbf{0}.500$ (collect 0)
     - $0.500 \\times 2 = \\mathbf{1}.000$ (collect 1, LSB; terminates)
     - $(0.625)_{10} = (0.101)_2$
  - **Binary Result**: **$(11110111.101)_2$**
  3. *Octal Conversion*: Group in 3s from the binary point:
     - Integer: `(011 110 111)` $\\rightarrow 3, 6, 7_8$.
     - Fractional: `(101)` $\\rightarrow 5_8$.
     - **Octal Result**: **$(367.5)_8$**
  4. *Hexadecimal Conversion*: Group in 4s from binary point:
     - Integer: `(1111 0111)` $\\rightarrow F, 7_{16}$.
     - Fractional: `(1010)` $\\rightarrow A_{16}$.
     - **Hexadecimal Result**: **$(F7.A)_{16}$**

* **(b) 8-Bit 2's Complement Subtraction $(35)_{10} - (62)_{10}$ (6 Marks)**:
  - We represent $A = +35$ and $B = -62$, computing $A + (-B)$:
  - Step 1: Find 8-bit binary representation of $+35$:
    - $35 = 32 + 2 + 1 = \\mathbf{00100011_2}$
  - Step 2: Find 8-bit representation of $+62$:
    - $62 = 32 + 16 + 8 + 4 + 2 = \\mathbf{00111110_2}$
  - Step 3: Compute 2's complement of $+62$ to get $-62$:
    - Invert bits (1's complement): `11000001`
    - Add 1: `11000001 + 1` = **$11000010_2$**
  - Step 4: Perform Binary Addition $(+35) + (-62)$:
    ```
       00100011   (+35)
     + 11000010   (-62)
     ----------
       11100101
    ```
  - Step 5: Verification & Interpretation:
    - Sign bit is `1` (result is negative).
    - To find magnitude, take 2's complement of `11100101`:
      - Invert: `00011010`
      - Add 1: `00011011` $\\rightarrow 16 + 8 + 2 + 1 = \\mathbf{27_{10}}$.
      - Result: **$-27_{10}$** (Exact: $35 - 62 = -27$).
  - Step 6: Overflow Evaluation:
    - Addition was performed between operands of **opposite signs** (one positive, one negative).
    - Carry into sign bit ($C_7 = 0$) and carry out of sign bit ($C_8 = 0$).
    - $V = C_7 \\oplus C_8 = 0 \\oplus 0 = 0$. **No overflow occurred**.

---

### [Question 2] FAST-NUCES Midterm Examination — 10 Marks
**Q: (a) What is Arithmetic Overflow in signed binary arithmetic? Derive the XOR condition $V = C_{n-1} \\oplus C_n$. (b) Add the following two 8-bit 2's complement numbers: $X = (01111000)_2$ and $Y = (01011100)_2$. Determine whether overflow occurs and explain the result.**

#### Model Answer:
1. **(a) Arithmetic Overflow & Hardware Derivation (5 Marks)**:
   - In signed $n$-bit 2's complement systems, the numerical dynamic range is $[-2^{n-1}, +(2^{n-1}-1)]$.
   - Overflow occurs when an arithmetic operation produces a result that exceeds this capacity, corrupting the sign bit.
   - Let two $n$-bit numbers $A$ and $B$ be added. The MSB represents sign bits $A_{n-1}$ and $B_{n-1}$.
   - Let $C_{n-1}$ be the carry generated into the MSB, and $C_n$ be the carry out of the MSB.
   - *Case 1: Adding two positive numbers ($A_{n-1}=0, B_{n-1}=0$)*:
     - The sum sign bit is $S_{n-1} = 0 \\oplus 0 \\oplus C_{n-1} = C_{n-1}$.
     - Carry out $C_n = (0 \\cdot 0) + C_{n-1}(0 + 0) = 0$.
     - If $C_{n-1} = 1$, the sum sign becomes $S_{n-1} = 1$ (falsely negative!). Overflow occurs.
     - Notice: $C_{n-1} = 1, C_n = 0 \\rightarrow C_{n-1} \\ne C_n$.
   - *Case 2: Adding two negative numbers ($A_{n-1}=1, B_{n-1}=1$)*:
     - The sum sign bit is $S_{n-1} = 1 \\oplus 1 \\oplus C_{n-1} = C_{n-1}$.
     - Carry out $C_n = (1 \\cdot 1) + C_{n-1}(1 + 1) = 1$.
     - If $C_{n-1} = 0$, the sum sign becomes $S_{n-1} = 0$ (falsely positive!). Overflow occurs.
     - Notice: $C_{n-1} = 0, C_n = 1 \\rightarrow C_{n-1} \\ne C_n$.
   - *Conclusion*: In both overflow scenarios, $C_{n-1} \\ne C_n$. Therefore, overflow is detected by an Exclusive-OR gate:
     $$\\mathbf{V = C_{n-1} \\oplus C_n}$$
2. **(b) Execution of $X + Y$ (5 Marks)**:
   - $X = 01111000_2 = +120_{10}$
   - $Y = 01011100_2 = +92_{10}$
   - Mathematical sum: $120 + 92 = +212_{10}$.
   - However, for an 8-bit signed system, the maximum positive number is $+127_{10}$ ($2^7 - 1$).
   - Binary Addition:
     ```
       Carries:  111110000
                 01111000   (+120)
               + 01011100   (+92)
               ----------
                 11010100
     ```
   - *Analysis of Result*:
     - Carry into sign bit ($C_7$) = **$1$**.
     - Carry out of sign bit ($C_8$) = **$0$**.
     - **Overflow Flag**: $V = C_7 \\oplus C_8 = 1 \\oplus 0 = \\mathbf{1}$ (**OVERFLOW DETECTED!**).
     - The sum has sign bit `1`, falsely indicating a negative number (`11010100` = $-44_{10}$ in 2's complement).
     - Because $+212 > +127$, the result has wrapped around the cyclic 2's complement number wheel.

---

### [Question 3] NUST NET / Semester Examination — 10 Marks
**Q: (a) Perform the decimal addition $(48)_{10} + (37)_{10}$ in BCD (8421) format. Explain why a correction of $+6$ is mandatory. (b) Explain the construction and reflection principle of Gray Code. Convert binary $(1011010)_2$ to Gray code, and Gray code $(1101011)_G$ to binary.**

#### Model Answer:
* **(a) BCD Addition & Correction (5 Marks)**:
  - $(48)_{10} = \\text{BCD } 0100\\;1000$
  - $(37)_{10} = \\text{BCD } 0011\\;0111$
  - Binary addition of the two 4-bit nibbles:
    ```
         0100  1000   (48)
       + 0011  0111   (37)
       ------------
         0111  1111   (Uncorrected sum)
    ```
  - *Analysis*:
    - The lower nibble is `1111` ($15_{10}$). In 8421 BCD, permissible valid digits are strictly `0000` to `1001` (0 to 9).
    - The states `1010` through `1111` are illegal. Because a 4-bit binary adder rolls over at $16$ ($2^4$) while decimal rolls over at $10$, the uncorrected sum is short by $16 - 10 = \\mathbf{6}$.
    - Therefore, a correction of **$+6$ (`0110`)** must be added to any nibble that is $>9$ or generates an arithmetic carry:
    ```
         0111  1111
       + 0000  0110   (Add 6 correction to lower nibble)
       ------------
         1000  0101   (BCD result)
    ```
    - $1000_2 = 8$, and $0101_2 = 5$.
    - **Result**: **$(85)_{10}$** (Exact: $48 + 37 = 85$).

* **(b) Gray Code Principles & Conversions (5 Marks)**:
  - *Reflection Principle*: Gray code is a unit-distance code where consecutive values differ by only a single bit. An $n$-bit Gray code is constructed by reflecting an $(n-1)$-bit code and prepending 0s to the top half and 1s to the bottom reflected half.
  - *Conversion 1: Binary $(1011010)_2$ to Gray*:
    - $G_6 = B_6 = \\mathbf{1}$
    - $G_5 = B_6 \\oplus B_5 = 1 \\oplus 0 = \\mathbf{1}$
    - $G_4 = B_5 \\oplus B_4 = 0 \\oplus 1 = \\mathbf{1}$
    - $G_3 = B_4 \\oplus B_3 = 1 \\oplus 1 = \\mathbf{0}$
    - $G_2 = B_3 \\oplus B_2 = 1 \\oplus 0 = \\mathbf{1}$
    - $G_1 = B_2 \\oplus B_1 = 0 \\oplus 1 = \\mathbf{1}$
    - $G_0 = B_1 \\oplus B_0 = 1 \\oplus 0 = \\mathbf{1}$
    - **Gray Result**: **$(1110111)_G$**
  - *Conversion 2: Gray $(1101011)_G$ to Binary*:
    - $B_6 = G_6 = \\mathbf{1}$
    - $B_5 = B_6 \\oplus G_5 = 1 \\oplus 1 = \\mathbf{0}$
    - $B_4 = B_5 \\oplus G_4 = 0 \\oplus 0 = \\mathbf{0}$
    - $B_3 = B_4 \\oplus G_3 = 0 \\oplus 1 = \\mathbf{1}$
    - $B_2 = B_3 \\oplus G_2 = 1 \\oplus 0 = \\mathbf{1}$
    - $B_1 = B_2 \\oplus G_1 = 1 \\oplus 1 = \\mathbf{0}$
    - $B_0 = B_1 \\oplus G_0 = 0 \\oplus 1 = \\mathbf{1}$
    - **Binary Result**: **$(1001101)_2$**

---

### [Question 4] Punjab University (PU) Annual Examination — 10 Marks
**Q: Formulate and explain: (a) Radix (r's) and Diminished Radix ((r-1)'s) complements. (b) Find the 9's and 10's complements of decimal $(3465)_{10}$ and the 15's and 16's complements of hexadecimal $(2B9C)_{16}$.**

#### Model Answer:
1. **(a) Mathematical Definitions (4 Marks)**:
   - For an $n$-digit integer $N$ in base $r$:
     - **Diminished Radix Complement ($(r-1)$'s complement)**:
       $$[(r-1)'s\\text{ complement of } N] = (r^n - 1) - N$$
       Obtained simply by subtracting each individual digit of $N$ from $(r - 1)$.
     - **Radix Complement ($r$'s complement)**:
       $$[r's\\text{ complement of } N] = r^n - N = [(r-1)'s\\text{ complement}] + 1$$
       Obtained by adding 1 to the least significant digit of the $(r-1)$'s complement.
2. **(b) Executing Complements (6 Marks)**:
   - *Decimal $(3465)_{10}$ ($n=4, r=10$)*:
     - 9's Complement: Subtract each digit from $9$:
       $$9999 - 3465 = \\mathbf{6534_{10}}$$
     - 10's Complement: Add 1 to 9's complement:
       $$6534 + 1 = \\mathbf{6535_{10}}$$
       (Verification: $10^4 - 3465 = 10000 - 3465 = 6535$).
   - *Hexadecimal $(2B9C)_{16}$ ($n=4, r=16$)*:
     - 15's Complement: Subtract each digit from $F$ ($15$):
       - $F - 2 = D$
       - $F - B = 15 - 11 = 4$
       - $F - 9 = 15 - 9 = 6$
       - $F - C = 15 - 12 = 3$
       - 15's Complement = **$(D463)_{16}$**
     - 16's Complement: Add 1 to 15's complement:
       $$D463_{16} + 1 = \\mathbf{(D464)_{16}}$$
       (Verification: $16^4 - 2B9C_{16} = 10000_{16} - 2B9C_{16} = D464_{16}$).

---

### [Question 5] FAST-NUCES Annual Examination — 10 Marks
**Q: Write short notes on: (a) Excess-3 Code and its self-complementing property, (b) Parity Bit generation and single-bit error detection circuits.**

#### Model Answer:
* **(a) Excess-3 Code & Self-Complementing Property (5 Marks)**:
  - *Definition*: An unweighted digital code obtained by adding 3 (`0011`) to each 8421 BCD digit. For example, decimal $0 \\rightarrow 0011$; decimal $9 \\rightarrow 1100$.
  - *Self-Complementing Property*:
    - A code is self-complementing if the bitwise logical NOT (1's complement) of a digit's code word directly yields the code word for its **9's complement** ($9 - d$).
    - *Example*: Consider decimal $2$:
      - Excess-3 of $2$ is $2 + 3 = 5 = \\mathbf{0101_2}$.
      - Bitwise inversion of `0101` produces **`1010`**.
      - In Excess-3, `1010` represents decimal $10 - 3 = \\mathbf{7}$.
      - Notice: $9 - 2 = \\mathbf{7}$ (Exact 9's complement!).
    - *Engineering Significance*: In decimal subtractors and early computers (ENIAC, UNIVAC), Excess-3 eliminated complex subtraction hardware because 9's complements were generated instantaneously using standard inverter gates.
* **(b) Parity Generation & Error Detection (5 Marks)**:
  - In telecommunications and memory buses (ECC RAM), electromagnetic noise can flip a binary bit ($0 \\rightarrow 1$ or $1 \\rightarrow 0$).
  - A **Parity Bit** is appended to the data bits:
    - *Even Parity*: The parity bit is set such that the total count of 1s in the transmitted packet is always an **EVEN number**.
    - *Odd Parity*: The parity bit is set such that the total count of 1s is always an **ODD number**.
  - *Hardware Generator Circuit*:
    - The modulo-2 sum of bits is computed using cascading **XOR gates**. For a 4-bit data byte $D_3 D_2 D_1 D_0$:
      $$P_{\\text{even}} = D_3 \\oplus D_2 \\oplus D_1 \\oplus D_0$$
  - *Receiver Checker Circuit*:
    - The receiver recomputes parity over all bits including $P$:
      $$C = D_3 \\oplus D_2 \\oplus D_1 \\oplus D_0 \\oplus P_{\\text{even}}$$
    - If $C = 0$, no single-bit error occurred.
    - If $C = 1$, an error is flagged (**Parity Error**), requesting packet retransmission.
    - *Limitation*: Can detect only an odd number of bit errors; dual-bit errors ($1 \\rightarrow 0$ and $0 \\rightarrow 1$) cancel out and remain undetected.
""",
    "cheat_sheet_markdown": """# High-Yield Engineering Cheat Sheet: Number Systems & Arithmetic

### Rapid Conversion & Algebraic Formulas
* **2's Complement Formula**: $[A]_{2's} = \\overline{A} + 1 = 2^n - A$.
* **Signed Number Dynamic Ranges ($n$ bits)**:
  - *Unsigned*: $[0, 2^n - 1]$ (8-bit: $0\\text{ to }255$).
  - *Signed 2's Complement*: $[-2^{n-1}, +(2^{n-1}-1)]$ (8-bit: **$-128\\text{ to }+127$**; 16-bit: **$-32,768\\text{ to }+32,767$**).
  - *Signed 1's Complement & Signed-Mag*: $[-(2^{n-1}-1), +(2^{n-1}-1)]$ (Dual zeros: $+0$ and $-0$).
* **Arithmetic Overflow Condition**:
  - $V = C_{n-1} \\oplus C_n$. Occurs ONLY when adding two operands of identical sign and getting an opposite sign.
* **Hexadecimal / Binary Nibble Table**:
  - $0 = 0000$ | $4 = 0100$ | $8 = 1000$ | $C = 1100$ (12)
  - $1 = 0001$ | $5 = 0101$ | $9 = 1001$ | $D = 1101$ (13)
  - $2 = 0010$ | $6 = 0110$ | $A = 1010$ (10) | $E = 1110$ (14)
  - $3 = 0011$ | $7 = 0111$ | $B = 1011$ (11) | $F = 1111$ (15)
* **Gray Code Conversions**:
  - Binary $\\rightarrow$ Gray: $G_{MSB} = B_{MSB}$; $G_i = B_{i+1} \\oplus B_i$.
  - Gray $\\rightarrow$ Binary: $B_{MSB} = G_{MSB}$; $B_i = B_{i+1} \\oplus G_i$.
* **BCD Addition Correction**: If uncorrected sum $>9$ or carry generated $\\rightarrow$ **Add $+6$ (`0110`)**.
""",
    "flashcards": [
        {"q": "What is the representable range of an 8-bit signed integer in 2's complement format?", "a": "-128 to +127 (-2^(n-1) to +(2^(n-1)-1))."},
        {"q": "How is the 2's complement of a binary number obtained practically?", "a": "By inverting all bits (1's complement) and adding 1 to the LSB, or copying bits from right to left up to the first 1, then inverting all remaining bits."},
        {"q": "What logic gate detects arithmetic overflow in signed 2's complement addition?", "a": "An Exclusive-OR (XOR) gate comparing carry-in to the sign bit (C_{n-1}) and carry-out from the sign bit (C_n): V = C_{n-1} ⊕ C_n."},
        {"q": "What are the invalid bit patterns in 8421 Binary Coded Decimal (BCD)?", "a": "The 6 bit combinations from 1010 (10) through 1111 (15)."},
        {"q": "Why must a correction of +6 (0110) be added during BCD addition?", "a": "Because a 4-bit binary adder rolls over at 16 (2^4) while decimal digits roll over at 10; 16 - 10 = 6."},
        {"q": "What is the defining property of Gray Code?", "a": "It is a unit-distance code where consecutive values differ by only a single bit position, preventing transition glitches."},
        {"q": "What is the 9's complement of decimal 472?", "a": "999 - 472 = 527."},
        {"q": "What is the 10's complement of decimal 472?", "a": "527 + 1 = 528 (or 1000 - 472 = 528)."},
        {"q": "Why is Excess-3 termed a 'self-complementing' code?", "a": "Because bitwise inverting an Excess-3 code word directly produces the Excess-3 code word of its 9's complement."},
        {"q": "Can arithmetic overflow occur when adding a positive number and a negative number?", "a": "No, overflow can only occur when adding two operands of the same sign."}
    ],
    "mcqs": [
        {
            "stem": "What is the 8-bit 2's complement representation of decimal integer -18?",
            "option_a": "1110 1110",
            "option_b": "1110 1101",
            "option_c": "1001 0010",
            "option_d": "1111 0010",
            "correct_option": "A",
            "explanation": "+18 is 00010010. Invert bits: 11101101. Add 1: 11101110.",
            "past_paper_ref": "PU Annual 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In signed 2's complement binary addition, arithmetic overflow is detected by:",
            "option_a": "Carry-out from the MSB = 1",
            "option_b": "C_{n-1} ⊕ C_n = 1 (Carry into sign bit ≠ Carry out of sign bit)",
            "option_c": "Sign bit of the result = 1",
            "option_d": "Result equal to all zeros",
            "correct_option": "B",
            "explanation": "Overflow occurs when carry into the sign bit differs from carry out of the sign bit, detected via XOR gate: V = C_{n-1} ⊕ C_n.",
            "past_paper_ref": "FAST Midterm 2023",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "What is the total representable range of integers for a 16-bit signed 2's complement register?",
            "option_a": "-32,767 to +32,767",
            "option_b": "-32,768 to +32,767",
            "option_c": "0 to 65,535",
            "option_d": "-65,536 to +65,535",
            "correct_option": "B",
            "explanation": "For n=16, range is -2^15 to +(2^15 - 1), which equals -32,768 to +32,767.",
            "past_paper_ref": "NUST NET 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Convert binary (10110101)_2 directly to its Hexadecimal equivalent:",
            "option_a": "(B5)_{16}",
            "option_b": "(D5)_{16}",
            "option_c": "(A5)_{16}",
            "option_d": "(C5)_{16}",
            "correct_option": "A",
            "explanation": "Group in nibbles: 1011 = B (11) and 0101 = 5. Result is (B5)_16.",
            "past_paper_ref": "PU Annual 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the Gray code equivalent of binary number 1011_2?",
            "option_a": "1110",
            "option_b": "1101",
            "option_c": "1111",
            "option_d": "1001",
            "correct_option": "A",
            "explanation": "G3 = B3 = 1. G2 = B3 ⊕ B2 = 1 ⊕ 0 = 1. G1 = B2 ⊕ B1 = 0 ⊕ 1 = 1. G0 = B1 ⊕ B0 = 1 ⊕ 1 = 0. Result: 1110.",
            "past_paper_ref": "FAST Annual 2021",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Which of the following is an invalid code group in 8421 Binary Coded Decimal (BCD)?",
            "option_a": "1001",
            "option_b": "0111",
            "option_c": "1011",
            "option_d": "0000",
            "correct_option": "C",
            "explanation": "BCD only allows decimal digits 0 to 9 (0000 to 1001). Bit pattern 1011 (11) is illegal.",
            "past_paper_ref": "PU Annual 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "During BCD addition, if an uncorrected 4-bit sum generates a carry or equals 1100 (12), what correction must be added?",
            "option_a": "+3 (0011)",
            "option_b": "+6 (0110)",
            "option_c": "+8 (1000)",
            "option_d": "+10 (1010)",
            "correct_option": "B",
            "explanation": "Adding 6 (0110) skips the 6 invalid 4-bit states, generating a carry into the next BCD digit.",
            "past_paper_ref": "NUST NET 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the 10's complement of decimal number 0329?",
            "option_a": "9670",
            "option_b": "9671",
            "option_c": "0671",
            "option_d": "9771",
            "correct_option": "B",
            "explanation": "9's complement of 0329 is 9999 - 0329 = 9670. Add 1 to get 10's complement = 9671.",
            "past_paper_ref": "PU Annual 2021",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Why are Excess-3 codes categorized as self-complementing?",
            "option_a": "Adding them to themselves produces zero",
            "option_b": "Bitwise inverting the code word produces the Excess-3 code of its 9's complement",
            "option_c": "They require no parity bits",
            "option_d": "They can only represent even numbers",
            "correct_option": "B",
            "explanation": "Inverting all bits of an Excess-3 representation directly yields the Excess-3 encoding of (9 - N).",
            "past_paper_ref": "FAST Midterm 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "What is the decimal equivalent of hexadecimal number (3F.4)_{16}?",
            "option_a": "63.25",
            "option_b": "63.4",
            "option_c": "62.25",
            "option_d": "59.25",
            "correct_option": "A",
            "explanation": "3 x 16^1 + 15 x 16^0 + 4 x 16^-1 = 48 + 15 + 4/16 = 63 + 0.25 = 63.25.",
            "past_paper_ref": "PU Annual 2019",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "In signed-magnitude representation with an 8-bit byte, how is decimal -0 represented?",
            "option_a": "0000 0000",
            "option_b": "1000 0000",
            "option_c": "1111 1111",
            "option_d": "0111 1111",
            "correct_option": "B",
            "explanation": "In signed-magnitude, the MSB is sign (1 = negative) and magnitude is 0: 10000000.",
            "past_paper_ref": "NUST NET 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "If an 8-bit 2's complement addition of two positive numbers yields a sum with sign bit 1, what has occurred?",
            "option_a": "Underflow",
            "option_b": "Arithmetic Overflow",
            "option_c": "Normal operation",
            "option_d": "Parity error",
            "correct_option": "B",
            "explanation": "Adding two positive operands cannot yield a legitimate negative result; this signifies arithmetic overflow.",
            "past_paper_ref": "PU Annual 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the result of converting Gray code 1101_G to Binary?",
            "option_a": "1001_2",
            "option_b": "1011_2",
            "option_c": "1110_2",
            "option_d": "1000_2",
            "correct_option": "A",
            "explanation": "B3 = G3 = 1. B2 = 1 ⊕ 1 = 0. B1 = 0 ⊕ 0 = 0. B0 = 0 ⊕ 1 = 1. Result: 1001_2.",
            "past_paper_ref": "FAST Annual 2020",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Which of the following codes is an unweighted, non-arithmetic code extensively used in optical shaft angle encoders?",
            "option_a": "BCD 8421",
            "option_b": "Excess-3",
            "option_c": "Gray Code",
            "option_d": "ASCII",
            "correct_option": "C",
            "explanation": "Gray code changes by only one bit per step, eliminating mechanical transition ambiguity in shaft encoders.",
            "past_paper_ref": "PU Annual 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "For 7-bit ASCII data '1000001' (letter 'A'), what is the Even Parity bit that must be appended?",
            "option_a": "0",
            "option_b": "1",
            "option_c": "Both 0 and 1 are valid",
            "option_d": "Parity cannot be generated",
            "correct_option": "A",
            "explanation": "Data has two 1s (an even count). To maintain even parity, the parity bit must be 0.",
            "past_paper_ref": "NUST NET 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the 16's complement of hexadecimal number (7A3B)_{16}?",
            "option_a": "(85C4)_{16}",
            "option_b": "(85C5)_{16}",
            "option_c": "(95C5)_{16}",
            "option_d": "(7A3C)_{16}",
            "correct_option": "B",
            "explanation": "15's complement: FFFF - 7A3B = 85C4. Add 1 for 16's complement: 85C4 + 1 = 85C5_16.",
            "past_paper_ref": "PU Annual 2021",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "In standard binary subtraction using 2's complement, what is done with the end carry generated out of the MSB?",
            "option_a": "It is added to the LSB (end-around carry)",
            "option_b": "It is discarded / ignored",
            "option_c": "It sets the overflow flag always",
            "option_d": "It inverts the result",
            "correct_option": "B",
            "explanation": "In 2's complement subtraction, an end carry simply indicates that the result is positive and is discarded.",
            "past_paper_ref": "FAST Midterm 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the octal equivalent of binary number (110101110.011)_2?",
            "option_a": "(656.3)_8",
            "option_b": "(327.3)_8",
            "option_c": "(656.15)_8",
            "option_d": "(556.3)_8",
            "correct_option": "A",
            "explanation": "Group in 3s: 110 = 6, 101 = 5, 110 = 6; fractional 011 = 3. Result: (656.3)_8.",
            "past_paper_ref": "PU Annual 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "An 8-bit microprocessor adds signed numbers 01110000 (+112) and 00100000 (+32). The result will be:",
            "option_a": "+144 with no overflow",
            "option_b": "-112 with overflow detected (V=1)",
            "option_c": "0 with zero flag set",
            "option_d": "Positive with carry flag set",
            "correct_option": "B",
            "explanation": "+112 + +32 = +144. In an 8-bit signed system, max value is +127. Sum wraps to negative, setting overflow V=1.",
            "past_paper_ref": "NUST NET 2023",
            "difficulty": "Hard",
            "is_high_yield": True
        },
        {
            "stem": "What is the decimal value of the most negative number representable in an 8-bit 2's complement system?",
            "option_a": "-127",
            "option_b": "-128",
            "option_c": "-255",
            "option_d": "-256",
            "correct_option": "B",
            "explanation": "The most negative number is 1000 0000, which evaluates to -2^7 = -128.",
            "past_paper_ref": "PU Annual 2019",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Which code uses 7 bits to encode 128 characters including control codes and alphanumeric symbols?",
            "option_a": "BCD 8421",
            "option_b": "Standard ASCII",
            "option_c": "EBCDIC",
            "option_d": "Gray Code",
            "correct_option": "B",
            "explanation": "Standard ASCII (American Standard Code for Information Interchange) uses 7 bits, representing 2^7 = 128 characters.",
            "past_paper_ref": "FAST Annual 2019",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Perform the binary subtraction 1010_2 - 0101_2 directly:",
            "option_a": "0101_2",
            "option_b": "0011_2",
            "option_c": "0110_2",
            "option_d": "1111_2",
            "correct_option": "A",
            "explanation": "10 - 5 = 5 in decimal, which is 0101_2 in binary.",
            "past_paper_ref": "PU Annual 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "How many nibbles are present in a 32-bit computer word?",
            "option_a": "4 nibbles",
            "option_b": "8 nibbles",
            "option_c": "16 nibbles",
            "option_d": "2 nibbles",
            "correct_option": "B",
            "explanation": "One nibble is 4 bits. 32 bits / 4 bits = 8 nibbles (corresponding to 8 hexadecimal digits).",
            "past_paper_ref": "NUST NET 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the 1's complement of binary 10101100?",
            "option_a": "01010011",
            "option_b": "01010100",
            "option_c": "10101101",
            "option_d": "11111111",
            "correct_option": "A",
            "explanation": "Invert every bit: 1->0, 0->1. 10101100 becomes 01010011.",
            "past_paper_ref": "PU Annual 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Which single parity check code will FAIL to detect an error?",
            "option_a": "A single bit flip",
            "option_b": "Three bit flips",
            "option_c": "Two bit flips (even number of bit errors)",
            "option_d": "Five bit flips",
            "correct_option": "C",
            "explanation": "Parity checks detect only odd numbers of bit errors. An even number of errors cancels parity change, going undetected.",
            "past_paper_ref": "FAST Midterm 2023",
            "difficulty": "Medium",
            "is_high_yield": True
        }
    ]
}

# -------------------------------------------------------------
# UNIT 2: Boolean Algebra, Logic Gates & Canonical Forms
# -------------------------------------------------------------
UNIT_2 = {
    "unit_number": 2,
    "title": "Boolean Algebra, Logic Gates & Canonical Forms",
    "estimated_read_time": "45 mins",
    "exam_frequency_tag": "Repeated 8x in PU & NUST Exams",
    "is_high_yield": True,
    "is_free_preview": False,
    "notes_markdown": """# Unit 2: Boolean Algebra, Logic Gates & Canonical Forms

## 1. Mathematical Postulates of Huntington & Boolean Theorems
Boolean algebra is an algebraic structure defined over a set of elements $B = \\{0, 1\\}$, together with two binary operators ($+$ for logical OR, $\\cdot$ for logical AND) and one unary operator ($'$ or $\\overline{X}$ for logical NOT). In 1904, E.V. Huntington established the mathematical postulates that formalize switching algebra:

### Huntington's Axiomatic Postulates
1. **Closure**: For every $x, y \\in B$: $x + y \\in B$ and $x \\cdot y \\in B$.
2. **Identity Elements**:
   - $x + 0 = x$ ($0$ is the additive/OR identity element).
   - $x \\cdot 1 = x$ ($1$ is the multiplicative/AND identity element).
3. **Commutativity**:
   - $x + y = y + x$
   - $x \\cdot y = y \\cdot x$
4. **Distributivity**:
   - $x \\cdot (y + z) = (x \\cdot y) + (x \\cdot z)$ (AND distributes over OR).
   - **$x + (y \\cdot z) = (x + y) \\cdot (x + z)$** (OR distributes over AND; unique to Boolean algebra!).
5. **Complementarity**:
   - $x + \\overline{x} = 1$
   - $x \\cdot \\overline{x} = 0$

### Fundamental Theorems of Boolean Algebra
* **Idempotence**: $x + x = x$ and $x \\cdot x = x$.
* **Null Elements (Dominance)**: $x + 1 = 1$ and $x \\cdot 0 = 0$.
* **Involution (Double Negation)**: $\\overline{\\overline{x}} = x$.
* **Associativity**: $x + (y + z) = (x + y) + z$ and $x \\cdot (y \\cdot z) = (x \\cdot y) \\cdot z$.
* **Absorption Theorems**:
  - $x + x \\cdot y = x$
  - $x \\cdot (x + y) = x$
  - $x + \\overline{x} \\cdot y = x + y$
  - $\\overline{x} + x \\cdot y = \\overline{x} + y$
* **The Principle of Duality**: Any true Boolean identity remains valid if OR ($+$) and AND ($\\cdot$) operators are interchanged, and identity elements $0$ and $1$ are interchanged, leaving variable literals unchanged.

### De Morgan's Laws
De Morgan's theorems provide the mathematical foundation for converting between AND-OR and NAND-NOR logic:
1. **First Theorem (NOR Equivalence)**:
   $$\\overline{A + B} = \\overline{A} \\cdot \\overline{B}$$
   *The complement of a sum is equal to the product of the individual complements*.
2. **Second Theorem (NAND Equivalence)**:
   $$\\overline{A \\cdot B} = \\overline{A} + \\overline{B}$$
   *The complement of a product is equal to the sum of the individual complements*.

---

## 2. Universal Logic Gates (NAND & NOR Implementation)
A logic gate family is termed **Universal** if any arbitrary Boolean switching function can be synthesized exclusively using that gate type alone, without requiring any other gate families. Both **NAND** and **NOR** are universal gates.

```
Universal Gate Syntheses
├── Inverter (NOT): Tie inputs together: NOT(A) = A NAND A = A NOR A
├── AND Gate:
│   ├── NAND Implementation: Invert NAND output: (A NAND B) NAND (A NAND B)
│   └── NOR Implementation: Invert inputs via De Morgan: (A NOR A) NOR (B NOR B)
└── OR Gate:
    ├── NAND Implementation: Invert inputs: (A NAND A) NAND (B NAND B)
    └── NOR Implementation: Invert NOR output: (A NOR B) NOR (A NOR B)
```

| Gate | Graphic Symbol | Boolean Equation | Truth Table ($A, B \\rightarrow Y$) | Universal Realization |
| :--- | :--- | :--- | :--- | :--- |
| **AND** | Standard D-shape | $Y = A \\cdot B$ | $00\\rightarrow 0, 01\\rightarrow 0, 10\\rightarrow 0, 11\\rightarrow 1$ | 2 NANDs or 3 NORs |
| **OR** | Curved shield shape | $Y = A + B$ | $00\\rightarrow 0, 01\\rightarrow 1, 10\\rightarrow 1, 11\\rightarrow 1$ | 3 NANDs or 2 NORs |
| **NOT** | Triangle with bubble | $Y = \\overline{A}$ | $0\\rightarrow 1, 1\\rightarrow 0$ | 1 NAND or 1 NOR |
| **NAND** | AND with inversion bubble | $Y = \\overline{A \\cdot B}$ | $00\\rightarrow 1, 01\\rightarrow 1, 10\\rightarrow 1, 11\\rightarrow 0$ | Native |
| **NOR** | OR with inversion bubble | $Y = \\overline{A + B}$ | $00\\rightarrow 1, 01\\rightarrow 0, 10\\rightarrow 0, 11\\rightarrow 0$ | Native |
| **XOR** | Double-curved inputs | $Y = A \\oplus B = A\\overline{B} + \\overline{A}B$ | $00\\rightarrow 0, 01\\rightarrow 1, 10\\rightarrow 1, 11\\rightarrow 0$ | 4 NANDs or 5 NORs |
| **XNOR** | XOR with inversion bubble | $Y = \\overline{A \\oplus B} = AB + \\overline{A}\\overline{B}$ | $00\\rightarrow 1, 01\\rightarrow 0, 10\\rightarrow 0, 11\\rightarrow 1$ | 5 NANDs or 4 NORs |

---

## 3. Canonical & Standard Forms (Minterms & Maxterms)
Any Boolean switching function of $n$ variables can be expressed uniquely in two complementary canonical forms:

### Minterms & Sum-of-Products (SOP)
* A **Minterm ($m_i$)** is a product (AND term) containing all $n$ literals in either primed or unprimed form, evaluating to $1$ for exactly one row of the truth table. Unprimed literals represent 1s; primed literals represent 0s.
* **Canonical Sum-of-Products (SOP)**: The logical OR of all minterms for which the function outputs $1$:
  $$F(A, B, C) = \\sum m(1, 4, 6, 7) = \\overline{A}\\overline{B}C + A\\overline{B}\\overline{C} + AB\\overline{C} + ABC$$

### Maxterms & Product-of-Sums (POS)
* A **Maxterm ($M_i$)** is a sum (OR term) containing all $n$ literals in either primed or unprimed form, evaluating to $0$ for exactly one row of the truth table. Unprimed literals represent 0s; primed literals represent 1s.
* **Canonical Product-of-Sums (POS)**: The logical AND of all maxterms for which the function outputs $0$:
  $$F(A, B, C) = \\prod M(0, 2, 3, 5) = (A + B + C)(A + \\overline{B} + C)(A + \\overline{B} + \\overline{C})(\\overline{A} + B + \\overline{C})$$

### Fundamental Relationship Between Minterms and Maxterms
For any Boolean function $F$:
1. $m_i = \\overline{M_i}$ and $M_i = \\overline{m_i}$ (De Morgan duality).
2. If $F = \\sum m(\\text{list})$, then $F = \\prod M(\\text{complementary list})$.
3. The complement function $\\overline{F} = \\sum m(\\text{indices where } F=0) = \\prod M(\\text{indices where } F=1)$.
""",
    "past_papers_markdown": """# Solved Past Papers: Boolean Algebra & Logic Gates (PU / NUST / FAST)

### [Question 1] Punjab University (PU) Annual Examination — 10 Marks
**Q: (a) State and prove De Morgan's Theorems algebraically and using truth tables. (b) Express the function $F(A, B, C) = AB + \\overline{A}C$ in Canonical Sum of Minterms ($\\sum m$) and Canonical Product of Maxterms ($\\prod M$).**

#### Model Answer:
* **(a) De Morgan's Theorems & Proofs (5 Marks)**:
  - *Theorem 1*: $\\overline{x + y} = \\overline{x} \\cdot \\overline{y}$
  - *Theorem 2*: $\\overline{x \\cdot y} = \\overline{x} + \\overline{y}$
  - *Algebraic Proof of Theorem 1*:
    - According to Huntington's postulates, for $P$ to be the complement of $Q$, two conditions must hold:
      1. $Q + P = 1$
      2. $Q \\cdot P = 0$
    - Let $Q = (x + y)$ and $P = \\overline{x} \\cdot \\overline{y}$.
    - Test 1: $(x + y) + (\\overline{x} \\cdot \\overline{y}) = [(x + y) + \\overline{x}] \\cdot [(x + y) + \\overline{y}] = [(x + \\overline{x}) + y] \\cdot [x + (y + \\overline{y})] = [1 + y] \\cdot [x + 1] = 1 \\cdot 1 = \\mathbf{1}$.
    - Test 2: $(x + y) \\cdot (\\overline{x} \\cdot \\overline{y}) = (x \\cdot \\overline{x} \\cdot \\overline{y}) + (y \\cdot \\overline{x} \\cdot \\overline{y}) = (0 \\cdot \\overline{y}) + (0 \\cdot \\overline{x}) = 0 + 0 = \\mathbf{0}$.
    - Since both conditions are satisfied, $\\overline{x + y} = \\overline{x} \\cdot \\overline{y}$.
  - *Truth Table Verification*:
    ```
    x  y | x+y | ~(x+y) | ~x  ~y | ~x . ~y
    0  0 |  0  |   1    |  1   1 |    1     (Matches!)
    0  1 |  1  |   0    |  1   0 |    0     (Matches!)
    1  0 |  1  |   0    |  0   1 |    0     (Matches!)
    1  1 |  1  |   0    |  0   0 |    0     (Matches!)
    ```

* **(b) Conversion to Canonical Forms (5 Marks)**:
  - Function: $F(A, B, C) = AB + \\overline{A}C$.
  - *Step 1: Expand term $AB$ (missing literal $C$)*:
    - $AB = AB(C + \\overline{C}) = ABC + AB\\overline{C}$ (minterms $m_7, m_6$).
  - *Step 2: Expand term $\\overline{A}C$ (missing literal $B$)*:
    - $\\overline{A}C = \\overline{A}C(B + \\overline{B}) = \\overline{A}BC + \\overline{A}\\overline{B}C$ (minterms $m_3, m_1$).
  - *Step 3: Combine and eliminate duplicates*:
    - $F = \\overline{A}\\overline{B}C + \\overline{A}BC + AB\\overline{C} + ABC$.
    - **Canonical SOP**: **$F(A, B, C) = \\sum m(1, 3, 6, 7)$**.
  - *Step 4: Find Canonical POS*:
    - The maxterm indices correspond to the missing minterm indices: $\\{0, 2, 4, 5\\}$.
    - **Canonical POS**: **$F(A, B, C) = \\prod M(0, 2, 4, 5)$**.
    - Fully expanded: $(A + B + C)(A + \\overline{B} + C)(\\overline{A} + B + C)(\\overline{A} + B + \\overline{C})$.

---

### [Question 2] NUST Semester Examination — 10 Marks
**Q: Prove that the NAND gate is a Universal Logic Gate. Implement: (a) NOT, (b) AND, (c) OR, (d) NOR, and (e) XOR logic functions using 2-input NAND gates only. State the minimum gate count for each.**

#### Model Answer:
* **Proof of Universality**:
  - Any Boolean expression can be formulated using the fundamental set {AND, OR, NOT}.
  - If a gate family can synthesize NOT, AND, and OR, it is universal.
* **1. NOT Gate (1 NAND Gate)**:
  - Tie both inputs together: $Y = \\overline{A \\cdot A} = \\overline{A}$.
* **2. AND Gate (2 NAND Gates)**:
  - Feed output of first NAND into a second NAND wired as an inverter:
    - Gate 1: $X = \\overline{A \\cdot B}$
    - Gate 2: $Y = \\overline{X \\cdot X} = \\overline{\\overline{A \\cdot B}} = A \\cdot B$.
* **3. OR Gate (3 NAND Gates)**:
  - By De Morgan's Law: $A + B = \\overline{\\overline{A} \\cdot \\overline{B}}$.
    - Gate 1: $\\overline{A} = \\overline{A \\cdot A}$
    - Gate 2: $\\overline{B} = \\overline{B \\cdot B}$
    - Gate 3: $Y = \\overline{\\overline{A} \\cdot \\overline{B}} = A + B$.
* **4. NOR Gate (4 NAND Gates)**:
  - Take the 3-NAND OR gate output and invert it using a 4th NAND:
    - $Y = \\overline{A + B}$.
* **5. Exclusive-OR (XOR) Gate (4 NAND Gates Minimum)**:
  - Boolean function: $A \\oplus B = A\\overline{B} + \\overline{A}B = A(\\overline{AB}) + B(\\overline{AB})$.
    - Gate 1: $N_1 = \\overline{A \\cdot B}$
    - Gate 2: $N_2 = \\overline{A \\cdot N_1} = \\overline{A \\cdot \\overline{AB}}$
    - Gate 3: $N_3 = \\overline{B \\cdot N_1} = \\overline{B \\cdot \\overline{AB}}$
    - Gate 4: $Y = \\overline{N_2 \\cdot N_3} = A\\overline{B} + \\overline{A}B = A \\oplus B$.
  - Minimum gate count is **4 NAND gates**.

---

### [Question 3] FAST-NUCES Annual Examination — 10 Marks
**Q: (a) State the Principle of Duality. Find the dual of the Boolean expression: $AB + \\overline{A}(B + C) + 0$. (b) Simplify the expression $Y = A\\overline{B}C + \\overline{A}\\overline{B}C + ABC + AB\\overline{C}$ algebraically using Boolean postulates.**

#### Model Answer:
1. **(a) Principle of Duality & Execution (4 Marks)**:
   - *Definition*: In any Boolean algebraic identity, replacing all AND ($\\cdot$) operations with OR ($+$), all OR operations with AND, and all identity elements $0$ with $1$ (and $1$ with $0$) yields another equally valid Boolean relation. Variable complements are left untouched.
   - *Expression*: $E = AB + \\overline{A}(B + C) + 0$.
   - *Dual Expression ($E^*$)*:
     - Change outer ORs to ANDs: $(A + B) \\cdot [\\overline{A} + (B \\cdot C)] \\cdot 1$.
     - Result: **$(A + B)(\\overline{A} + BC)$**.
2. **(b) Algebraic Simplification (6 Marks)**:
   - Expression: $Y = A\\overline{B}C + \\overline{A}\\overline{B}C + ABC + AB\\overline{C}$.
   - Group terms 1 and 2:
     - $A\\overline{B}C + \\overline{A}\\overline{B}C = \\overline{B}C(A + \\overline{A}) = \\overline{B}C(1) = \\mathbf{\\overline{B}C}$.
   - Group terms 3 and 4:
     - $ABC + AB\\overline{C} = AB(C + \\overline{C}) = AB(1) = \\mathbf{AB}$.
   - We now have: $Y = \\overline{B}C + AB$.
   - Notice: this is the minimal two-level SOP form!
   - Alternative grouping to verify:
     - Terms 1 and 3: $A\\overline{B}C + ABC = AC(\\overline{B} + B) = AC$.
     - Then $Y = AC + AB$.
     - Factored: $A(B + C)$ or $\\overline{B}C + AB$. Both are minimal representations.

---

### [Question 4] Punjab University (PU) Midterm Examination — 10 Marks
**Q: Differentiate between Positive Logic and Negative Logic systems. Show how an active-high AND gate operates as an active-low OR gate under negative logic polarity.**

#### Model Answer:
* **Positive vs. Negative Logic Systems (5 Marks)**:
  - In physical electronic hardware, binary symbols $0$ and $1$ are mapped to physical voltage levels (e.g., $V_L = 0\\text{ V}$ and $V_H = 5\\text{ V}$ in TTL logic):
    - *Positive Logic Convention*: The higher voltage level ($V_H$) represents logical $1$, and the lower voltage level ($V_L$) represents logical $0$.
      - $V_H = 1, \\quad V_L = 0$.
    - *Negative Logic Convention*: The lower voltage level ($V_L$) represents logical $1$, and the higher voltage level ($V_H$) represents logical $0$.
      - $V_L = 1, \\quad V_H = 0$.
* **Transformation of Physical Gate Polarity (5 Marks)**:
  - Consider a physical electronic gate with electrical transfer characteristics:
    ```
    Input V1   Input V2   Output V_out
       L          L            L
       L          H            L
       H          L            L
       H          H            H
    ```
  - *Evaluation under Positive Logic ($H=1, L=0$)*:
    ```
    A   B   Y
    0   0   0
    0   1   0
    1   0   0
    1   1   1
    ```
    - Output is $1$ only if both inputs are $1$. Operates as an **AND Gate**.
  - *Evaluation under Negative Logic ($L=1, H=0$)*:
    ```
    A   B   Y
    1   1   1
    1   0   1
    0   1   1
    0   0   0
    ```
    - Output is $1$ if either input is $1$. Operates as an **OR Gate**!
  - *Conclusion*: A positive logic AND gate is physically and mathematically equivalent to a negative logic OR gate.

---

### [Question 5] NUST NET Examination — 10 Marks
**Q: Write short notes on: (a) Exclusive-OR (XOR) and Exclusive-NOR (XNOR) properties and their application in Parity Trees, (b) Standard forms versus Canonical forms in Boolean expressions.**

#### Model Answer:
* **(a) XOR / XNOR Properties & Parity Circuits (5 Marks)**:
  - *Boolean Functions*:
    - XOR: $A \\oplus B = A\\overline{B} + \\overline{A}B$ (Odd-parity detector).
    - XNOR: $\\overline{A \\oplus B} = AB + \\overline{A}\\overline{B}$ (Equivalence detector / Even-parity detector).
  - *Key Identities*:
    1. $A \\oplus 0 = A$ (Buffer).
    2. $A \\oplus 1 = \\overline{A}$ (Controlled Inverter).
    3. $A \\oplus A = 0$ and $A \\oplus \\overline{A} = 1$.
    4. Commutative and Associative: $(A \\oplus B) \\oplus C = A \\oplus (B \\oplus C)$.
  - *Parity Tree Application*:
    - An $n$-input XOR tree outputs $1$ if and only if an **ODD number of inputs are 1**.
    - Cascading XOR gates generates even parity bits and detects transmission bit errors.
* **(b) Standard Forms vs. Canonical Forms (5 Marks)**:
  - *Canonical Form*: A Boolean expression where **every individual term contains every single system variable** in either primed or unprimed form (e.g., $F(A,B,C) = A\\overline{B}C + \\overline{A}BC$).
    - Direct mapping to truth table rows.
    - Highly redundant; requires excessive hardware if implemented directly.
  - *Standard Form*: A Boolean expression where terms may contain any subset of the variables ($1, 2, \\dots, n$) (e.g., $F = AB + C$).
    - Obtained after algebraic or K-Map minimization.
    - Yields minimal gate count, fewest inputs, and shortest propagation delay in physical two-level gate circuits.
""",
    "cheat_sheet_markdown": """# High-Yield Engineering Cheat Sheet: Boolean Algebra & Logic Gates

### Essential Boolean Identities & Dualities
* **Distributive Law**: $A + (B \\cdot C) = (A + B) \\cdot (A + C)$ (Essential for POS factoring).
* **Absorption Rules**:
  - $A + AB = A$
  - $A + \\overline{A}B = A + B$
  - $\\overline{A} + AB = \\overline{A} + B$
* **De Morgan's Laws**: $\\overline{A + B} = \\overline{A} \\cdot \\overline{B}$ and $\\overline{A \\cdot B} = \\overline{A} + \\overline{B}$.
* **Minterm ($m_i$) vs. Maxterm ($M_i$)**: $m_i = \\overline{M_i}$. $\\sum m(x) = \\prod M(\\text{complement})$.
* **Universal Gate Synthesis Minimum Counts**:
  - NOT: 1 NAND or 1 NOR.
  - AND: 2 NANDs or 3 NORs.
  - OR: 3 NANDs or 2 NORs.
  - **XOR**: **4 NANDs** or **5 NORs**.
  - **XNOR**: **5 NANDs** or **4 NORs**.
* **XOR Controlled Inversion**: $A \\oplus 0 = A$ (pass), $A \\oplus 1 = \\overline{A}$ (invert).
""",
    "flashcards": [
        {"q": "What is the dual of the Boolean expression A + B·C = 1?", "a": "A · (B + C) = 0 (interchange OR with AND, and 1 with 0)."},
        {"q": "How does the second distributive law of Boolean algebra differ from standard elementary algebra?", "a": "In Boolean algebra, OR distributes over AND: A + (B · C) = (A + B) · (A + C)."},
        {"q": "What is the minimum number of 2-input NAND gates required to implement an Exclusive-OR (XOR) gate?", "a": "4 NAND gates."},
        {"q": "What is the minimum number of 2-input NOR gates required to implement an Exclusive-OR (XOR) gate?", "a": "5 NOR gates."},
        {"q": "What is the relationship between Minterm m_3 and Maxterm M_3 for a 3-variable system?", "a": "m_3 = NOT(M_3) (De Morgan complement)."},
        {"q": "What does a bubble on the input of an OR gate represent?", "a": "Active-low input (by De Morgan's law, a Negative-OR gate is logically equivalent to a NAND gate)."},
        {"q": "What is the result of simplifying A + A'B?", "a": "A + B (Rule of elimination / absorption)."},
        {"q": "If a function F(A,B,C) = ∑ m(0, 2, 5, 7), what is its Canonical POS representation?", "a": "F(A,B,C) = ∏ M(1, 3, 4, 6)."},
        {"q": "What logic function is produced by an XOR gate when one of its inputs is tied to logic 1?", "a": "A NOT gate / Inverter (A ⊕ 1 = NOT A)."},
        {"q": "Under negative logic, what logic function is performed by an active-high AND gate?", "a": "An OR gate."}
    ],
    "mcqs": [
        {
            "stem": "According to Boolean algebra, the expression A + A'B simplifies algebraically to:",
            "option_a": "A",
            "option_b": "A + B",
            "option_c": "AB",
            "option_d": "B",
            "correct_option": "B",
            "explanation": "A + A'B = (A + A')(A + B) by distributivity of OR over AND. Since (A + A') = 1, 1 · (A + B) = A + B.",
            "past_paper_ref": "PU Annual 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the minimum number of 2-input NAND gates required to synthesize an Exclusive-OR (XOR) logic gate?",
            "option_a": "3",
            "option_b": "4",
            "option_c": "5",
            "option_d": "6",
            "correct_option": "B",
            "explanation": "An XOR function A ⊕ B can be constructed using exactly 4 two-input NAND gates by factoring as A(AB)' + B(AB)'.",
            "past_paper_ref": "FAST Midterm 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "By De Morgan's Law, the logical complement of the expression (A + B'·C)' is:",
            "option_a": "A + B'C",
            "option_b": "A'(B + C')",
            "option_c": "A'(B' + C)",
            "option_d": "AB'C",
            "correct_option": "A",
            "explanation": "The complement of a complement ((Expression)')' is the original expression itself: A + B'C (Law of Involution).",
            "past_paper_ref": "NUST NET 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "If a 3-variable Boolean function is given by F(A, B, C) = ∑ m(1, 4, 5, 6), what is its Canonical Product of Maxterms?",
            "option_a": "∏ M(0, 2, 3, 7)",
            "option_b": "∏ M(1, 4, 5, 6)",
            "option_c": "∏ M(0, 1, 2, 3)",
            "option_d": "∑ M(0, 2, 3, 7)",
            "correct_option": "A",
            "explanation": "The maxterm representation includes all remaining index values not present in the minterm list: {0, 2, 3, 7}.",
            "past_paper_ref": "PU Annual 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "An AND gate followed by an inversion bubble is logically equivalent to which gate configuration by De Morgan's theorem?",
            "option_a": "OR gate with inverted inputs (Negative-OR)",
            "option_b": "AND gate with inverted inputs (Negative-AND)",
            "option_c": "Standard NOR gate",
            "option_d": "XOR gate",
            "correct_option": "A",
            "explanation": "(A · B)' = A' + B'. A NAND gate is logically identical to an OR gate with active-low inverted inputs (Negative-OR).",
            "past_paper_ref": "FAST Annual 2021",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "What is the dual of the Boolean equation A · (B + C) = AB + AC?",
            "option_a": "A + (B · C) = (A + B) · (A + C)",
            "option_b": "A' · (B' + C') = A'B' + A'C'",
            "option_c": "A + B + C = ABC",
            "option_d": "(A · B) + C = A + BC",
            "correct_option": "A",
            "explanation": "To obtain the dual, swap · and + operators: A · (B + C) becomes A + (B · C), and AB + AC becomes (A + B) · (A + C).",
            "past_paper_ref": "PU Annual 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "The Exclusive-NOR (XNOR) gate outputs a logic 1 when:",
            "option_a": "Its inputs are unequal (one is 1, the other is 0)",
            "option_b": "Its inputs are equal (both are 0, or both are 1)",
            "option_c": "Both inputs are 0 only",
            "option_d": "Both inputs are 1 only",
            "correct_option": "B",
            "explanation": "XNOR is an equivalence detector: Y = AB + A'B'. It outputs 1 if and only if both inputs are identical.",
            "past_paper_ref": "NUST NET 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the minimum number of 2-input NOR gates needed to build a 2-input AND gate?",
            "option_a": "1",
            "option_b": "2",
            "option_c": "3",
            "option_d": "4",
            "correct_option": "C",
            "explanation": "A · B = (A' + B')'. Invert A (1 NOR), invert B (1 NOR), then feed into a 3rd NOR: total = 3 NOR gates.",
            "past_paper_ref": "FAST Midterm 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Which property states that x · x = x and x + x = x in Boolean algebra?",
            "option_a": "Distributive Law",
            "option_b": "Idempotent Law",
            "option_c": "Involution Law",
            "option_d": "Absorption Law",
            "correct_option": "B",
            "explanation": "The Idempotent law states that combining a variable with itself via AND or OR leaves the variable unchanged.",
            "past_paper_ref": "PU Annual 2019",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Simplify the Boolean expression Y = A'BC + AB'C + ABC + A'B'C:",
            "option_a": "A",
            "option_b": "B",
            "option_c": "C",
            "option_d": "AB",
            "correct_option": "C",
            "explanation": "Factor C out of all terms: C(A'B + AB' + AB + A'B') = C[(A+A')(B+B')] = C[1 · 1] = C.",
            "past_paper_ref": "NUST NET 2021",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "A Minterm is mathematically defined as:",
            "option_a": "A sum term containing all variables in primed or unprimed form",
            "option_b": "A product term containing all system variables in primed or unprimed form that evaluates to 1 for exactly one input combination",
            "option_c": "Any simplified product term",
            "option_d": "A product of two numbers",
            "correct_option": "B",
            "explanation": "A minterm is a full-width product term representing exactly one row of the truth table where output is 1.",
            "past_paper_ref": "PU Annual 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the result of A ⊕ A ⊕ A for any Boolean variable A?",
            "option_a": "0",
            "option_b": "1",
            "option_c": "A",
            "option_d": "A'",
            "correct_option": "C",
            "explanation": "A ⊕ A = 0. Then 0 ⊕ A = A. Thus, an odd number of identical variables XORed together evaluates to A.",
            "past_paper_ref": "FAST Annual 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In positive logic, an active-high NOR gate functions under negative logic conventions as a(n):",
            "option_a": "NAND gate",
            "option_b": "AND gate",
            "option_c": "Negative-NAND (AND with inverted inputs)",
            "option_d": "XOR gate",
            "correct_option": "A",
            "explanation": "By duality, swapping voltage polarities transforms a NOR gate into a NAND gate.",
            "past_paper_ref": "PU Annual 2022",
            "difficulty": "Hard",
            "is_high_yield": True
        },
        {
            "stem": "How many minterms exist for a Boolean function with n = 4 input variables?",
            "option_a": "8",
            "option_b": "16",
            "option_c": "32",
            "option_d": "64",
            "correct_option": "B",
            "explanation": "An n-variable function has 2^n possible minterms. For n=4, 2^4 = 16 minterms (m0 to m15).",
            "past_paper_ref": "NUST NET 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Which of the following identities represents the Consensus Theorem?",
            "option_a": "AB + A'C + BC = AB + A'C",
            "option_b": "A + AB = A",
            "option_c": "(A + B)' = A'B'",
            "option_d": "A + A' = 1",
            "correct_option": "A",
            "explanation": "The consensus theorem eliminates the redundant term BC where B is associated with A and C with A'.",
            "past_paper_ref": "PU Annual 2023",
            "difficulty": "Hard",
            "is_high_yield": True
        },
        {
            "stem": "What is the minimal number of 2-input NOR gates required to build an inverter (NOT gate)?",
            "option_a": "1",
            "option_b": "2",
            "option_c": "3",
            "option_d": "4",
            "correct_option": "A",
            "explanation": "Tying both inputs of a NOR gate together produces (A + A)' = A', creating an inverter with 1 gate.",
            "past_paper_ref": "FAST Midterm 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Simplify the Boolean product term A · 0 · B:",
            "option_a": "A",
            "option_b": "B",
            "option_c": "0",
            "option_d": "1",
            "correct_option": "C",
            "explanation": "By the dominance (null) rule of AND, anything ANDed with 0 evaluates to 0.",
            "past_paper_ref": "PU Annual 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "The expression (A + B)(A + C) expands by distributivity to:",
            "option_a": "A + BC",
            "option_b": "AB + C",
            "option_c": "AC + B",
            "option_d": "A + B + C",
            "correct_option": "A",
            "explanation": "(A + B)(A + C) = AA + AC + AB + BC = A(1 + C + B) + BC = A(1) + BC = A + BC.",
            "past_paper_ref": "NUST NET 2020",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Which logic gate can be configured as a non-inverting buffer or an inverter using a single control bit?",
            "option_a": "NAND gate",
            "option_b": "XOR gate",
            "option_c": "AND gate",
            "option_d": "OR gate",
            "correct_option": "B",
            "explanation": "XOR acts as a controlled inverter: A ⊕ 0 = A (buffer), and A ⊕ 1 = A' (inverter).",
            "past_paper_ref": "PU Annual 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is Minterm m_5 for a 3-variable system (A, B, C)?",
            "option_a": "A'B C'",
            "option_b": "A B' C",
            "option_c": "A B C'",
            "option_d": "A'B'C",
            "correct_option": "B",
            "explanation": "5 in binary is 101_2. Thus, A is unprimed, B is primed, C is unprimed: A B' C.",
            "past_paper_ref": "FAST Annual 2019",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is Maxterm M_5 for a 3-variable system (A, B, C)?",
            "option_a": "A + B' + C",
            "option_b": "A' + B + C'",
            "option_c": "A + B + C",
            "option_d": "A' + B' + C'",
            "correct_option": "B",
            "explanation": "5 is 101_2. In maxterms, 1s are primed and 0s are unprimed: A' + B + C'.",
            "past_paper_ref": "PU Annual 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "What is the output of an XNOR gate if its two inputs are A and A'?",
            "option_a": "1",
            "option_b": "0",
            "option_c": "A",
            "option_d": "A'",
            "correct_option": "B",
            "explanation": "A ⊕ A' = 1. Therefore, XNOR (the complement) evaluates to NOT(1) = 0.",
            "past_paper_ref": "NUST NET 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Which logic gate family was historically dominant in standard bipolar transistor circuits due to high speed and low cost?",
            "option_a": "TTL (Transistor-Transistor Logic)",
            "option_b": "CMOS",
            "option_c": "ECL",
            "option_d": "RTL",
            "correct_option": "A",
            "explanation": "7400 series TTL (Transistor-Transistor Logic) was the historic industry standard bipolar logic family.",
            "past_paper_ref": "FAST Midterm 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "The expression A(A + B) simplifies directly by absorption to:",
            "option_a": "A",
            "option_b": "B",
            "option_c": "AB",
            "option_d": "A + B",
            "correct_option": "A",
            "explanation": "A(A + B) = AA + AB = A + AB = A(1 + B) = A(1) = A.",
            "past_paper_ref": "PU Annual 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Why are two-level NAND-NAND circuit implementations preferred in CMOS VLSI over AND-OR implementations?",
            "option_a": "NAND gates use fewer transistors and exhibit faster switching propagation delays in inverting CMOS logic",
            "option_b": "NAND gates require higher operating voltages",
            "option_c": "AND gates cannot be fabricated on silicon",
            "option_d": "NAND gates completely eliminate static power consumption",
            "correct_option": "A",
            "explanation": "In CMOS technology, inverting gates (NAND, NOR) are native 4-transistor cells; an AND gate requires an extra 2-transistor inverter, increasing delay and area.",
            "past_paper_ref": "NUST NET 2023",
            "difficulty": "Hard",
            "is_high_yield": True
        }
    ]
}

# -------------------------------------------------------------
# UNIT 3: Karnaugh Maps (K-Maps) & Boolean Minimization
# -------------------------------------------------------------
UNIT_3 = {
    "unit_number": 3,
    "title": "Karnaugh Maps (K-Maps), Don't Cares & Hazard-Free Minimization",
    "estimated_read_time": "45 mins",
    "exam_frequency_tag": "Repeated 10x in PU, FAST & NUST Exams",
    "is_high_yield": True,
    "is_free_preview": False,
    "notes_markdown": """# Unit 3: Karnaugh Maps (K-Maps), Don't Cares & Hazard-Free Minimization

## 1. Geometric Foundations of Karnaugh Maps
Developed by Maurice Karnaugh in 1953, the **Karnaugh Map (K-Map)** is a modified visual truth table arranged in a multi-dimensional grid. It transforms complex algebraic minimization into a systematic geometric pattern-recognition procedure.
* **Cell Adjacency & Gray Code Coordinates**:
  - The rows and columns of a K-map are ordered using **Gray Code** (`00`, `01`, `11`, `10`).
  - Because consecutive Gray code indices differ by **exactly one bit**, any two physically adjacent cells (horizontally, vertically, or wrapping around toroidal boundaries) differ by exactly one variable literal.
  - When two adjacent cells containing $1$ are grouped, the differing literal ($X$ and $\\overline{X}$) is eliminated algebraically via the identity $AX + A\\overline{X} = A(X + \\overline{X}) = A$.

### K-Map Sizing & Symmetries
* **2-Variable Map**: $2^2 = 4$ cells ($2 \\times 2$ matrix).
* **3-Variable Map**: $2^3 = 8$ cells ($2 \\times 4$ matrix).
* **4-Variable Map**: $2^4 = 16$ cells ($4 \\times 4$ matrix).
* **5-Variable Map**: $2^5 = 32$ cells (Two overlapping $4 \\times 4$ planes for $A=0$ and $A=1$).

```
4-Variable K-Map Matrix Layout
           CD
   AB      00      01      11      10
   00   |  m0   |  m1   |  m3   |  m2   |
   01   |  m4   |  m5   |  m7   |  m6   |
   11   |  m12  |  m13  |  m15  |  m14  |
   10   |  m8   |  m9   |  m11  |  m10  |
```
*Notice the Gray code inversion between columns 2 & 3 (`01 -> 11 -> 10`) and rows 2 & 3 (`01 -> 11 -> 10`)*.

---

## 2. Grouping Rules, Implicants & Minimization Procedure
To achieve the minimal Sum-of-Products (SOP) or Product-of-Sums (POS) expression, grouping must strictly obey topological rules:
1. **Power-of-Two Rule**: Groups must contain **$2^k$ cells** (1, 2, 4, 8, 16 cells). Groups of 3, 5, or 6 cells are strictly illegal.
   - Group of 1 cell ($2^0$) eliminates $0$ variables ($n$-literal term).
   - Group of 2 cells ($2^1$) eliminates $1$ variable ($(n-1)$-literal term).
   - Group of 4 cells (quad, $2^2$) eliminates $2$ variables ($(n-2)$-literal term).
   - Group of 8 cells (octet, $2^3$) eliminates $3$ variables ($(n-3)$-literal term).
   - Group of 16 cells ($2^4$) eliminates all 4 variables ($F = 1$).
2. **Toroidal Wrap-Around Adjacency**: The top row is adjacent to the bottom row; the leftmost column is adjacent to the rightmost column. The 4 extreme corner cells ($m_0, m_2, m_8, m_{10}$) form a legal quad eliminating two variables to yield **$\\overline{B}\\,\\overline{D}$**.
3. **Maximization Rule**: Groups must be made as **large as possible** to eliminate the maximum number of variables.
4. **Minimization of Groups**: Use the minimum total count of groups to cover all 1s.

### Mathematical Definitions of Implicants
* **Implicant**: Any product term corresponding to a collection of cells where the function evaluates to $1$.
* **Prime Implicant (PI)**: A rectangular group of $2^k$ ones that cannot be combined with any adjacent group to form a larger group of $2^{k+1}$ ones.
* **Essential Prime Implicant (EPI)**: A Prime Implicant that contains **at least one '1' that is not covered by any other prime implicant**. All EPIs are mandatory in the final minimal expression.

---

## 3. Don't Care Conditions ($X$ / $d$)
In many practical digital circuits, certain input combinations **can never occur physically** (e.g., bit patterns `1010` through `1111` in BCD systems) or their output states have no operational consequence.
* In the K-map, these states are designated as **Don't Cares ($X$ or $d$)**.
* **Strategic Rule for Don't Cares**:
  1. Treat an $X$ as a **'1'** if and only if it helps expand a prime implicant into a larger power-of-two group (reducing literal count).
  2. Treat an $X$ as a **'0'** if it does not help enlarge an existing group.
  3. Never create a group composed exclusively of Don't Cares!

---

## 4. Hardware Hazards & Glitch-Free Design
In physical semiconductor implementations, logic gates have finite **propagation delays ($t_{pd}$)**. When an input variable transitions, unequal path delays can cause transient momentary pulses (glitches) on the output line:
* **Static-1 Hazard**: The output is expected to remain steadily at logic $1$, but momentarily dips to $0$ due to unequal propagation delays through an inverter and AND gate:

$$F = A\\overline{B} + BC \\quad (\\text{as } B \\text{ transitions from } 1 \\rightarrow 0 \\text{ with } A=1, C=1)$$

* **Identification on K-Map**: A static-1 hazard occurs whenever two adjacent ones in a K-map belong to **two different prime implicant groups** with no single group covering both cells.
* **Elimination**: Add an extra, functionally redundant **consensus prime implicant** bridging the boundary between the two groups. In the example above, adding the consensus term **$AC$** ($F = A\\overline{B} + BC + AC$) completely guarantees a glitch-free static-1 transition.
* **Static-0 Hazard**: The output is expected to remain at $0$, but momentarily spikes to $1$. Occurs in POS implementations.
* **Dynamic Hazard**: The output is expected to transition once ($0 \\rightarrow 1$ or $1 \\rightarrow 0$), but oscillates multiple times before settling. Occurs only in multi-level circuits with multiple paths.
""",
    "past_papers_markdown": """# Solved Past Papers: K-Maps & Minimization (PU / FAST / NUST)

### [Question 1] Punjab University (PU) Annual Examination — 10 Marks
**Q: Minimize the following 4-variable Boolean function using a Karnaugh Map: $F(A, B, C, D) = \\sum m(0, 1, 2, 4, 5, 6, 8, 9, 12, 13, 14)$. Identify all Prime Implicants, Essential Prime Implicants, and write the minimal SOP expression.**

#### Model Answer:
* **Step 1: Plotting 1s on the 4-Variable K-Map (3 Marks)**:
  ```
             CD
     AB      00      01      11      10
     00   |  1(0) |  1(1) |   0   |  1(2) |
     01   |  1(4) |  1(5) |   0   |  1(6) |
     11   | 1(12) | 1(13) |   0   | 1(14) |
     10   |  1(8) |  1(9) |   0   |   0   |
  ```
* **Step 2: Identifying Groups & Prime Implicants (4 Marks)**:
  1. *Group 1 (Octet / 8 cells)*:
     - Notice that columns $CD=00$ and $CD=01$ contain ones across all four rows ($m_0, m_1, m_4, m_5, m_{12}, m_{13}, m_8, m_9$).
     - This forms a massive **8-cell octet**!
     - In this octet, $A$ and $B$ vary completely ($00, 01, 11, 10$) and are eliminated.
     - Between $CD=00$ and $CD=01$, $D$ changes from $0$ to $1$ and is eliminated.
     - Variable $C$ remains constant at $0$.
     - Term: **$\\overline{C}$**.
  2. *Group 2 (Quad / 4 cells)*:
     - Cells $m_0, m_2, m_4, m_6$ (first two rows, columns $00$ and $10$).
     - In these cells, $A=0$ (constant). $B$ varies ($0$ and $1$) and is eliminated.
     - Between $CD=00$ and $CD=10$, $C$ varies ($0$ and $1$) and is eliminated.
     - Variable $D$ remains constant at $0$.
     - Term: **$\\overline{A}\\,\\overline{D}$**.
  3. *Group 3 (Quad / 4 cells)*:
     - Cells $m_4, m_6, m_{12}, m_{14}$ (rows $01$ and $11$, columns $00$ and $10$).
     - In these cells, $B=1$ (constant). $A$ varies and is eliminated.
     - Columns $00$ and $10$ have $D=0$ (constant).
     - Term: **$B\\overline{D}$**.
* **Step 3: Identification of Prime & Essential Prime Implicants (2 Marks)**:
  - Prime Implicants (PI): $\\{\\overline{C},\\; \\overline{A}\\overline{D},\\; B\\overline{D}\\}$.
  - Evaluation of Essentiality:
    - Minterms $m_8, m_9$ are covered *only* by $\\overline{C} \\rightarrow \\mathbf{\\overline{C}}$ is an **Essential Prime Implicant**.
    - Minterm $m_2$ is covered *only* by $\\overline{A}\\overline{D} \\rightarrow \\mathbf{\\overline{A}\\overline{D}}$ is an **Essential Prime Implicant**.
    - Minterm $m_{14}$ is covered *only* by $B\\overline{D} \\rightarrow \\mathbf{B\\overline{D}}$ is an **Essential Prime Implicant**.
* **Step 4: Minimal SOP Expression (1 Mark)**:
  $$\\mathbf{F(A, B, C, D) = \\overline{C} + \\overline{A}\\,\\overline{D} + B\\overline{D}}$$

---

### [Question 2] FAST-NUCES Midterm Examination — 10 Marks
**Q: Minimize the following function with Don't Care conditions: $F(w, x, y, z) = \\sum m(1, 3, 7, 11, 15) + d(0, 2, 5)$. (a) Find the minimal SOP expression. (b) Find the minimal POS expression using the zeros of the map.**

#### Model Answer:
* **(a) Minimal SOP with Don't Cares (5 Marks)**:
  - Plotting the 4-variable map ($w, x$ on rows, $y, z$ on columns):
    ```
               yz
       wx      00      01      11      10
       00   |  X(0) |  1(1) |  1(3) |  X(2) |
       01   |   0   |  X(5) |  1(7) |   0   |
       11   |   0   |   0   | 1(15) |   0   |
       10   |   0   |   0   | 1(11) |   0   |
    ```
  - *Group 1 (Entire Column $yz=11$)*:
    - Contains $m_3, m_7, m_{15}, m_{11}$.
    - This is a vertical **4-cell column quad**.
    - $w$ and $x$ vary completely and are eliminated.
    - Yields term: **$yz$**.
  - *Group 2 (Top Row $wx=00$)*:
    - Contains $m_1, m_3$ along with Don't Cares $X(0), X(2)$.
    - By treating both $X(0)$ and $X(2)$ as 1s, we form a **4-cell row quad** across the entire top row!
    - $y$ and $z$ vary completely.
    - Yields term: **$\\overline{w}\\,\\overline{x}$**.
  - Note: $X(5)$ is left as 0 since all 1s are already covered.
  - **Minimal SOP**: **$F(w, x, y, z) = yz + \\overline{w}\\,\\overline{x}$**.

* **(b) Minimal POS using Zeros and Don't Cares (5 Marks)**:
  - To find minimal POS, group the **zeros ($0$)** of the function:
    - $0$-cells are at $\\{4, 6, 8, 9, 10, 12, 13, 14\\}$.
    - Cells $m_{12}, m_{13}, m_8, m_9$ (rows $11$ and $10$, columns $00$ and $01$) form a quad:
      - Term for zeros: $w\\overline{y}$.
    - Cells $m_4, m_6$ combined with $m_{12}, m_{14}$ form a quad:
      - Term for zeros: $x\\overline{z}$.
    - Cell $m_4$ can also combine with $X(5), X(0)$ and $m_1$ is not zero.
    - Result for $\\overline{F}$: $\\overline{F} = w\\overline{y} + x\\overline{z} + w\\overline{z}$...
  - Applying De Morgan's on $\\overline{F}$:
    $$\\mathbf{F = (\\overline{w} + y)(\\overline{x} + z)}$$
    (Verification: $(\\overline{w} + y)(\\overline{x} + z) = \\overline{w}\\,\\overline{x} + \\overline{w}z + y\\overline{x} + yz = \\overline{w}\\,\\overline{x} + yz$).

---

### [Question 3] NUST Semester Examination — 10 Marks
**Q: (a) Explain what a Static-1 Hazard is and why it occurs physically in digital circuits. (b) For the function $F(A, B, C) = \\sum m(2, 3, 4, 5) = \\overline{A}B + A\\overline{B}$, identify the static-1 hazard on the K-map and design a hazard-free circuit.**

#### Model Answer:
* **(a) Physical Nature of Static-1 Hazard (4 Marks)**:
  - A static-1 hazard is an unwanted transient glitch where an output momentarily drops to $0$ ($1 \\rightarrow 0 \\rightarrow 1$) when an input variable transitions between two states that both have a steady-state output of $1$.
  - Caused by unequal propagation delays ($t_{pd}$) through physical inverters versus non-inverting signal paths.
* **(b) Hazard Detection & Elimination on K-Map (6 Marks)**:
  - K-Map for $F(A, B, C) = \\sum m(2, 3, 4, 5)$:
    ```
             BC
       A     00      01      11      10
       0  |   0   |   0   |  1(3) |  1(2) |
       1  |  1(4) |  1(5) |   0   |   0   |
    ```
  - Minimal SOP groups:
    - Group 1 (cells 2, 3): $\\overline{A}B$.
    - Group 2 (cells 4, 5): $A\\overline{B}$.
  - Notice: These two groups are disjoint!
  - Consider input transition from $(A, B, C) = 011$ to $101$: both $A$ and $B$ change.
  - More critically, if $F$ has adjacent 1s that change by 1 bit, e.g., $F = A\\overline{B} + BC$:
    - When $B$ transitions from $1 \\rightarrow 0$ with $A=1, C=1$:
    - The term $BC$ turns OFF immediately as $B$ drops to 0.
    - However, the inverter generating $\\overline{B}$ introduces a finite propagation delay ($\\\\Delta t$).
    - During interval $\\\\Delta t$, both $B=0$ and $\\overline{B}=0$ are perceived simultaneously by the AND gates!
    - Both AND gate outputs become $0$, and the OR gate drops to $0$, causing a spurious **negative glitch**.
  - *Hazard Elimination*:
    - Add an overlapping **consensus term** that bridges across the two prime implicants.
    - For $F = A\\overline{B} + BC$, the consensus term is **$AC$**.
    - When $A=1, C=1$, the term $AC$ remains solidly at $1$ during the entire transition of $B$, holding the OR gate output at $1$ and eliminating the hazard.

---

### [Question 4] Punjab University (PU) Annual Examination — 10 Marks
**Q: Minimize the 5-variable Boolean function using a 5-variable K-map: $F(A, B, C, D, E) = \\sum m(0, 2, 4, 6, 9, 11, 13, 15, 17, 21, 25, 27, 29, 31)$.**

#### Model Answer:
* **Structure of 5-Variable K-Map (3 Marks)**:
  - A 5-variable K-map contains $2^5 = 32$ cells, organized as two superimposed $4 \\times 4$ sub-maps:
    - Plane 1: $A=0$ (minterms 0 to 15).
    - Plane 2: $A=1$ (minterms 16 to 31).
  - Cells in the same row and column across the two planes are adjacent!
* **Plotting the Planes (3 Marks)**:
  - *Plane $A=0$*:
    - Minterms present: $0, 2, 4, 6$ (first and second rows, outer columns) and $9, 11, 13, 15$.
  - *Plane $A=1$*:
    - Minterms present: $17, 21, 25, 27, 29, 31$.
* **Forming Groups Across Planes (4 Marks)**:
  1. *Group 1 (8-cell octet across both planes)*:
     - In Plane $A=0$: minterms $9, 11, 13, 15$ ($B=1, E=1$).
     - In Plane $A=1$: minterms $25, 27, 29, 31$ ($B=1, E=1$).
     - Because these 4 cells exist identically in both planes, $A$ is eliminated!
     - In both planes, $C$ and $D$ vary completely.
     - Term: **$BE$**.
  2. *Group 2 (4-cell quad in Plane $A=0$)*:
     - Cells $0, 2, 4, 6$ (row $B=0$, columns $E=0$).
     - In this plane, $A=0, B=0, E=0$.
     - Term: **$\\overline{A}\\,\\overline{B}\\,\\overline{E}$**.
  3. *Group 3 (4-cell quad in Plane $A=1$)*:
     - Cells $17, 21, 25, 29$ (columns $D=0, E=1$).
     - In this plane, $A=1, D=0, E=1$.
     - Term: **$A\\overline{D}E$**.
* **Minimal SOP Result**:
  $$\\mathbf{F(A, B, C, D, E) = BE + \\overline{A}\\,\\overline{B}\\,\\overline{E} + A\\overline{D}E}$$

---

### [Question 5] FAST-NUCES Annual Examination — 10 Marks
**Q: Write short notes on: (a) Quine-McCluskey (Tabular) Minimization Method vs. K-Maps, (b) Don't Care conditions in BCD-to-7-Segment Decoder design.**

#### Model Answer:
* **(a) Quine-McCluskey Method vs. K-Maps (5 Marks)**:
  - *K-Map Limitations*: Highly intuitive for up to 4 variables; manageable for 5 variables; virtually impossible for $\\ge 6$ variables due to loss of human geometric visualization.
  - *Quine-McCluskey (Tabular) Method*:
    - An exact tabular algorithmic procedure that systematically pairs minterms differing by 1 bit, eliminates variables, and determines prime implicants.
    - Uses a **Prime Implicant Table** to find the minimal cover.
    - *Advantages*: Can be programmed easily in software (C++, Python) for any number of variables (e.g., in EDA synthesis tools like Synopsys or Quartus).
    - *Disadvantages*: Computationally NP-hard; execution time grows exponentially with variable count.
* **(b) Don't Cares in BCD-to-7-Segment Decoders (5 Marks)**:
  - A BCD-to-7-segment decoder takes a 4-bit BCD input ($A, B, C, D$) representing digits $0$ to $9$ and generates active-low outputs for seven LED segments ($a, b, c, d, e, f, g$).
  - Valid BCD inputs range strictly from $0000_2$ (0) to $1001_2$ (9).
  - The remaining 6 binary inputs ($1010_2$ to $1111_2$, numbers 10 to 15) are mathematically impossible under normal operation and are assigned as **Don't Cares ($X$)**.
  - Incorporating these 6 Don't Care cells into K-maps dramatically simplifies the logic expressions for segments $a$ through $g$, reducing gate count by over **$40\\%$**.
""",
    "cheat_sheet_markdown": """# High-Yield Engineering Cheat Sheet: K-Maps & Minimization

### K-Map Grouping & Minimization Rules
* **Permissible Group Sizes**: $2^k$ only ($1, 2, 4, 8, 16, 32$). Groups of 3, 5, 6 are strictly illegal.
* **Variable Elimination by Group Size**:
  - Pair ($2^1 = 2$ cells): Eliminates **1 variable**.
  - Quad ($2^2 = 4$ cells): Eliminates **2 variables**.
  - Octet ($2^3 = 8$ cells): Eliminates **3 variables**.
* **4-Corner Adjacency**: Cells $m_0, m_2, m_8, m_{10}$ in a 4-variable map form a quad: **$\\overline{B}\\,\\overline{D}$**.
* **Prime Implicants (PI)**: Maximal groupings of 1s that cannot be enlarged.
* **Essential Prime Implicants (EPI)**: PIs containing at least one '1' not covered by any other PI.
* **Static-1 Hazard Elimination**:
  - If two adjacent 1s are in different groups, add a **consensus product term** covering their overlap.
* **POS Minimization**: Group the **zeros (0s)** of the map to find $\\overline{F}$ in SOP form, then apply De Morgan's to get $F$ in POS form.
""",
    "flashcards": [
        {"q": "Why are the coordinates of Karnaugh maps labeled using Gray code instead of binary?", "a": "So that adjacent cells differ by only a single bit, enabling algebraic variable elimination via A + A' = 1."},
        {"q": "How many variables are eliminated when an 8-cell octet is grouped in a 4-variable K-map?", "a": "3 variables are eliminated, yielding a single-literal term."},
        {"q": "What term is produced by grouping the four corner cells (m0, m2, m8, m10) of a 4-variable K-map?", "a": "B'D'."},
        {"q": "What defines an Essential Prime Implicant (EPI)?", "a": "A prime implicant that covers at least one minterm (1) that is not included in any other prime implicant."},
        {"q": "How should Don't Care (X) conditions be handled during K-map minimization?", "a": "Include them as 1s only if they enlarge a group to reduce literal count; otherwise leave them as 0s."},
        {"q": "What causes a Static-1 Hazard in combinational logic?", "a": "Unequal propagation delays along parallel signal paths when an input variable transitions, causing a momentary dip to 0."},
        {"q": "How is a static-1 hazard eliminated from a combinational circuit design?", "a": "By adding a redundant consensus prime implicant covering the boundary between adjacent groups."},
        {"q": "How many cells are present in a 5-variable Karnaugh Map?", "a": "32 cells (arranged as two 16-cell sub-maps for A=0 and A=1)."},
        {"q": "Can a legal K-map group contain 6 cells?", "a": "No, groups must strictly be powers of two (1, 2, 4, 8, 16, 32)."},
        {"q": "What tabular method replaces K-maps when optimizing functions with 6 or more variables?", "a": "The Quine-McCluskey (tabular) method."}
    ],
    "mcqs": [
        {
            "stem": "In a 4-variable Karnaugh map, grouping the four extreme corner cells (m0, m2, m8, m10) yields which simplified term?",
            "option_a": "B' D'",
            "option_b": "A' C'",
            "option_c": "B' C'",
            "option_d": "A' D'",
            "correct_option": "A",
            "explanation": "Cells 0, 2, 8, 10 have B=0 and D=0 in common; A and C vary completely and are eliminated, yielding B'D'.",
            "past_paper_ref": "PU Annual 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "An 8-cell group (octet) in a 4-variable K-map eliminates how many variables from the resulting product term?",
            "option_a": "1 variable",
            "option_b": "2 variables",
            "option_c": "3 variables",
            "option_d": "4 variables",
            "correct_option": "C",
            "explanation": "Since 8 = 2^3, grouping 8 cells eliminates 3 variables, leaving a single literal.",
            "past_paper_ref": "FAST Midterm 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "A Prime Implicant that contains at least one minterm ('1') that cannot be covered by any other prime implicant is termed a(n):",
            "option_a": "Redundant implicant",
            "option_b": "Essential Prime Implicant (EPI)",
            "option_c": "Don't care implicant",
            "option_d": "Selective implicant",
            "correct_option": "B",
            "explanation": "An Essential Prime Implicant is uniquely required because it covers a 1 not included in any other prime implicant.",
            "past_paper_ref": "NUST NET 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Why are K-map rows and columns indexed in Gray code sequence (00, 01, 11, 10) rather than standard binary (00, 01, 10, 11)?",
            "option_a": "To minimize transistor count",
            "option_b": "To ensure that adjacent cells differ by exactly one bit, enabling variable elimination",
            "option_c": "To prevent arithmetic overflow",
            "option_d": "Because binary cannot represent powers of two",
            "correct_option": "B",
            "explanation": "Gray code ensures unit-distance adjacency so that adjacent cells differ by one variable, allowing A + A' = 1 reduction.",
            "past_paper_ref": "PU Annual 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "How is a Static-1 Hazard visually identified on a Karnaugh Map?",
            "option_a": "A cell containing both 0 and 1",
            "option_b": "Two adjacent 1s that are covered by two different prime implicants without an overlapping group",
            "option_c": "A group containing an odd number of cells",
            "option_d": "Isolated Don't Care cells",
            "correct_option": "B",
            "explanation": "A static-1 hazard occurs at the boundary between two adjacent 1s belonging to different prime implicants, cured by adding a consensus group.",
            "past_paper_ref": "FAST Annual 2021",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "How many cells are contained in a 5-variable Karnaugh Map?",
            "option_a": "16 cells",
            "option_b": "24 cells",
            "option_c": "32 cells",
            "option_d": "64 cells",
            "correct_option": "C",
            "explanation": "A K-map for n variables contains 2^n cells. For n=5, 2^5 = 32 cells (two 4x4 planes).",
            "past_paper_ref": "PU Annual 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the primary rule regarding Don't Care (X) conditions during K-map minimization?",
            "option_a": "All Don't Cares must be grouped together into a single group",
            "option_b": "They can be treated as 1s to enlarge groups, or as 0s if they do not help",
            "option_c": "They must always be set to logic 0",
            "option_d": "They can only be used in POS minimization",
            "correct_option": "B",
            "explanation": "Don't cares are flexible: treat as 1 to create larger power-of-two groups, or ignore as 0 to avoid extra terms.",
            "past_paper_ref": "NUST NET 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Which of the following group sizes is strictly ILLEGAL in Karnaugh map minimization?",
            "option_a": "1",
            "option_b": "4",
            "option_c": "6",
            "option_d": "8",
            "correct_option": "C",
            "explanation": "Groups must strictly be powers of two (2^k = 1, 2, 4, 8, 16, 32). A group of 6 is not a power of two.",
            "past_paper_ref": "FAST Midterm 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "To obtain the minimal Product-of-Sums (POS) expression from a K-map, one must group the:",
            "option_a": "1s of the map",
            "option_b": "0s of the map and apply De Morgan's theorem",
            "option_c": "Don't Cares only",
            "option_d": "Corner cells only",
            "correct_option": "B",
            "explanation": "Grouping 0s yields F' in SOP form. Taking the complement via De Morgan's yields F in minimal POS form.",
            "past_paper_ref": "PU Annual 2019",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "What term results from grouping cells m0 and m1 in a 3-variable map (A on rows, BC on columns)?",
            "option_a": "A' B'",
            "option_b": "A' C'",
            "option_c": "B' C'",
            "option_d": "A B'",
            "correct_option": "A",
            "explanation": "Cells 0 (000) and 1 (001) have A=0 and B=0 constant; C varies from 0 to 1 and is eliminated. Result: A'B'.",
            "past_paper_ref": "NUST NET 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Which computer-aided minimization algorithm is utilized in software synthesis tools when the variable count exceeds 6?",
            "option_a": "Karnaugh mapping",
            "option_b": "Quine-McCluskey (Tabular) method",
            "option_c": "Euler's method",
            "option_d": "Newton-Raphson method",
            "correct_option": "B",
            "explanation": "The Quine-McCluskey algorithm is fully systematic and algorithmic, making it suitable for computer automation with >6 variables.",
            "past_paper_ref": "PU Annual 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In a 4-variable K-map, what term is formed by a horizontal quad covering cells m4, m5, m7, m6?",
            "option_a": "A' B",
            "option_b": "A B'",
            "option_c": "B C",
            "option_d": "A' D",
            "correct_option": "A",
            "explanation": "Row 01 covers m4, m5, m7, m6. In this entire row, A=0 and B=1. CD varies completely. Term: A'B.",
            "past_paper_ref": "FAST Annual 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "A circuit has an output F = AB' + BC. If a static-1 hazard occurs when B transitions, what consensus term must be added?",
            "option_a": "AC",
            "option_b": "A'C",
            "option_c": "B'C'",
            "option_d": "A'B'",
            "correct_option": "A",
            "explanation": "The consensus term between AB' and BC is AC (take non-complementary literals A and C).",
            "past_paper_ref": "PU Annual 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "What is the maximum number of Prime Implicants that can be formed in a 2-variable K-map?",
            "option_a": "2",
            "option_b": "4",
            "option_c": "8",
            "option_d": "16",
            "correct_option": "B",
            "explanation": "In a checkerboard pattern (XOR), each of the 4 single cells is an isolated prime implicant (4 PIs).",
            "past_paper_ref": "NUST NET 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "In a 3-variable K-map, what cells are adjacent to cell m0 (000)?",
            "option_a": "m1, m2, and m4",
            "option_b": "m1 and m3 only",
            "option_c": "m2 and m4 only",
            "option_d": "m7 only",
            "correct_option": "A",
            "explanation": "000 is adjacent to 001 (m1), 010 (m2 via horizontal wrap), and 100 (m4 via vertical adjacency).",
            "past_paper_ref": "PU Annual 2023",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "If all 16 cells of a 4-variable K-map are filled with 1s, the minimized function evaluates to:",
            "option_a": "F = ABCD",
            "option_b": "F = 1",
            "option_c": "F = 0",
            "option_d": "F = A + B + C + D",
            "correct_option": "B",
            "explanation": "A group of 16 cells in a 4-variable map eliminates all 4 variables, yielding F = 1.",
            "past_paper_ref": "FAST Midterm 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "A dynamic hazard in a digital combinational logic circuit occurs when:",
            "option_a": "The output drops to 0 when it should stay 1",
            "option_b": "The output spikes to 1 when it should stay 0",
            "option_c": "The output undergoes multiple transitional oscillations (e.g., 0 -> 1 -> 0 -> 1) before settling",
            "option_d": "Clock jitter exceeds propagation delay",
            "correct_option": "C",
            "explanation": "Dynamic hazards occur in multi-level circuits when unequal delay paths cause multiple transient transitions before reaching final state.",
            "past_paper_ref": "PU Annual 2020",
            "difficulty": "Hard",
            "is_high_yield": True
        },
        {
            "stem": "In BCD-to-7-segment decoder design, how many input minterms are treated as Don't Care conditions?",
            "option_a": "4",
            "option_b": "6",
            "option_c": "8",
            "option_d": "10",
            "correct_option": "B",
            "explanation": "There are 16 total 4-bit combinations and 10 valid BCD digits (0-9). The remaining 6 (10-15) are Don't Cares.",
            "past_paper_ref": "NUST NET 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the simplified term for a vertical quad in column CD=11 covering rows AB=00, 01, 11, 10?",
            "option_a": "C D",
            "option_b": "C' D",
            "option_c": "C D'",
            "option_d": "A B",
            "correct_option": "A",
            "explanation": "Column 11 has C=1 and D=1 constant throughout all four rows; AB varies completely. Term: CD.",
            "past_paper_ref": "PU Annual 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Can a group in a K-map wrap around both the horizontal AND vertical borders simultaneously?",
            "option_a": "No, wrap-around is allowed in one direction only",
            "option_b": "Yes, because the K-map is topologically a continuous 2D torus (donut)",
            "option_c": "Only in 5-variable maps",
            "option_d": "Only when Don't Cares are present",
            "correct_option": "B",
            "explanation": "A K-map wraps around both left-to-right and top-to-bottom, forming a topological torus where 4 corners are mutually adjacent.",
            "past_paper_ref": "FAST Annual 2019",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "What is the consensus term between the product terms X'Y and XZ?",
            "option_a": "YZ",
            "option_b": "Y'Z",
            "option_c": "YZ'",
            "option_d": "X'Z",
            "correct_option": "A",
            "explanation": "The variable X appears unprimed in one term and primed in the other; the consensus term is the product of remaining literals: YZ.",
            "past_paper_ref": "PU Annual 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "If a prime implicant can be removed from a Boolean expression without altering the truth table, it is termed a:",
            "option_a": "Essential prime implicant",
            "option_b": "Redundant prime implicant",
            "option_c": "Minimal implicant",
            "option_d": "Universal implicant",
            "correct_option": "B",
            "explanation": "A redundant prime implicant has all of its 1s covered by other essential prime implicants and can be discarded.",
            "past_paper_ref": "NUST NET 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In a 4-variable map, cells m5 (0101) and m13 (1101) are adjacent and combine into:",
            "option_a": "B C' D",
            "option_b": "B C D",
            "option_c": "A B D",
            "option_d": "A' B D",
            "correct_option": "A",
            "explanation": "Between 0101 and 1101, A varies (0 and 1) and is eliminated; B=1, C=0, D=1 are constant. Term: B C' D.",
            "past_paper_ref": "FAST Midterm 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In Karnaugh map minimization, finding the minimum number of terms with the minimum number of literals yields a circuit with:",
            "option_a": "Minimum gate count and minimum gate input count",
            "option_b": "Maximum power dissipation",
            "option_c": "Longest propagation delay",
            "option_d": "Higher clock frequency always",
            "correct_option": "A",
            "explanation": "Fewer terms translates directly to fewer first-level gates; fewer literals translates to fewer inputs per gate.",
            "past_paper_ref": "PU Annual 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the effect of grouping two isolated 1s in a K-map that are diagonally adjacent (e.g., m0 and m5)?",
            "option_a": "Eliminates one variable",
            "option_b": "Illegal operation; diagonal cells differ by two variables and cannot be combined",
            "option_c": "Eliminates two variables",
            "option_d": "Generates a NOR gate",
            "correct_option": "B",
            "explanation": "Diagonal cells differ in 2 bit positions (e.g., 0000 vs 0101 differ in B and D) and cannot be grouped.",
            "past_paper_ref": "NUST NET 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        }
    ]
}

# -------------------------------------------------------------
# UNIT 4: Combinational Logic Design, Adders, Subtractors & Comparators
# -------------------------------------------------------------
UNIT_4 = {
    "unit_number": 4,
    "title": "Combinational Logic Design, Adders, Subtractors & Comparators",
    "estimated_read_time": "45 mins",
    "exam_frequency_tag": "Repeated 9x in PU, FAST & NUST Exams",
    "is_high_yield": True,
    "is_free_preview": False,
    "notes_markdown": """# Unit 4: Combinational Logic Design, Adders, Subtractors & Comparators

## 1. Classical Combinational Logic Design Methodology
A combinational logic circuit is an arrangement of interconnected logic gates whose output values at any given instant depend **solely and strictly upon the present combination of input values**, having no memory of past inputs (no feedback loops, no clock signals).

```
Standard Combinational Design Procedure
├── Step 1: Problem Specification & Verbal Functional Definition
├── Step 2: Identification & Labeling of n Inputs and m Outputs
├── Step 3: Construction of Complete Truth Table (2^n Rows)
├── Step 4: K-Map Minimization for Each Output Function
├── Step 5: Logic Circuit Schematic Construction
└── Step 6: Hardware Timing Verification & Fan-out Analysis
```

---

## 2. Arithmetic Adders & Subtractors
Arithmetic calculation forms the computational core of the **Arithmetic Logic Unit (ALU)** in every microarchitecture:

### 1. Half Adder (HA)
Adds two single binary bits ($A, B$) and produces a Sum ($S$) and Carry ($C$):
* **Truth Table**:
  - $0 + 0 \\rightarrow S=0, C=0$
  - $0 + 1 \\rightarrow S=1, C=0$
  - $1 + 0 \\rightarrow S=1, C=0$
  - $1 + 1 \\rightarrow S=0, C=1$
* **Boolean Equations**:
  $$\\mathbf{S = A \\oplus B = A\\overline{B} + \\overline{A}B}$$
  $$\\mathbf{C = A \\cdot B}$$
* Hardware: 1 XOR gate + 1 AND gate.

### 2. Full Adder (FA)
Adds two data bits ($A, B$) plus an incoming carry bit ($C_{in}$) from the previous lower-order stage:
* **Boolean Equations**:
  $$\\mathbf{S = A \\oplus B \\oplus C_{in}}$$
  $$\\mathbf{C_{out} = AB + BC_{in} + AC_{in} = AB + C_{in}(A \\oplus B)}$$
* **Implementation using Two Half Adders**:
  - $HA_1$: $S_1 = A \\oplus B$, $C_1 = AB$.
  - $HA_2$: $S = S_1 \\oplus C_{in} = A \\oplus B \\oplus C_{in}$, $C_2 = S_1 \\cdot C_{in} = (A \\oplus B)C_{in}$.
  - $C_{out} = C_1 + C_2 = AB + (A \\oplus B)C_{in}$.
  - Requires **2 Half Adders + 1 OR gate**.

### 3. Ripple-Carry Parallel Binary Adder
An $n$-bit parallel adder cascades $n$ Full Adders in series:
* The carry output of stage $i$ ($C_i$) is wired directly into the carry input of stage $i+1$ ($C_{in, i+1}$).
* **Critical Limitation (Carry Propagation Delay)**: The MSB sum and final carry cannot be computed until the carry ripple propagates through all $n$ full adder stages.
* Total worst-case latency:
  $$t_{\\text{ripple}} = n \\times t_{\\text{carry}}$$
  For a 64-bit adder with $t_{\\text{carry}} = 2\\text{ ns}$, latency is $128\\text{ ns}$ (severely limits maximum CPU clock frequency).

```
4-Bit Ripple Carry Adder Structure
        A3 B3        A2 B2        A1 B1        A0 B0
         │  │         │  │         │  │         │  │
         ▼  ▼         ▼  ▼         ▼  ▼         ▼  ▼
C_out ──[ FA 3 ]◄─C3─[ FA 2 ]◄─C2─[ FA 1 ]◄─C1─[ FA 0 ]◄── C_in = 0
           │            │            │            │
           ▼ S3         ▼ S2         ▼ S1         ▼ S0
```

### 4. Carry-Lookahead Adder (CLA)
The Carry-Lookahead Adder eliminates carry ripple latency by calculating all carries **in parallel** using two generated terms:
* **Carry Generate ($G_i$)**: $G_i = A_i \\cdot B_i$ (Stage $i$ generates a carry if both $A_i=1$ and $B_i=1$, independent of carry-in).
* **Carry Propagate ($P_i$)**: $P_i = A_i \\oplus B_i$ (Stage $i$ propagates an incoming carry if either $A_i=1$ or $B_i=1$).
* Recursive Carry Formulations:
  - $C_1 = G_0 + P_0 C_0$
  - $C_2 = G_1 + P_1 C_1 = G_1 + P_1 G_0 + P_1 P_0 C_0$
  - $C_3 = G_2 + P_2 G_1 + P_2 P_1 G_0 + P_2 P_1 P_0 C_0$
  - $C_4 = G_3 + P_3 G_2 + P_3 P_2 G_1 + P_3 P_2 P_1 G_0 + P_3 P_2 P_1 P_0 C_0$
* **Massive Advantage**: All carries are generated simultaneously through a **two-level AND-OR logic circuit** in constant $O(1)$ time ($\\\\sim 3 - 4\\text{ gate delays}$), independent of word width $n$.

---

## 3. Four-Bit Adder-Subtractor Circuit
By exploiting 2's complement arithmetic and XOR gates as programmable inverters, a single hardware circuit can execute both addition and subtraction controlled by a single mode control line $M$:
* Input $B_i$ is fed into one input of an XOR gate, with control signal $M$ connected to the other input:
  - When $M = 0$ (Addition Mode): $B_i \\oplus 0 = B_i$, and $C_{in} = 0$. The circuit computes $A + B$.
  - When $M = 1$ (Subtraction Mode): $B_i \\oplus 1 = \\overline{B_i}$, and $C_{in} = 1$. The circuit computes $A + \\overline{B} + 1 = \\mathbf{A - B}$!

---

## 4. Digital Magnitude Comparators (IC 7485)
A magnitude comparator compares two $n$-bit binary numbers $A = (A_{n-1} \\dots A_0)$ and $B = (B_{n-1} \\dots B_0)$ and produces three mutually exclusive outputs: $A > B$, $A = B$, and $A < B$.
* **Equality Detection ($A = B$)**:
  - Two numbers are identical if and only if every pair of corresponding bits is equal.
  - Bit equality is detected via XNOR gates: $x_i = A_i \\odot B_i = A_i B_i + \\overline{A_i}\\,\\overline{B_i}$.
  - Overall equality:
    $$\\mathbf{(A = B) = x_3 \\cdot x_2 \\cdot x_1 \\cdot x_0}$$
* **Inequality Detection ($A > B$)**:
  - Starting from the MSB, scan downward: $A$ is greater than $B$ if $A_{MSB}=1$ and $B_{MSB}=0$, or if higher bits are equal and the next bit has $A_i=1, B_i=0$:
    $$\\mathbf{(A > B) = A_3\\overline{B_3} + x_3 A_2\\overline{B_2} + x_3 x_2 A_1\\overline{B_1} + x_3 x_2 x_1 A_0\\overline{B_0}}$$
* Commercial IC: **74HC85** (4-bit magnitude comparator with cascading expansion inputs).
""",
    "past_papers_markdown": """# Solved Past Papers: Adders, Subtractors & Comparators (PU / FAST / NUST)

### [Question 1] Punjab University (PU) Annual Examination — 10 Marks
**Q: (a) Design a Full Adder using two Half Adders and an OR gate. Derive the Boolean expressions for Sum and Carry-out. (b) Explain why Carry-Lookahead Adders (CLA) are preferred over Ripple-Carry Adders in high-speed microprocessors. Derive the equations for $C_1, C_2, C_3, C_4$.**

#### Model Answer:
* **(a) Full Adder Implementation using Two Half Adders (5 Marks)**:
  - *Half Adder 1 (HA1)*: Inputs $A, B$:
    - Sum 1: $S_1 = A \\oplus B$
    - Carry 1: $C_1 = A \\cdot B$
  - *Half Adder 2 (HA2)*: Inputs $S_1, C_{in}$:
    - Final Sum: $S = S_1 \\oplus C_{in} = \\mathbf{(A \\oplus B) \\oplus C_{in}}$
    - Carry 2: $C_2 = S_1 \\cdot C_{in} = (A \\oplus B)C_{in}$
  - *Final Carry Generation*:
    - Combine $C_1$ and $C_2$ via an OR gate:
      $$C_{out} = C_1 + C_2 = AB + (A \\oplus B)C_{in}$$
    - Proof that this equals $AB + BC_{in} + AC_{in}$:
      $$AB + (A\\overline{B} + \\overline{A}B)C_{in} = AB + A\\overline{B}C_{in} + \\overline{A}BC_{in}$$
      $$= A(B + \\overline{B}C_{in}) + \\overline{A}BC_{in} = A(B + C_{in}) + \\overline{A}BC_{in} = AB + AC_{in} + \\overline{A}BC_{in}$$
      $$= AB + C_{in}(A + \\overline{A}B) = AB + C_{in}(A + B) = \\mathbf{AB + AC_{in} + BC_{in}}$$
  - Schematic utilizes: 2 XOR gates, 2 AND gates, 1 OR gate.

* **(b) Carry-Lookahead Adder (CLA) Principles & Derivations (5 Marks)**:
  - *Why CLA is Preferred*:
    - In an $n$-bit Ripple-Carry Adder, each stage must wait for the carry from the preceding stage, yielding a linear delay $t_{delay} \\propto n$.
    - A CLA generates all carries simultaneously in constant time ($O(1)$ delay $\\approx 3 - 4$ gate delays) using two-level lookahead logic.
  - *Derivations*:
    - Define Generate: $G_i = A_i B_i$
    - Define Propagate: $P_i = A_i \\oplus B_i$ (or $A_i + B_i$)
    - Full adder carry equation: $C_{i+1} = G_i + P_i C_i$.
    - Expanding sequentially:
      1. **$C_1 = G_0 + P_0 C_0$**
      2. **$C_2 = G_1 + P_1 C_1 = G_1 + P_1 (G_0 + P_0 C_0) = \\mathbf{G_1 + P_1 G_0 + P_1 P_0 C_0}$**
      3. **$C_3 = G_2 + P_2 C_2 = \\mathbf{G_2 + P_2 G_1 + P_2 P_1 G_0 + P_2 P_1 P_0 C_0}$**
      4. **$C_4 = G_3 + P_3 C_3 = \\mathbf{G_3 + P_3 G_2 + P_3 P_2 G_1 + P_3 P_2 P_1 G_0 + P_3 P_2 P_1 P_0 C_0}$**
    - Each carry $C_i$ depends strictly upon input variables $G_i, P_i$ and the primary carry-in $C_0$, implemented in a two-level AND-OR gate array.

---

### [Question 2] FAST-NUCES Midterm Examination — 10 Marks
**Q: Design a 4-bit Binary Adder-Subtractor circuit using four Full Adders and XOR gates. Explain the operation of the Mode control input $M$ for both addition ($M=0$) and subtraction ($M=1$).**

#### Model Answer:
* **Circuit Architecture (4 Marks)**:
  - The circuit consists of four Full Adders ($FA_0$ to $FA_3$) and four 2-input XOR gates.
  - Inputs: Two 4-bit numbers $A = (A_3 A_2 A_1 A_0)$ and $B = (B_3 B_2 B_1 B_0)$.
  - A mode control line $M$ is connected to:
    1. One input of every XOR gate.
    2. The primary carry-in ($C_{in}$) of the first stage $FA_0$.
  - The second input of each XOR gate receives $B_i$.
  - The output of the XOR gate ($Y_i = B_i \\oplus M$) is connected to the second data input of $FA_i$.
  - Data $A_i$ enters $FA_i$ directly.
* **Operation During Addition ($M = 0$) (3 Marks)**:
  - When $M = 0$:
    - For all XOR gates: $Y_i = B_i \\oplus 0 = B_i$ (unaltered true value of $B$).
    - The primary carry-in is $C_0 = M = 0$.
    - The full adders compute:
      $$\\text{Sum} = A + B + 0 = \\mathbf{A + B}$$
    - The circuit operates as a standard 4-bit parallel binary adder.
* **Operation During Subtraction ($M = 1$) (3 Marks)**:
  - When $M = 1$:
    - For all XOR gates: $Y_i = B_i \\oplus 1 = \\overline{B_i}$ (bitwise 1's complement of $B$).
    - The primary carry-in is $C_0 = M = 1$.
    - The full adders compute:
      $$\\text{Sum} = A + \\overline{B} + 1$$
    - Because 2's complement of $B$ is $\\overline{B} + 1$, the operation performed is:
      $$\\text{Sum} = A + (-B) = \\mathbf{A - B}$$
    - If $A \\ge B$, an end carry $C_4 = 1$ is generated (indicating a positive result).
    - If $A < B$, $C_4 = 0$ (result is negative and in 2's complement form).

---

### [Question 3] NUST NET Examination — 10 Marks
**Q: (a) Design a Full Subtractor circuit. Write its truth table, minimize its Difference ($D$) and Borrow-out ($B_{out}$) functions, and implement using basic gates. (b) How can a Full Subtractor be realized using two Half Subtractors?**

#### Model Answer:
* **(a) Truth Table & Minimization of Full Subtractor (6 Marks)**:
  - Inputs: Minuend ($A$), Subtrahend ($B$), Borrow-in ($B_{in}$).
  - Outputs: Difference ($D$), Borrow-out ($B_{out}$).
  - *Truth Table*:
    ```
    A  B  B_in | Diff (D) | B_out
    0  0   0   |    0     |   0
    0  0   1   |    1     |   1   (0 - 0 - 1 = -1 -> D=1, B_out=1)
    0  1   0   |    1     |   1   (0 - 1 - 0 = -1 -> D=1, B_out=1)
    0  1   1   |    0     |   1   (0 - 1 - 1 = -2 -> D=0, B_out=1)
    1  0   0   |    1     |   0   (1 - 0 - 0 = +1 -> D=1, B_out=0)
    1  0   1   |    0     |   0   (1 - 0 - 1 = 0  -> D=0, B_out=0)
    1  1   0   |    0     |   0   (1 - 1 - 0 = 0  -> D=0, B_out=0)
    1  1   1   |    1     |   1   (1 - 1 - 1 = -1 -> D=1, B_out=1)
    ```
  - *Boolean Equations*:
    - **Difference ($D$)**: Identical to Full Adder Sum:
      $$\\mathbf{D = A \\oplus B \\oplus B_{in}}$$
    - **Borrow-out ($B_{out}$)**:
      $$B_{out} = \\sum m(1, 2, 3, 7)$$
      From K-map:
      $$\\mathbf{B_{out} = \\overline{A}B + \\overline{A}B_{in} + BB_{in} = \\overline{A}B + B_{in}(\\overline{A \\oplus B})}$$
* **(b) Realization using Two Half Subtractors (4 Marks)**:
  - *Half Subtractor 1*: Inputs $A, B$:
    - $D_1 = A \\oplus B$
    - $B_1 = \\overline{A}B$
  - *Half Subtractor 2*: Inputs $D_1, B_{in}$:
    - Final Difference: $D = D_1 \\oplus B_{in} = \\mathbf{A \\oplus B \\oplus B_{in}}$
    - $B_2 = \\overline{D_1} \\cdot B_{in} = \\overline{(A \\oplus B)} \\cdot B_{in}$
  - Final Borrow-out:
    $$B_{out} = B_1 + B_2 = \\mathbf{\\overline{A}B + \\overline{(A \\oplus B)}B_{in}}$$
  - Requires **2 Half Subtractors + 1 OR gate**.

---

### [Question 4] Punjab University (PU) Annual Examination — 10 Marks
**Q: Design a 4-Bit Magnitude Comparator circuit. Derive the logic equations for $A = B$, $A > B$, and $A < B$. Explain how two 4-bit comparators (IC 7485) can be cascaded to compare two 8-bit numbers.**

#### Model Answer:
* **1. Logic Derivation for 4-Bit Magnitude Comparator (5 Marks)**:
  - Inputs: $A = (A_3 A_2 A_1 A_0)$ and $B = (B_3 B_2 B_1 B_0)$.
  - *Bit Equality*: Two bits $A_i$ and $B_i$ are equal if $A_i = B_i = 1$ or $A_i = B_i = 0$, detected by an XNOR gate:
    $$x_i = A_i B_i + \\overline{A_i}\\,\\overline{B_i} = \\overline{A_i \\oplus B_i}$$
  - **Equality Condition ($A = B$)**:
    $$\\mathbf{(A = B) = x_3 \\cdot x_2 \\cdot x_1 \\cdot x_0}$$
  - **Greater-Than Condition ($A > B$)**:
    - Comparing from the MSB ($A_3$ vs. $B_3$):
    $$\\mathbf{(A > B) = A_3\\overline{B_3} + x_3(A_2\\overline{B_2}) + x_3 x_2(A_1\\overline{B_1}) + x_3 x_2 x_1(A_0\\overline{B_0})}$$
  - **Less-Than Condition ($A < B$)**:
    $$\\mathbf{(A < B) = \\overline{A_3}B_3 + x_3(\\overline{A_2}B_2) + x_3 x_2(\\overline{A_1}B_1) + x_3 x_2 x_1(\\overline{A_0}B_0)}$$
* **2. Cascading to Form an 8-Bit Comparator (5 Marks)**:
  - An 8-bit comparator is constructed using two 4-bit comparator ICs (such as 74HC85):
    - **IC 1 (Low-order stage)**: Compares lower 4 bits ($A_{3-0}$ and $B_{3-0}$).
    - **IC 2 (High-order stage)**: Compares upper 4 bits ($A_{7-4}$ and $B_{7-4}$).
  - *Interconnections*:
    - The lower IC's outputs ($A>B, A=B, A<B$) are wired to the **cascading inputs** of the higher-order IC.
    - The cascading inputs of the lower IC are tied to: $A=B \\rightarrow 1$; $A>B \\rightarrow 0$; $A<B \\rightarrow 0$.
    - The upper IC evaluates the upper nibble first:
      - If $A_{7-4} > B_{7-4}$, then upper $A>B = 1$ immediately.
      - If $A_{7-4} < B_{7-4}$, then upper $A<B = 1$ immediately.
      - If upper nibbles are identical ($A_{7-4} = B_{7-4}$), the upper IC defers to its cascading inputs, passing the result from the lower nibble comparator to the final outputs.

---

### [Question 5] FAST-NUCES Annual Examination — 10 Marks
**Q: Design a BCD Adder circuit using 4-bit binary adders (IC 7483) and basic gates. Detail the logic required to detect when an uncorrected sum requires a +6 correction.**

#### Model Answer:
* **1. Theory of BCD Addition (4 Marks)**:
  - A BCD adder adds two decimal digits encoded in 4-bit BCD format ($0000$ to $1001$) plus a carry-in ($C_{in} \\in \\{0, 1\\}$).
  - The maximum possible sum is $9 + 9 + 1 = 19_{10}$ (`1 0011`).
  - In a standard 4-bit binary adder:
    - Sums from $0$ to $9$ are valid BCD digits (no correction needed).
    - Sums from $10$ to $19$ are illegal BCD codes or generate a binary carry ($K$).
    - To convert these binary results into valid BCD format, a correction of **$+6$ (`0110`)** must be added.
* **2. Derivation of the Correction Detection Logic (4 Marks)**:
  - Let the outputs of the primary 4-bit binary adder be $K$ (carry-out) and $S_3, S_2, S_1, S_0$ (sum bits).
  - A correction is required whenever:
    1. A binary carry-out occurred: $K = 1$ (sums 16–19).
    2. The sum is in the range 10 to 15:
       - $10 = 1010$
       - $11 = 1011$
       - $12 = 1100$
       - $13 = 1101$
       - $14 = 1110$
       - $15 = 1111$
       - Notice: Sums 12–15 have both $S_3 = 1$ and $S_2 = 1$ ($S_3 S_2 = 1$).
       - Sums 10–11 have both $S_3 = 1$ and $S_1 = 1$ ($S_3 S_1 = 1$).
  - Therefore, the Boolean condition triggering a $+6$ correction is:
    $$\\mathbf{C_{BCD} = K + S_3 S_2 + S_3 S_1}$$
* **3. Complete Hardware Architecture (2 Marks)**:
  - Consists of two 4-bit binary adders (IC 7483):
    1. **Adder 1**: Adds BCD input $A$ and BCD input $B$ with incoming carry.
    2. **Correction Logic**: Computes $C_{BCD} = K + S_3 S_2 + S_3 S_1$ using two 2-input AND gates and one 3-input OR gate.
    3. **Adder 2**: Adds the outputs of Adder 1 ($S_3 S_2 S_1 S_0$) to the 4-bit correction word `0 C_{BCD} C_{BCD} 0` (i.e., `0110` when $C_{BCD}=1$, or `0000` when $C_{BCD}=0$).
    4. The carry-out of the correction logic serves as the BCD carry to the next decimal decade.
""",
    "cheat_sheet_markdown": """# High-Yield Engineering Cheat Sheet: Adders, Subtractors & Comparators

### Essential Arithmetic Formulas & Hardware Specs
* **Half Adder**:
  - $Sum = A \\oplus B$
  - $Carry = A \\cdot B$
* **Full Adder**:
  - $Sum = A \\oplus B \\oplus C_{in}$
  - $Carry = AB + C_{in}(A \\oplus B)$ (Requires 2 HAs + 1 OR gate).
* **Full Subtractor**:
  - $Diff = A \\oplus B \\oplus B_{in}$
  - $Borrow = \\overline{A}B + B_{in}(\\overline{A \\oplus B})$ (Requires 2 Half Subtractors + 1 OR gate).
* **Carry-Lookahead Equations**:
  - Generate: $G_i = A_i B_i$ | Propagate: $P_i = A_i \\oplus B_i$
  - $C_1 = G_0 + P_0 C_0$
  - $C_2 = G_1 + P_1 G_0 + P_1 P_0 C_0$
  - $C_3 = G_2 + P_2 G_1 + P_2 P_1 G_0 + P_2 P_1 P_0 C_0$
  - $C_4 = G_3 + P_3 G_2 + P_3 P_2 G_1 + P_3 P_2 P_1 G_0 + P_3 P_2 P_1 P_0 C_0$
* **Adder-Subtractor Mode Line ($M$)**:
  - $M = 0 \\rightarrow$ Adder ($B \\oplus 0 = B$, $C_{in} = 0$).
  - $M = 1 \\rightarrow$ Subtractor ($B \\oplus 1 = \\overline{B}$, $C_{in} = 1$).
* **BCD Correction Logic**:
  - $C_{BCD} = K + S_3 S_2 + S_3 S_1$. If true, add $+6$ (`0110`).
* **Magnitude Comparator (4-bit)**:
  - $(A=B) = x_3 x_2 x_1 x_0$, where $x_i = \\overline{A_i \\oplus B_i}$.
""",
    "flashcards": [
        {"q": "What logic gates are required to construct a Half Adder?", "a": "One 2-input XOR gate (for Sum) and one 2-input AND gate (for Carry)."},
        {"q": "How many Half Adders and OR gates are needed to construct a Full Adder?", "a": "Two Half Adders and one OR gate."},
        {"q": "What is the primary drawback of a Ripple-Carry Adder?", "a": "Carry propagation delay accumulates linearly with word size (O(n) latency), limiting clock speed."},
        {"q": "What two functions define the Carry-Lookahead Adder?", "a": "Carry Generate (G_i = A_i · B_i) and Carry Propagate (P_i = A_i ⊕ B_i)."},
        {"q": "In a 4-bit adder-subtractor circuit, what is the role of the XOR gates connected to input B?", "a": "When Mode M=1, they invert B to form its 1's complement; combined with C_in=1, this produces the 2's complement of B for subtraction."},
        {"q": "What Boolean condition determines whether a BCD adder must add a +6 correction?", "a": "C_BCD = K + S_3·S_2 + S_3·S_1 (where K is carry-out, and terms detect sums 10 to 15)."},
        {"q": "What logic gate is used as a bit-comparator to test if two individual bits A_i and B_i are equal?", "a": "An XNOR gate (Equivalence gate; outputs 1 when bits match)."},
        {"q": "What are the Boolean equations for a Full Subtractor?", "a": "Difference = A ⊕ B ⊕ B_in; Borrow-out = A'B + B_in · (A ⊕ B)'."},
        {"q": "How does a Carry-Lookahead Adder achieve O(1) constant propagation delay?", "a": "By expressing all stage carries directly in terms of primary inputs A, B, and C_0 using two-level AND-OR logic."},
        {"q": "What commercial TTL IC is a 4-bit magnitude comparator with cascading inputs?", "a": "IC 7485 (or 74HC85)."}
    ],
    "mcqs": [
        {
            "stem": "A Full Adder can be constructed using:",
            "option_a": "Two Half Adders and one OR gate",
            "option_b": "Two Half Adders and one AND gate",
            "option_c": "Three Half Adders",
            "option_d": "One Half Adder and two OR gates",
            "correct_option": "A",
            "explanation": "A full adder consists of two half adders (one adds A and B, the second adds the intermediate sum to Cin) and an OR gate combining the two carries.",
            "past_paper_ref": "PU Annual 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In a Carry-Lookahead Adder, what is the equation for the Carry Generate (Gi) term?",
            "option_a": "Gi = Ai ⊕ Bi",
            "option_b": "Gi = Ai · Bi",
            "option_c": "Gi = Ai + Bi",
            "option_d": "Gi = Ai · Ci",
            "correct_option": "B",
            "explanation": "A stage generates a carry regardless of carry-in if both inputs are 1: Gi = Ai · Bi.",
            "past_paper_ref": "FAST Midterm 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In a 4-bit binary adder-subtractor controlled by mode line M, setting M = 1 configures the circuit as a:",
            "option_a": "Binary adder computing A + B",
            "option_b": "Binary subtractor computing A - B via 2's complement of B",
            "option_c": "Binary multiplier",
            "option_d": "Magnitude comparator",
            "correct_option": "B",
            "explanation": "When M=1, the XOR gates invert B to 1's complement and Cin=1 adds 1 to complete 2's complement subtraction: A + B' + 1 = A - B.",
            "past_paper_ref": "NUST NET 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the Boolean equation for detecting that a 4-bit binary adder sum requires a +6 correction in a BCD Adder?",
            "option_a": "C = K + S3·S2 + S3·S1",
            "option_b": "C = S3 · S0",
            "option_c": "C = K · S3 · S2",
            "option_d": "C = S2 + S1",
            "correct_option": "A",
            "explanation": "The condition C = K + S3·S2 + S3·S1 detects carry-out K (sums 16-19) and combinations 1100-1111 (12-15) and 1010-1011 (10-11).",
            "past_paper_ref": "PU Annual 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "The Difference (D) output of a Full Subtractor with inputs A, B, and Bin is given by:",
            "option_a": "D = A · B · Bin",
            "option_b": "D = A ⊕ B ⊕ Bin",
            "option_c": "D = A'B + Bin",
            "option_d": "D = A + B + Bin",
            "correct_option": "B",
            "explanation": "Difference in a full subtractor is mathematically identical to the sum of a full adder: D = A ⊕ B ⊕ Bin.",
            "past_paper_ref": "FAST Annual 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the primary speed advantage of a Carry-Lookahead Adder over a Ripple-Carry Adder for large word widths (e.g., 64-bit)?",
            "option_a": "It uses fewer total logic gates",
            "option_b": "It computes all carries in parallel in O(1) constant time rather than waiting for carry ripple through 64 stages",
            "option_c": "It eliminates the need for XOR gates",
            "option_d": "It consumes zero dynamic power",
            "correct_option": "B",
            "explanation": "A CLA generates carries simultaneously via two-level AND-OR logic, eliminating the cumulative O(n) ripple latency.",
            "past_paper_ref": "PU Annual 2020",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Two 4-bit binary numbers A and B are identical (A = B) if and only if:",
            "option_a": "x3 · x2 · x1 · x0 = 1, where xi = (Ai ⊕ Bi)'",
            "option_b": "A3 · B3 = 1",
            "option_c": "A0 ⊕ B0 = 1",
            "option_d": "A + B = 0",
            "correct_option": "A",
            "explanation": "Equality requires all bit pairs to be equal, verified by ANDing the XNOR outputs: x3 · x2 · x1 · x0 = 1.",
            "past_paper_ref": "NUST NET 2023",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "How many outputs does a standard 4-bit magnitude comparator (IC 7485) provide?",
            "option_a": "1 output",
            "option_b": "2 outputs",
            "option_c": "3 outputs (A > B, A = B, A < B)",
            "option_d": "4 outputs",
            "correct_option": "C",
            "explanation": "A magnitude comparator provides three mutually exclusive outputs: A > B, A = B, and A < B.",
            "past_paper_ref": "FAST Midterm 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In a Full Adder, what is the output Sum and Carry-out when inputs are A=1, B=1, and Cin=1?",
            "option_a": "Sum = 0, Carry = 0",
            "option_b": "Sum = 1, Carry = 0",
            "option_c": "Sum = 0, Carry = 1",
            "option_d": "Sum = 1, Carry = 1",
            "correct_option": "D",
            "explanation": "1 + 1 + 1 = 3 in decimal, which is binary 11: Sum = 1 and Carry = 1.",
            "past_paper_ref": "PU Annual 2019",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the Borrow-out equation of a Half Subtractor subtracting B from A?",
            "option_a": "Bout = A · B",
            "option_b": "Bout = A' · B",
            "option_c": "Bout = A · B'",
            "option_d": "Bout = A ⊕ B",
            "correct_option": "B",
            "explanation": "A half subtractor requires a borrow only when A=0 and B=1: Bout = A' · B.",
            "past_paper_ref": "NUST NET 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "How many Full Adders are required to construct a 16-bit parallel ripple-carry binary adder?",
            "option_a": "4",
            "option_b": "8",
            "option_c": "16",
            "option_d": "32",
            "correct_option": "C",
            "explanation": "An n-bit parallel adder requires n full adder cells. A 16-bit adder requires 16 Full Adders.",
            "past_paper_ref": "PU Annual 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In a Carry-Lookahead generator, what is the Carry Propagate (Pi) equation?",
            "option_a": "Pi = Ai · Bi",
            "option_b": "Pi = Ai ⊕ Bi (or Ai + Bi)",
            "option_c": "Pi = Ai' · Bi",
            "option_d": "Pi = Ai' + Bi'",
            "correct_option": "B",
            "explanation": "A stage propagates an incoming carry if either Ai or Bi is 1: Pi = Ai ⊕ Bi (or Ai + Bi).",
            "past_paper_ref": "FAST Annual 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In an 8-bit ripple carry adder where each Full Adder stage has a carry delay of 1.5 ns, what is the total worst-case carry propagation time?",
            "option_a": "1.5 ns",
            "option_b": "8.0 ns",
            "option_c": "12.0 ns",
            "option_d": "24.0 ns",
            "correct_option": "C",
            "explanation": "Total ripple delay = n x t_carry = 8 x 1.5 ns = 12.0 ns.",
            "past_paper_ref": "PU Annual 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "A combinational circuit differs fundamentally from a sequential circuit because:",
            "option_a": "Combinational circuits contain flip-flops",
            "option_b": "Combinational outputs depend strictly on current inputs with no feedback or memory",
            "option_c": "Combinational circuits require a master clock",
            "option_d": "Combinational circuits are always non-inverting",
            "correct_option": "B",
            "explanation": "Combinational circuits are memoryless; their output is purely a mathematical function of current inputs.",
            "past_paper_ref": "NUST NET 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the maximum sum produced by adding two BCD digits plus a carry-in?",
            "option_a": "9",
            "option_b": "15",
            "option_c": "18",
            "option_d": "19 (9 + 9 + 1)",
            "correct_option": "D",
            "explanation": "Max BCD digit is 9; 9 + 9 + 1 carry-in = 19 (binary 10011).",
            "past_paper_ref": "PU Annual 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "How many 4-bit binary adders (IC 7483) are required to build a 1-digit BCD adder?",
            "option_a": "1 adder",
            "option_b": "2 adders",
            "option_c": "4 adders",
            "option_d": "8 adders",
            "correct_option": "B",
            "explanation": "One adder adds the two BCD inputs; the second adder adds the +6 correction (0110) if needed.",
            "past_paper_ref": "FAST Midterm 2021",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Which logic gate serves as a programmable inverter in an adder-subtractor circuit?",
            "option_a": "NAND gate",
            "option_b": "XOR gate",
            "option_c": "AND gate",
            "option_d": "NOR gate",
            "correct_option": "B",
            "explanation": "XOR is a controlled inverter: B ⊕ 0 = B (addition) and B ⊕ 1 = B' (subtraction).",
            "past_paper_ref": "PU Annual 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the primary function of cascading inputs (I_{A>B}, I_{A=B}, I_{A<B}) on a 4-bit magnitude comparator (7485)?",
            "option_a": "To test the chip power supply",
            "option_b": "To connect the outputs of a lower-order comparator when expanding to compare 8-bit or 16-bit words",
            "option_c": "To clock the output latches",
            "option_d": "To invert the results",
            "correct_option": "B",
            "explanation": "Cascading inputs allow multiple comparator ICs to be chained together to compare larger words.",
            "past_paper_ref": "NUST NET 2020",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "When designing combinational logic, what table displays all possible input combinations and their required outputs?",
            "option_a": "State table",
            "option_b": "Truth table",
            "option_c": "Excitation table",
            "option_d": "Flow table",
            "correct_option": "B",
            "explanation": "A truth table lists all 2^n input permutations and corresponding desired output values.",
            "past_paper_ref": "PU Annual 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In a Full Subtractor, what are the outputs D and Bout when A=0, B=1, and Bin=1?",
            "option_a": "D = 0, Bout = 1",
            "option_b": "D = 1, Bout = 1",
            "option_c": "D = 0, Bout = 0",
            "option_d": "D = 1, Bout = 0",
            "correct_option": "A",
            "explanation": "0 - 1 - 1 = -2. With a borrow of 2, 2 - 2 = 0: Difference = 0, Borrow-out = 1.",
            "past_paper_ref": "FAST Annual 2019",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "A Half Subtractor computes the subtraction of two single bits (A - B). What are the equations for Difference and Borrow?",
            "option_a": "D = A ⊕ B, Borrow = A · B",
            "option_b": "D = A ⊕ B, Borrow = A' · B",
            "option_c": "D = A · B, Borrow = A ⊕ B",
            "option_d": "D = A + B, Borrow = A' · B'",
            "correct_option": "B",
            "explanation": "Difference is A ⊕ B and Borrow is A' · B.",
            "past_paper_ref": "PU Annual 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In high-speed arithmetic logic units, why are Carry-Lookahead Adders limited to 4-bit blocks in practice?",
            "option_a": "Because higher bits require gates with excessively high fan-in (AND gates with 5+ inputs)",
            "option_b": "Because 4-bit words are the maximum allowed in computer memory",
            "option_c": "Because XOR gates cannot operate on 5 bits",
            "option_d": "Because subtraction is impossible beyond 4 bits",
            "correct_option": "A",
            "explanation": "Generating carries for >4 bits requires AND and OR gates with high fan-in, degrading propagation delay and increasing area.",
            "past_paper_ref": "NUST NET 2023",
            "difficulty": "Hard",
            "is_high_yield": True
        },
        {
            "stem": "What is the output of a 4-bit adder when adding A = 0101 (5) and B = 0011 (3) with Cin = 1?",
            "option_a": "1000 (8)",
            "option_b": "1001 (9)",
            "option_c": "0111 (7)",
            "option_d": "1010 (10)",
            "correct_option": "B",
            "explanation": "5 + 3 + 1 = 9, which in 4-bit binary is 1001.",
            "past_paper_ref": "FAST Midterm 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "When comparing two 4-bit numbers A = 1010 and B = 1001 using a magnitude comparator, which output is asserted high?",
            "option_a": "A < B",
            "option_b": "A = B",
            "option_c": "A > B",
            "option_d": "None",
            "correct_option": "C",
            "explanation": "A = 10 and B = 9 in decimal. Since 10 > 9, output A > B is asserted high (1).",
            "past_paper_ref": "PU Annual 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Which combinational building block can be used alongside inverters to construct any arbitrary arithmetic or logic function?",
            "option_a": "Full Adder",
            "option_b": "D Flip-Flop",
            "option_c": "Schmitt trigger",
            "option_d": "Crystal oscillator",
            "correct_option": "A",
            "explanation": "Full adders form the backbone of ALUs, multipliers, subtractors, and arithmetic processors.",
            "past_paper_ref": "NUST NET 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        }
    ]
}

# Export Units 1 to 4 as a list
DLD_UNITS_1_4 = [UNIT_1, UNIT_2, UNIT_3, UNIT_4]
