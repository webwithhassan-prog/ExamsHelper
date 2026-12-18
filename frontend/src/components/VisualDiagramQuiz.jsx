import React, { useState } from 'react';
import {
  Eye, EyeOff, Sparkles, CheckCircle2, RotateCcw,
  Award, Info, HelpCircle, Activity, Cpu, Layers, Zap,
  Check, ArrowRight, CornerDownRight, ShieldCheck
} from 'lucide-react';
import { soundSynth } from '../utils/audioSynth';
import { gamificationAPI } from '../api/client';

/**
 * VisualDiagramQuiz - Interactive SVG Image-Occlusion / Pin-Drop Lab
 * 6 High-Yield Medical & CS Architecture Diagrams with Clickable Occlusion Pins.
 * ZERO-EMOJI COMPLIANT: Uses ONLY lucide-react SVG icons.
 */

const DIAGRAMS = [
  // --- BSN DIAGRAM 1: CARDIAC CONDUCTION ---
  {
    id: 'cardiac_conduction',
    track: 'BSN',
    title: 'Heart Chambers, Valves & Cardiac Conduction System',
    description: 'Electrical pacemaker conduction & hemodynamic flow through atria, ventricles and valves.',
    width: 600,
    height: 400,
    pins: [
      { id: 1, x: 260, y: 70, label: 'Sinoatrial (SA) Node', role: 'Primary intrinsic pacemaker firing at 60–100 bpm via HCN funny channels.', ospe: 'Which nerve provides parasympathetic vagal innervation to slow SA rate?' },
      { id: 2, x: 280, y: 150, label: 'Atrioventricular (AV) Node', role: 'Introduces a critical 0.1-second physiological delay to allow ventricular filling.', ospe: 'What is the clinical consequence of complete AV nodal dissociation (3rd-degree block)?' },
      { id: 3, x: 300, y: 210, label: 'Bundle of His & Purkinje Fibers', role: 'Rapid conduction network traversing the interventricular septum to cardiac apex.', ospe: 'Explain why Purkinje conduction velocity (4 m/s) is 20x faster than AV nodal velocity.' },
      { id: 4, x: 360, y: 175, label: 'Mitral (Bicuspid) Valve', role: 'Dual-cusp atrioventricular valve between Left Atrium and Left Ventricle; closure causes S1.', ospe: 'At what phase of the cardiac cycle does Mitral Valve closure occur?' },
      { id: 5, x: 310, y: 125, label: 'Aortic Semilunar Valve', role: 'Guards ascending aorta; opens when left ventricular pressure exceeds 80 mmHg.', ospe: 'In which intercostal space is the aortic valve murmur best auscultated?' },
      { id: 6, x: 370, y: 280, label: 'Left Ventricle Myocardium', role: 'Massive muscular wall (3x thicker than RV) generating 120 mmHg systemic pressure.', ospe: 'Why is the Left Ventricle more susceptible to ischemic infarction than the RV?' }
    ],
    renderSvg: (selectedPin, revealedPins, isAtlas, onPinClick) => (
      <svg viewBox="0 0 600 400" className="w-full h-auto bg-slate-950 rounded-2xl border border-slate-800">
        {/* Heart Outline & Chambers */}
        <path d="M 300,360 C 180,310 140,200 160,110 C 180,60 250,60 300,120 C 350,60 420,60 440,110 C 460,200 420,310 300,360 Z" fill="#1e1b4b" stroke="#6366f1" strokeWidth="3" opacity="0.8" />
        
        {/* Septum & Chamber Lines */}
        <line x1="300" y1="120" x2="300" y2="355" stroke="#4338ca" strokeWidth="6" strokeDasharray="6,4" />
        <line x1="160" y1="190" x2="440" y2="190" stroke="#4338ca" strokeWidth="3" opacity="0.6" />

        {/* Labels for Chambers */}
        <text x="210" y="145" fill="#94a3b8" fontSize="11" fontFamily="sans-serif" fontWeight="bold">Right Atrium</text>
        <text x="350" y="145" fill="#94a3b8" fontSize="11" fontFamily="sans-serif" fontWeight="bold">Left Atrium</text>
        <text x="200" y="270" fill="#94a3b8" fontSize="11" fontFamily="sans-serif" fontWeight="bold">Right Ventricle</text>
        <text x="335" y="270" fill="#94a3b8" fontSize="11" fontFamily="sans-serif" fontWeight="bold">Left Ventricle</text>

        {/* Electrical Conduction Pathway Lines */}
        <path d="M 260,75 Q 275,110 280,145" stroke="#fbbf24" strokeWidth="3" fill="none" strokeDasharray="3,3" />
        <path d="M 280,155 L 300,210 L 260,300 M 300,210 L 340,300" stroke="#fbbf24" strokeWidth="3" fill="none" strokeDasharray="3,3" />

        {/* Pins rendering helper */}
        {renderSvgPins(DIAGRAMS[0].pins, selectedPin, revealedPins, isAtlas, onPinClick)}
      </svg>
    )
  },

  // --- BSN DIAGRAM 2: NEPHRON ---
  {
    id: 'nephron_structure',
    track: 'BSN',
    title: 'Nephron Microanatomy & Countercurrent Multiplier',
    description: 'Renal tubular segments, filtration, electrolyte reabsorption, and urine concentration.',
    width: 600,
    height: 400,
    pins: [
      { id: 1, x: 120, y: 100, label: "Glomerulus & Bowman's Capsule", role: 'Filters 180 Liters of blood plasma daily with GFR ~125 mL/min.', ospe: 'Name the 3 layers of the glomerular filtration membrane barrier.' },
      { id: 2, x: 230, y: 90, label: 'Proximal Convoluted Tubule (PCT)', role: 'Reabsorbs 65% of filtered Na+, water, and 100% of glucose and amino acids.', ospe: 'Which secondary active transport cotransporter reabsorbs glucose in the PCT?' },
      { id: 3, x: 250, y: 240, label: 'Descending Thin Limb of Henle', role: 'Highly permeable to water via Aquaporin-1; impermeable to solutes.', ospe: 'Does the tubular fluid become hypertonic or hypotonic as it descends?' },
      { id: 4, x: 330, y: 220, label: 'Thick Ascending Limb (TAL)', role: 'Active Na+/K+/2Cl- (NKCC2) transport; impermeable to water; diluting segment.', ospe: 'Which major class of diuretic drugs directly inhibits the NKCC2 symporter in the TAL?' },
      { id: 5, x: 420, y: 95, label: 'Distal Convoluted Tubule (DCT)', role: 'Fine-tunes Na+ and Ca2+ reabsorption under aldosterone and PTH regulation.', ospe: 'Which diuretic class inhibits the Na+/Cl- cotransporter in the early DCT?' },
      { id: 6, x: 510, y: 210, label: 'Collecting Duct System', role: 'Final water reabsorption mediated by Vasopressin (ADH) via Aquaporin-2 channels.', ospe: 'What disease occurs when collecting ducts fail to respond to ADH?' }
    ],
    renderSvg: (selectedPin, revealedPins, isAtlas, onPinClick) => (
      <svg viewBox="0 0 600 400" className="w-full h-auto bg-slate-950 rounded-2xl border border-slate-800">
        {/* Cortex / Medulla Boundary */}
        <line x1="50" y1="160" x2="550" y2="160" stroke="#334155" strokeWidth="2" strokeDasharray="4,4" />
        <text x="60" y="150" fill="#64748b" fontSize="10" fontFamily="sans-serif" fontWeight="bold">RENAL CORTEX</text>
        <text x="60" y="180" fill="#64748b" fontSize="10" fontFamily="sans-serif" fontWeight="bold">RENAL MEDULLA</text>

        {/* Glomerulus circle */}
        <circle cx="120" cy="100" r="28" fill="#1e293b" stroke="#e11d48" strokeWidth="3" />
        
        {/* Nephron Tubule Path */}
        <path
          d="M 148,100 C 180,60 220,60 230,90 C 240,120 250,150 250,290 C 250,330 330,330 330,290 C 330,170 330,120 370,100 C 400,80 440,80 460,110 L 510,110 L 510,360"
          fill="none"
          stroke="#06b6d4"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.75"
        />

        {renderSvgPins(DIAGRAMS[1].pins, selectedPin, revealedPins, isAtlas, onPinClick)}
      </svg>
    )
  },

  // --- BSN DIAGRAM 3: NEURON ACTION POTENTIAL ---
  {
    id: 'action_potential',
    track: 'BSN',
    title: 'Neuron Action Potential & Ion Channel Dynamics',
    description: 'Electrophysiological trajectory of voltage-gated Na+ and K+ channels across membrane phases.',
    width: 600,
    height: 400,
    pins: [
      { id: 1, x: 100, y: 280, label: 'Resting Membrane Potential (-70 mV)', role: 'Established by continuous Na+/K+ ATPase electrogenic pump (3 Na+ out, 2 K+ in).', ospe: 'Why is the resting membrane predominantly permeable to potassium ions?' },
      { id: 2, x: 190, y: 235, label: 'Threshold Potential (-55 mV)', role: 'Critical all-or-none trigger point where voltage-gated Na+ activation gates pop open.', ospe: 'Explain the "All-or-None" law of neuronal action potentials.' },
      { id: 3, x: 280, y: 80, label: 'Rapid Depolarization (+30 mV Peak)', role: 'Massive inward sodium influx through opened activation gates of voltage-gated Na+ channels.', ospe: 'What happens to the inactivation gates of Na+ channels at +30 mV?' },
      { id: 4, x: 370, y: 190, label: 'Repolarization Phase', role: 'Delayed rectifier voltage-gated K+ channels open, driving outward K+ efflux.', ospe: 'Which local anesthetic blocks voltage-gated Na+ channels to prevent depolarization?' },
      { id: 5, x: 440, y: 320, label: 'Afterhyperpolarization (-85 mV)', role: 'Slow-closing K+ channels allow extra potassium efflux before baseline is restored.', ospe: 'Which channel restores the membrane back to -70 mV from hyperpolarization?' },
      { id: 6, x: 340, y: 350, label: 'Absolute vs Relative Refractory Period', role: 'Absolute: Na+ channels inactivated; Relative: elevated stimulus can fire new AP.', ospe: 'What prevents an action potential from propagating backward along an axon?' }
    ],
    renderSvg: (selectedPin, revealedPins, isAtlas, onPinClick) => (
      <svg viewBox="0 0 600 400" className="w-full h-auto bg-slate-950 rounded-2xl border border-slate-800">
        {/* Voltage Grid Lines */}
        <line x1="80" y1="80" x2="540" y2="80" stroke="#334155" strokeWidth="1" strokeDasharray="3,3" />
        <text x="35" y="85" fill="#f43f5e" fontSize="10" fontFamily="monospace">+30 mV</text>

        <line x1="80" y1="160" x2="540" y2="160" stroke="#334155" strokeWidth="1" strokeDasharray="3,3" />
        <text x="45" y="165" fill="#94a3b8" fontSize="10" fontFamily="monospace">0 mV</text>

        <line x1="80" y1="240" x2="540" y2="240" stroke="#eab308" strokeWidth="1.5" strokeDasharray="4,4" />
        <text x="30" y="245" fill="#eab308" fontSize="10" fontFamily="monospace">-55 mV</text>

        <line x1="80" y1="280" x2="540" y2="280" stroke="#3b82f6" strokeWidth="1.5" />
        <text x="30" y="285" fill="#3b82f6" fontSize="10" fontFamily="monospace">-70 mV</text>

        {/* Action Potential Waveform */}
        <path
          d="M 80,280 L 160,280 Q 200,270 210,230 L 280,80 L 360,250 Q 420,330 460,330 Q 500,320 540,280"
          fill="none"
          stroke="#10b981"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {renderSvgPins(DIAGRAMS[2].pins, selectedPin, revealedPins, isAtlas, onPinClick)}
      </svg>
    )
  },

  // --- BS CS DIAGRAM 4: VON NEUMANN ARCHITECTURE ---
  {
    id: 'von_neumann',
    track: 'BS CS',
    title: 'Von Neumann Microarchitecture & System Bus Hierarchy',
    description: 'Registers, Control Unit, ALU, and interconnecting Address/Data/Control buses.',
    width: 600,
    height: 400,
    pins: [
      { id: 1, x: 140, y: 90, label: 'Program Counter (PC)', role: 'Holds the memory address of the next machine instruction to be fetched.', ospe: 'How does a branch / jump instruction alter the value of the Program Counter?' },
      { id: 2, x: 260, y: 90, label: 'Instruction Register (IR)', role: 'Holds the binary opcode currently being decoded and executed by the Control Unit.', ospe: 'What happens to the IR during the Fetch vs Execute phases of the instruction cycle?' },
      { id: 3, x: 190, y: 170, label: 'Control Unit (CU)', role: 'Decodes opcodes and generates timed micro-operation control signals to datapath.', ospe: 'Differentiate between Hardwired and Microprogrammed Control Unit architectures.' },
      { id: 4, x: 410, y: 110, label: 'Arithmetic Logic Unit (ALU)', role: 'Executes high-speed fixed-point integer arithmetic and bitwise logic operations.', ospe: 'Explain how the ALU detects signed integer 2s-complement overflow.' },
      { id: 5, x: 190, y: 280, label: 'Memory Address Register (MAR) & MBR', role: 'Interfaces directly with address bus (MAR) and bidirectional data bus (MBR).', ospe: 'If the MAR is 32 bits wide, what is the maximum addressable physical memory capacity?' },
      { id: 6, x: 410, y: 280, label: 'General Purpose Registers & Cache', role: 'Ultra-low-latency on-chip storage (Accumulator, R0–R15, L1 Data Cache).', ospe: 'Why is register-to-register latency (1 clock cycle) 200x faster than DRAM access?' }
    ],
    renderSvg: (selectedPin, revealedPins, isAtlas, onPinClick) => (
      <svg viewBox="0 0 600 400" className="w-full h-auto bg-slate-950 rounded-2xl border border-slate-800">
        {/* CPU Boundary Box */}
        <rect x="70" y="40" width="460" height="320" rx="20" fill="#0f172a" stroke="#3b82f6" strokeWidth="2" opacity="0.9" />
        <text x="85" y="65" fill="#60a5fa" fontSize="12" fontFamily="monospace" fontWeight="bold">CENTRAL PROCESSING UNIT (CPU)</text>

        {/* Registers / Subsystem Boxes */}
        <rect x="90" y="80" width="100" height="50" rx="8" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
        <rect x="210" y="80" width="100" height="50" rx="8" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
        <rect x="120" y="150" width="140" height="70" rx="10" fill="#1e293b" stroke="#8b5cf6" strokeWidth="2" />
        <rect x="340" y="80" width="150" height="80" rx="10" fill="#1e293b" stroke="#ec4899" strokeWidth="2" />
        <rect x="120" y="250" width="140" height="70" rx="10" fill="#1e293b" stroke="#10b981" strokeWidth="2" />
        <rect x="340" y="250" width="150" height="70" rx="10" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />

        {/* System Bus Line */}
        <line x1="260" y1="185" x2="340" y2="185" stroke="#38bdf8" strokeWidth="4" />
        <line x1="260" y1="285" x2="340" y2="285" stroke="#38bdf8" strokeWidth="4" />

        {renderSvgPins(DIAGRAMS[3].pins, selectedPin, revealedPins, isAtlas, onPinClick)}
      </svg>
    )
  },

  // --- BS CS DIAGRAM 5: PROCESS STATE TRANSITION ---
  {
    id: 'process_state',
    track: 'BS CS',
    title: 'Operating System Process State Transitions',
    description: 'Process Control Block (PCB) scheduling lifecycle from admission to termination.',
    width: 600,
    height: 400,
    pins: [
      { id: 1, x: 100, y: 130, label: 'New State', role: 'Process is being spawned; PCB is allocated in kernel memory.', ospe: 'Which OS system call creates a new child process in UNIX / Linux?' },
      { id: 2, x: 240, y: 130, label: 'Ready Queue', role: 'Process resides in main RAM waiting for CPU scheduling dispatch.', ospe: 'Explain the role of the Short-Term CPU Scheduler vs Long-Term Scheduler.' },
      { id: 3, x: 440, y: 130, label: 'Running (CPU Dispatched)', role: 'Instructions are actively executing on CPU cores.', ospe: 'What hardware mechanism allows the OS kernel to preempt a running process?' },
      { id: 4, x: 340, y: 280, label: 'Waiting / Blocked (I/O Wait)', role: 'Process suspended waiting for I/O completion or IPC signal.', ospe: 'Why does a process transition to Blocked rather than remaining in Running during disk I/O?' },
      { id: 5, x: 340, y: 80, label: 'Preempted (Time Slice Expired)', role: 'Timer interrupt forces process back to Ready Queue in Round-Robin.', ospe: 'What state information is preserved in the PCB during a Context Switch?' },
      { id: 6, x: 530, y: 280, label: 'Terminated State', role: 'Process finishes execution; exit status returned; resources deallocated.', ospe: 'What is a "Zombie Process" and how does it differ from an "Orphan Process"?' }
    ],
    renderSvg: (selectedPin, revealedPins, isAtlas, onPinClick) => (
      <svg viewBox="0 0 600 400" className="w-full h-auto bg-slate-950 rounded-2xl border border-slate-800">
        {/* State Bubbles */}
        <circle cx="100" cy="130" r="35" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
        <circle cx="240" cy="130" r="38" fill="#1e293b" stroke="#3b82f6" strokeWidth="3" />
        <circle cx="440" cy="130" r="38" fill="#1e293b" stroke="#10b981" strokeWidth="3" />
        <circle cx="340" cy="280" r="38" fill="#1e293b" stroke="#f59e0b" strokeWidth="3" />
        <circle cx="530" cy="280" r="35" fill="#1e293b" stroke="#ef4444" strokeWidth="2" />

        {/* Transition Arrows */}
        <path d="M 135,130 L 202,130" stroke="#94a3b8" strokeWidth="2" markerEnd="url(#arrow)" />
        <path d="M 278,120 L 402,120" stroke="#10b981" strokeWidth="3" />
        <path d="M 402,140 L 278,140" stroke="#eab308" strokeWidth="2" strokeDasharray="4,4" />
        <path d="M 440,168 L 360,250" stroke="#f59e0b" strokeWidth="2" />
        <path d="M 310,260 L 250,168" stroke="#3b82f6" strokeWidth="2" />
        <path d="M 465,155 L 510,250" stroke="#ef4444" strokeWidth="2" />

        {renderSvgPins(DIAGRAMS[4].pins, selectedPin, revealedPins, isAtlas, onPinClick)}
      </svg>
    )
  },

  // --- BS CS DIAGRAM 6: OSI & TCP/IP STACK ---
  {
    id: 'osi_stack',
    track: 'BS CS',
    title: 'OSI 7-Layer & TCP/IP Encapsulation Protocol Stack',
    description: 'Protocol data units (PDUs), addressing schemes, and physical transmission media.',
    width: 600,
    height: 400,
    pins: [
      { id: 1, x: 190, y: 70, label: 'Application Layer (HTTP, DNS, SSH)', role: 'Generates user application payload and data formatting.', ospe: 'At which OSI layer do protocols like TLS/SSL and DNS operate?' },
      { id: 2, x: 190, y: 130, label: 'Transport Layer (TCP / UDP Segments)', role: 'End-to-end host communication; port addressing; TCP flow & congestion control.', ospe: 'Explain the 3-Way Handshake mechanism in TCP connection establishment.' },
      { id: 3, x: 190, y: 190, label: 'Network Layer (IP Packets / Routers)', role: 'Logical IP addressing (IPv4/IPv6), subnetting, and shortest-path packet routing.', ospe: 'What is the role of the TTL (Time-To-Live) header field in IP packets?' },
      { id: 4, x: 190, y: 250, label: 'Data Link Layer (MAC Frames / Switches)', role: 'Hop-to-hop node delivery, 48-bit MAC addressing, and CRC frame check sequences.', ospe: 'Explain the purpose of the ARP (Address Resolution Protocol) cache.' },
      { id: 5, x: 190, y: 310, label: 'Physical Layer (Bits & Modulation)', role: 'Encodes binary bitstream into electrical voltages, optical pulses, or radio waves.', ospe: 'What is the difference between Baseband and Broadband digital signaling?' },
      { id: 6, x: 420, y: 190, label: 'Packet Encapsulation Envelope', role: 'Each descending layer wraps upper payload with its own protocol header & trailer.', ospe: 'Differentiate between a Segment, a Packet, a Frame, and a Bit.' }
    ],
    renderSvg: (selectedPin, revealedPins, isAtlas, onPinClick) => (
      <svg viewBox="0 0 600 400" className="w-full h-auto bg-slate-950 rounded-2xl border border-slate-800">
        {/* Layer Blocks */}
        {[
          { y: 50, color: '#6366f1', label: 'Layer 7/5: Application (HTTP / DNS Payload)' },
          { y: 110, color: '#8b5cf6', label: 'Layer 4: Transport (TCP/UDP Header + Data = Segment)' },
          { y: 170, color: '#ec4899', label: 'Layer 3: Network (IP Header + Segment = Packet)' },
          { y: 230, color: '#06b6d4', label: 'Layer 2: Data Link (MAC Header + Packet + FCS = Frame)' },
          { y: 290, color: '#10b981', label: 'Layer 1: Physical (Preamble + Bits -> 01010101)' }
        ].map((layer, idx) => (
          <rect
            key={idx}
            x="60"
            y={layer.y}
            width="280"
            height="45"
            rx="8"
            fill="#1e293b"
            stroke={layer.color}
            strokeWidth="2"
            opacity="0.9"
          />
        ))}

        {/* Encapsulation Bracket on Right */}
        <path d="M 360,70 L 400,70 L 400,310 L 360,310" stroke="#f59e0b" strokeWidth="3" fill="none" />
        <rect x="410" y="150" width="140" height="80" rx="10" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
        <text x="420" y="185" fill="#fde047" fontSize="11" fontFamily="sans-serif" fontWeight="bold">Encapsulation PDU</text>
        <text x="420" y="205" fill="#94a3b8" fontSize="10" fontFamily="sans-serif">Data Headers Added</text>

        {renderSvgPins(DIAGRAMS[5].pins, selectedPin, revealedPins, isAtlas, onPinClick)}
      </svg>
    )
  }
];

