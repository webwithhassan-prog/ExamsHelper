"""
BS CS Semester 1: Digital Logic Design (CS-102)
Unit 7: Synchronous & Asynchronous Counters Design
Exhaustive high-yield notes, 5 solved PU/FAST/NUST past paper long questions,
engineering cheat sheet, 10 viva flashcards, and 25 explained MCQs.
"""

UNIT_7 = {
    "unit_number": 7,
    "title": "Synchronous & Asynchronous Counters Design",
    "estimated_read_time": "35 mins",
    "exam_frequency_tag": "Repeated 8x in PU, NUST, FAST & GIKI",
    "is_high_yield": True,
    "is_free_preview": False,
    "notes_markdown": r"""# Unit 7: Synchronous & Asynchronous Counters Design

A **counter** is a specialized sequential circuit that progresses through a predetermined sequence of binary states upon the arrival of input clock pulses. Counters serve as the primary timing and sequencing mechanisms in microprocessor program counters (PC), frequency dividers, digital clocks, event counters, and address generation units (AGU).

The number of unique states through which a counter passes before recycling back to its initial starting state is called its **Modulus (or Mod number)**. A counter with $n$ flip-flops has a maximum modulus of $2^n$.

---

## 1. Classification of Counters

1. **Asynchronous (Ripple) Counters**:
   - The clock input is connected **only** to the first (LSB) flip-flop.
   - Each subsequent flip-flop is clocked by the output ($Q$ or $\overline{Q}$) of the preceding stage.
   - Transitions "ripple" through the flip-flops one by one.
2. **Synchronous Counters**:
   - The master clock is applied **simultaneously** in parallel to the clock inputs of all flip-flops.
   - State transitions occur simultaneously on the active clock edge.
3. **Up-Counters, Down-Counters, and Up/Down Counters**:
   - Up-counters increment state: $0, 1, 2, \dots$
   - Down-counters decrement state: $\dots, 2, 1, 0$
   - Up/Down counters can change counting direction dynamically via a control line.
4. **Specialized Counters**:
   - Ring Counters (1-hot circulating sequence).
   - Johnson (Twisted-Ring / Moebius) Counters.

---

## 2. Asynchronous (Ripple) Counters

In a ripple counter, flip-flops are operated in **toggle mode** ($T=1$ or $J=K=1$).

### 2.1 Clocking Rules for Ripple Counters
| Desired Counter Mode | Flip-Flop Clock Trigger Type | Clock Input Connected To |
|:---|:---|:---|
| **Up-Counter** | Negative-Edge Triggered ($\downarrow$) | True Output $Q$ of preceding stage |
| **Up-Counter** | Positive-Edge Triggered ($\uparrow$) | Inverted Output $\overline{Q}$ of preceding stage |
| **Down-Counter** | Negative-Edge Triggered ($\downarrow$) | Inverted Output $\overline{Q}$ of preceding stage |
| **Down-Counter** | Positive-Edge Triggered ($\uparrow$) | True Output $Q$ of preceding stage |

### 2.2 Propagation Delay Accumulation & Frequency Limitations
Because each flip-flop waits for the preceding stage to change state:
$$\text{Total Ripple Delay } t_{\text{delay}} = n \times t_{pd}$$
where $n$ is the number of flip-flops and $t_{pd}$ is the propagation delay per flip-flop.

For the counter to function correctly without state corruption, the total propagation delay must not exceed the clock period $T_{clk}$:
$$T_{clk} \ge n \times t_{pd} \implies f_{max} \le \frac{1}{n \times t_{pd}}$$

### 2.3 Decoding Glitches in Ripple Counters
During transitions where multiple bits invert simultaneously (e.g., from $011_2$ to $100_2$), the bits do not change at the exact same instant due to cumulative ripple delays:
$$011_2 \xrightarrow{t_{pd}} 010_2 \xrightarrow{t_{pd}} 000_2 \xrightarrow{t_{pd}} 100_2$$
These intermediate transient states cause transient spikes called **glitches** at the outputs of external decoding gates, potentially causing erroneous triggering of downstream circuits.

---

## 3. Modulo-$N$ (Truncated) Ripple Counters

A counter with $n$ flip-flops normally counts up to $2^n$. To construct a counter with Modulus $N < 2^n$ (e.g., a Mod-6 or Mod-10 BCD counter):
1. Determine the number of flip-flops: $2^n \ge N$.
2. Detect the count equal to $N$ using an external logic gate (typically a NAND gate).
3. Connect the output of the NAND gate to the **Asynchronous Clear ($\overline{CLR}$)** inputs of all flip-flops.
4. When the counter reaches state $N$, the NAND gate immediately asserts a LOW reset pulse, forcing all flip-flops to $00\dots0$. State $N$ is only present for a fleeting few nanoseconds (the reset propagation delay).

---

## 4. Synchronous Counters Design

In a synchronous counter, the common clock signal ensures that all flip-flop outputs update simultaneously, completely eliminating cumulative ripple delay and vastly reducing decoding glitches.

### 4.1 Systematic 7-Step Synchronous Counter Design Procedure
1. **Step 1: State Diagram**: Draw the directed graph showing all valid state transitions.
2. **Step 2: Number of Flip-Flops**: Calculate $n$ such that $2^n \ge \text{Modulus } N$.
3. **Step 3: Choose Flip-Flop Type**: Select T, JK, or D flip-flops.
4. **Step 4: State Table with Excitation Values**:
   - List Present States $Q_n$.
   - List Next States $Q_{n+1}$.
   - Using the flip-flop's excitation table, record the required inputs for each flip-flop.
5. **Step 5: K-Map Minimization**:
   - Construct K-maps for each flip-flop input.
   - Treat any unused states as **Don't-Cares ($X$)** to achieve minimal SOP logic.
6. **Step 6: Circuit Schematic**: Draw the gate connections driving each flip-flop input.
7. **Step 7: Self-Starting Analysis (Lockout Verification)**:
   - Substitute the unused state binary codes into the derived input equations.
   - Trace their next-state transitions to verify whether the counter automatically recovers and enters the valid counting cycle.
   - If an unused state loops onto itself or into an isolated sub-loop, the counter suffers from **Lockout**; the design must be revised.

---

## 5. Synchronous Up/Down Counter Design

A 3-bit binary Up/Down counter with direction control line $M$:
* When $M = 1$: Counts UP ($0 \to 1 \to 2 \to \dots \to 7 \to 0$).
* When $M = 0$: Counts DOWN ($7 \to 6 \to 5 \to \dots \to 0 \to 7$).

### Derivation using T Flip-Flops ($C$ is MSB, $B$ is middle, $A$ is LSB):
* LSB flip-flop $A$ toggles on every single clock cycle:
  $$T_A = 1$$
* Flip-flop $B$ toggles when $A=1$ (counting UP) OR when $A=0$ (counting DOWN):
  $$T_B = M \cdot A + \overline{M} \cdot \overline{A}$$
* MSB flip-flop $C$ toggles when $A=B=1$ (counting UP) OR when $A=B=0$ (counting DOWN):
  $$T_C = M \cdot A \cdot B + \overline{M} \cdot \overline{A} \cdot \overline{B}$$

---

## 6. Specialized Shift-Register Counters

### 6.1 Ring Counter
A **Ring Counter** is a circulating shift register where the output of the last flip-flop is fed directly back to the input of the first flip-flop ($D_1 = Q_N$):
* An $N$-bit ring counter has **$N$ unique states**.
* It operates in **One-Hot Encoding**: Exactly one flip-flop holds a $1$ while all others hold $0$ (e.g., $1000 \to 0100 \to 0010 \to 0001 \to 1000$).
* **Advantage**: Requires **zero decoding gates**; each flip-flop output directly indicates a specific state.
* **Disadvantage**: Highly inefficient flip-flop utilization ($2^N - N$ states are unused and invalid).

### 6.2 Johnson (Twisted-Ring / Moebius) Counter
A **Johnson Counter** feeds the inverted output of the last flip-flop back to the input of the first flip-flop ($D_1 = \overline{Q_N}$):
* An $N$-bit Johnson counter has **$2N$ unique states**.
* For $N=4$ bits, the sequence is:
  $$0000 \to 1000 \to 1100 \to 1110 \to 1111 \to 0111 \to 0011 \to 0001 \to 0000$$
* **Key Advantages**:
  1. Twice the counting capacity of a Ring Counter with the same number of flip-flops.
  2. Adjacent states differ by only **1 bit** (Gray-code property), eliminating decoding glitches.
  3. Every state can be decoded using a simple **2-input AND gate**.

---

## 7. Commercial Counter Integrated Circuits

| IC Number | Description | Key Features |
|:---|:---|:---|
| **7490** | Asynchronous Decade / BCD Counter | Contains divide-by-2 and divide-by-5 stages; Mod-10 count |
| **7493** | 4-bit Binary Ripple Counter | Counts 0 to 15; divide-by-2 and divide-by-8 sections |
| **74160 / 74161** | Synchronous 4-bit Binary Counter | Synchronous count, asynchronous clear, parallel preset load |
| **74163** | Synchronous 4-bit Binary Counter | Fully synchronous (both load and clear are clock-synchronized) |
| **74190 / 74191** | Synchronous Up/Down 4-bit Counter | Single clock input with Up/Down direction control pin |
""",
    "past_papers_markdown": r"""# Solved Past Paper Long Questions: Counters Design

---

### [Question 1] Punjab University (PU) — 10 Marks
**Q: Design a Synchronous 3-bit Binary Up/Down Counter using JK Flip-Flops with an external control line $M$. When $M=1$, the counter counts UP ($0 \to 1 \to \dots \to 7 \to 0$). When $M=0$, the counter counts DOWN ($7 \to 6 \to \dots \to 0 \to 7$). Show complete state table, excitation K-maps, and logic schematic.**

#### Model Answer & Marking Scheme:
* **(a) State Assignment & Excitation Table (4 Marks)**:
  - Let the states be $Q_2 Q_1 Q_0$ ($Q_2$ MSB, $Q_0$ LSB).
  - JK Excitation rules:
    - $0 \to 0 \implies J=0, K=X$
    - $0 \to 1 \implies J=1, K=X$
    - $1 \to 0 \implies J=X, K=1$
    - $1 \to 1 \implies J=X, K=0$

  | $M$ | Present State $Q_2 Q_1 Q_0$ | Next State $Q_2^+ Q_1^+ Q_0^+$ | $J_2, K_2$ | $J_1, K_1$ | $J_0, K_0$ |
  |:---:|:---:|:---:|:---:|:---:|:---:|
  | 1 | 000 | 001 | 0, X | 0, X | 1, X |
  | 1 | 001 | 010 | 0, X | 1, X | X, 1 |
  | 1 | 010 | 011 | 0, X | X, 0 | 1, X |
  | 1 | 011 | 100 | 1, X | X, 1 | X, 1 |
  | 1 | 100 | 101 | X, 0 | 0, X | 1, X |
  | 1 | 101 | 110 | X, 0 | 1, X | X, 1 |
  | 1 | 110 | 111 | X, 0 | X, 0 | 1, X |
  | 1 | 111 | 000 | X, 1 | X, 1 | X, 1 |
  | 0 | 000 | 111 | 1, X | 1, X | 1, X |
  | 0 | 001 | 000 | 0, X | 0, X | X, 1 |
  | 0 | 010 | 001 | 0, X | X, 1 | 1, X |
  | 0 | 011 | 010 | 0, X | X, 0 | X, 1 |
  | 0 | 100 | 011 | X, 1 | 1, X | 1, X |
  | 0 | 101 | 100 | X, 0 | 0, X | X, 1 |
  | 0 | 110 | 101 | X, 0 | X, 1 | 1, X |
  | 0 | 111 | 110 | X, 0 | X, 0 | X, 1 |

* **(b) K-Map Minimization (4 Marks)**:
  - **For Flip-Flop 0**:
    - $J_0 = 1, \quad K_0 = 1$
    - (Flip-flop 0 toggles on every single clock pulse).
  - **For Flip-Flop 1**:
    - $J_1 = M \cdot Q_0 + \overline{M} \cdot \overline{Q_0}$
    - $K_1 = M \cdot Q_0 + \overline{M} \cdot \overline{Q_0}$
    - Since $J_1 = K_1$, let $T_1 = M \cdot Q_0 + \overline{M} \cdot \overline{Q_0} = M \odot Q_0$ (XNOR gate).
  - **For Flip-Flop 2**:
    - $J_2 = M \cdot Q_1 \cdot Q_0 + \overline{M} \cdot \overline{Q_1} \cdot \overline{Q_0}$
    - $K_2 = M \cdot Q_1 \cdot Q_0 + \overline{M} \cdot \overline{Q_1} \cdot \overline{Q_0}$
    - Since $J_2 = K_2$, let $T_2 = M \cdot Q_1 \cdot Q_0 + \overline{M} \cdot \overline{Q_1} \cdot \overline{Q_0}$.

* **(c) Circuit Schematic (2 Marks)**:
  - Clock pin of all 3 JK flip-flops tied to common $CLK$.
  - Connect $J_0 = K_0 = 1$ ($V_{CC}$).
  - Connect $J_1 = K_1$ to output of an AND-OR or XNOR network implementing $M Q_0 + \overline{M}\,\overline{Q_0}$.
  - Connect $J_2 = K_2$ to an AND-OR network implementing $M Q_1 Q_0 + \overline{M}\,\overline{Q_1}\,\overline{Q_0}$.

---

### [Question 2] FAST-NUCES Semester Examination — 10 Marks
**Q: Design a Synchronous Counter that follows the arbitrary sequence: $0 \to 2 \to 4 \to 6 \to 7 \to 0$ using T Flip-Flops. Perform a self-starting analysis for unused states ($1, 3, 5$) to prove the counter will not lock up.**

#### Model Answer & Marking Scheme:
* **(a) State Assignment & Number of Flip-Flops (2 Marks)**:
  - Highest count is 7, so $n = 3$ flip-flops are required ($Q_2, Q_1, Q_0$).
  - Valid sequence: $000 \to 010 \to 100 \to 110 \to 111 \to 000$.
  - Unused states: $001 (1), 011 (3), 101 (5)$.

* **(b) Excitation Table (T Flip-Flop: $T = Q_n \oplus Q_{n+1}$) (3 Marks)**:
  | Present State $Q_2 Q_1 Q_0$ | Next State $Q_2^+ Q_1^+ Q_0^+$ | $T_2$ | $T_1$ | $T_0$ |
  |:---:|:---:|:---:|:---:|:---:|
  | 000 (0) | 010 (2) | 0 | 1 | 0 |
  | 010 (2) | 100 (4) | 1 | 1 | 0 |
  | 100 (4) | 110 (6) | 0 | 1 | 0 |
  | 110 (6) | 111 (7) | 0 | 0 | 1 |
  | 111 (7) | 000 (0) | 1 | 1 | 1 |
  | 001 (1) | XXX | X | X | X |
  | 011 (3) | XXX | X | X | X |
  | 101 (5) | XXX | X | X | X |

* **(c) K-Map Minimization (3 Marks)**:
  - **For $T_2$**:
    - $1$s at $m_2, m_7$. Don't-cares at $m_1, m_3, m_5$.
    - Group $(3, 2, 7, 5)$ or $(2, 3)$ and $(5, 7) \implies T_2 = Q_1$.
  - **For $T_1$**:
    - $1$s at $m_0, m_2, m_4, m_7$. Don't-cares at $m_1, m_3, m_5$.
    - Group $m_0, m_1, m_2, m_3, m_4, m_5$ (six cells) plus $m_7$ with $m_5$:
    - Minimal SOP: $T_1 = \overline{Q_2} + \overline{Q_1} + Q_0$ or grouping $\implies T_1 = \overline{Q_0} + Q_1 Q_2$.
    - Let's check minterms:
      - At $000: T_1=1$. At $010: T_1=1$. At $100: T_1=1$. At $110: T_1=0$. At $111: T_1=1$.
      - With $d(1, 3, 5)$:
        - $T_1$ K-map cells: row $00 (0,1): 1, X$; row $01 (2,3): 1, X$; row $11 (6,7): 0, 1$; row $10 (4,5): 1, X$.
        - Group entire column $Q_0=1$: all are $X$ or $1$ ($m_1, m_3, m_7, m_5$). Term: $Q_0$.
        - Group row $00, 01, 10$ with $Q_0=0$: cells $0, 2, 4$ (all 1) with don't cares.
        - Minimal expression: $T_1 = \overline{Q_2} + \overline{Q_1} + Q_0 = \overline{Q_2 Q_1} + Q_0$.
  - **For $T_0$**:
    - $1$s at $m_6, m_7$. Don't cares at $m_1, m_3, m_5$.
    - Group cells $6, 7 \implies T_0 = Q_2 Q_1$.

* **(d) Self-Starting Analysis (2 Marks)**:
  - We test the unused states $001 (1), 011 (3), 101 (5)$:
    1. **State $001 (1)$**:
       - $T_2 = Q_1 = 0 \implies Q_2^+ = 0$.
       - $T_1 = \overline{0 \cdot 0} + 1 = 1 \implies Q_1^+ = 0 \oplus 1 = 1$.
       - $T_0 = Q_2 Q_1 = 0 \implies Q_0^+ = 1 \oplus 0 = 1$.
       - Next State = $011 (3)$.
    2. **State $011 (3)$**:
       - $T_2 = Q_1 = 1 \implies Q_2^+ = 0 \oplus 1 = 1$.
       - $T_1 = 1 \implies Q_1^+ = 1 \oplus 1 = 0$.
       - $T_0 = 0 \implies Q_0^+ = 1$.
       - Next State = $101 (5)$.
    3. **State $101 (5)$**:
       - $T_2 = Q_1 = 0 \implies Q_2^+ = 1 \oplus 0 = 1$.
       - $T_1 = 1 \implies Q_1^+ = 0 \oplus 1 = 1$.
       - $T_0 = 0 \implies Q_0^+ = 1$.
       - Next State = $111 (7)$.
  - **Conclusion**:
    - From unused state 1, the counter transitions: $1 \to 3 \to 5 \to 7$.
    - Since state 7 is in the valid sequence ($7 \to 0$), the counter successfully converges into the valid cycle from any unused state within at most 3 clock pulses. **The counter is fully self-starting with zero lockout hazard.**

---

### [Question 3] NUST Semester Examination — 10 Marks
**Q: Explain the architecture of a 4-bit Asynchronous (Ripple) Binary Up-Counter. If each flip-flop has a propagation delay $t_{pd} = 14\text{ ns}$ and decoding logic requires $t_{gate} = 8\text{ ns}$:**
**(a) Calculate the maximum operating clock frequency ($f_{max}$).**
**(b) Compare this maximum operating speed with a 4-bit Synchronous Counter.**

#### Model Answer & Marking Scheme:
* **(a) 4-bit Ripple Counter Architecture (3 Marks)**:
  - Consists of 4 toggle flip-flops ($FF_0, FF_1, FF_2, FF_3$) with $T=1$ or $J=K=1$.
  - Flip-flop 0 is clocked by the external clock.
  - Using negative-edge triggered flip-flops, $CLK_1$ is driven by $Q_0$, $CLK_2$ by $Q_1$, and $CLK_3$ by $Q_2$.
  - Output states progress from $0000_2$ to $1111_2$ ($0$ to $15$).

* **(b) Ripple Counter Maximum Frequency Calculation (4 Marks)**:
  - For $n = 4$ stages, total ripple delay through the chain:
    $$t_{\text{ripple}} = n \times t_{pd} = 4 \times 14\text{ ns} = 56\text{ ns}$$
  - For stable decoding of the final count before the next clock edge:
    $$T_{clk\_min} \ge t_{\text{ripple}} + t_{gate} = 56\text{ ns} + 8\text{ ns} = 64\text{ ns}$$
  - The maximum safe operating clock frequency is:
    $$f_{max\_ripple} = \frac{1}{T_{clk\_min}} = \frac{1}{64 \times 10^{-9}\text{ s}} = 15.625\text{ MHz}$$

* **(c) Comparison with Synchronous Counter (3 Marks)**:
  - In a 4-bit synchronous counter, all 4 flip-flops are clocked in parallel.
  - The delay between clock edge and state change is only **one flip-flop delay** ($t_{pd}$), regardless of the number of bits $n$.
  - Minimum clock period for synchronous counter:
    $$T_{clk\_sync} \ge t_{pd} + t_{comb} + t_s$$
    Assuming $t_s = 3\text{ ns}$ and look-ahead carry combinational gate delay $t_{comb} = 8\text{ ns}$:
    $$T_{clk\_sync} = 14\text{ ns} + 8\text{ ns} + 3\text{ ns} = 25\text{ ns}$$
    $$f_{max\_sync} = \frac{1}{25\text{ ns}} = 40.0\text{ MHz}$$
  - **Speed Improvement**: The synchronous counter operates at $40\text{ MHz}$ compared to $15.625\text{ MHz}$ for the ripple counter—a speed gain of over **256%**, with no cumulative delay scaling as word size increases.

---

### [Question 4] Punjab University (PU) — 10 Marks
**Q: Design a Mod-10 (Decade / BCD) Synchronous Counter using D Flip-Flops. Derive the minimal excitation equations using Karnaugh Maps and verify whether unused states ($10$ to $15$) converge into the main counting sequence.**

#### Model Answer & Marking Scheme:
* **(a) State Assignment & Excitation Table (3 Marks)**:
  - Counting sequence: $0000 \to 0001 \to \dots \to 1001 \to 0000$.
  - D Flip-Flop excitation rule: $D_i = Q_i^+$.

  | Count | Present State $Q_3 Q_2 Q_1 Q_0$ | Next State $D_3 D_2 D_1 D_0$ |
  |:---:|:---:|:---:|
  | 0 | 0000 | 0001 |
  | 1 | 0001 | 0010 |
  | 2 | 0010 | 0011 |
  | 3 | 0011 | 0100 |
  | 4 | 0100 | 0101 |
  | 5 | 0101 | 0110 |
  | 6 | 0110 | 0111 |
  | 7 | 0111 | 1000 |
  | 8 | 1000 | 1001 |
  | 9 | 1001 | 0000 |
  | 10-15 | Don't-Cares | XXXX |

* **(b) K-Map Minimization (4 Marks)**:
  - **For $D_0$**:
    - Toggles on every clock: $D_0 = \overline{Q_0}$.
  - **For $D_1$**:
    - $1$s at $m_1, m_2, m_5, m_6$. Don't cares at $m_{10}-m_{15}$.
    - Minimization yields:
      $$D_1 = \overline{Q_3} \cdot (Q_1 \oplus Q_0) = \overline{Q_3} \cdot Q_1 \overline{Q_0} + \overline{Q_3} \cdot \overline{Q_1} Q_0$$
  - **For $D_2$**:
    - $1$s at $m_3, m_4, m_5, m_6$. Don't cares at $m_{10}-m_{15}$.
    - Minimization yields:
      $$D_2 = Q_2 \oplus (Q_1 Q_0) = Q_2 \overline{Q_1} + Q_2 \overline{Q_0} + \overline{Q_2} Q_1 Q_0$$
  - **For $D_3$**:
    - $1$s at $m_7, m_8$. Don't cares at $m_{10}-m_{15}$.
    - Cells $m_7$ and $m_8$ combined with don't-cares yield:
      $$D_3 = Q_3 \overline{Q_0} + Q_2 Q_1 Q_0$$

* **(c) Unused States Recovery Analysis (3 Marks)**:
  - Let us trace unused state $1010_2$ ($10$):
    - $D_0 = \overline{Q_0} = 1$.
    - $D_1 = \overline{1} \cdot (1 \oplus 0) = 0$.
    - $D_2 = 0 \oplus 0 = 0$.
    - $D_3 = 1 \cdot \overline{0} + 0 = 1$.
    - Next State = $1001_2$ ($9$).
  - From state 9, the next clock edge transitions to $0000_2$ ($0$).
  - Thus, unused state 10 immediately recovers to state 9 and enters the valid loop. Similar checks for states 11–15 confirm that all invalid states converge to valid states within 1 to 2 clock cycles. No lockout occurs.

---

### [Question 5] GIKI / NUST Engineering Examination — 10 Marks
**Q: Compare a 4-bit Ring Counter and a 4-bit Johnson (Twisted-Ring) Counter in terms of state sequence, modulus, unused states, and decoding logic complexity. Provide decoding expressions for all valid states of the Johnson counter.**

#### Model Answer & Marking Scheme:
* **(a) Structural & Sequential Comparison (4 Marks)**:
  | Metric | 4-bit Ring Counter | 4-bit Johnson (Twisted Ring) Counter |
  |:---|:---|:---|
  | **Feedback Path** | $D_1 = Q_4$ (Direct True Feedback) | $D_1 = \overline{Q_4}$ (Inverted Feedback) |
  | **Modulus (Count of States)** | $N = 4$ states | $2N = 8$ states |
  | **Count Sequence** | $1000 \to 0100 \to 0010 \to 0001 \to 1000$ | $0000 \to 1000 \to 1100 \to 1110 \to 1111 \to 0111 \to 0011 \to 0001 \to 0000$ |
  | **Total Possible States** | $2^4 = 16$ | $2^4 = 16$ |
  | **Unused / Invalid States** | $16 - 4 = 12$ states | $16 - 8 = 8$ states |
  | **Bit Transitions / Step** | 2 bits invert per transition | Exactly 1 bit inverts per transition (Adjacent states) |
  | **Decoding Gates Needed** | **0 gates** (1-hot decoded directly) | Simple **2-input AND gates** |

* **(b) Johnson Counter State Decoding Logic (6 Marks)**:
  - Because only one bit changes between any two consecutive states in a Johnson counter, each of the 8 states is uniquely identified by the overlap of adjacent bits:

  | State Index | Binary State ($Q_1 Q_2 Q_3 Q_4$) | Unique Decoding Logic Expression |
  |:---:|:---:|:---|
  | $S_0$ | 0000 | $\overline{Q_1} \cdot \overline{Q_4}$ |
  | $S_1$ | 1000 | $Q_1 \cdot \overline{Q_2}$ |
  | $S_2$ | 1100 | $Q_2 \cdot \overline{Q_3}$ |
  | $S_3$ | 1110 | $Q_3 \cdot \overline{Q_4}$ |
  | $S_4$ | 1111 | $Q_1 \cdot Q_4$ |
  | $S_5$ | 0111 | $\overline{Q_1} \cdot Q_2$ |
  | $S_6$ | 0011 | $\overline{Q_2} \cdot Q_3$ |
  | $S_7$ | 0001 | $\overline{Q_3} \cdot Q_4$ |

  - **Significance**: Because each decode condition tests only two adjacent bits and only one bit changes per clock cycle, the Johnson counter is **completely free from decoding glitches**.
""",
    "cheat_sheet_markdown": r"""# Engineering Quick Cheat Sheet: Counters Design

### 1. Fundamental Counter Formulas
* **Flip-Flops Required**: $2^n \ge \text{Modulus } N$
* **Max Clock Frequency (Ripple)**: $f_{max} \le \frac{1}{n \cdot t_{pd} + t_{strobe}}$
* **Max Clock Frequency (Synchronous)**: $f_{max} \le \frac{1}{t_{cq} + t_{comb\_max} + t_s}$
* **Ring Counter Modulus**: $\text{Mod} = N$ (for $N$ flip-flops)
* **Johnson Counter Modulus**: $\text{Mod} = 2N$ (for $N$ flip-flops)

### 2. Clocking Conventions for Ripple Counters
| Trigger Type | Desired Count | Clock Signal for Next Stage |
|:---:|:---:|:---:|
| Negative-Edge ($\downarrow$) | UP | $Q$ |
| Negative-Edge ($\downarrow$) | DOWN | $\overline{Q}$ |
| Positive-Edge ($\uparrow$) | UP | $\overline{Q}$ |
| Positive-Edge ($\uparrow$) | DOWN | $Q$ |

### 3. Commercial Counter IC Directory
| IC Number | Type | Maximum Frequency | Clock Type |
|:---|:---|:---|:---|
| **7490** | BCD Decade (2 + 5) | $\sim 42\text{ MHz}$ | Asynchronous |
| **7493** | 4-bit Binary Ripple | $\sim 42\text{ MHz}$ | Asynchronous |
| **74161** | 4-bit Binary Synchronous | $\sim 32\text{ MHz}$ | Synchronous (Asynch Clear) |
| **74163** | 4-bit Binary Synchronous | $\sim 32\text{ MHz}$ | Fully Synchronous |
| **74191** | 4-bit Up/Down Synchronous | $\sim 25\text{ MHz}$ | Synchronous |
""",
    "flashcards": [
        {"q": "What is the modulus of a counter with 5 flip-flops?", "a": "A maximum modulus of 2^5 = 32 states (Mod-32)."},
        {"q": "Why do ripple counters have a lower maximum operating frequency than synchronous counters?", "a": "Because flip-flops are clocked in cascade; propagation delay accumulates proportionally to the number of stages (t_total = n * t_pd)."},
        {"q": "What causes decoding glitches at the output of a ripple counter?", "a": "Staggered flip-flop transitions passing through intermediate transient states (e.g. 011 -> 010 -> 000 -> 100) before reaching the stable final state."},
        {"q": "What is the modulus of an 8-bit Ring Counter?", "a": "Mod-8 (exactly N states for N flip-flops)."},
        {"q": "What is the modulus of an 8-bit Johnson Counter?", "a": "Mod-16 (exactly 2N states for N flip-flops)."},
        {"q": "What is the defining wiring connection of a Johnson (Twisted-Ring) Counter?", "a": "The inverted output of the last flip-flop (Q_bar_N) is fed back to the D input of the first flip-flop (D1)."},
        {"q": "How many gates are required to decode each state of a Johnson counter?", "a": "A single 2-input AND gate per state."},
        {"q": "What is a 'Lockout' condition in synchronous counter design?", "a": "A fault state where the counter enters an unused state and becomes trapped in an isolated sub-loop without returning to the valid sequence."},
        {"q": "What is the function of the 7490 IC?", "a": "An asynchronous BCD decade counter composed of an internal divide-by-2 and a divide-by-5 section."},
        {"q": "What is the key difference between the 74161 and 74163 synchronous counters?", "a": "The 74161 has an asynchronous clear, while the 74163 has a fully synchronous clear that requires an active clock edge."}
    ],
    "mcqs": [
        {
            "stem": "How many flip-flops are required to construct a Mod-25 counter?",
            "option_a": "4",
            "option_b": "5",
            "option_c": "6",
            "option_d": "8",
            "correct_option": "B",
            "explanation": "To count 25 states, 2^n >= 25. Since 2^4 = 16 < 25 and 2^5 = 32 >= 25, a minimum of 5 flip-flops is required.",
            "past_paper_ref": "PU 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In a 4-bit asynchronous binary ripple up-counter using negative-edge triggered flip-flops, the clock of each subsequent stage must be connected to:",
            "option_a": "True output Q of the preceding flip-flop",
            "option_b": "Inverted output Q_bar of the preceding flip-flop",
            "option_c": "Master system clock",
            "option_d": "Clear input pin",
            "correct_option": "A",
            "explanation": "For negative-edge triggered flip-flops, connecting clock inputs to the Q output of the previous stage produces an Up-counter.",
            "past_paper_ref": "FAST 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "If each flip-flop in a 6-bit ripple counter has a propagation delay of 12 ns, what is the maximum clock frequency without external decoding?",
            "option_a": "13.88 MHz",
            "option_b": "83.33 MHz",
            "option_c": "50.0 MHz",
            "option_d": "69.4 MHz",
            "correct_option": "A",
            "explanation": "Total ripple delay = 6 * 12 ns = 72 ns. Maximum frequency fmax = 1 / 72 ns ≈ 13.89 MHz.",
            "past_paper_ref": "NUST 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "How many states does a 6-bit Johnson (Twisted-Ring) counter possess?",
            "option_a": "6",
            "option_b": "12",
            "option_c": "32",
            "option_d": "64",
            "correct_option": "B",
            "explanation": "An N-bit Johnson counter cycles through 2N states. For N=6, 2 * 6 = 12 states.",
            "past_paper_ref": "PU 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "How many unused states exist in a 4-bit Ring Counter?",
            "option_a": "4",
            "option_b": "8",
            "option_c": "12",
            "option_d": "14",
            "correct_option": "C",
            "explanation": "A 4-bit register has 2^4 = 16 total states. A 4-bit Ring counter uses only 4 states (1000, 0100, 0010, 0001). Thus 16 - 4 = 12 states are unused.",
            "past_paper_ref": "FAST 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Which integrated circuit is an industry-standard Asynchronous BCD Decade Counter?",
            "option_a": "7474",
            "option_b": "7490",
            "option_c": "74138",
            "option_d": "74151",
            "correct_option": "B",
            "explanation": "The 7490 is the classic asynchronous decade counter containing internal divide-by-2 and divide-by-5 counters.",
            "past_paper_ref": "UET 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the primary operational advantage of a synchronous counter over a ripple counter?",
            "option_a": "Fewer flip-flops are required",
            "option_b": "Elimination of cumulative ripple delay and drastically higher operating speed",
            "option_c": "No power supply needed",
            "option_d": "Outputs are always analog",
            "correct_option": "B",
            "explanation": "Because all flip-flops clock simultaneously, state change delay is only 1 flip-flop propagation delay regardless of bit width.",
            "past_paper_ref": "NUST 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "To construct a Mod-12 counter using a 4-bit binary ripple counter, which state must be decoded by a NAND gate to assert asynchronous CLEAR?",
            "option_a": "1011 (11)",
            "option_b": "1100 (12)",
            "option_c": "1101 (13)",
            "option_d": "1111 (15)",
            "correct_option": "B",
            "explanation": "To count 0 to 11 (12 states), the counter must be reset upon reaching count 12 (1100). The transient occurrence of 1100 immediately resets the counter to 0.",
            "past_paper_ref": "PU 2021",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "What is the feedback connection used in a 4-bit Ring Counter?",
            "option_a": "D1 = Q4",
            "option_b": "D1 = Q4'",
            "option_c": "D1 = Q1 ⊕ Q4",
            "option_d": "D1 = Q3 * Q4",
            "correct_option": "A",
            "explanation": "A Ring Counter connects the true output of the last flip-flop (Q4) back to the data input of the first flip-flop (D1).",
            "past_paper_ref": "GIKI 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In synchronous counter design, treating unused states as Don't-Cares (X) in K-maps carries what potential risk?",
            "option_a": "The clock pulse width becomes infinite",
            "option_b": "The counter may encounter a lockout condition if powered up into an unused state",
            "option_c": "The power supply voltage doubles",
            "option_d": "Setup time becomes negative",
            "correct_option": "B",
            "explanation": "If unused states loop into each other rather than the main counting sequence, the circuit may enter a permanent lockout trap.",
            "past_paper_ref": "COMSATS 2023",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "What is the modulus of a cascaded counter system consisting of a divide-by-4 stage followed by a divide-by-8 stage?",
            "option_a": "12",
            "option_b": "16",
            "option_c": "32",
            "option_d": "64",
            "correct_option": "C",
            "explanation": "Overall modulus of cascaded frequency dividers is the product of their individual moduli: 4 * 8 = 32.",
            "past_paper_ref": "FAST 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Which flip-flop input equation implements the LSB (Q0) of any standard synchronous binary up-counter using T flip-flops?",
            "option_a": "T0 = 0",
            "option_b": "T0 = 1",
            "option_c": "T0 = Q0",
            "option_d": "T0 = Q0'",
            "correct_option": "B",
            "explanation": "The LSB of a binary counter toggles on every single clock pulse, which corresponds to setting T0 = 1.",
            "past_paper_ref": "PU 2020",
            "difficulty": "Easy",
            "is_high_yield": False
        },
        {
            "stem": "In a 3-bit Johnson counter, what is the binary code immediately following state 111?",
            "option_a": "000",
            "option_b": "011",
            "option_c": "110",
            "option_d": "100",
            "correct_option": "B",
            "explanation": "In a 3-bit Johnson counter, state 111 shifts right while the complement of Q3 (1' = 0) enters D1, yielding 011.",
            "past_paper_ref": "NUST 2021",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "What is the key functional difference between the 74161 and 74163 synchronous counters?",
            "option_a": "74161 counts down, 74163 counts up",
            "option_b": "74161 has asynchronous clear; 74163 has fully synchronous clear",
            "option_c": "74161 uses ECL logic, 74163 uses CMOS",
            "option_d": "74163 has no parallel load inputs",
            "correct_option": "B",
            "explanation": "On the 74161, pulling CLEAR LOW resets outputs immediately. On the 74163, CLEAR only resets outputs upon the next active clock edge.",
            "past_paper_ref": "FAST 2020",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Why are Johnson counters preferred over Ring counters in decoding-sensitive applications?",
            "option_a": "Only 1 bit changes per state transition, preventing decoding glitches",
            "option_b": "They use half the supply voltage",
            "option_c": "They do not need a clock input",
            "option_d": "They have infinite states",
            "correct_option": "A",
            "explanation": "Because adjacent states in a Johnson counter differ by only 1 bit, races between transitioning bits cannot generate intermediate glitch spikes.",
            "past_paper_ref": "PU 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "If an input clock frequency of 100 kHz is applied to a 4-bit binary counter, what is the frequency at the MSB (Q3) output?",
            "option_a": "50 kHz",
            "option_b": "25 kHz",
            "option_c": "12.5 kHz",
            "option_d": "6.25 kHz",
            "correct_option": "D",
            "explanation": "Each stage divides frequency by 2. For 4 stages, the division factor is 2^4 = 16. Frequency = 100 kHz / 16 = 6.25 kHz.",
            "past_paper_ref": "UET 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the modulus of a decade counter?",
            "option_a": "2",
            "option_b": "8",
            "option_c": "10",
            "option_d": "16",
            "correct_option": "C",
            "explanation": "A decade counter (such as a BCD counter) cycles through 10 distinct states (0 through 9).",
            "past_paper_ref": "GIKI 2023",
            "difficulty": "Easy",
            "is_high_yield": False
        },
        {
            "stem": "In designing a synchronous counter with T flip-flops, the excitation input T is derived from which rule?",
            "option_a": "T = Qn + Qn+1",
            "option_b": "T = Qn ⊕ Qn+1",
            "option_c": "T = Qn * Qn+1",
            "option_d": "T = Qn'",
            "correct_option": "B",
            "explanation": "A T flip-flop must toggle (T=1) when Qn and Qn+1 differ, and hold (T=0) when they are identical: T = Qn ⊕ Qn+1.",
            "past_paper_ref": "NUST 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "How many 2-input AND gates are required to decode all 10 states of a 5-bit Johnson Counter?",
            "option_a": "5",
            "option_b": "10",
            "option_c": "16",
            "option_d": "32",
            "correct_option": "B",
            "explanation": "A 5-bit Johnson counter has 2 * 5 = 10 states. Each state is uniquely decoded by a single 2-input AND gate, requiring 10 gates in total.",
            "past_paper_ref": "PU 2021",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "What happens if a ripple counter is clocked at a frequency higher than 1 / (n * tpd)?",
            "option_a": "The counter operates in reverse",
            "option_b": "The flip-flops burn out immediately",
            "option_c": "The higher-order bits fail to update before the next clock pulse arrives, corrupting the count",
            "option_d": "It automatically converts into a synchronous counter",
            "correct_option": "C",
            "explanation": "If clock pulses arrive faster than the total ripple propagation delay, the higher-order flip-flops receive clock transitions from previous cycles late, corrupting states.",
            "past_paper_ref": "FAST 2022",
            "difficulty": "Hard",
            "is_high_yield": True
        },
        {
            "stem": "Which commercial IC is a synchronous 4-bit Up/Down binary counter with a single clock input?",
            "option_a": "7474",
            "option_b": "7490",
            "option_c": "74191",
            "option_d": "74138",
            "correct_option": "C",
            "explanation": "The 74191 is a synchronous 4-bit binary up/down counter featuring a direction control input (Up/Down) and asynchronous preset load.",
            "past_paper_ref": "COMSATS 2021",
            "difficulty": "Easy",
            "is_high_yield": False
        },
        {
            "stem": "For a 4-bit synchronous binary up-counter with T flip-flops, what is the input equation for the MSB flip-flop T3?",
            "option_a": "T3 = Q2",
            "option_b": "T3 = Q2 * Q1 * Q0",
            "option_c": "T3 = Q2 + Q1 + Q0",
            "option_d": "T3 = Q2 ⊕ Q1 ⊕ Q0",
            "correct_option": "B",
            "explanation": "In a binary counter, the MSB toggles only when all lower-order bits are simultaneously 1: T3 = Q2 * Q1 * Q0.",
            "past_paper_ref": "UET 2020",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "How many flip-flops are needed to build a counter that skips no counts and cycles from 0 to 63?",
            "option_a": "5",
            "option_b": "6",
            "option_c": "7",
            "option_d": "8",
            "correct_option": "B",
            "explanation": "The sequence from 0 to 63 contains 64 states. Since 2^6 = 64, exactly 6 flip-flops are required.",
            "past_paper_ref": "PU 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is an Asynchronous Down-Counter constructed with positive-edge triggered flip-flops called if the clocks are driven by the Q outputs?",
            "option_a": "Ripple Up-Counter",
            "option_b": "Ripple Down-Counter",
            "option_c": "Synchronous Ring Counter",
            "option_d": "Johnson Counter",
            "correct_option": "B",
            "explanation": "For positive-edge triggered flip-flops, connecting the clock to the true output Q causes a transition when Q goes 0->1 (which is Q' going 1->0), producing a Down-counter.",
            "past_paper_ref": "NUST 2022",
            "difficulty": "Hard",
            "is_high_yield": True
        },
        {
            "stem": "Why are Mod-N counters with asynchronous feedback reset pulses potentially prone to timing failures at high temperatures?",
            "option_a": "The reset pulse generated by the decode gate is extremely narrow and may terminate before all flip-flops have fully cleared",
            "option_b": "Power dissipation drops to zero",
            "option_c": "Silicon bandgap increases uncontrollably",
            "option_d": "Flip-flops lock into analog oscillation",
            "correct_option": "A",
            "explanation": "As soon as the first flip-flop clears, the decode condition disappears, de-asserting the reset line. If other flip-flops have slightly slower clear delays, they may fail to reset.",
            "past_paper_ref": "FAST 2023",
            "difficulty": "Hard",
            "is_high_yield": True
        }
    ]
}

