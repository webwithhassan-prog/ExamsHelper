"""
BS CS Semester 1: Digital Logic Design (CS-102)
Unit 6: Sequential Logic Fundamentals: Latches & Flip-Flops
Exhaustive high-yield notes, 5 solved PU/FAST/NUST past paper long questions,
engineering cheat sheet, 10 viva flashcards, and 25 explained MCQs.
"""

UNIT_6 = {
    "unit_number": 6,
    "title": "Sequential Logic Fundamentals: Latches & Flip-Flops",
    "estimated_read_time": "35 mins",
    "exam_frequency_tag": "Repeated 9x in PU, FAST, NUST & COMSATS",
    "is_high_yield": True,
    "is_free_preview": False,
    "notes_markdown": r"""# Unit 6: Sequential Logic Fundamentals: Latches & Flip-Flops

Unlike combinational logic circuits whose outputs depend solely upon the present values of inputs, a **sequential logic circuit** possesses memory. Its outputs depend both on the current inputs and on the past history (internal state) of the circuit.

A sequential circuit consists of a combinational logic network interconnected with **storage memory elements** through feedback loops. Sequential systems are broadly classified into:
1. **Synchronous Sequential Circuits**: Internal states transition simultaneously at discrete intervals synchronized by a master periodic clock signal.
2. **Asynchronous Sequential Circuits**: Internal states transition at any time governed solely by propagation delays and incoming input changes without a coordinating clock.

---

## 1. Latches (Asynchronous Bi-Stable Storage)

A **latch** is a level-sensitive bi-stable multivibrator that can maintain one of two stable binary states ($Q=0$ or $Q=1$) indefinitely until stimulated to change.

### 1.1 The SR Latch Using NOR Gates
The basic SR (Set-Reset) latch consists of two cross-coupled NOR gates:

#### Logic Diagram Analysis:
$$Q = \overline{R + \overline{Q}}$$
$$\overline{Q} = \overline{S + Q}$$

#### Function Table:
| $S$ (Set) | $R$ (Reset) | Next State $Q_{next}$ | Output $\overline{Q}_{next}$ | Circuit Operating Mode |
|:---:|:---:|:---:|:---:|:---|
| 0 | 0 | $Q$ | $\overline{Q}$ | **No Change / Memory State** |
| 0 | 1 | 0 | 1 | **Reset State** ($Q=0$) |
| 1 | 0 | 1 | 0 | **Set State** ($Q=1$) |
| 1 | 1 | 0 | 0 | **Invalid / Forbidden State** ($Q = \overline{Q} = 0$, violates complementarity; causes race condition if inputs drop to 00 simultaneously) |

### 1.2 The $\overline{S}\,\overline{R}$ Latch Using NAND Gates
When cross-coupling NAND gates, the control inputs become **Active-LOW** ($\overline{S}, \overline{R}$):
* $\overline{S}=1, \overline{R}=1 \implies$ No Change (Hold memory).
* $\overline{S}=0, \overline{R}=1 \implies$ Set ($Q=1$).
* $\overline{S}=1, \overline{R}=0 \implies$ Reset ($Q=0$).
* $\overline{S}=0, \overline{R}=0 \implies$ **Forbidden / Invalid State** ($Q = \overline{Q} = 1$).

### 1.3 The Gated D Latch (Transparent Latch)
To eliminate the hazardous forbidden state of the SR latch, the **D (Data) Latch** enforces $R = \overline{S}$ by connecting input $D$ directly to Set and through an inverter to Reset. An Enable ($EN$) control line gates the latch:
* When $EN = 1$: The latch is **transparent**; output $Q$ follows input $D$ immediately ($Q = D$).
* When $EN = 0$: The latch is **opaque / disabled**; output $Q$ latches and holds its last state, ignoring changes on $D$.

---

## 2. Clocking Principles & Edge-Triggering

Level-sensitive latches can sample inputs multiple times during the pulse duration if the enable input remains HIGH. To achieve precise, deterministic state transitions in synchronous architectures, **Edge-Triggered Flip-Flops** are employed.

An edge-triggered flip-flop changes its output state only at a precise instant:
* **Positive-Edge (Rising Edge) Triggered**: Transitions occur during the $0 \to 1$ transition of the clock pulse. (Symbol: Triangle on clock input pin).
* **Negative-Edge (Falling Edge) Triggered**: Transitions occur during the $1 \to 0$ transition of the clock pulse. (Symbol: Inversion bubble followed by a triangle on clock input pin).

---

## 3. Flip-Flop Architectures

### 3.1 Edge-Triggered D Flip-Flop
The D flip-flop stores 1 bit of data. On the active clock edge:
$$Q(t+1) = D$$
It is the standard memory cell for CPU pipeline registers, register files, and shift registers.

### 3.2 Edge-Triggered JK Flip-Flop
The JK flip-flop is a versatile, universal flip-flop that refines the SR latch by using feedback to eliminate the invalid condition:
* $J$ corresponds to Set.
* $K$ corresponds to Reset.
* When $J=K=1$, the flip-flop **toggles** (inverts its state: $Q(t+1) = \overline{Q(t)}$).

#### Characteristic Table:
| $J$ | $K$ | Present State $Q(t)$ | Next State $Q(t+1)$ | Operation |
|:---:|:---:|:---:|:---:|:---|
| 0 | 0 | 0 | 0 | Hold (No change) |
| 0 | 0 | 1 | 1 | Hold (No change) |
| 0 | 1 | 0 | 0 | Reset ($Q=0$) |
| 0 | 1 | 1 | 0 | Reset ($Q=0$) |
| 1 | 0 | 0 | 1 | Set ($Q=1$) |
| 1 | 0 | 1 | 1 | Set ($Q=1$) |
| 1 | 1 | 0 | 1 | **Toggle** |
| 1 | 1 | 1 | 0 | **Toggle** |

---

## 4. The Race-Around Condition in JK Flip-Flops

### 4.1 Root Cause & Mechanism
In a level-triggered JK flip-flop, the **race-around condition** occurs when:
1. Both inputs $J = 1$ and $K = 1$.
2. The clock pulse width $t_p$ is significantly longer than the internal propagation delay $t_{pd}$ of the logic gates forming the flip-flop ($t_p > t_{pd}$).

Under these conditions, when the clock goes HIGH, the output toggles after delay $t_{pd}$. This new complementary output feeds back to the input gates while the clock is still HIGH, causing the output to toggle again after another delay $t_{pd}$. The output oscillates continuously between $0$ and $1$ for the entire duration of $t_p$:
$$\text{Number of toggles} = \left\lfloor \frac{t_p}{t_{pd}} \right\rfloor$$
When the clock pulse drops LOW, the final state of $Q$ is indeterminate and unpredictable.

### 4.2 Solutions to Race-Around Condition
1. **Pulse Narrowing**: Enforcing $t_p < t_{pd}$ using edge-detector differentiating RC circuits (difficult to control across temperature and silicon process variations).
2. **Master-Slave JK Architecture**: The definitive hardware solution.
3. **True Edge-Triggered Flip-Flops**: Using internal 3-latch cross-coupled structures.

---

## 5. Master-Slave JK Flip-Flop Architecture

A **Master-Slave JK Flip-Flop** consists of two cascaded stages:
1. **Master Stage**: Clocked directly by the positive clock signal $CLK$.
2. **Slave Stage**: Clocked by the inverted clock signal $\overline{CLK}$ through an inverter.

```
       +--------------------+          +--------------------+
J ---->|                    |          |                    |
       |       MASTER       |--------->|       SLAVE        |----> Q
CLK -->|    (Active HIGH)   |    +---->|    (Active LOW)    |
       |                    |    |     |                    |----> Q_bar
K ---->|                    |    |     |                    |
       +--------------------+    |     +--------------------+
                 |               |               |
                 +---[ NOT ]-----+               |
                 |                               |
                 +-------------------------------+ (Feedback to Master)
```

### 5.1 Operating Phases
* **Phase 1: Clock is HIGH ($CLK=1, \overline{CLK}=0$)**:
  - The Master stage is enabled. It samples inputs $J$ and $K$ and updates its intermediate outputs $Y$ and $\overline{Y}$.
  - The Slave stage is disabled ($\overline{CLK}=0$). The external outputs $Q$ and $\overline{Q}$ remain isolated and locked to their previous values.
* **Phase 2: Clock transitions to LOW ($CLK=0, \overline{CLK}=1$)**:
  - The Master stage is disabled ($CLK=0$). Its internal state is frozen, isolating it from external $J$ and $K$ changes.
  - The Slave stage is enabled ($\overline{CLK}=1$). It copies the internal state from the Master ($Y \to Q$).
* **Why Race-Around Is Completely Eliminated**:
  At no instant are both Master and Slave simultaneously enabled. The feedback loops from the final outputs $Q$ and $\overline{Q}$ travel back to the Master, but the Master is disabled when the Slave updates. Thus, toggling can happen **at most once per clock cycle**.

---

## 6. Comprehensive Flip-Flop Representations

### 6.1 Characteristic Equations (Algebraic Next-State Logic)
Derived by plotting the Characteristic Tables onto 2-variable K-maps with variables $(Q, \text{Inputs})$:
* **SR Flip-Flop**:
  $$Q(t+1) = S + \overline{R}Q \quad \text{with constraint } S \cdot R = 0$$
* **D Flip-Flop**:
  $$Q(t+1) = D$$
* **JK Flip-Flop**:
  $$Q(t+1) = J\overline{Q} + \overline{K}Q$$
* **T Flip-Flop**:
  $$Q(t+1) = T \oplus Q = T\overline{Q} + \overline{T}Q$$

### 6.2 Excitation Tables (Synthesis Design Rules)
While characteristic tables answer *"Given inputs and present state, what is the next state?"*, **excitation tables** answer the reverse question critical for hardware synthesis:
$$\text{"Given present state } Q(t) \text{ and desired next state } Q(t+1)\text{, what inputs must be applied?"}$$

| Present State $Q(t)$ | Desired Next State $Q(t+1)$ | SR Flip-Flop ($S, R$) | JK Flip-Flop ($J, K$) | D Flip-Flop ($D$) | T Flip-Flop ($T$) |
|:---:|:---:|:---:|:---:|:---:|:---:|
| 0 | 0 | $0, X$ | $0, X$ | 0 | 0 |
| 0 | 1 | $1, 0$ | $1, X$ | 1 | 1 |
| 1 | 0 | $0, 1$ | $X, 1$ | 0 | 1 |
| 1 | 1 | $X, 0$ | $X, 0$ | 1 | 0 |

*(Note: $X$ indicates a Don't-Care condition, allowing significant logic gate minimization in counters and FSMs).*

---

## 7. Flip-Flop Conversion Methodology

To convert an **Available Flip-Flop** (type A) into a **Target Flip-Flop** (type B):
1. **Construct Conversion Table**: List target inputs, present state $Q(t)$, and resulting desired next state $Q(t+1)$.
2. **Determine Required Excitation**: Use the excitation table of the available flip-flop to determine the required inputs for each row.
3. **K-Map Minimization**: Express the available flip-flop inputs as minimal SOP functions of the target inputs and present state $Q(t)$.
4. **Draw Logic Circuit**: Connect the synthesized combinational logic to the inputs of the available flip-flop.

---

## 8. Timing Parameters & Metastability

In practical high-speed digital designs, flip-flops are physical silicon circuits subject to analog setup and hold window constraints:
* **Setup Time ($t_s$)**: The minimum duration that the data input ($D$) must remain stable **before** the active clock edge.
* **Hold Time ($t_h$)**: The minimum duration that the data input ($D$) must remain stable **after** the active clock edge.
* **Propagation Delay ($t_{cq}$)**: Time required for output $Q$ to transition after the active clock edge.
* **Metastability**: If data changes within the aperture window $(t_s + t_h)$, the internal cross-coupled transistors may enter a quasi-stable equilibrium between logic 0 and logic 1, causing prolonged non-deterministic voltages and system crashes.
* **Maximum Clock Frequency Constraint**:
  $$T_{clk} \ge t_{cq} + t_{comb} + t_s \implies f_{max} = \frac{1}{t_{cq} + t_{comb} + t_s}$$
""",
    "past_papers_markdown": r"""# Solved Past Paper Long Questions: Latches & Flip-Flops

---

### [Question 1] Punjab University (PU) — 10 Marks
**Q: What is the Race-Around Condition in JK Flip-Flops? Explain its cause using timing diagrams. Explain how the Master-Slave JK Flip-Flop architecture resolves this problem.**

#### Model Answer & Marking Scheme:
* **(a) Definition & Cause of Race-Around Condition (3 Marks)**:
  - In a level-triggered JK flip-flop, when both inputs are asserted HIGH ($J=K=1$), the device operates in toggle mode ($Q_{next} = \overline{Q}$).
  - Let $t_{pd}$ be the propagation delay of the flip-flop and $t_p$ be the duration of the clock pulse.
  - If $t_p > t_{pd}$, the output toggles after delay $t_{pd}$, and since the clock pulse is still active ($CLK=1$), the newly inverted output feeds back into the input AND gates, causing the circuit to toggle again after another delay $t_{pd}$.
  - The output oscillates continuously between 0 and 1 at frequency $f_{osc} = \frac{1}{2 t_{pd}}$. When the clock returns to 0, the final state is unpredictable and indeterminate. This hazardous phenomenon is known as the **Race-Around Condition**.

* **(b) Master-Slave JK Flip-Flop Architecture (4 Marks)**:
  - The Master-Slave JK Flip-Flop consists of two separate flip-flop stages connected in series:
    1. **Master**: A clocked JK latch enabled directly by $CLK$.
    2. **Slave**: An SR latch enabled by the inverted clock $\overline{CLK}$.
  - The master receives external inputs $J$ and $K$, along with feedback connections from the final outputs of the slave ($Q$ and $\overline{Q}$).

* **(c) Operational Proof of Race Elimination (3 Marks)**:
  - **When $CLK = 1$**:
    - The Master is active and samples inputs $J$ and $K$ with feedback from the slave. Intermediate outputs $Y$ and $\overline{Y}$ are set.
    - The Slave is disabled because $\overline{CLK} = 0$. The outputs $Q$ and $\overline{Q}$ remain unchanged.
  - **When $CLK = 0$**:
    - The Master is disabled ($CLK = 0$), freezing its outputs $Y$ and $\overline{Y}$ regardless of any fluctuations on $J$ and $K$.
    - The Slave is enabled ($\overline{CLK} = 1$), copying the state of $Y$ and $\overline{Y}$ to the external outputs $Q$ and $\overline{Q}$.
  - **Conclusion**: The Master and Slave are never active at the same time. The feedback path cannot propagate around the loop more than once per clock cycle. Therefore, state toggling occurs **strictly once per clock cycle**, completely eliminating the race-around condition.

---

### [Question 2] FAST-NUCES Semester Examination — 10 Marks
**Q: Convert an SR Flip-Flop into a JK Flip-Flop. Show the conversion table, K-maps for inputs $S$ and $R$, minimal Boolean equations, and the resulting circuit diagram.**

#### Model Answer & Marking Scheme:
* **(a) Conversion Table (4 Marks)**:
  - Target: JK Flip-Flop with inputs $J, K$. Available: SR Flip-Flop with inputs $S, R$.
  - Desired next state $Q_{next} = J\overline{Q} + \overline{K}Q$.
  - Using the SR Excitation Table:
    - $0 \to 0 \implies S=0, R=X$
    - $0 \to 1 \implies S=1, R=0$
    - $1 \to 0 \implies S=0, R=1$
    - $1 \to 1 \implies S=X, R=0$

  | $J$ | $K$ | Present State $Q$ | Desired $Q_{next}$ | Required Input $S$ | Required Input $R$ |
  |:---:|:---:|:---:|:---:|:---:|:---:|
  | 0 | 0 | 0 | 0 | 0 | X |
  | 0 | 0 | 1 | 1 | X | 0 |
  | 0 | 1 | 0 | 0 | 0 | X |
  | 0 | 1 | 1 | 0 | 0 | 1 |
  | 1 | 0 | 0 | 1 | 1 | 0 |
  | 1 | 0 | 1 | 1 | X | 0 |
  | 1 | 1 | 0 | 1 | 1 | 0 |
  | 1 | 1 | 1 | 0 | 0 | 1 |

* **(b) K-Map Minimization (4 Marks)**:
  - **For Input $S(J, K, Q)$**:
    - Minterms: $m_4 (100), m_6 (110) \implies 1$s.
    - Don't Cares: $m_1 (001), m_5 (101) \implies X$s.
    - Grouping cells $(4, 6)$:
      $$S = J\overline{Q}$$
  - **For Input $R(J, K, Q)$**:
    - Minterms: $m_3 (011), m_7 (111) \implies 1$s.
    - Don't Cares: $m_0 (000), m_2 (010) \implies X$s.
    - Grouping cells $(3, 7)$:
      $$R = KQ$$

* **(c) Circuit Implementation (2 Marks)**:
  - Connect a 2-input AND gate to the $S$ input of the SR flip-flop with inputs $J$ and $\overline{Q}$.
  - Connect a 2-input AND gate to the $R$ input of the SR flip-flop with inputs $K$ and $Q$.
  - Clock signal connects directly to the clock input of the SR flip-flop.

---

### [Question 3] NUST Semester Examination — 10 Marks
**Q: Define Setup Time ($t_s$), Hold Time ($t_h$), and Metastability. A synchronous digital system uses D flip-flops with $t_s = 2.5\text{ ns}$, $t_h = 1.2\text{ ns}$, and $t_{cq} = 3.8\text{ ns}$. The combinational logic path delay between flip-flops satisfies $1.5\text{ ns} \le t_{comb} \le 5.7\text{ ns}$.**
**(a) Calculate the maximum safe operating clock frequency ($f_{max}$).**
**(b) Determine if any hold-time violations occur.**

#### Model Answer & Marking Scheme:
* **(a) Definitions (3 Marks)**:
  - **Setup Time ($t_s$)**: The minimum required time interval for which the synchronous data input must remain stable prior to the triggering edge of the clock signal.
  - **Hold Time ($t_h$)**: The minimum required time interval for which the synchronous data input must remain stable following the triggering edge of the clock signal.
  - **Metastability**: An unstable equilibrium state occurring when setup or hold timing constraints are violated. The internal nodes hover at an intermediate voltage level for an unpredictable duration before settling to a valid logic 0 or 1, potentially propagating corrupted data.

* **(b) Maximum Clock Frequency Calculation (4 Marks)**:
  - In a synchronous register-to-register path:
    $$T_{clk\_min} \ge t_{cq} + t_{comb\_max} + t_s$$
  - Substituting given values:
    $$T_{clk\_min} = 3.8\text{ ns} + 5.7\text{ ns} + 2.5\text{ ns} = 12.0\text{ ns}$$
  - The maximum safe operating frequency is:
    $$f_{max} = \frac{1}{T_{clk\_min}} = \frac{1}{12.0 \times 10^{-9}\text{ s}} \approx 83.33\text{ MHz}$$

* **(c) Hold Time Violation Verification (3 Marks)**:
  - For hold time timing verification, the data path must remain stable for at least $t_h$ after the clock edge:
    $$t_{cq\_min} + t_{comb\_min} \ge t_h$$
  - Since $t_{cq\_min}$ is not separately specified, we assume $t_{cq\_min} \approx t_{cq} = 3.8\text{ ns}$:
    $$\text{Contamination Delay} = 3.8\text{ ns} + 1.5\text{ ns} = 5.3\text{ ns}$$
  - Since $5.3\text{ ns} > t_h (1.2\text{ ns})$, the hold time constraint is satisfied with a safety margin of $5.3 - 1.2 = 4.1\text{ ns}$. No hold-time violation occurs.

---

### [Question 4] Punjab University (PU) — 10 Marks
**Q: Construct the Excitation Tables for SR, JK, D, and T flip-flops. Differentiate clearly between Characteristic Tables and Excitation Tables, and explain why excitation tables are required for sequential circuit synthesis.**

#### Model Answer & Marking Scheme:
* **(a) Difference Between Tables (3 Marks)**:
  - **Characteristic Table**: Defines the functional behavior of a flip-flop. Inputs are the current input signals and the present state $Q(t)$; the output is the resulting next state $Q(t+1)$. Used primarily for circuit analysis and simulation.
  - **Excitation Table**: Reverses the relationship. Inputs are the present state $Q(t)$ and the desired next state $Q(t+1)$; the outputs are the excitation inputs needed to produce that transition. Indispensable for circuit synthesis and design.

* **(b) Combined Master Excitation Table (4 Marks)**:
  | Transition $Q(t) \to Q(t+1)$ | Transition Type | SR Inputs ($S, R$) | JK Inputs ($J, K$) | D Input ($D$) | T Input ($T$) |
  |:---:|:---|:---:|:---:|:---:|:---:|
  | $0 \to 0$ | Hold Low | $0, X$ | $0, X$ | 0 | 0 |
  | $0 \to 1$ | Set High | $1, 0$ | $1, X$ | 1 | 1 |
  | $1 \to 0$ | Reset Low | $0, 1$ | $X, 1$ | 0 | 1 |
  | $1 \to 1$ | Hold High | $X, 0$ | $X, 0$ | 1 | 0 |

* **(c) Importance in Synthesis (3 Marks)**:
  - During counter or FSM design, the designer begins with a desired sequence of states (e.g., $00 \to 01 \to 10 \to 11$).
  - For each state bit transition, the excitation table specifies the required input levels.
  - Because JK and SR flip-flops have Don't-Care ($X$) entries in their excitation tables, they allow significant reduction in K-maps, leading to simpler, cheaper logic circuits with fewer gates compared to D flip-flops.

---

### [Question 5] FAST-NUCES Semester Examination — 10 Marks
**Q: Convert a D Flip-Flop into a T Flip-Flop and a T Flip-Flop into a D Flip-Flop. Show all conversion excitation tables, K-maps, and logic circuits.**

#### Model Answer & Marking Scheme:
* **(a) Converting D Flip-Flop to T Flip-Flop (5 Marks)**:
  - Desired Target: T Flip-Flop ($T$). Available: D Flip-Flop ($D$).
  - Characteristic of T Flip-Flop: $Q_{next} = T \oplus Q$.
  - D Flip-Flop Excitation rule: $D = Q_{next}$.

  | $T$ | Present State $Q$ | Desired Next State $Q_{next}$ | Required Input $D$ |
  |:---:|:---:|:---:|:---:|
  | 0 | 0 | 0 | 0 |
  | 0 | 1 | 1 | 1 |
  | 1 | 0 | 1 | 1 |
  | 1 | 1 | 0 | 0 |

  - **Boolean Equation**:
    $$D = T\overline{Q} + \overline{T}Q = T \oplus Q$$
  - **Circuit**: Connect an XOR gate to input $D$ with inputs $T$ and output $Q$.

* **(b) Converting T Flip-Flop to D Flip-Flop (5 Marks)**:
  - Desired Target: D Flip-Flop ($D$). Available: T Flip-Flop ($T$).
  - Desired Next State: $Q_{next} = D$.
  - T Flip-Flop Excitation rule: $T = 1$ when state changes ($Q \ne Q_{next}$), $T = 0$ when state holds ($Q = Q_{next}$).

  | $D$ | Present State $Q$ | Desired Next State $Q_{next}$ | Required Input $T$ |
  |:---:|:---:|:---:|:---:|
  | 0 | 0 | 0 | 0 |
  | 0 | 1 | 0 | 1 |
  | 1 | 0 | 1 | 1 |
  | 1 | 1 | 1 | 0 |

  - **Boolean Equation**:
    $$T = D\overline{Q} + \overline{D}Q = D \oplus Q$$
  - **Circuit**: Connect an XOR gate to input $T$ with inputs $D$ and output $Q$.
""",
    "cheat_sheet_markdown": r"""# Engineering Quick Cheat Sheet: Latches & Flip-Flops

### 1. Characteristic Equations
* **SR**: $Q(t+1) = S + \overline{R}Q \quad (\text{Constraint: } SR = 0)$
* **D**: $Q(t+1) = D$
* **JK**: $Q(t+1) = J\overline{Q} + \overline{K}Q$
* **T**: $Q(t+1) = T \oplus Q = T\overline{Q} + \overline{T}Q$

### 2. Universal Excitation Matrix
| $Q_n \to Q_{n+1}$ | $S, R$ | $J, K$ | $D$ | $T$ |
|:---:|:---:|:---:|:---:|:---:|
| $0 \to 0$ | $0, X$ | $0, X$ | $0$ | $0$ |
| $0 \to 1$ | $1, 0$ | $1, X$ | $1$ | $1$ |
| $1 \to 0$ | $0, 1$ | $X, 1$ | $0$ | $1$ |
| $1 \to 1$ | $X, 0$ | $X, 0$ | $1$ | $0$ |

### 3. Timing Formulas
* **Clock Period**: $T_{clk} \ge t_{cq} + t_{comb} + t_s$
* **Maximum Clock Frequency**: $f_{max} = \frac{1}{T_{clk}}$
* **Hold Time Condition**: $t_{cq} + t_{comb\_min} \ge t_h$

### 4. Commercial IC Reference
| IC Number | Description | Technology |
|:---|:---|:---|
| **7474** | Dual Positive-Edge-Triggered D Flip-Flops with Preset & Clear | TTL |
| **7476** | Dual Master-Slave JK Flip-Flops with Preset & Clear | TTL |
| **74107** | Dual Negative-Edge-Triggered JK Flip-Flops | TTL |
| **74374** | Octal Edge-Triggered D-Type Flip-Flops (3-State Outputs) | TTL/CMOS |
""",
    "flashcards": [
        {"q": "What is the key functional difference between a latch and a flip-flop?", "a": "A latch is level-sensitive (transparent while enable is high), whereas a flip-flop is edge-triggered (samples inputs and transitions strictly on the clock edge)."},
        {"q": "What causes the race-around condition in a JK flip-flop?", "a": "When J=K=1 in a level-triggered JK flip-flop and the clock pulse width (tp) exceeds the internal gate propagation delay (tpd), the output toggles repeatedly and uncontrollably."},
        {"q": "How does the Master-Slave JK architecture eliminate the race-around condition?", "a": "The Master latch is enabled when CLK=1 while the Slave is disabled. When CLK drops to 0, the Master disables and the Slave enables. Feedback cannot travel around the loop simultaneously."},
        {"q": "What is the characteristic equation of a JK flip-flop?", "a": "Q(next) = J * Q_bar + K_bar * Q."},
        {"q": "What excitation input values (J, K) are required for a 0 -> 1 transition?", "a": "J = 1, K = X (Don't-Care)."},
        {"q": "What excitation input values (S, R) are required for a 1 -> 1 transition?", "a": "S = X (Don't-Care), R = 0."},
        {"q": "Define flip-flop setup time (ts).", "a": "The minimum time that data input must remain stable before the triggering clock edge occurs."},
        {"q": "What condition causes metastability in a flip-flop?", "a": "Changing the data input within the setup or hold time aperture window around the active clock edge."},
        {"q": "How is a T flip-flop constructed from a D flip-flop?", "a": "By connecting an XOR gate to input D, with inputs driven by T and output Q: D = T XOR Q."},
        {"q": "What are the asynchronous Preset and Clear inputs used for?", "a": "To initialize a flip-flop to 1 (Preset) or 0 (Clear) immediately, overriding the clock and synchronous data inputs."}
    ],
    "mcqs": [
        {
            "stem": "Which state of an active-HIGH SR latch (NOR-based) is forbidden or invalid?",
            "option_a": "S = 0, R = 0",
            "option_b": "S = 0, R = 1",
            "option_c": "S = 1, R = 0",
            "option_d": "S = 1, R = 1",
            "correct_option": "D",
            "explanation": "When S=1 and R=1 in a NOR latch, both outputs Q and Q_bar are driven to 0 simultaneously, violating the complementary property. If inputs return to 00 together, a race condition ensues.",
            "past_paper_ref": "PU 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the next state Q(t+1) of a JK flip-flop when J=1, K=1, and present state Q(t)=1?",
            "option_a": "1",
            "option_b": "0",
            "option_c": "Indeterminate",
            "option_d": "High-Impedance",
            "correct_option": "B",
            "explanation": "When J=1 and K=1, the flip-flop toggles its present state. Since Q(t)=1, the next state Q(t+1) becomes 0.",
            "past_paper_ref": "FAST 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "The race-around condition occurs in a JK flip-flop under which of the following conditions?",
            "option_a": "J=0, K=0 and tp < tpd",
            "option_b": "J=1, K=1 and tp > tpd",
            "option_c": "J=1, K=0 and tp = tpd",
            "option_d": "J=0, K=1 and tp > tpd",
            "correct_option": "B",
            "explanation": "When J=K=1 and the clock pulse width tp is greater than the propagation delay tpd, toggling feedback causes multiple toggles during a single clock pulse.",
            "past_paper_ref": "NUST 2022",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "What are the required excitation inputs (J, K) for the state transition from Q(t)=1 to Q(t+1)=1?",
            "option_a": "J=0, K=X",
            "option_b": "J=1, K=0",
            "option_c": "J=X, K=0",
            "option_d": "J=0, K=0",
            "correct_option": "C",
            "explanation": "To maintain state 1, either Hold (J=0, K=0) or Set (J=1, K=0) is valid. Thus, K must be 0, while J can be either 0 or 1 (Don't-Care X).",
            "past_paper_ref": "PU 2023",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "The characteristic equation of the T flip-flop is:",
            "option_a": "Q(t+1) = T * Q",
            "option_b": "Q(t+1) = T + Q",
            "option_c": "Q(t+1) = T ⊕ Q",
            "option_d": "Q(t+1) = T' * Q'",
            "correct_option": "C",
            "explanation": "The T flip-flop inverts Q when T=1 and holds Q when T=0, which matches the XOR function: Q(t+1) = T ⊕ Q.",
            "past_paper_ref": "FAST 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "In a Master-Slave JK flip-flop, the Master is enabled when:",
            "option_a": "Clock pulse is LOW",
            "option_b": "Clock pulse is HIGH",
            "option_c": "Clock is on the falling edge",
            "option_d": "Clear input is active",
            "correct_option": "B",
            "explanation": "The Master stage is enabled during the clock HIGH phase, sampling inputs while the Slave remains isolated. The Slave transfers the state when the clock goes LOW.",
            "past_paper_ref": "UET 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "A flip-flop has setup time ts = 3 ns, propagation delay tcq = 5 ns, and logic delay tcomb = 7 ns. What is the maximum operating frequency?",
            "option_a": "50 MHz",
            "option_b": "66.7 MHz",
            "option_c": "75 MHz",
            "option_d": "100 MHz",
            "correct_option": "B",
            "explanation": "Minimum clock period T = tcq + tcomb + ts = 5 + 7 + 3 = 15 ns. Frequency fmax = 1 / 15 ns ≈ 66.67 MHz.",
            "past_paper_ref": "NUST 2023",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Which flip-flop conversion requires the logic equation D = J * Q_bar + K_bar * Q?",
            "option_a": "Converting JK to D",
            "option_b": "Converting D to JK",
            "option_c": "Converting SR to D",
            "option_d": "Converting T to JK",
            "correct_option": "B",
            "explanation": "To make a D flip-flop behave like a JK flip-flop, input D must be fed the next state of a JK flip-flop, which is D = J * Q' + K' * Q.",
            "past_paper_ref": "PU 2021",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "What is the commercial IC number for a Dual Positive-Edge-Triggered D Flip-Flop?",
            "option_a": "7400",
            "option_b": "7474",
            "option_c": "7476",
            "option_d": "74138",
            "correct_option": "B",
            "explanation": "The 7474 is the standard dual positive-edge-triggered D-type flip-flop with individual preset and clear inputs.",
            "past_paper_ref": "GIKI 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What happens if the data input of a D flip-flop transitions within the setup time window?",
            "option_a": "The flip-flop enters a permanent short-circuit",
            "option_b": "The flip-flop may exhibit metastability",
            "option_c": "The clock frequency increases automatically",
            "option_d": "Output Q is forced to logic 0 immediately",
            "correct_option": "B",
            "explanation": "Violating setup time can cause the internal storage loop to enter a metastable state, hovering at an intermediate voltage for an indeterminate duration.",
            "past_paper_ref": "COMSATS 2023",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "In an edge-triggered D flip-flop, how long must data remain stable AFTER the active clock edge?",
            "option_a": "Setup time (ts)",
            "option_b": "Hold time (th)",
            "option_c": "Propagation delay (tcq)",
            "option_d": "Clock period (Tclk)",
            "correct_option": "B",
            "explanation": "Hold time is defined as the minimum time interval for which the data must remain unchanged after the active clock edge.",
            "past_paper_ref": "FAST 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Which flip-flop excitation requires inputs S=0, R=1?",
            "option_a": "Transition from 0 to 0",
            "option_b": "Transition from 0 to 1",
            "option_c": "Transition from 1 to 0",
            "option_d": "Transition from 1 to 1",
            "correct_option": "C",
            "explanation": "To transition from state 1 to state 0, the flip-flop must be reset (S=0, R=1).",
            "past_paper_ref": "PU 2020",
            "difficulty": "Easy",
            "is_high_yield": False
        },
        {
            "stem": "How can a JK flip-flop be converted into a T (Toggle) flip-flop?",
            "option_a": "Connect J to GND and K to VCC",
            "option_b": "Tie J and K inputs together to form input T",
            "option_c": "Invert J and connect it to K",
            "option_d": "Connect Q to J and Q_bar to K",
            "correct_option": "B",
            "explanation": "Connecting J and K together creates a T flip-flop: when T=0 (J=K=0), it holds state; when T=1 (J=K=1), it toggles.",
            "past_paper_ref": "NUST 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the primary operational difference between asynchronous and synchronous inputs on a flip-flop?",
            "option_a": "Asynchronous inputs affect the flip-flop state immediately without waiting for a clock edge",
            "option_b": "Synchronous inputs ignore the clock",
            "option_c": "Asynchronous inputs require twice the voltage",
            "option_d": "Synchronous inputs only work during power-down",
            "correct_option": "A",
            "explanation": "Asynchronous inputs (such as PRESET and CLEAR) override the clock and data inputs, instantly forcing the flip-flop to 1 or 0.",
            "past_paper_ref": "FAST 2020",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the required T input for a state transition from Q(t)=1 to Q(t+1)=0?",
            "option_a": "0",
            "option_b": "1",
            "option_c": "X (Don't-Care)",
            "option_d": "High-Impedance",
            "correct_option": "B",
            "explanation": "Because the state changes from 1 to 0 (a toggle), the T input must be asserted to 1.",
            "past_paper_ref": "PU 2022",
            "difficulty": "Easy",
            "is_high_yield": False
        },
        {
            "stem": "For an active-LOW NAND SR latch, which input combination produces the forbidden state?",
            "option_a": "S' = 1, R' = 1",
            "option_b": "S' = 0, R' = 1",
            "option_c": "S' = 1, R' = 0",
            "option_d": "S' = 0, R' = 0",
            "correct_option": "D",
            "explanation": "In a cross-coupled NAND latch, inputs are active-LOW. Applying S'=0, R'=0 forces both outputs to 1, violating complementarity.",
            "past_paper_ref": "UET 2021",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "What is the characteristic equation of the SR flip-flop?",
            "option_a": "Q(t+1) = S + R * Q",
            "option_b": "Q(t+1) = S + R' * Q (with SR=0)",
            "option_c": "Q(t+1) = S' + R * Q'",
            "option_d": "Q(t+1) = S ⊕ R ⊕ Q",
            "correct_option": "B",
            "explanation": "The next state equation for an SR flip-flop is Q(t+1) = S + R' * Q, subject to the condition that S and R cannot both be 1 (SR=0).",
            "past_paper_ref": "GIKI 2023",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "Why are D flip-flops predominantly preferred in modern VLSI register design over JK flip-flops?",
            "option_a": "They require only one input line per bit, reducing routing congestion and silicon area",
            "option_b": "They are completely immune to setup time violations",
            "option_c": "They do not require power supply connections",
            "option_d": "They operate using analog current mirrors",
            "correct_option": "A",
            "explanation": "A D flip-flop requires only a single data wire, halving routing complexity compared to JK flip-flops in dense VLSI circuits.",
            "past_paper_ref": "NUST 2023",
            "difficulty": "Medium",
            "is_high_yield": True
        },
        {
            "stem": "In a Master-Slave JK flip-flop, when does the Slave stage transfer its data to the output Q?",
            "option_a": "On the rising edge of the clock",
            "option_b": "During the LOW level or falling edge of the clock",
            "option_c": "Continuously at all times",
            "option_d": "Only when J=0 and K=0",
            "correct_option": "B",
            "explanation": "The Slave is clocked by the inverted clock signal; it samples the Master and drives external output Q when CLK transitions LOW.",
            "past_paper_ref": "PU 2021",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the excitation condition for a D flip-flop?",
            "option_a": "D = Q(t)",
            "option_b": "D = Q(t+1)",
            "option_c": "D = Q(t) ⊕ Q(t+1)",
            "option_d": "D = Q(t) * Q(t+1)",
            "correct_option": "B",
            "explanation": "Because a D flip-flop copies its input to the next state, the excitation input D must simply equal the desired next state: D = Q(t+1).",
            "past_paper_ref": "FAST 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "Which problem does the transparent D latch exhibit that makes it unsuitable for shift registers?",
            "option_a": "It cannot store binary data",
            "option_b": "Data races straight through all cascaded stages during the active enable level",
            "option_c": "It requires dual polarity power supplies",
            "option_d": "It consumes infinite static current",
            "correct_option": "B",
            "explanation": "Because a latch is transparent while enabled, data applied to the first latch would propagate through all cascaded latches within a single clock cycle.",
            "past_paper_ref": "COMSATS 2021",
            "difficulty": "Hard",
            "is_high_yield": True
        },
        {
            "stem": "What is the commercial IC number for a Dual Master-Slave JK Flip-Flop?",
            "option_a": "7474",
            "option_b": "7476",
            "option_c": "7486",
            "option_d": "74151",
            "correct_option": "B",
            "explanation": "The 7476 is the classic dual master-slave JK flip-flop IC with preset and clear inputs.",
            "past_paper_ref": "UET 2020",
            "difficulty": "Easy",
            "is_high_yield": False
        },
        {
            "stem": "If an edge-triggered D flip-flop has a propagation delay tcq = 4 ns, when does output Q reflect input D?",
            "option_a": "Immediately when D changes",
            "option_b": "4 ns after the active clock edge occurs",
            "option_c": "4 ns before the clock edge occurs",
            "option_d": "Halfway through the clock period",
            "correct_option": "B",
            "explanation": "Propagation delay tcq is the time interval between the arrival of the triggering clock edge and the corresponding change at output Q.",
            "past_paper_ref": "PU 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "What is the state transition when an edge-triggered D flip-flop has D=0 and present state Q=1?",
            "option_a": "Q changes from 1 to 0 on the active clock edge",
            "option_b": "Q remains at 1 indefinitely",
            "option_c": "Q oscillates between 1 and 0",
            "option_d": "Q becomes high-impedance",
            "correct_option": "A",
            "explanation": "On the active clock edge, the D flip-flop captures the value D=0, causing output Q to transition from 1 to 0.",
            "past_paper_ref": "NUST 2022",
            "difficulty": "Easy",
            "is_high_yield": True
        },
        {
            "stem": "To convert a JK flip-flop into a D flip-flop, what external connection is made?",
            "option_a": "Connect J = D, and K = D' using an inverter",
            "option_b": "Connect J = D, and K = D directly",
            "option_c": "Connect J = 1, and K = D",
            "option_d": "Connect J = D, and K = 0",
            "correct_option": "A",
            "explanation": "Setting J = D and K = D' ensures that when D=1, J=1, K=0 (Set); when D=0, J=0, K=1 (Reset), mimicking a D flip-flop.",
            "past_paper_ref": "FAST 2023",
            "difficulty": "Easy",
            "is_high_yield": True
        }
    ]
}