// Helper to render interactive pin elements
function renderSvgPins(pins, selectedPin, revealedPins, isAtlas, onPinClick) {
  return pins.map((pin) => {
    const isRevealed = isAtlas || revealedPins.has(pin.id);
    const isSelected = selectedPin?.id === pin.id;

    return (
      <g
        key={pin.id}
        transform={`translate(${pin.x}, ${pin.y})`}
        onClick={(e) => {
          e.stopPropagation();
          onPinClick(pin);
        }}
        className="cursor-pointer group"
      >
        {/* Glow ring when selected */}
        {isSelected && (
          <circle cx="0" cy="0" r="20" fill="none" stroke="#f59e0b" strokeWidth="3" className="animate-ping opacity-75" />
        )}
        
        {/* Pin background circle */}
        <circle
          cx="0"
          cy="0"
          r="14"
          fill={isRevealed ? '#10b981' : '#f59e0b'}
          stroke="#ffffff"
          strokeWidth="2"
          className="transition-transform group-hover:scale-110 drop-shadow-md"
        />

        {/* Pin Number */}
        <text
          x="0"
          y="4"
          textAnchor="middle"
          fill="#0f172a"
          fontSize="11"
          fontWeight="900"
          fontFamily="monospace"
        >
          {pin.id}
        </text>

        {/* Floating Label in Atlas Mode */}
        {isAtlas && (
          <g transform="translate(18, -4)">
            <rect x="0" y="-12" width="140" height="20" rx="4" fill="#0f172a" stroke="#475569" strokeWidth="1" opacity="0.9" />
            <text x="6" y="2" fill="#f8fafc" fontSize="9" fontWeight="bold" fontFamily="sans-serif">
              {pin.label.length > 20 ? pin.label.slice(0, 18) + '...' : pin.label}
            </text>
          </g>
        )}
      </g>
    );
  });
}

export default function VisualDiagramQuiz({ defaultTrack = 'BSN' }) {
  const [selectedDiagramIdx, setSelectedDiagramIdx] = useState(defaultTrack === 'BS CS' ? 3 : 0);
  const [mode, setMode] = useState('self_test'); // 'self_test' | 'atlas'
  const [revealedPins, setRevealedPins] = useState(new Set());
  const [selectedPin, setSelectedPin] = useState(null);
  const [completedDiagrams, setCompletedDiagrams] = useState(new Set());

  const currentDiagram = DIAGRAMS[selectedDiagramIdx];
  const isAtlas = mode === 'atlas';
  const totalPins = currentDiagram.pins.length;
  const revealedCount = isAtlas ? totalPins : revealedPins.size;
  const isCompleted = revealedCount === totalPins;

  const handlePinClick = (pin) => {
    setSelectedPin(pin);
    soundSynth.init();
    soundSynth.playClick();

    if (mode === 'self_test' && !revealedPins.has(pin.id)) {
      const updated = new Set(revealedPins);
      updated.add(pin.id);
      setRevealedPins(updated);

      if (updated.size === totalPins) {
        soundSynth.playLevelUp();
        const comp = new Set(completedDiagrams);
        comp.add(currentDiagram.id);
        setCompletedDiagrams(comp);
        gamificationAPI.awardXP(30, 'diagram_quiz', `Mastered ${currentDiagram.title}`).catch(() => {});
      }
    }
  };

  const handleReset = (idx = selectedDiagramIdx) => {
    setSelectedDiagramIdx(idx);
    setRevealedPins(new Set());
    setSelectedPin(null);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Top Diagram Switcher Tabs */}
      <div className="flex items-center justify-between gap-3 flex-wrap border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
          {DIAGRAMS.map((diag, idx) => {
            const isDone = completedDiagrams.has(diag.id);
            return (
              <button
                key={diag.id}
                onClick={() => handleReset(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                  selectedDiagramIdx === idx
                    ? 'bg-brand-500 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                <span className="text-[10px] font-mono px-1 rounded bg-black/20 text-white">
                  {diag.track}
                </span>
                <span>{diag.title.split(' ')[0]} {diag.title.split(' ')[1]}</span>
                {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
              </button>
            );
          })}
        </div>

        {/* Mode Switcher: Self-Test vs Annotated Atlas */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
          <button
            onClick={() => setMode('self_test')}
            className={`px-3 py-1 rounded-lg font-bold transition flex items-center gap-1.5 ${
              mode === 'self_test'
                ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <EyeOff className="w-3.5 h-3.5" />
            <span>Self-Test Mode</span>
          </button>
          <button
            onClick={() => setMode('atlas')}
            className={`px-3 py-1 rounded-lg font-bold transition flex items-center gap-1.5 ${
              mode === 'atlas'
                ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Annotated Atlas</span>
          </button>
        </div>
      </div>

      {/* Main Diagram & Inspection Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Left: SVG Diagram Container */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {currentDiagram.title}
              </h4>
              <p className="text-xs text-slate-500">
                {currentDiagram.description}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400">
                {revealedCount} / {totalPins} Pins Mastered
              </span>
              <button
                onClick={() => handleReset()}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                title="Reset Diagram"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Render SVG */}
          <div className="relative">
            {currentDiagram.renderSvg(selectedPin, revealedPins, isAtlas, handlePinClick)}
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span>Click any numbered circle pin to inspect anatomical / hardware details</span>
            {isCompleted && (
              <span className="text-emerald-500 font-bold flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                <span>+30 XP Diagram Mastery Awarded</span>
              </span>
            )}
          </div>
        </div>

        {/* Right: Selected Pin Detail & OSPE Examiner Card */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-mono font-bold text-xs ${
                selectedPin ? 'bg-amber-400 text-slate-950' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
              }`}>
                {selectedPin ? `#${selectedPin.id}` : '?'}
              </span>
              <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                {selectedPin ? (isAtlas || revealedPins.has(selectedPin.id) ? selectedPin.label : 'Occluded Pin (Click to Reveal)') : 'Select a Pin'}
              </h5>
            </div>

            {selectedPin && (isAtlas || revealedPins.has(selectedPin.id)) && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 uppercase">
                Revealed
              </span>
            )}
          </div>

          {selectedPin ? (
            <div className="space-y-4 text-xs">
              {/* Structure Function / Role */}
              <div className="space-y-1">
                <span className="font-mono uppercase font-bold text-[10px] text-slate-400">
                  Function &amp; Architectural Role:
                </span>
                <p className="text-slate-800 dark:text-slate-200 leading-relaxed font-sans">
                  {isAtlas || revealedPins.has(selectedPin.id)
                    ? selectedPin.role
                    : 'This label is currently hidden in Self-Test mode. Tap the pin to test your recall!'}
                </p>
              </div>

              {/* OSPE / Viva Question Box */}
              {(isAtlas || revealedPins.has(selectedPin.id)) && (
                <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-1.5 text-amber-950 dark:text-amber-100">
                  <span className="font-bold flex items-center gap-1.5 text-[11px] text-amber-800 dark:text-amber-300 font-sans">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                    <span>Common OSPE / Lab Viva Question:</span>
                  </span>
                  <p className="leading-relaxed font-serif italic text-xs">
                    "{selectedPin.ospe}"
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="py-8 text-center text-slate-400 space-y-2">
              <HelpCircle className="w-8 h-8 mx-auto opacity-50" />
              <p className="text-xs">
                Tap on any numbered pin in the diagram above to inspect structure, physiology, and viva defense questions.
              </p>
            </div>
          )}

          {/* List of all pins in this diagram */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
            <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block">
              Pins in this Lab Diagram:
            </span>
            <div className="space-y-1">
              {currentDiagram.pins.map((p) => {
                const isRev = isAtlas || revealedPins.has(p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() => handlePinClick(p)}
                    className={`w-full p-2 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition ${
                      selectedPin?.id === p.id
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-700 text-[10px] font-mono flex items-center justify-center font-bold">
                        {p.id}
                      </span>
                      <span>{isRev ? p.label : `Pin #${p.id} — ???`}</span>
                    </span>
                    {isRev && <Check className="w-3 h-3 text-emerald-500 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
