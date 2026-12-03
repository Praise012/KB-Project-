export interface FalconScreenDepiction {
  id: string;
  label: string;
  screenText: string;
  ledColor: "off" | "blue" | "red" | "green";
  ledBlinking?: boolean;
  badge: string;
  caption: string;
}

export interface TroubleItem {
  id: string;
  model?: "CSB1" | "CSB2";
  title: string;
  symptoms: string[];
  causes: string[];
  checks: string[];
  actions: string[];
  cxProcedures?: string[];
  falconScreens?: FalconScreenDepiction[];
  supportThreshold: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface CategoryData {
  id: string;
  name: string;
  description: string;
  modelDetails: string;
  parameters: Record<string, string>;
  troubles: TroubleItem[];
  faqs: FAQItem[];
  ledCodes?: { code: string; meaning: string; action: string }[];
}

export interface SLAItem {
  id: number;
  category: string;
  task: string;
  responseTime: string;
  resolutionTime: string;
}

export interface KitItem {
  productCode: string;
  description: string;
  quantity: number | string;
  hsCode?: string;
}

export interface MaterialsKit {
  name: string;
  items: KitItem[];
}

export interface BundlePerformanceRow {
  pump: string;
  flowsByHead: Record<number, number | null>;
}

export interface BundlePerformanceTable {
  id: string;
  bundleName: string;
  heads: number[];
  rows: BundlePerformanceRow[];
}

export interface SellablePerformanceRow {
  bundle: string;
  pump: string;
  sellableHeadM: number;
  flowRateLph: number;
}

export const PUMP_DATA: CategoryData = {
  id: "pumps",
  name: "Pump Systems (Submersible & Surface Pumps)",
  description: "Solar-powered water pump assemblies including the RainMaker2 (RM2S NC), RainMaker2C, RainMaker Kubwa (3.5/7.5), and specialized Surface Pumps. Engineered for high performance, dynamic lift, and agricultural efficiency.",
  modelDetails: "SunCulture Submersible & Surface Pumps utilising brushless DC (BLDC) motors with high-grade carbon seals and water priming chambers.",
  parameters: {
    "Operating Voltage": "24V - 48V DC Nominal (Max 55V DC limit)",
    "Maximum Submersible Flow Rate": "2,200 Liters per Hour (under optimal head)",
    "Maximum Submersible Lift Head": "45 meters dynamic vertical liftoff",
    "Surface Motor Flow Rate": "3.2 m³/h nominal rating",
    "Current Range Index": "2.0A - 8.5A dynamic draw",
    "Winding Phase Resistance": "Balanced 1.5 to 3.5 ohms phase-to-phase",
    "Dry-Run Probe Sensitivity": "Dual steel probes tracking conductive dynamic currents with a 20-min safety timer lookup"
  },
  troubles: [
    {
      id: "p1",
      title: "Pump will not start (Motor stays off, no humming or noise)",
      symptoms: [
        "Zero water flow at outlet",
        "Controller screen shows 0W output",
        "Dry-run amber indicator may be on or off",
        "No current draw detected (<0.2A)"
      ],
      causes: [
        "Dry-run lockout is active (water level below sensor probes or probes dirty)",
        "Solar input under-voltage (cloudy day or open circuit)",
        "Controller output fuse blown or relay stuck open",
        "Brushless motor internal driver failure or cable break inside well"
      ],
      checks: [
        "Measure DC voltage at controller input. Ensure the voltage is > 18V.",
        "Verify dry-run probe status. Check if probes are submerged or scaled with minerals.",
        "Disconnect pump from controller and measure winding resistance between phases. It should be balanced (typically 1.5 - 3.5 ohms).",
        "Inspect the submersible splice joint for insulation breach in fresh water."
      ],
      actions: [
        "If dry-run lockout is active and well is full, clean the dry-run probes with fine steel wool or bypass temporarily to test.",
        "Check all connectors and cable lugs for tightness and corrosion.",
        "Check battery charge level if operating on the hybrid battery mode.",
        "Ensure PV panels are clean, free of shade, and facing strictly north/south (according to equatorial guidelines)."
      ],
      supportThreshold: "Contact SunCulture support if motor windings show infinite resistance (open-circuit) or resistance shorted to ground, indicating a motor seal leak and motor burn-out."
    },
    {
      id: "p2",
      title: "Low flow rate or insufficient dynamic pressure",
      symptoms: [
        "Trickling water instead of continuous spray",
        "Sprinklers fail to pop up or pop-up height is low",
        "Pump speed is lower than rated RPM (low wattage at controller)"
      ],
      causes: [
        "Inlet strainer partially blocked by silt, sand, or algae",
        "Solar panels are dusty, soiled, or partially shaded by nearby trees",
        "High friction head (pipe size too small or run too long, exceeding 100m)",
        "Worn impeller stages due to pumping abrasive gritty sediment",
        "Submersed piping has split-seam check valve or pipe leak"
      ],
      checks: [
        "Check solar panel cleanliness index and verify no leaf shadows are cast on any single cell.",
        "Pull pump out 1 meter and inspect the stainless steel inlet strainer wrapper.",
        "Verify pipeline pipe size is minimum 1-inch ID (inner diameter) and check-valves operate freely.",
        "Measure voltage drop between the controller terminals and the pump connector at the wellhead under full load."
      ],
      actions: [
        "Wash PV panels with clean water (preferably in the early morning to prevent thermal shock to the tempered glass).",
        "Scrub strainer screen cleanly to remove silt/biofilm.",
        "Replace damaged poly-pipe connector or dynamic non-return valve.",
        "Adjust pump installation depth to keep it higher than any silting horizon in the well."
      ],
      supportThreshold: "Contact SunCulture support if motor draws high current (>8A) but produces low RPM and flow, which points to heavily worn internal plastic impellers or internal motor friction."
    },
    {
      id: "p3",
      title: "Motor cycles repeatedly (starts and stops every few minutes)",
      symptoms: [
        "Pump runs for 1-2 minutes, cuts off, waits 15-20 minutes, then retries",
        "Amber dry-run indicator flashes or turns solid green then cuts to off",
        "Pressure gauge fluctuated wildly on pressure tank setups"
      ],
      causes: [
        "Low well yield (drawdown exceeds well recharge rate, exposing dry probes)",
        "Loose sensor cable connections causing intermittent opens",
        "Pressure tank pre-charge pressure is too low or bladder ruptured",
        "Unstable solar power (partial cloud drift over unbuffered solar-only system)"
      ],
      checks: [
        "Observe the water discharge during the 1-2 run minutes. Does water stream sputter or blow air bubbles?",
        "Check the terminal block for loose screw connections on the controller sensor inputs.",
        "Verify pressure tank air charge (should be 2 PSI / 0.13 bar below pump cut-in pressure).",
        "Measure the voltage drops during pump ramp-up (startup voltage dip below 18V shuts down controller)."
      ],
      actions: [
        "Install a throttle valve (gate valve) on the discharge to match the flow rate with the well's slower recharge yield.",
        "Securely screw and waterproof all electrical terminal wires.",
        "Replace the internal tank bladder and re-pressurize using a hand pump.",
        "Enable 'Battery Buffer mode' on ClimateSmart if available to smooth out cloud transition."
      ],
      supportThreshold: "Contact SunCulture support if cycling occurs even when isolated into a standard surface water bucket, which indicates an electronic sensor board fault inside the controller or a broken internal dry-run logic circuit."
    },
    {
      id: "p4",
      title: "Pump vibrates loudly or has low flow rate (Submersible NC/CK/C)",
      symptoms: [
        "High mechanical rattling noise heard at the borehole or pipeline",
        "Severe flow volume reduction or sputtering stream output"
      ],
      causes: [
        "Worn out pump rotor screw or drive shaft",
        "Heavily loaded pump sedimentation/sand blockage inside dynamic chambers",
        "Broken or loose dynamic non-return check valve"
      ],
      checks: [
        "Ascertain physical vibration levels by checking discharge pipe movement.",
        "Unscrew outlet fitting and look for gritty sand sediment accumulations."
      ],
      actions: [
        "Clean out the pump inlet screen and flush sediment using fresh water.",
        "Replace the check check-valves assembly if rattling is verified from inside."
      ],
      supportThreshold: "If the issue is persistent, request engineer assignment to on-site check and dismantle the pump to service the worn rotor screw or structural chassis."
    },
    {
      id: "p5",
      title: "Pump runs for a few seconds or does not start at all (CSD Green LED is active)",
      symptoms: [
        "Motor spins up briefly (clicks or jerks 1 to 3 seconds), then stops instantly",
        "Controller indicators state run/normal load, but real speed is zero"
      ],
      causes: [
        "Failed pump BLDC motor stator windings or short circuit inside casing",
        "Intermittent loose connection pin at the C13 Plug junction or screw terminal block",
        "Low startup torque or failing motor capacitor, or controller firmware glitch"
      ],
      checks: [
        "Inspect the motor C13 Plug pins to see if they are carbonised, burned, or melted.",
        "Measure phase-to-phase UVW resistance on pump line wires. Readings must be uniform (1.5 - 3.5 ohms). Check for ground leakage shorting (>10M ohms)."
      ],
      actions: [
        "Cycle the main CSD power switches off, wait 20s to drain logic memory, and flip ON to override temporary firmware glitches.",
        "Scrape oxidisation off C13 socket connections and securely lock terminal plates."
      ],
      supportThreshold: "If the issue is persistent, Request for engineer assignment to check and replace the pump motor."
    },
    {
      id: "p6",
      title: "Pump sucks back water from storage tank to borehole source on shutdown",
      symptoms: [
        "Water level in delivery storage tank drops backward rapidly when pump turns off",
        "Borehole pipes rattle and hiss with air suction bubbles on de-activation"
      ],
      causes: [
        "Failed, clogged, or physically missing non-return check valve inside the borehole pipe"
      ],
      checks: [
        "Verify dynamic check valve spring loaded seals. Check if grit particles or silting prevent seals from snapping shut."
      ],
      actions: [
        "Extract the check-valve, wash thoroughly in high-pressure clean water, and replace the return spring if cracked."
      ],
      supportThreshold: "Immediate technician dispatch required to replace check valves and protect internal impellers from backward dynamic rotation forces."
    },
    {
      id: "p7",
      title: "Water from the well has oil/coolant residue sheet",
      symptoms: [
        "Rainbow-colored film and oil sheen visibly slicking the dynamic output water pool",
        "Sweet or greasy petroleum smell in dynamic discharge lines"
      ],
      causes: [
        "Leaking machine oil or mechanical seal coolant fluid escaping past the primary pump shaft packing"
      ],
      checks: [
        "Turn off delivery taps, take a water sample in a transparent cup, and observe for floating grease lines."
      ],
      actions: [
        "Instantly toggle power OFF to prevent irreversible chemical casing burn-outs and safeguard client aquifer cleanliness."
      ],
      supportThreshold: "High-priority engineer dispatch mandatory to extract pump, block dynamic wells exposure, rebuild the core shaft seals, or exchange the pump motor housing."
    },
    {
      id: "p8",
      title: "Surface Pump: Motor vibrates strongly but has NO discharge flow",
      symptoms: [
        "Surface pump motor chassis runs noisily and vibrates, but prime-outlet remains dry",
        "Internal chamber temperature heats up rapidly to touch"
      ],
      causes: [
        "Pump casing is not primed with water (air-locked chamber)",
        "Stuck mechanical pumping impeller chamber caused by dry mud or pebbles",
        "Faulty internal motor brushes or damaged structural seals"
      ],
      checks: [
        "Check water presence levels inside the central priming chamber.",
        "Try spinning the rotor shaft manually from the rear fan shroud using a plain driver to check for friction resistance."
      ],
      actions: [
        "Gently pour clean priming water into the filling cap until no bubbles emerge.",
        "Grip casing and clean silts out of the inlet hose thread."
      ],
      supportThreshold: "If non-FCR (First Contact Resolution), assign a skilled field engineer to assess structural mechanical damage or replace damaged impellers."
    },
    {
      id: "p9",
      title: "Surface Pump: Motor does not start (Completely dead, no activity)",
      symptoms: [
        "Surface pump motor fails to make noise or register currents on controller command",
        "Screw block terminals are dark with potential scorch marks"
      ],
      causes: [
        "No incoming power at input leads or solar current disconnected",
        "Faulty, cut, or severely worn pump power cables",
        "Melted, corroded or burned C13/C14 connection plugs, or burnt terminal screw block"
      ],
      checks: [
        "Verify input voltages are within acceptable 24-36V limits.",
        "Check cable continuity across positive, negative, and grounding lines."
      ],
      actions: [
        "Trim back damaged cable ends, scrub contacts, and re-connect cleanly to terminal screw blocks.",
        "Solder or securely splice broken link blocks."
      ],
      supportThreshold: "If non-FCR, assign an engineer to assess the cable integrity or escalate to SSC and T&R teams."
    },
    {
      id: "p-hydromax-install",
      title: "HydroMax Installation (Engineer Only): Priming, Outlet, Suction Pipe & Setup",
      symptoms: [
        "New HydroMax surface pump field installation, priming, or pipe setup verification",
        "Customer needs setup specs for solar panels, 50 mm HDPE pipe, connectors, or foot valve"
      ],
      causes: [
        "All installation tasks must be performed strictly by a qualified field engineer",
        "Unprimed pumping chamber, missing PTFE thread seal, loose camlock, or wrong panel/pipe sizing"
      ],
      checks: [
        "Engineer Setup Requirements — Panels: Configure 2 × 360 W solar panels in series (Vmp >= 54 V).",
        "Engineer Setup Requirements — Pipe & Heads: Use 50 mm HDPE pipe (PN10 preferred); keep delivery head below 20 m and suction head below 7 m.",
        "Engineer Setup Requirements — Connectors & Foot Valve: Ensure MC4 and C13–C14 connectors are rated above 10 A, locked and secured; use the recommended foot valve and NEVER install it on muddy ground.",
        "Prime & Connect Outlet Step 1: Open the elbow and male adapter connection and pour clean water until the pumping chamber is filled and water flows out from the pump inlet.",
        "Prime & Connect Outlet Step 2: Connect the elbow and male adapter back to the pump outlet and seal all threaded connections with PTFE tape.",
        "Prime & Connect Outlet Step 3: Connect the delivery pipe firmly to the male adapter.",
        "Connect Suction Pipe & Start Step 1: Attach and secure the suction/inlet pipe to the camlock on the pump inlet, then submerge the suction pipe in water.",
        "Connect Suction Pipe & Start Step 2: Connect the pump to the controller (after checking fault status) to run the pump."
      ],
      actions: [
        "Complete full engineer priming, PTFE sealing, camlock securing, and 2 × 360 W series setup."
      ],
      cxProcedures: [
        "Installation Notice: All HydroMax installations, priming, and pipework setups are performed strictly by an Engineer — schedule/assign an Engineer rather than instructing the customer to assemble the pump."
      ],
      supportThreshold: "Engineer-only installation workflow; escalate hardware/head constraints above 20 m delivery or 7 m suction to Aftersales / Engineering."
    },
    {
      id: "p-rainmaker-troubles",
      title: "RainMaker Pump Troubleshooting: No Run, No Output, Reduced Flow, Vibration & Leaks",
      symptoms: [
        "Pump does not run or runs with zero water output at outlet",
        "Reduced pump flow during operation",
        "Pump is noisy or vibrates heavily",
        "Water leakages observed at the head unit"
      ],
      causes: [
        "Disconnected pump/sensor cable, faulty motor, or controller off / battery depleted",
        "Blocked intake openings, pump drawing in air, delivery head too great, kinked HDPE pipe, or pipeline leaks",
        "Low power supply / cuts along cable, clogged impeller chamber (algae/plastics/sedimentation), or wrong cable sequence at terminal block",
        "Under-voltage (< 36 V supplied to controller) or loose tightening bolts causing noise/vibration",
        "Poor O-ring coupling at head unit during installation or low-quality head unit"
      ],
      checks: [
        "Cable & Motor Check (Engineer): Inspect pump and sensor cable connections, check cable sequence at the terminal block, inspect for cuts along power/pump cables, and test the motor.",
        "Under-Voltage Check (Engineer): Ensure the controller is supplied with voltage above 36 V.",
        "Fasteners Check (Engineer): Inspect and ensure all pump tightening bolts are securely fastened.",
        "Impeller Chamber Disassembly (Engineer Only — opening pump): Unscrew/open pump to clean trapped debris or fibrous material (such as algae or plastics) and sedimentation from the impeller chamber.",
        "Pipeline & Head Unit Check (Engineer): Seal and tighten all threaded connections, straighten any kinked HDPE pipe, ensure the head-unit O-ring couples properly with the pipe, and replace low-quality head units with a tested and approved head unit.",
        "Intake & Depth Check (Engineer): Clean blocked intake openings, clear surrounding objects, verify pump is fully submerged (not drawing air), and adjust delivery height to recommended head."
      ],
      actions: [
        "Check terminal block sequence, > 36 V supply, bolts, O-ring head unit seal, and disassemble impeller chamber if debris is trapped."
      ],
      cxProcedures: [
        "Controller / Battery Check: Guide the customer to verify the controller is turned ON (or battery is charged) and visually confirm the pump and sensor cables are connected without visible kinks in the HDPE pipe.",
        "Escalation: Any task requiring pulling/opening the pump, cleaning a clogged impeller chamber, fixing head-unit O-ring leaks, or replacing faulty motors must be escalated to an Engineer / Aftersales support."
      ],
      supportThreshold: "Escalate faulty motors, impeller chamber blockages, or recurring head-unit leaks to Engineer dispatch / Aftersales."
    },
    {
      id: "p-hydromax-flow-air-valve",
      title: "HydroMax Troubleshooting: No Flow at Delivery, Air Bubbles, Foot Valve & Cracked Body",
      symptoms: [
        "Pump running normally, but no flow at delivery outlet (or loud noise above 20 m head)",
        "Air bubbles / intermittent pulsing delivery during pumping (accelerates seal wear)",
        "Broken foot valve or mud sealing foot valve holes",
        "Cracks observed on the cast-iron HydroMax pump body"
      ],
      causes: [
        "Pump not primed or priming nut loose; controller displaying a fault",
        "Delivery head above 20 m or suction head above 7 m",
        "Non-return valve clogged with debris or broken/mud-clogged foot valve",
        "Suction pipe not fully submerged, punctured suction pipe, or camlock air leak",
        "Cast-iron pump body dropped onto hard surface or hammered during installation/transport"
      ],
      checks: [
        "No Flow — Priming & Fault Clear (Engineer): Fill the priming chamber fully and close the priming nut tightly; check controller fault schema, clear any error, and rerun.",
        "No Flow — Head & Non-Return Valve (Engineer Only to open valve): Verify delivery head < 20 m and suction head < 7 m; clean non-return valve and spring (or fit recommended foot valve).",
        "Air Bubbles — Suction Line Audit (Engineer): Check full suction line (source, pipe, every fitting) as one system; verify water level/source recharge rate, seal punctured suction pipe with silicone sealant (or replace pipe), and thread camlock tightly onto inlet using thread seal.",
        "Foot Valve Issues (Engineer): Clean mud off valve holes periodically, never install on muddy ground, and replace broken foot valve with recommended version.",
        "Pump Body Cracks (Engineer Handling): Cast iron resists pressure but not shock — handle on stable ground, secure during transport, never hammer pump/rotor/adaptors, and use correct tools (replace cracked body)."
      ],
      actions: [
        "Re-prime tightly, seal suction/camlock air leaks, replace faulty foot valve, and enforce cast-iron safe handling."
      ],
      cxProcedures: [
        "Check Water Level & Controller Screen: Ask customer to confirm suction pipe is fully submerged in water (check source recharge rate) and report any fault shown on the controller screen.",
        "Check Elevation & Ground Placement: Confirm delivery height is below 20 m, suction depth is below 7 m, and foot valve is suspended clear of muddy ground.",
        "Care Warning: Remind customer/operator NEVER to hammer the pump, rotor, or adaptors, as the cast-iron body cracks from impact/dropping."
      ],
      supportThreshold: "Assign an Engineer for camlock/suction sealing, foot valve replacement, non-return valve cleaning, or cracked pump body replacement."
    },
    {
      id: "p-hydromax-service",
      title: "HydroMax Service (Engineer Only): Pump Chamber, Impeller & Non-Return Valve Disassembly",
      symptoms: [
        "Impeller jammed with sediment or refusing to rotate freely inside HydroMax chamber",
        "Non-return valve debris, weak tension spring, broken rubber seal, or camlock suction leak"
      ],
      causes: [
        "Sediment/debris buildup inside pumping chamber or inlet cap restrainer",
        "Worn non-return valve tension spring, broken rubber seal, or missing silicone/thread seal"
      ],
      checks: [
        "Pump Chamber & Impeller Step 1 (Engineer Only — opening bolts): Locate and open the disassembly bolts for the target pump section.",
        "Pump Chamber & Impeller Step 2 (Engineer Only): Separate the pump body cleanly at the disassembly joint.",
        "Pump Chamber & Impeller Step 3 (Engineer Only): Inspect exposed impeller and pump body; clean all sediment until the impeller rotates freely.",
        "Non-Return Valve Step 1 (Engineer Only — opening bolt): Open the bolt from the inlet cap restrainer to expose and remove debris from the non-return valve.",
        "Non-Return Valve Step 2 (Engineer Only): Inspect the tension spring on the non-return valve and confirm it holds proper tension.",
        "Non-Return Valve Step 3 (Engineer Only): Inspect the rubber seal — if broken, replace the seal immediately.",
        "Non-Return Valve & Camlock Sealing (Engineer Only): Apply silicone paste where necessary so the inlet section is airtight, and use thread seal when assembling the camlock adaptor so the inlet stays leak-free under suction."
      ],
      actions: [
        "Disassemble pump chamber/inlet cap bolts, clean impeller & valve, replace broken seal, and seal airtight with silicone paste and thread seal."
      ],
      cxProcedures: [
        "Engineer Only Policy: Any service requiring opening bolts or unscrewing the HydroMax pump chamber, impeller housing, or non-return valve is strictly Engineer work — create a Field Service / Engineer dispatch ticket."
      ],
      supportThreshold: "Engineer-only service; escalate unrecoverable impeller, housing, or spring damage to Warehouse / T&R."
    },
    {
      id: "p-general-troubles",
      title: "General Pump Troubleshooting & Routine Maintenance Checks",
      symptoms: [
        "Pump does not run at startup or produces reduced flow than expected across pump models",
        "Scheduled routine maintenance check required (particularly when reduced flow is observed)"
      ],
      causes: [
        "Loose or unconnected power input (improper panel series wiring / Vmp < 54 V) or controller fault",
        "Kinks on delivery or suction pipe, or wrong HDPE pipe diameter/material",
        "Faulty internal pump components requiring disassembly",
        "Accumulated dust/mud on panels, silt/fibres in intake strainer or chamber, or damaged cable insulation"
      ],
      checks: [
        "General — Verify Input Power First (Engineer): Check panel wiring and ensure 2 × 360 W panels are wired in series with Vmp >= 54 V (most startup/flow failures come from input voltage or loose wiring).",
        "General — Controller & Pump Disassembly (Engineer Only for disassembly): Isolate any controller fault and rerun; if pump itself is faulty, disassemble to find the faulty part and replace if unrecoverable.",
        "Reduced Flow — Full Pipe Chain Check (Engineer): Walk the full pipe run; cut out any kink on delivery or suction pipe and rejoin with an equal coupling adapter, and verify 50 / 40 / 25 mm diameter HDPE pipe (PN10 preferred) depending on the pump.",
        "Routine Check 1 — Visual Inspection (Engineer): Inspect pump casing, well sensors, and cables.",
        "Routine Check 2 & 3 — Rinse & Flush Inside (Engineer): Rinse pump with clean water to remove fibres/mud/particles, then submerge pump in a container of clean water and run briefly to flush the inside.",
        "Routine Check 4, 5 & 6 — Panels, Strainer & Cable Insulation (Engineer): Remove dust/mud/leaf coverings from solar panels, inspect and clean intake strainer/screen regularly, and inspect cable insulation periodically for cracks or rodent damage."
      ],
      actions: [
        "Verify Vmp >= 54 V series wiring, correct PN10 HDPE pipe diameter/kinks, perform 6 routine maintenance checks, or disassemble faulty pump."
      ],
      cxProcedures: [
        "Basic Customer Visual & Panel Checks: Advise customer to inspect for visible kinks along the pipe, verify panels are clean (no dust, mud, or leaves), and check exposed cable insulation for cracks or rodent damage.",
        "Engineer Work: Pulling the pump to flush the inside, cutting/rejoining pipes with equal couplings, verifying Vmp >= 54 V, and disassembling any faulty pump must be handled by an Engineer."
      ],
      supportThreshold: "Assign an Engineer for Vmp/wiring testing, pipe coupling repairs, pump flushing, or disassembly."
    }
  ],
  faqs: [
    {
      question: "Why does the RainMaker2 pump run but not deliver any water?",
      answer: "This is usually caused by 'loss of prime' or 'air-binding'. Although submersible pumps are self-priming because they are submerged, if air gets trapped in the impeller chambers (air-lock) or if the dynamic water levels have dropped below the pump intake, the pump will spin without lifting water. Ensure the pump is fully submerged, there are no leaks in the discharge plumbing inside the well, and clean the inlet strainer."
    },
    {
      question: "How do I reset the pump after a dry-run fault occurs?",
      answer: "The ClimateSmart controller features an automatic 20-minute recovery timer for dry-run protection to allow the well aquifer to recharge with water. You can force a manual reset immediately by sliding the controller Power switch to 'OFF', waiting 15 seconds for the capacitors to fully discharge, and sliding it back to 'ON'. WARNING: Running the pump dry repeatedly without water will cause fast mechanical friction wear to the impellers and seals."
    },
    {
      question: "What maintenance should be performed on the pump every 6 months?",
      answer: "1. Pull the pump from the well to check for silt build-up and scrub the stainless inlet screen.\n2. Verify the submersed electrical cable has no scrapes, cuts, or bulging spots.\n3. Pull clean fresh water through the internal non-return check valve to clear any sand grains.\n4. Clean the solar array surface and clear any surrounding branch vegetation that casts shadow."
    }
  ]
};

export const BATTERY_DATA: CategoryData = {
  id: "batteries",
  name: "Battery Systems (CSB1 & CSB2 Kits)",
  description: "ClimateSmart Battery 1 (CSB1) and ClimateSmart Battery 2 (CSB2) Lithium Iron Phosphate (LiFePO4) energy storage units powering irrigation pumps, 12V lighting, and 5V USB charging.",
  modelDetails: "CSB1 & CSB2 24V LiFePO4 Power Packs featuring backlit LCD telemetry displays, integrated BMS/IoT control, dual 5V USB outputs, 12V DC jacks, and pump outputs.",
  parameters: {
    "Nominal Battery Pack Volts": "25.6V DC (Optimal LiFePO4 rating)",
    "Nominal Capacity Limits": "512Wh to 1024Wh capacity scale",
    "BMS Discharge Cutoff": "20.0V DC (Irreversible depletion protection)",
    "BMS Overcharge Volt Cutoff": "29.2V DC max over-voltage threshold",
    "Maximum Output Duty": "20A continuous discharge flow rate",
    "Power Ports Outputs": "Dual 5V USB (USB Hub) & Single 12V/24V circular DC outlets",
    "Estimated Safe Charging Temp": "Optimal charge window between 0°C to 45°C"
  },
  troubles: [
    // ==================== CSB1 FAILURES & RESOLUTIONS ====================
    {
      id: "csb1-not-powering",
      model: "CSB1",
      title: "CSB1: Unit Not Powering ON",
      symptoms: [
        "Unit does not power ON at all (display stays blank/dark when switch is flipped)"
      ],
      causes: [
        "Unit shut down abruptly while pump was disconnected (internal hardware/BMS fault)",
        "Battery unused for weeks or months and deeply discharged",
        "Pump fault pulling down unit when pump is connected"
      ],
      checks: [
        "Switch the unit ON and OFF to inspect switch behavior and confirm whether shutdown happened abruptly with or without the pump connected.",
        "If the unit has not been used for weeks or months: charge with the power switch OFF for 2–3 hours, then flip ON to verify recovery.",
        "If it shut down abruptly with the pump connected: disconnect the pump, connect the unit to a solar panel, flip switch ON, and if it powers ON test with another pump."
      ],
      actions: [
        "Verify OFF-switch solar charging for 2–3 hours or isolate the connected pump."
      ],
      cxProcedures: [
        "Instruct the customer to switch the unit ON and OFF, then ask how it shut down.",
        "If it shut down abruptly with the pump NOT connected: escalate to the SSC / Warehouse.",
        "If it has not been used for weeks or months: advise the customer to charge with the switch OFF for 2–3 hours; if it still does not power ON, escalate to the Warehouse.",
        "If it shut down abruptly with the pump connected: guide the customer to disconnect the pump, connect to a solar panel, and flip switch ON; if it powers ON, try another pump (escalate unresolved faults to Warehouse / SSC)."
      ],
      supportThreshold: "Escalate to SSC / Warehouse if unit does not power ON after 2–3 hours charging with switch OFF or shut down abruptly without pump connected."
    },
    {
      id: "csb1-not-charging",
      model: "CSB1",
      title: "CSB1: Unit Not Charging (No PV Bars on LCD)",
      symptoms: [
        "No bars appear in the PV section of the display with a solar panel connected, yet the battery is not fully charged"
      ],
      causes: [
        "Faulty solar panel or poor PV cable / MC4 connection",
        "Internal CSB1 solar charging circuit fault"
      ],
      checks: [
        "Verify a solar panel is properly connected and confirm zero PV bars show on the LCD while battery charge is below full.",
        "Test charging using a known-good Power Supply (PS); if it charges with PS, perform a solar panel assessment (Voc, MC4s, and cable continuity)."
      ],
      actions: [
        "Test charging with PS and perform solar panel assessment."
      ],
      cxProcedures: [
        "Arrange charging test with a Power Supply (PS); if it charges with PS, recommend a panel assessment.",
        "If the issue persists even with PS charging, escalate to the Warehouse."
      ],
      supportThreshold: "Escalate to the Warehouse if unit fails to charge with a known-good PS."
    },
    {
      id: "csb1-blank-lcd",
      model: "CSB1",
      title: "CSB1: Blank Display (LCD Shows Continuous Rectangular Bars)",
      symptoms: [
        "Display lights up when switched ON, but shows continuous rectangular bars across the screen instead of readable text"
      ],
      causes: [
        "Incorrect 5V supply voltage on LCD pins",
        "Continuity fault on C13 indicating a faulty ESP32 controller module"
      ],
      checks: [
        "Measure the voltage on the LCD pins and confirm it reads 5 V.",
        "Check for continuity on C13: if continuity is detected, the ESP32 is faulty."
      ],
      actions: [
        "Verify 5 V on LCD pins and check C13 continuity."
      ],
      cxProcedures: [
        "If C13 continuity confirms the ESP32 is faulty, escalate to T&R.",
        "Otherwise, escalate the unit to the Warehouse."
      ],
      supportThreshold: "Escalate to T&R if C13 continuity indicates ESP32 failure; otherwise escalate to Warehouse."
    },
    {
      id: "csb1-cycled-reboot",
      model: "CSB1",
      title: "CSB1: Cycled Reboot (Switches ON & OFF Automatically)",
      symptoms: [
        "Device switches itself ON and OFF repeatedly without the power switch being flipped"
      ],
      causes: [
        "Short circuit or overload on connected auxiliary loads (light bulbs or TV)",
        "Internal power/control board fault if cycling persists unloaded"
      ],
      checks: [
        "Disconnect all loads (light bulbs and TV) and observe whether the automatic ON/OFF cycling stops.",
        "If cycling stops unloaded, reconnect loads one at a time to identify and isolate the faulty load."
      ],
      actions: [
        "Disconnect all loads and test each load individually."
      ],
      cxProcedures: [
        "Instruct the customer to disconnect all loads (light bulbs and TV) and observe.",
        "If cycling stops, guide them to reconnect loads one at a time to find the faulty load; if the issue persists unloaded, escalate to the Warehouse."
      ],
      supportThreshold: "Escalate to the Warehouse if cycled reboots continue with all loads disconnected."
    },
    {
      id: "csb1-device-locked",
      model: "CSB1",
      title: "CSB1: Device Locked (Display Shows DEVICE LOCKED)",
      symptoms: [
        "Display shows DEVICE LOCKED and outputs are disabled"
      ],
      causes: [
        "Customer account in arrears",
        "Poor cellular network reception preventing the unit from fetching unlock credits"
      ],
      checks: [
        "Move the CSB1 unit to a location with strong cellular network reception and leave it switched ON for 1–2 hours to receive unlock credits."
      ],
      actions: [
        "Leave unit powered ON for 1–2 hours in strong cellular reception."
      ],
      cxProcedures: [
        "Check the client ID on AMT; if the client is in arrears, advise them to pay.",
        "If not in arrears, instruct the customer to place the device where network reception is good and leave it ON for 1–2 hours.",
        "If the issue persists after 1–2 hours in good reception, escalate to the Warehouse."
      ],
      supportThreshold: "Escalate to the Warehouse if unit stays DEVICE LOCKED after payment confirmation and 1–2 hours in good network coverage."
    },
    {
      id: "csb1-faulty-usb",
      model: "CSB1",
      title: "CSB1: Faulty USB Hub (Blue Indicator Off)",
      symptoms: [
        "BLUE indicator on the USB hub stays off and USB ports do not charge devices such as mobile phones"
      ],
      causes: [
        "Defective or burnt internal USB hub board"
      ],
      checks: [
        "Inspect the USB hub BLUE indicator light and test USB ports with a known-good cable and mobile phone."
      ],
      actions: [
        "Confirm USB hub blue indicator stays off and ports deliver no charge."
      ],
      cxProcedures: [
        "Confirm with the customer that the USB hub blue indicator stays off and phones cannot charge, then escalate to the Warehouse (Warehouse / SSC route for unresolved faults)."
      ],
      supportThreshold: "Escalate to the Warehouse / SSC."
    },
    {
      id: "csb1-lvd",
      model: "CSB1",
      title: "CSB1: Battery Reached LVD (Display Lights Then Goes Dim)",
      symptoms: [
        "Pump port, lamp ports, and USB hub are disabled",
        "Display lights up briefly when switched ON, then goes dim"
      ],
      causes: [
        "Battery cells discharged down to Low Voltage Disconnect (LVD) protection threshold"
      ],
      checks: [
        "Verify pump, lamp, and USB ports are disabled while display lights briefly then dims.",
        "Flip the power switch OFF and solar-charge the battery for 2–3 hours, then verify recovery."
      ],
      actions: [
        "Charge battery for 2–3 hours with switch OFF."
      ],
      cxProcedures: [
        "Instruct the customer to charge the battery for 2–3 hours with the power switch OFF.",
        "If unresolved after charging, escalate via Warehouse / SSC."
      ],
      supportThreshold: "Escalate to Warehouse / SSC if battery does not recover after 2–3 hours OFF-switch charging."
    },

    // ==================== CSB2 OPERATION, ALERTS & RESOLUTIONS ====================
    {
      id: "csb2-setup-runtime",
      model: "CSB2",
      title: "CSB2: Set-Up Guidelines, Normal LCD & Battery Runtime (~3h / ~3.5h / ~2h)",
      symptoms: [
        "Initial CSB2 installation setup, port verification, or customer inquiry about expected battery runtime on pump"
      ],
      causes: [
        "Incorrect port plug connections (PV, 12V lights, C20 pump adaptor, GX well sensor, or TX tank sensor)",
        "Unrealistic runtime expectations when battery was not fully charged prior to pumping"
      ],
      checks: [
        "Surface Placement: Place CSB2 on a secure, central, flat surface (considering PV, bulb, and pump cables) so the LCD is easily readable.",
        "PV Connection: Connect CSB2 MC4 (male) firmly to PV extension MC4 (female).",
        "Lighting Jacks & Pump Power: Connect bulb cables directly to the 12V DC jacks, and connect the pump cable to the C20 plug via the C19–C14 adaptor.",
        "Sensors: Connect the Well sensor at the GX plug and the Tank sensor at the TX plug."
      ],
      actions: [
        "Verify all 5 physical connection rules (Flat surface, MC4s, 12V jacks, C20 via C19–C14, GX/TX sensors)."
      ],
      cxProcedures: [
        "Share full-charge CSB2 Battery Runtimes with the customer: ~3 h on RainMaker Kubwa Max FM1, ~3.5 h on RainMaker 2S, and ~2 h on Surface Pump SR1 (assumes CSB2 is fully charged prior to running the pump).",
        "Remind the customer to keep the CSB2 on a secure, central, flat surface where the LCD remains easily readable."
      ],
      supportThreshold: "Escalate to SSC / T&R if ports are correctly wired and battery fails to deliver expected runtime when fully charged."
    },
    {
      id: "csb2-lcd-alerts",
      model: "CSB2",
      title: "CSB2: LCD Alerts — OUT: DRY RUN & OUT: TANK FULL",
      symptoms: [
        "Pump shuts off and blue LCD shows PV :|_____| B:|████| with OUT: DRY RUN",
        "Pump shuts off and blue LCD shows PV :|_____| B:|████| with OUT: TANK FULL"
      ],
      causes: [
        "DRY RUN: Mechanical float switch (normally closed) opens when well water falls below the pump intake",
        "TANK FULL: Tank float switch (usually open) closes when the storage tank fills up"
      ],
      checks: [
        "For DRY RUN: Inspect the Well sensor connected at the GX plug (normally closed float switch opens when water drops below intake); verify sensor wiring.",
        "For TANK FULL: Inspect the Tank sensor connected at the TX plug (usually open float switch closes when tank fills); verify sensor wiring.",
        "Ensure both power and pump switches remain ON so automatic 20-min recheck (DRY RUN) or automatic restart when tank empties (TANK FULL) works properly."
      ],
      actions: [
        "Verify GX well sensor and TX tank sensor connections and keep power & pump switches ON."
      ],
      cxProcedures: [
        "DRY RUN: Inform the customer the well water dropped below pump intake and the pump shut off for protection. With power & pump switches ON, CSB2 rechecks every 20 minutes and restarts once the well recharges.",
        "TANK FULL: Inform the customer their storage tank is full and CSB2 automatically restarts the pump as soon as the tank empties."
      ],
      supportThreshold: "Escalate to engineering / T&R if DRY RUN or TANK FULL persists with sensor disconnected/verified or float switch faulty."
    },
    {
      id: "csb2-restarts",
      model: "CSB2",
      title: "CSB2: Device Restarts (5V USB / 12V DC / Pump Short & 90W Overload)",
      symptoms: [
        "CSB2 restarts unexpectedly during operation when USB, 12V lighting/TV, or pump output is used"
      ],
      causes: [
        "Short in 5V USB port or connected USB device",
        "Short in 12V DC jacks or appliance cabling",
        "Short circuit or bare wires on pump output",
        "Overload on 12V jacks (total load exceeding 90 W)"
      ],
      checks: [
        "Short in 5V USB port: Remove all USB and 12V connections, then test each separately to isolate the defective port or device.",
        "Short in 12V DC jacks: Inspect connected appliances and fix any cabling shorts.",
        "Short in pump output: Switch OFF the battery, check pump connections for shorts or bare wires, seal/repair them, and reboot.",
        "Overload on 12V jacks: Check connected 12V wattage; if total exceeds 90 W, disconnect excess appliances."
      ],
      actions: [
        "Isolate USB/12V loads, seal bare pump wires with switch OFF, and keep 12V load under 90 W."
      ],
      cxProcedures: [
        "Instruct the customer to remove all USB and 12V connections and test each separately to isolate any faulty device.",
        "If total 12V appliances exceed 90 W, advise the customer to disconnect additional appliances."
      ],
      supportThreshold: "Escalate to Warehouse / SSC if restarts persist with all USB, 12V, and pump outputs disconnected."
    },
    {
      id: "csb2-not-charging",
      model: "CSB2",
      title: "CSB2: Battery Not Charging (PV Bars Missing or Hidden)",
      symptoms: [
        "PV charging bars missing on LCD with solar panel connected",
        "Or PV bars hide once battery reaches 100% full charge"
      ],
      causes: [
        "PV not connected properly or panel shaded",
        "Faulty solar panel (0 V measured at panel)",
        "Reverse polarity on MC4 connectors (battery reverse polarity protection blocks charge)",
        "Battery already fully charged (normal cutoff — PV bars hide)"
      ],
      checks: [
        "PV not connected: Check PV cables to panels and battery MC4s, ensure no shading, and measure panel voltage with a multimeter (PV bars should show on LCD).",
        "Faulty panel: Confirm with multimeter — no voltage means the solar panel may be faulty.",
        "Reverse polarity: Swap MC4 connectors (CSB2 has reverse polarity protection and will not charge if reversed).",
        "Fully charged: Confirm battery bar level — when full, PV bars hide and battery cuts off panel charging normally."
      ],
      actions: [
        "Measure PV Voc with multimeter, swap MC4s if polarity is reversed, or confirm normal full-charge cutoff."
      ],
      cxProcedures: [
        "If battery is fully charged and PV bars hide, reassure the customer this is normal panel cutoff protection.",
        "Guide customer to check PV MC4 connections and panel shading; arrange technician/panel replacement if panel measures zero voltage."
      ],
      supportThreshold: "Escalate to SSC / Warehouse if multimeter confirms healthy PV voltage & polarity on MC4s yet CSB2 refuses to charge."
    },
    {
      id: "csb2-discharge-lvd-spikes",
      model: "CSB2",
      title: "CSB2: Fast Discharge, Stuck in LVD, Voltage Spike & Boot Mode",
      symptoms: [
        "Battery discharges unusually fast during normal load",
        "Battery stuck in LVD (Low Voltage Disconnect)",
        "Voltage spike shutdown or device stuck in Boot Mode"
      ],
      causes: [
        "Fast Discharge: Battery lifespan ended, high internal temperatures (cooling fan issue), or defective cells",
        "Stuck in LVD: Coulomb counter out of sync or faulty battery cells",
        "Voltage Spike: Lightning surge or undersized pump cable extension (>75 m without 4 mm cable)",
        "Stuck in Boot Mode: Temporary system boot lock needing restart"
      ],
      checks: [
        "Fast Discharge: Check whether internal cooling fans are regulating battery temperature; replace battery if lifespan is over or cells are defective.",
        "Stuck in LVD: Fully charge, then fully discharge the battery to reset the coulomb counter (if it persists, recall battery for analysis).",
        "Voltage Spike: Install/verify external surge protection and check pump cable sizing (2.5 mm standard; extensions beyond 75 m require 4 mm power cable).",
        "Stuck in Boot Mode: Restart the battery to reset the boot process."
      ],
      actions: [
        "Check cooling fans, perform full charge-discharge cycle for coulomb reset, verify 4 mm cable >75 m, or restart battery."
      ],
      cxProcedures: [
        "Fast Discharge: Advise the customer to avoid full discharge cycles for battery longevity; escalate for replacement if cells are defective or lifespan ended.",
        "Voltage Spike: Advise customers in lightning-prone areas to disconnect the solar panel when raining.",
        "Stuck in Boot Mode: Guide the customer to restart the battery to reset the boot process.",
        "Stuck in LVD: If coulomb counter reset fails, arrange battery recall for analysis."
      ],
      supportThreshold: "Recall battery for analysis if LVD persists after full charge/discharge cycle or if defective cells / fan failure are confirmed."
    },
    {
      id: "csb2-locked",
      model: "CSB2",
      title: "CSB2: Device Locked (Tamper, Lock Hours >34 Days, Payment Arrears)",
      symptoms: [
        "CSB2 is locked and disables pump / accessory operation"
      ],
      causes: [
        "Unauthorised access / physical tamper triggered",
        "Lock hours elapsed: no report on IoT platform for over 34 days",
        "Customer account in payment arrears"
      ],
      checks: [
        "Inspect CSB2 enclosure for unauthorised access / tamper.",
        "For Lock Hours (>34 days without IoT report): physically verify a SIM card is inserted and reporting, has active data bundles, and the device has good GSM network reception."
      ],
      actions: [
        "Check enclosure for tamper and verify SIM insertion, data bundles, and GSM reception."
      ],
      cxProcedures: [
        "Payment arrears: Check AMT to confirm the client is not in arrears; if in arrears, advise payment.",
        "Lock hours: Check the IoT platform — if no report for over 34 days, the device locks. Confirm SIM is inserted, reporting, has data bundles, and advise client to place unit in good network reception.",
        "Tamper: Escalate unauthorised access / tamper cases to After Sales / SSC."
      ],
      supportThreshold: "Escalate to After Sales / IoT / SSC if SIM & network are verified good or tamper lock is triggered."
    }
  ],
  faqs: [
    {
      question: "How long is a ClimateSmart lithium-ion battery supposed to last?",
      answer: "Under nominal daily cycling with complete charging and discharge cycles, our high-density LiFePO4 chemistry will last between 5 to 7 years. You can optimize the lifespan by keeping the battery container out of direct harsh sunlight, ensuring clean wiring connections to prevent localized heating, and avoiding letting the battery sit completely depleted for weeks."
    },
    {
      question: "Can I replace the lithium-ion battery pack with standard lead-acid batteries?",
      answer: "No. The MPPT charge profiles, thermal threshold limits, dynamic low-voltage safety disconnects, and micro-controller communication lines built into the ClimateSmart system are explicitly tuned for Lithium Iron Phosphate (LiFePO4) cells. Connecting a standard Lead-Acid or Car gel battery will result in permanent charging damage, zero smart diagnostics, high risk of early battery ruin, and voids the product manufacturer warranty."
    },
    {
      question: "What protective safety features does the internal BMS provide?",
      answer: "The Battery Management System protects against: 1) Over-charge protecting the cells from rupture, 2) Deep/Over-discharge protecting against chemical breakdown, 3) Internal short-circuits (over-current auto-shutoff), 4) Charge/Discharge thermal protection, and 5) Cell voltage balancing during float phases to maintain uniform capacity."
    }
  ]
};

export const CONTROLLER_DATA: CategoryData = {
  id: "controllers",
  name: "Falcon CSD & Controller Units",
  description: "The intelligent CSD control systems executing Maximum Power Point Tracking (MPPT), pump speed limits, cellular communications, and core safety shutdown procedures.",
  modelDetails: "SunCulture CSD Series (CSD-SC-36) & Falcon Controllers equipped with remote GPRS diagnostics and status alarms.",
  parameters: {
    "Micro Controller Architecture": "ARM Cortex-M4 32-bit hardware core",
    "Maximum Solar Array Voltage (Voc)": "55V DC maximum input limit",
    "Conversion Efficiency Rating": "99.4% peak MPPT solar tracking conversion",
    "IoT Cellular Hardware Modem": "Integrated 2G/4G GSM modem tracking live telemetry parameters",
    "Enclosure Ingress Rating": "IP65 weatherproof, dust-tight with sealed silicone side grommets",
    "Output Commutated Voltages": "Dynamic 15V - 36V DC adjusted current outputs"
  },
  ledCodes: [
    {
      code: "LEDs do not display when unit is switched ON",
      meaning: "Faulty CSD Switch / Overvoltage / Loose PV Cables",
      action: "**Possible Causes:**\n- Faulty CSD switch\n- CSD with overvoltage\n- Loose PV screw block\n- Loosely connected PV MC4 cables\n\n**Troubleshooting Procedure:**\n- Ensure PV cables and screw blocks are connected properly\n- Otherwise escalate the case to SSC or T&R teams"
    },
    {
      code: "Solid green",
      meaning: "Pump Switched On (CSD ON)",
      action: "**Status Confirmation:**\nPump is switched ON — indicates active power whether or not a pump is connected.\n\n**Troubleshooting Procedure:**\n- System powered normally; ensure PV array receives direct sunlight and pump intake stays submerged."
    },
    {
      code: "Green flashing every 500 ms",
      meaning: "Pump Stalls / Other Pump Faults / Pump Cable Disconnected",
      action: "**Possible Causes:**\n- Pump stalls or other pump-related faults (stall detection timeout cut from 10 s to 5 s)\n- Pump cable disconnected from the controller to the pump\n\n**Troubleshooting Procedure:**\n- Check that the pump cable is firmly connected to the controller\n- Inspect pump and power wiring for stalls or faults\n- Escalate to SSC and T&R teams if unresolved"
    },
    {
      code: "Solid green + blue",
      meaning: "MPPT On (Maximum Power Point Tracking Active)",
      action: "**Status Confirmation:**\nMPPT (Maximum Power Point Tracking) is ON, delivering maximum available power from the solar panel.\n\n**Troubleshooting Procedure:**\n- Optimal solar tracking active; no corrective action required."
    },
    {
      code: "Solid green + red, blinking every 5 s",
      meaning: "Sunlight Too Low (Pump Cannot Run)",
      action: "**Possible Causes:**\n- Available sunlight is too low and the pump cannot run\n- Heavy cloud cover, shaded/dirty solar panels, or cable ground resistance issue\n\n**Troubleshooting Procedure:**\n- Check weather conditions and clear any shade/dirt on PV panels\n- Assign an engineer to assess the panel, middle splice waterproof sealing, and/or pump\n- Escalate to SSC and T&R teams if unresolved"
    },
    {
      code: "Flashing green, red and blue",
      meaning: "Well Dry or Dry-Run Sensor Disconnected (Persistent Dry Run)",
      action: "**Possible Causes:**\n- Well is dry (insufficient water level)\n- Dry-run sensor not connected, loose sensor switch, broken sensor jack pin, or clogged sensor switch\n\n**Troubleshooting Procedure:**\n- Ensure sufficient water level in the well and check sensor switch/jack pin\n- Pump switches off automatically and restarts in under 20 minutes once the sensor is reconnected and the water level rises\n- Escalate to SSC and T&R teams if unresolved"
    },
    {
      code: "Solid green, red and blue",
      meaning: "Device Locked (IoT / Lockhours / Arrears)",
      action: "**Possible Causes:**\n- Device locked — unlock from the IoT end\n- 840/99999 connectivity lockhours or customer account in arrears\n- Firmware glitch preventing lock release\n\n**Troubleshooting Procedure:**\n- Confirm on AMT whether the customer is in arrears\n- Check on IoT to unlock the device and/or adjust the lock hours setting\n- Escalate to SSC and T&R teams if there is no change"
    },
    {
      code: "Green, red and blue flashing for 10 s",
      meaning: "Motor Profile Changed Successfully",
      action: "**Status Confirmation:**\nMotor profile configuration changed and saved successfully on CSD1.\n\n**Troubleshooting Procedure:**\n- Wait for the 10-second confirmation flash to finish; the pump is ready under the updated profile."
    },
    {
      code: "Erasing external flash memory (1 s Green -> Red -> Blue)",
      meaning: "External Flash Memory Erased Successfully",
      action: "**Status Confirmation:**\nExternal flash memory erase completed successfully — indicated by solid green for 1 s, then solid red for 1 s, then solid blue for 1 s.\n\n**Troubleshooting Procedure:**\n- Proceed with controller configuration or field testing."
    }
  ],
  troubles: [
    {
      id: "csd2-startup",
      title: "CSD2 (Falcon): Start-Up Checks, Power-Up Sequence & Subscription Displays",
      symptoms: [
        "Controller and display remain completely off when PV solar panel is not connected (no power button on unit)",
        "Upon PV connection, display shows BOOTING followed by Pump Configuration (CFG-1 or CFG-3) and subscription status",
        "Display shows OFFLINE with Blue top-right LED when SIM has not yet connected to network",
        "Subscription screen shows LOCKED (arrears/JSF), 014 DAYS (active PAYG countdown), or SUNCULTR (cash / paid-off)"
      ],
      causes: [
        "PV not connected: normal Controller OFF state (display & top-right LED stay off)",
        "Initial GSM connection pending or weak cellular signal causing OFFLINE screen",
        "Low sunlight or shaded PV panels causing Blue LED when Pump ON is pressed",
        "Account in arrears or incomplete JSF causing LOCKED state, or hardware fault causing Red LED on Pump ON"
      ],
      checks: [
        "Verify PV solar input connection: CSD2 has no power button; controller, top-right LED, and display stay OFF until PV is connected.",
        "Confirm power-up sequence after connecting PV: display turns ON showing BOOTING (top-right LED remains off), then displays active Pump Configuration (CFG-1 for RM2SNC, SM1, C-Kubwa Old; CFG-3 for FM1 Kubwa 7.5, FR2 Kubwa 3.5).",
        "Confirm pre-installed SIM card and antennas connect: if top-right LED is Blue and display shows OFFLINE, physically relocate the unit to a better cellular connectivity area.",
        "Press the green Pump ON push button and inspect top-right LED: Green LED = no fault; Blue LED = low power (check for low sun or shaded panels); Red LED = fault detected."
      ],
      actions: [
        "Verify PV power-up sequence and active CFG profile at boot.",
        "Relocate unit out of signal shielding if OFFLINE persists."
      ],
      cxProcedures: [
        "Subscription Display — LOCKED: Confirm on AMT whether the client has paid. For new installations, ensure the Job Satisfaction Form (JSF) is completed.",
        "Subscription Display — 014 DAYS (PAYG example): Inform the customer their days count down daily and the device locks at 0 DAYS without a new subscription payment.",
        "Subscription Display — SUNCULTR: Cash / paid-off device; confirm it should never lock.",
        "If display shows OFFLINE with Blue LED, instruct the customer to move the unit to an area with better cellular connectivity.",
        "If pressing Pump ON shows a Blue LED, reassure the customer it means low power (low sun or shaded panels) and resolves itself when sunlight improves or shade is removed.",
        "If pressing Pump ON shows a Red LED, consult and escalate to Aftersales."
      ],
      falconScreens: [
        {
          id: "off",
          label: "Controller OFF",
          screenText: "",
          ledColor: "off",
          badge: "PV Not Connected",
          caption: "No power button. Controller, top-right LED, and display stay off until PV is connected."
        },
        {
          id: "booting",
          label: "BOOTING",
          screenText: "BOOTING",
          ledColor: "off",
          badge: "Startup Sequence",
          caption: "PV connected. Controller turns on and boots with top-right LED off and display on."
        },
        {
          id: "cfg3",
          label: "CFG-3",
          screenText: "CFG-3",
          ledColor: "off",
          badge: "Pump Configuration",
          caption: "Boot config check: CFG-1 (RM2SNC, SM1, Old C-Kubwa) or CFG-3 (FM1 7.5, FR2 3.5)."
        },
        {
          id: "payg",
          label: "014 DAYS",
          screenText: "014 DAYS",
          ledColor: "blue",
          badge: "Active PAYG Client",
          caption: "Days countdown. Device locks automatically at 0 DAYS without a new subscription."
        },
        {
          id: "suncultr",
          label: "SUNCULTR",
          screenText: "SUNCULTR",
          ledColor: "green",
          badge: "Cash / Paid Off",
          caption: "Paid-off device. Should never lock; Green LED when Pump ON runs with no fault."
        },
        {
          id: "offline",
          label: "OFFLINE",
          screenText: "OFFLINE",
          ledColor: "blue",
          badge: "Not Yet Connected",
          caption: "SIM & antennas pre-installed; move to a better GSM connectivity area."
        }
      ],
      supportThreshold: "Consult Aftersales if pressing Pump ON illuminates a Red LED."
    },
    {
      id: "csd2-pump-config",
      title: "CSD2 (Falcon): Pump Configuration (Profiles CFG-1 to CFG-4 & Switching)",
      symptoms: [
        "Controller displays the wrong CFG profile at boot for the installed pump model",
        "Pump triggers LOWPOWER, !CONPUMP, or !PUMP due to mismatched configuration (e.g., FM1 running on Config 1 instead of Config 3)"
      ],
      causes: [
        "Controller left on default Config 1 when paired with Kubwa FM1 (7.5) or FR2 (3.5), or vice versa",
        "Push button released before the full 65–67 second hold duration during screen flicker",
        "PV not disconnected for 2 minutes after switching, preventing configuration save"
      ],
      checks: [
        "Confirm required pump profile: Falcon has 4 configurations (Config 1 to 4); Config 1 (Hydromax, RM2S-NC, Old C-Kubwa) and Config 3 (FM1 7.5, FR2 3.5) serve current pump line-ups.",
        "Step 1: Press and hold the push button continuously for 65 seconds (65 to 67 s) using a stopwatch. Do not release even if the screen flickers — releasing early will not change the config.",
        "Step 2: Verify the display changes from CFG-1 to CFG-2 (next profile).",
        "Step 3: Release the button, then press and hold for another 65 s; release when the display shows the target configuration (e.g., CFG-3).",
        "Step 4: Disconnect PV solar input, wait 2 full minutes for the display to go completely off, then reconnect PV and confirm the active config shows at boot."
      ],
      actions: [
        "Cycle through CFG-1 to CFG-4 using 65–67s stopwatch-timed holds and save via 2-minute PV disconnect."
      ],
      cxProcedures: [
        "Verify the customer's exact pump model (Hydromax/RM2S-NC/Old C-Kubwa = Config 1; FM1 7.5 / FR2 3.5 = Config 3) before guiding a configuration change.",
        "Instruct the operator to use a stopwatch and hold through screen flicker for the full 65–67 seconds, then disconnect PV for 2 minutes to save.",
        "Escalate to After Sales if the configuration fails to change or fails to persist after reboot."
      ],
      falconScreens: [
        {
          id: "cfg1",
          label: "CFG-1",
          screenText: "CFG-1",
          ledColor: "off",
          badge: "Profile 1",
          caption: "Hydromax, RM2S-NC, Old C-Kubwa."
        },
        {
          id: "cfg2",
          label: "CFG-2",
          screenText: "CFG-2",
          ledColor: "off",
          badge: "Step 2 Transition",
          caption: "Shown after first 65–67 s hold. Release and hold 65 s again to reach CFG-3."
        },
        {
          id: "cfg3",
          label: "CFG-3",
          screenText: "CFG-3",
          ledColor: "off",
          badge: "Profile 3",
          caption: "FM1 (Kubwa 7.5) and FR2 (Kubwa 3.5)."
        },
        {
          id: "cfg4",
          label: "CFG-4",
          screenText: "CFG-4",
          ledColor: "off",
          badge: "Profile 4",
          caption: "Fourth configuration slot; disconnect PV 2 minutes to save any change."
        }
      ],
      supportThreshold: "Escalate to After Sales if configuration cannot be updated or reverts after PV reboot."
    },
    {
      id: "csd2-blue-leds",
      title: "CSD2 (Falcon): Blue LED Codes — DRYWELL, TANKFULL & LOWPOWER (Low Priority)",
      symptoms: [
        "Top-right status LED is Blue (Low Priority indicator)",
        "Display reads DRYWELL, TANKFULL, or LOWPOWER and pump pauses"
      ],
      causes: [
        "DRYWELL: Well is dry / pump cannot access water; dirty dry-run sensor; loose or faulty sensor cable (Note: DR sensors go only to submersible-pump clients — disabled for surface pumps)",
        "TANKFULL: Customer tank is full; dirty tank-full sensor; improperly installed or faulty tank-full sensor",
        "LOWPOWER: Low sunshine / cloudy weather; shadowed or dirty solar panels; wrong controller pump configuration (e.g., FM1 on Config 1 instead of Config 3)"
      ],
      checks: [
        "DRYWELL: Confirm pump type (DR sensors apply only to submersible-pump clients and are disabled on surface pumps) and inspect the dry-run sensor for dirt or mineral build-up.",
        "DRYWELL: Verify the dry-run sensor cable is firmly connected to the controller and confirm the sensor is not faulty.",
        "TANKFULL: Inspect the tank-full sensor for dirt, ensure it is properly installed inside the storage tank, and verify it is not faulty.",
        "LOWPOWER: Check solar panels for shadows or accumulated dust/dirt; clean panels and remove any nearby shading.",
        "LOWPOWER: Check boot pump configuration; if mismatched (e.g., FM1 on Config 1 instead of Config 3), switch to the correct CFG using the 65 s Pump Configuration procedure."
      ],
      actions: [
        "Clean dry-run / tank-full sensors, verify sensor wiring, clean shaded/dirty PV panels, or correct CFG profile."
      ],
      cxProcedures: [
        "DRYWELL: Inform the customer the well is dry and the device automatically waits 20 minutes before retrying; verify whether they have a submersible pump (DR sensors do not apply to surface pumps).",
        "TANKFULL: Inform the customer their tank is full and the device waits 20 minutes before retrying automatically.",
        "LOWPOWER: Advise the customer to wait for cloudy conditions to clear, or clean dusty panels and remove shade."
      ],
      falconScreens: [
        {
          id: "drywell",
          label: "DRYWELL",
          screenText: "DRYWELL",
          ledColor: "blue",
          badge: "Blue LED (Low Priority)",
          caption: "Well is dry or DR sensor dirty/disconnected. Waits 20 min before retrying (submersible only)."
        },
        {
          id: "tankfull",
          label: "TANKFULL",
          screenText: "TANKFULL",
          ledColor: "blue",
          badge: "Blue LED (Low Priority)",
          caption: "Customer tank is full or tank sensor dirty/faulty. Waits 20 min before retrying."
        },
        {
          id: "lowpower",
          label: "LOWPOWER",
          screenText: "LOWPOWER",
          ledColor: "blue",
          badge: "Blue LED (Low Priority)",
          caption: "Low sun, shaded/dirty panels, or wrong CFG (e.g., FM1 on CFG-1 instead of CFG-3)."
        }
      ],
      supportThreshold: "Refer persistent DRYWELL, TANKFULL, or LOWPOWER errors with confirmed healthy site conditions to After Sales / T&R."
    },
    {
      id: "csd2-tamper-update-sleep",
      title: "CSD2 (Falcon): !TAMPER, UPDATING & Sleep Mode",
      symptoms: [
        "!TAMPER displayed on screen with Red top-right LED; pump refuses to run",
        "UPDATING displayed on screen while background OTA firmware update runs",
        "Sleep mode: display goes completely blank while pump continues running despite PV connected, and push button is unresponsive"
      ],
      causes: [
        "!TAMPER: Controller enclosure tampered with, triggering permanent tamper lockout",
        "UPDATING: Over-the-Air (OTA) firmware update running in background (requires good GSM signal and reboot, completes under 20 min)",
        "Sleep mode: Display/UI sleep lock where pump continues running but screen stays blank and push button ignores presses"
      ],
      checks: [
        "!TAMPER: Inspect controller casing, seals, and mounting screws for physical opening or tampering damage (do not attempt field bypass).",
        "UPDATING: Confirm PV remains connected in an area with good GSM signal and wait under 20 minutes for OTA completion and automatic reboot before pressing Pump ON.",
        "Sleep mode: Verify PV is connected and confirm whether the pump is running while display remains blank and push button is unresponsive; record observations for After Sales."
      ],
      actions: [
        "Allow OTA updates up to 20 min with strong GSM signal; escalate !TAMPER and Sleep mode to After Sales."
      ],
      cxProcedures: [
        "!TAMPER (Red): Inform the customer the device is tampered and the pump will not run; contact and escalate immediately to the After Sales team.",
        "UPDATING: Instruct the customer to wait before turning the pump on — the OTA update runs in the background, needs good GSM signal and a reboot, and finishes in under 20 minutes.",
        "Sleep mode: When display goes blank with pump running despite PV connected and unresponsive push button, escalate / contact After Sales."
      ],
      falconScreens: [
        {
          id: "tamper",
          label: "!TAMPER",
          screenText: "!TAMPER",
          ledColor: "red",
          badge: "Red LED — Tamper Lock",
          caption: "Device is tampered; pump will not run. Contact the After Sales team."
        },
        {
          id: "updating",
          label: "UPDATING",
          screenText: "UPDATING",
          ledColor: "off",
          badge: "OTA Background Update",
          caption: "Wait before turning pump on. Needs reboot & good GSM signal; finishes in under 20 min."
        },
        {
          id: "sleep",
          label: "Sleep Mode",
          screenText: "",
          ledColor: "off",
          badge: "Blank Display / Running",
          caption: "Display goes blank with pump running despite PV connected; button unresponsive. Contact After Sales."
        }
      ],
      supportThreshold: "Contact the After Sales team for all !TAMPER and Sleep mode cases."
    },
    {
      id: "csd2-pump-errors",
      title: "CSD2 (Falcon): Pump Error Codes (!CONPUMP & !PUMP)",
      symptoms: [
        "Top-right LED illuminates Red",
        "Display shows !CONPUMP or !PUMP and pump does not operate"
      ],
      causes: [
        "!CONPUMP Cause 1: Pump not connected to controller",
        "!CONPUMP Cause 2: Wrong pump configuration saved on controller",
        "!PUMP: Loose connections or broken cables, burnt terminal block, short circuit on pump power cable, or wrong controller configuration"
      ],
      checks: [
        "!CONPUMP (Pump not connected): Disconnect PV, wait 2 minutes for the display to go completely off, reconnect pump and PV firmly, then power on the pump.",
        "!CONPUMP (Wrong configuration): Ensure pump is connected; disconnect PV and wait 2 minutes; reconnect PV and check the boot config (CFG-1 vs CFG-3).",
        "!CONPUMP (Switch config): Hold the green pump button for 65 to 67 s to switch to the right config, disconnect and reconnect PV to save, then power on the pump.",
        "!PUMP (Connections & cables): Inspect pump wiring for loose connections or broken cables, verify correct pump cable sequence at the terminal block, and verify MC4 / C13–C14 connectors are rated above 10 A and locked.",
        "!PUMP (Terminals & short circuit): Inspect the terminal block for burn marks/melting and check the pump power cable for short circuits.",
        "!PUMP (Fault Schema & Config): Check the controller fault schema, confirm right CFG profile (2 × 360 W in series Vmp >= 54 V for HydroMax / Kubwa Max FM1 bundles; > 36 V under-voltage threshold on RainMaker), clear error, and rerun."
      ],
      actions: [
        "Power-cycle PV (2-min wait), verify CFG profile (65–67 s hold), check >36V / Vmp>=54V input & terminal block sequence, and clear fault schema."
      ],
      cxProcedures: [
        "Guide the customer/technician to confirm the pump cable is firmly plugged into the controller.",
        "If !CONPUMP or !PUMP persists after PV reboot, cable/terminal checks, and configuration verification, contact and escalate to After Sales."
      ],
      falconScreens: [
        {
          id: "conpump",
          label: "!CONPUMP",
          screenText: "!CONPUMP",
          ledColor: "red",
          badge: "Red LED — Connection / Config",
          caption: "Pump not connected or wrong CFG. Wait 2 min with PV off, reconnect/switch CFG (65–67 s)."
        },
        {
          id: "pump-fault",
          label: "!PUMP",
          screenText: "!PUMP",
          ledColor: "red",
          badge: "Red LED — Pump Fault Detected",
          caption: "Loose/broken cables, burnt terminal block, pump cable short circuit, or wrong CFG."
        }
      ],
      supportThreshold: "If !CONPUMP or !PUMP persists after checks, contact After Sales."
    },
    {
      id: "csd2-locked",
      title: "CSD2 (Falcon): LOCKED — Account In Arrears, Causes & Resolution",
      symptoms: [
        "Top-right status LED illuminates Red and display shows LOCKED",
        "001DAY precedes lockup when payment is due; locks next day at 00 DAYS if unpaid",
        "Device remains LOCKED 20 minutes after payment or shows stale reporting despite good connectivity"
      ],
      causes: [
        "Locked from lack of credits / credits elapsed (monthly loan instalment arrears — PAYG only; cash SUNCULTR clients are not impacted) or active lock command",
        "Incomplete JSF (Job Satisfaction Form) during new installation",
        "Older firmware (below FW v6.75): credits may be erased and must be fetched again",
        "Low network connectivity causing credits to be picked slowly",
        "Spoilt Simcom modem preventing credits from being fetched"
      ],
      checks: [
        "Check site GSM reception & device power: if Last Report is old while SIM activity is recent and credit days remain, physically relocate the controller to a better connectivity area to fetch credits.",
        "Check controller firmware version — units running firmware below FW v6.75 may erase credits and require re-fetching / updating.",
        "If both Time Since Last Report and Time Since Last Online are stale even though the device is powered ON in good GSM coverage, recall the device for RCA on the SIMCOM module."
      ],
      actions: [
        "Verify device connectivity, check FW v6.75+ status, or recall device for SIMCOM RCA if telemetry is completely stale."
      ],
      cxProcedures: [
        "Enter the device ID on Pump Metrics and enable Enhanced Metrics.",
        "Compare: (1) Credit Days Remaining vs Device Reported Credits, (2) Time Since Last Report (Device State) vs Time Since Last Online (Sim Card Information), and (3) Desired vs Reported Lock Status.",
        "Both credits = 0: Account is in arrears. Confirm payment on AMT; for new installs confirm JSF (Job Satisfaction Form) is complete on AMT. If still locked 20 min after payment, instruct client to move device to better connectivity.",
        "Old last report + recent SIM activity + credit days remain: Low network. Advise client to move device to better signal and request a SIM reset from the IoT Engineer.",
        "Both times stale while client confirms device is ON with good connectivity: Initiate device recall for RCA on the SIMCOM module.",
        "Desired lock = Locked (when client has valid credits/payment): Send the unlock command."
      ],
      falconScreens: [
        {
          id: "locked",
          label: "LOCKED",
          screenText: "LOCKED",
          ledColor: "red",
          badge: "Red LED — Locked / Arrears",
          caption: "Credits elapsed, incomplete JSF, lock command, low signal, FW <v6.75, or spoilt Simcom."
        },
        {
          id: "001day",
          label: "001 DAY",
          screenText: "001 DAY",
          ledColor: "blue",
          badge: "Payment Due Warning",
          caption: "001DAY means payment is due; unpaid devices lock the next day at 00 DAYS."
        },
        {
          id: "00days",
          label: "00 DAYS",
          screenText: "00 DAYS",
          ledColor: "red",
          badge: "Credits Elapsed",
          caption: "Credits exhausted; payment must be made and credits provisioned to unlock."
        }
      ],
      supportThreshold: "Request SIM reset from IoT Engineer for low-report/recent-SIM cases, or recall device for SIMCOM module RCA when both times are stale."
    },
    {
      id: "c10",
      title: "CSD2 (Falcon): !VOLTAGE, !CURRENT & HIGHTEMP Protection Alerts",
      symptoms: [
        "Top-right LED illuminates Red (!VOLTAGE / !CURRENT) or Blue (HIGHTEMP)",
        "Display shows !VOLTAGE, !CURRENT, or HIGHTEMP protection warning"
      ],
      causes: [
        "!VOLTAGE: Input overvoltage surge or incorrect PV solar panel series/parallel wiring",
        "!CURRENT: Deep output overcurrent caused by pump motor block or cable short circuit",
        "HIGHTEMP: Controller enclosure overheated past 65°C safe operating limit"
      ],
      checks: [
        "!VOLTAGE: Measure PV open-circuit voltage (Voc) and verify solar array wiring matches controller limits.",
        "!CURRENT: Inspect pump cable for mechanical crushing/cuts and disconnect panels briefly to clear surge lock.",
        "HIGHTEMP: Check ventilation around the controller heat-sink and relocate/shade the unit out of direct heat."
      ],
      actions: [
        "Verify PV wiring/Voc, clear pump short circuits, or turn off pump and shade controller until cool."
      ],
      cxProcedures: [
        "For HIGHTEMP, instruct the customer to turn off the pump, shade the controller, and wait for it to cool down (restarts automatically once normalized).",
        "If !VOLTAGE, !CURRENT, or HIGHTEMP persists under normal conditions, escalate to Engineering / After Sales."
      ],
      falconScreens: [
        {
          id: "voltage",
          label: "!VOLTAGE",
          screenText: "!VOLTAGE",
          ledColor: "red",
          badge: "Red LED — Overvoltage",
          caption: "Input voltage above limit or wrong PV panel wiring."
        },
        {
          id: "current",
          label: "!CURRENT",
          screenText: "!CURRENT",
          ledColor: "red",
          badge: "Red LED — Overcurrent",
          caption: "Output overcurrent from pump fault or cable short."
        },
        {
          id: "hightemp",
          label: "HIGHTEMP",
          screenText: "HIGHTEMP",
          ledColor: "blue",
          badge: "Blue LED — Thermal Limit",
          caption: "Controller above 65°C; shade device and allow cooling."
        }
      ],
      supportThreshold: "If !VOLTAGE, !CURRENT, or HIGHTEMP persists, escalate to Engineering / After Sales."
    }
  ],
  faqs: [
    {
      question: "How do I update the controller firmware securely in remote locations?",
      answer: "The ClimateSmart controller is designed to handle cellular Over-The-Air (OTA) firmware rolling upgrades automatically during late nights when the system has secure coverage and is idle. It can also be upgraded locally by installing the SunCulture Installer diagnostic application on an Android mobile phone, pairing with the controller via local Bluetooth, and selecting 'Trigger System Firmware Update' using a previously downloaded offline patch file."
    },
    {
      question: "Why is the Dry-Run amber light active even when the well is full of water?",
      answer: "This is usually caused by heavy calcium or mineral scale scoring the surface of the dry-run probes, which prevents micro-current conductivity flow. Pull the pump, scrub dry-run metal sensors clean using sandpaper or steel wool to reveal bright metal. Also check the sensor wire connection terminals inside the controller. If the wire is loose, the controller interprets the break as a dry well."
    },
    {
      question: "How do I bypass the dry-run timers if we need to troubleshoot immediately?",
      answer: "You can temporarily disable the dry run wait timer by hard power-cycling the system (switching main power OFF, then ON). To keep the dry run system bypassed during a specific mud testing cycle, you can place a wire bridge across the 'DRY' and 'GND' sensor screw terminal blocks inside the controller box module. WARNING: Bring the system back to normal sensor protection before leaving site, otherwise the pump could burn out if the well runs out of water."
    }
  ]
};

export const MAINTENANCE_AND_SAFETY_INFO = {
  maintenance: [
    {
      interval: "Weekly Checks",
      tasks: [
        "Wipe dirt, dust, and pollen off the PV solar panel modules to ensure 100% capacity.",
        "Check that the sprinkler nozzles or drip emitters are un-clogged and water discharges freely without dry hose bulges."
      ]
    },
    {
      interval: "Monthly Checks",
      tasks: [
        "Verify that no vegetation, overhanging branches, or clotheslines cast a shadow on any parts of the PV array between 8:00 AM and 5:00 PM.",
        "Inspect the controller casing. Check that IP65 gaskets are tight and there are no signs of insect nests, spiders, or moisture condensate inside."
      ]
    },
    {
      interval: "6-Month Maintenance Cycles",
      tasks: [
        "Pull the submersible pump from the dynamic borehole. Scrub clean the stainless steel inlet mesh to eliminate silt, moss, and mineral scales.",
        "Unscrew battery box lugs and inspect wires for insulation rubbing, vibration wear, or loose crimps.",
        "Confirm the inline 40A MIDI charger fuse is secure, clean, and has zero signs of localized heating."
      ]
    },
    {
      interval: "Annual System Diagnostics",
      tasks: [
        "Perform a full voltage verification run using a digital multimeter. Test solar VOC, solar charging current, battery load voltage drop, and motor output phase currents.",
        "Refurbish check valves, replacing dynamic inline spring assemblies to prevent water back-pressures from spinning impellers in reverse."
      ]
    }
  ],
  safety: [
    {
      rule: "Power Isolation",
      detail: "Double-check that the PV panels are disconnected AND the battery switch is flipped to 'OFF' before touching any pump electrical splice or inside-controller terminal screws. Unloaded solar voltages can climb above 50V DC and deliver powerful high-current dc arcs that spark welding heat."
    },
    {
      rule: "PPE (Personal Protective Equipment)",
      detail: "Always wear safety goggles when cleaning borehole wells, insulating thick electrical splices, or hand-flushing mechanical components. Wear durable dry leather work gloves when pulling dynamic submersed poly-mains plastic pipe ropes to avoid heavy friction burns."
    },
    {
      rule: "Safe Lithium Battery Handling",
      detail: "Never dent, puncture, drop, crush, or open a ClimateSmart battery enclosure block. If the battery is swollen, feels excessively warm, or emits sweet chemical smells, immediately isolate it on a non-combustible concrete deck or soil trench, far away from flammable assets. Keep Class-D sand buckets or dry chemical extinguishers at hand. NEVER apply water to exposed lithium-ion cells."
    },
    {
      rule: "Borehole & Electrical Waterproofing",
      detail: "Always utilize chemical-bonding, self-amalgamating waterproof vulcanizing rubber tapes for dynamic underwater joints instead of simple electrical PVC Tape. PVC tape will unfailingly disintegrate and leak electricity under submersion pressures, causing direct water-ingress short circuits and safety shocks."
    }
  ]
};

export const SLA_DATA: SLAItem[] = [
  { id: 1, category: "Inquiries", task: "General product/service inquiry", responseTime: "Immediate", resolutionTime: "Same day" },
  { id: 2, category: "Technical Issues", task: "Basic troubleshooting", responseTime: "Immediate", resolutionTime: "Immediate" },
  { id: 3, category: "Technical Issues", task: "Escalation to technical team (T&R)", responseTime: "Within 30 minutes", resolutionTime: "48–72 hours" },
  { id: 4, category: "Field Service", task: "Ticket creation", responseTime: "Immediate", resolutionTime: "Immediate" },
  { id: 5, category: "Field Service", task: "Technician assignment", responseTime: "Within 2 hours", resolutionTime: "48 hrs (urban) / 48–72 hrs (rural)" },
  { id: 6, category: "Complaints", task: "Acknowledgement", responseTime: "Immediate", resolutionTime: "Immediate" },
  { id: 7, category: "Complaints", task: "Resolution", responseTime: "Within 2 hours", resolutionTime: "24–48 hrs (up to 5 days complex)" },
  { id: 8, category: "Payments", task: "Payment confirmation", responseTime: "Immediate", resolutionTime: "Within 2 hours" },
  { id: 9, category: "Payments", task: "Account update", responseTime: "Immediate", resolutionTime: "Within 24 hours" },
  { id: 10, category: "Payments", task: "PTP request", responseTime: "Immediate", resolutionTime: "Within 24 hours" },
  { id: 11, category: "Payments", task: "Cash refund for overpayment.", responseTime: "Within 2 hours", resolutionTime: "within 5 working days" },
  { id: 12, category: "Payments", task: "Refunds for deposits", responseTime: "Within 2 hours", resolutionTime: "within 5 working days" },
  { id: 13, category: "Sales lead", task: "Sales /upselling ticket to telesales", responseTime: "Immediate", resolutionTime: "Within 24 hours" },
  { id: 14, category: "Delayed dispatch", task: "Ticket creation", responseTime: "Immediate", resolutionTime: "24–48 hrs" },
  { id: 15, category: "Delayed CDS 2", task: "Ticket creation", responseTime: "Immediate", resolutionTime: "24–48 hrs" }
];

export const KITS_DATA: MaterialsKit[] = [
  {
    name: "Refurb CSD+RM2",
    items: [
      { productCode: "R-RM2S-SP-NC-24-70-1150-50-3-2.5", description: "REFURBISHED RAINMAKER2S - SOLAR PUMP - NO CONTROLLER - 24V - 70M - 1150L/H - 50M - 3 CORE - 2.5MM^2", hsCode: "", quantity: 1 },
      { productCode: "R-GD32-CSD-SC-36", description: "REFURBISHED SURFACE CLIMATESMART DIRECT - SURFACE PUMP SOLAR CONTROLLER - 36V", hsCode: "", quantity: 1 },
      { productCode: "R-SM-M-330-36", description: "REFURBISHED SOLAR MODULE MONOCRYSTALLINE 330W", hsCode: "", quantity: 1 },
      { productCode: "Insurance Income", description: "Insurance Income", hsCode: "", quantity: 1 },
      { productCode: "RM-K", description: "ROOF MOUNTING KIT", hsCode: "", quantity: 1 },
      { productCode: "R-ST-90", description: "REFURBISHED STILLING TUBE - RAINMAKER2", hsCode: "", quantity: 1 },
      { productCode: "HDPE-10-25-50", description: "HDPE PIPE - PN10 - 25MM - 50M", hsCode: "", quantity: 1 },
      { productCode: "R-MC4-M/F-EC-2.5-5", description: "REFURBISHED MC4 MALE/FEMALE EXTENSION CABLE-Pair", hsCode: "", quantity: 1 },
      { productCode: "R-EC-2-0.5-50", description: "REFURBISHED ELECTRICCABLE - 2 CORE - 0.5MM^2 - 50M", hsCode: "", quantity: 1 },
      { productCode: "financing component", description: "financing component", hsCode: "", quantity: 1 },
      { productCode: "R-RM2-CSD-HU-25", description: "REFURBISHED RAINMAKER2 - CLIMATESMART DIRECT- HEAD UNIT - 25MM", hsCode: "", quantity: 1 }
    ]
  },
  {
    name: "CSD2 + RM2CK (7.5)",
    items: [
      { productCode: "CSD2-SC-48", description: "CLIMATESMART DIRECT 2 - SOLAR CONTROLLER - 48V", hsCode: "", quantity: 1 },
      { productCode: "SM-M-360-27", description: "STANDARD SOLAR MODULE MONOCRYSTALLINE 360W 27V", hsCode: "", quantity: 2 },
      { productCode: "Insurance Income", description: "Insurance Income", hsCode: "", quantity: 1 },
      { productCode: "RM-K", description: "ROOF MOUNTING KIT", hsCode: "", quantity: 2 },
      { productCode: "EC-2-0.5-50", description: "ELECTRICCABLE - 2 CORE - 0.5MM^2 - 50M", hsCode: "", quantity: 1 },
      { productCode: "financing component", description: "financing component", hsCode: "", quantity: 1 },
      { productCode: "RM2CK-CSD-HU-40", description: "RAINMAKER2CK - CLIMATESMART DIRECT- HEAD UNIT - 40MM", hsCode: "", quantity: 1 },
      { productCode: "RM2CK-FM1-MAX-4TSSC-7.5-34-48-500", description: "MAX RM2C KUBWA FM1- NO CONTROLLER SOLAR PUMP 50M 3 CORE", hsCode: "", quantity: 1 },
      { productCode: "HDPE-10-40-50", description: "HDPE PIPE - PN10 - 40MM - 50M", hsCode: "", quantity: 1 },
      { productCode: "DR-SB", description: "Dry Run Sensor Brackets", hsCode: "", quantity: 1 },
      { productCode: "DR-S", description: "Dry Run Sensor", hsCode: "", quantity: 1 },
      { productCode: "MC4-M/F-EC-2.5-5", description: "MC4 MALE/FEMALE EXTENSION CABLE-Pair", hsCode: "", quantity: 1 },
      { productCode: "C-T-15", description: "CABLE TIE 15 INCH", hsCode: "", quantity: 1 }
    ]
  },
  {
    name: "CSD2 + SURFACE PUMP MAX",
    items: [
      { productCode: "CSD2-SC-48", description: "CLIMATESMART DIRECT 2 - SOLAR CONTROLLER - 48V", hsCode: "", quantity: 1 },
      { productCode: "Insurance Income", description: "Insurance Income", hsCode: "", quantity: 1 },
      { productCode: "HDPE-10-50-50", description: "HDPE PIPE PN10 50MM 50M", hsCode: "", quantity: 1 },
      { productCode: "financing component", description: "financing component", hsCode: "", quantity: 1 },
      { productCode: "S-WP-M-HU-50MM", description: "MAX SURFACE PUMP HEAD UNIT 50MM", hsCode: "", quantity: 1 },
      { productCode: "SM-P-M-360-36", description: "PORTABLE SOLAR MODULE MONOCRYSTALLINE 360W", hsCode: "", quantity: 2 },
      { productCode: "S-WP-MAX-ZDK-48", description: "MAX SURFACE WATER PUMP", hsCode: "", quantity: 1 },
      { productCode: "MC4-M/F-EC-2.5-5", description: "MC4 MALE/FEMALE EXTENSION CABLE-Pair", hsCode: "", quantity: 1 }
    ]
  },
  {
    name: "CSD2 + RM2S kit",
    items: [
      { productCode: "CSD2-SC-48", description: "CLIMATESMART DIRECT 2 - SOLAR CONTROLLER - 48V", quantity: 1 },
      { productCode: "SM-M-330-36", description: "SOLAR MODULE MONOCRYSTALLINE 330W", quantity: 1 },
      { productCode: "Insurance Income", description: "Insurance Income", quantity: 1 },
      { productCode: "RM-K", description: "ROOF MOUNTING KIT", quantity: 1 },
      { productCode: "ST-90", description: "STILLING TUBE - RAINMAKER2", quantity: 1 },
      { productCode: "HDPE-10-25-50", description: "HDPE PIPE - PN10 - 25MM - 50M", quantity: 1 },
      { productCode: "RM2-CSD-HU-25", description: "RAINMAKER2 - CLIMATESMART DIRECT- HEAD UNIT - 25MM", quantity: 1 },
      { productCode: "RM2S-SP-NC-34-70-1150-50-3-2.5", description: "RAINMAKER2S - SOLAR PUMP - NO CONTROLLER - 34V - 70M - 1150L/H - 50M - 3 CORE - 2.5MM^2", quantity: 1 },
      { productCode: "EC-2-0.5-50", description: "ELECTRICCABLE - 2 CORE - 0.5MM^2 - 50M", quantity: 1 },
      { productCode: "financing component", description: "financing component", quantity: 1 },
      { productCode: "DR-SB", description: "Dry Run Sensor Brackets", quantity: 1 },
      { productCode: "DR-S", description: "Dry Run Sensor", quantity: 1 },
      { productCode: "MC4-M/F-EC-2.5-5", description: "MC4 MALE/FEMALE EXTENSION CABLE-Pair", quantity: 1 },
      { productCode: "C-T-15", description: "CABLE TIE 15 INCH", quantity: 1 }
    ]
  },
  {
    name: "CSB2 + RM2S kit",
    items: [
      { productCode: "CSB2-C-960-5-600", description: "CLIMATESMART -CSB2- CONTROLLER - 960WH - 5 LIGHTS - 600 LUMENS", quantity: 1 },
      { productCode: "SM-M-330-36", description: "SOLAR MODULE MONOCRYSTALLINE 330W", quantity: 1 },
      { productCode: "Insurance Income", description: "Insurance Income", quantity: 1 },
      { productCode: "RM-K", description: "ROOF MOUNTING KIT", quantity: 1 },
      { productCode: "ST-90", description: "STILLING TUBE - RAINMAKER2", quantity: 1 },
      { productCode: "RM2S-SP-NC-34-70-1150-50-3-2.5", description: "RAINMAKER2S - SOLAR PUMP - NO CONTROLLER - 34V - 70M - 1150L/H - 50M - 3 CORE - 2.5MM^2", quantity: 1 },
      { productCode: "EC-2-0.5-50", description: "ELECTRICCABLE - 2 CORE - 0.5MM^2 - 50M", quantity: 1 },
      { productCode: "financing component", description: "financing component", quantity: 1 },
      { productCode: "RM-HU-25-3-1", description: "RAINMAKER2 - HEAD UNIT - 25MM - 3 BUTTERFLY - 1 JET", quantity: 1 },
      { productCode: "HDPE-10-25-100", description: "HDPE PIPE - PN10 - 25MM - 100M", quantity: 1 },
      { productCode: "DR-SB", description: "Dry Run Sensor Brackets", quantity: 1 },
      { productCode: "DR-S", description: "Dry Run Sensor", quantity: 1 },
      { productCode: "C-T-15", description: "CABLE TIE 15 INCH", quantity: 1 }
    ]
  },
  {
    name: "CSB1 + RM2S kit",
    items: [
      { productCode: "RM2S-DR-24-70-1200-50-2-2.5", description: "RainMaker2S + DR -IC- SOLAR PUMP - 24V - 70M - 1200L/H - 50M - 2 CORE - 2.5MM^2", quantity: 1 },
      { productCode: "EC-2-2.5-50", description: "ELECTRICCABLE -50M - 2 CORE - 2.5MM^2", quantity: 1 },
      { productCode: "CS-C-444-4-600", description: "CLIMATESMART - CONTROLLER - 444WH - 4 LIGHTS - 600 LUMENS", quantity: 1 },
      { productCode: "RM-HU-25-3-1", description: "RAINMAKER2 - HEAD UNIT - 25MM - 3 BUTTERFLY - 1 JET", quantity: 1 },
      { productCode: "HDPE-10-25-100", description: "HDPE PIPE - PN10 - 25MM - 100M", quantity: 1 },
      { productCode: "SM-M-330-36", description: "SOLAR MODULE MONOCRYSTALLINE 330W", quantity: 1 },
      { productCode: "RM-K", description: "ROOF MOUNTING KIT", quantity: 1 },
      { productCode: "ST-90", description: "STILLING TUBE - RAINMAKER2", quantity: 1 },
      { productCode: "C-T-15", description: "CABLE TIE 15 INCH", quantity: 1 }
    ]
  },
  {
    name: "CSD +RM2S NC",
    items: [
      { productCode: "SM-M-330-36", description: "SOLAR MODULE MONOCRYSTALLINE 330W", quantity: 1 },
      { productCode: "RM-K", description: "ROOF MOUNTING KIT", quantity: 1 },
      { productCode: "MC4-M/F-EC-2.5-5", description: "MC4 MALE/FEMALE EXTENSION CABLE(1 PAIR)", quantity: 1 },
      { productCode: "RM2S-SP-NC-34-70-1150-50-3-2.5", description: "RAINMAKER2S - SOLAR PUMP - NO CONTROLLER - 24V - 70M - 1150L/H - 50M - 3 CORE - 2.5MM^2", quantity: 1 },
      { productCode: "EC-3-2.5-50", description: "ELECTRICCABLE -50M - 3 CORE - 2.5MM^2", quantity: 1 },
      { productCode: "ST-90", description: "STILLING TUBE - RAINMAKER2", quantity: 1 },
      { productCode: "HDPE-10-25-50", description: "HDPE PIPE - PN10 - 25MM - 50M", quantity: 1 },
      { productCode: "EC-2-0.5-50", description: "ELECTRICCABLE - 2 CORE - 0.5MM^2 - 50M", quantity: 1 },
      { productCode: "CSD-SC-36", description: "CLIMATESMART DIRECT - SOLAR CONTROLLER - 36V", quantity: 1 },
      { productCode: "DR-S", description: "Dry Run Sensor", quantity: 1 },
      { productCode: "DR-SB", description: "Dry Run Sensor Brackets", quantity: 1 },
      { productCode: "C-T-15", description: "CABLE TIE 15 INCH", quantity: 1 },
      { productCode: "RM2-CSD-HU-25", description: "RAINMAKER2-CLIMATESMART DIRECT-HEAD UNIT-25MM", quantity: 1 }
    ]
  },
  {
    name: "RM2CK KIT",
    items: [
      { productCode: "4TSSC4-62-48-500-SP-50M-3", description: "RM2C KUBWA- NO CONTROLLER SOLAR PUMP 50M 3 CORE", quantity: 1 },
      { productCode: "CSD-SC-36", description: "CLIMATESMART DIRECT - SOLAR CONTROLLER - 36V", quantity: 1 },
      { productCode: "EC-3-2.5-50", description: "ELECTRICCABLE -50M - 3 CORE - 2.5MM^2", quantity: 1 },
      { productCode: "HDPE-10-40-50", description: "HDPE PIPE - PN10 - 40MM - 50M", quantity: 1 },
      { productCode: "S-SM-230-36", description: "STANDARD 330W SOLAR PANEL", quantity: 2 },
      { productCode: "RM-K", description: "ROOF MOUNTING KIT", quantity: 2 },
      { productCode: "EC-2-0.5-50", description: "ELECTRICCABLE - 2 CORE - 0.5MM^2 - 50M", quantity: 1 },
      { productCode: "MC4-M/F-EC-2.5-5", description: "MC4 MALE/FEMALE EXTENSION CABLE (2PAIRS)", quantity: 1 },
      { productCode: "DR-S", description: "Dry Run Sensor", quantity: 1 },
      { productCode: "DR-SB", description: "Dry Run Sensor Brackets", quantity: 1 },
      { productCode: "C-T-15", description: "CABLE TIE 15 INCH", quantity: 1 },
      { productCode: "RM2CK-CSD-HU-40", description: "RAINMAKER2CK - CLIMATESMART DIRECT- HEAD UNIT - 40MM", quantity: 1 }
    ]
  },
  {
    name: "SURFACE PUMP KIT",
    items: [
      { productCode: "GD32-CSD-SC-36", description: "SURFACE CLIMATESMART DIRECT - SURFACE PUMP SOLAR CONTROLLER - 36V", quantity: 1 },
      { productCode: "SM-230-36", description: "SOLAR MODULE - 230W - 36", quantity: 2 },
      { productCode: "S-WP", description: "Surface Water Pump - TSSGJ3.2-18-24/120", quantity: 1 },
      { productCode: "TSSGJ -0022", description: "SURFACE PUMP CARRIER", quantity: 1 },
      { productCode: "S-WP-HU-40MM", description: "Surface Pump Head Unit", quantity: 1 }
    ]
  },
  {
    name: "DIRECT DRIP KIT",
    items: [
      { productCode: "DD-C-16", description: "DRIP TO DRIP - CONNECTOR - 16MM - 10 PIECES", quantity: 1 },
      { productCode: "HDPE-10-25-50", description: "HDPE PIPE - PN10 - 25MM - 50M", quantity: 1 },
      { productCode: "D-I-HU", description: "DIRECT IRRIGATION HU", quantity: 1 },
      { productCode: "DT-30-16-1000", description: "DRIP TAPE -30CM - 16MM - 1000M", quantity: 1 }
    ]
  },
  {
    name: "CSD+RM2",
    items: [
      { productCode: "GD32-CSD-SC-36", description: "SURFACE CLIMATESMART DIRECT - SURFACE PUMP SOLAR CONTROLLER - 36V", quantity: 1 },
      { productCode: "SM-M-330-36", description: "SOLAR MODULE MONOCRYSTALLINE 330W", quantity: 1 },
      { productCode: "Insurance Income", description: "Insurance Income", quantity: 1 },
      { productCode: "RM-K", description: "ROOF MOUNTING KIT", quantity: 1 },
      { productCode: "ST-90", description: "STILLING TUBE - RAINMAKER2", quantity: 1 },
      { productCode: "HDPE-10-25-50", description: "HDPE PIPE - PN10 - 25MM - 50M", quantity: 1 },
      { productCode: "RM2-CSD-HU-25", description: "RAINMAKER2 - CLIMATESMART DIRECT- HEAD UNIT - 25MM", quantity: 1 },
      { productCode: "RM2S-SP-NC-34-70-1150-50-3-2.5", description: "RAINMAKER2S - SOLAR PUMP - NO CONTROLLER - 34V - 70M - 1150L/H - 50M - 3 CORE - 2.5MM^2", quantity: 1 },
      { productCode: "EC-2-0.5-50", description: "ELECTRICCABLE - 2 CORE - 0.5MM^2 - 50M", quantity: 1 },
      { productCode: "financing component", description: "financing component", quantity: 1 },
      { productCode: "BL-C-CSD", description: "BALANCING CABLE - CSD", quantity: 1 },
      { productCode: "BL-C", description: "BALANCING CABLE", quantity: 1 },
      { productCode: "DR-SB", description: "Dry Run Sensor Brackets", quantity: 1 },
      { productCode: "DR-S", description: "Dry Run Sensor", quantity: 1 },
      { productCode: "MC4-M/F-EC-2.5-5", description: "MC4 MALE/FEMALE EXTENSION CABLE-Pair", quantity: 1 },
      { productCode: "C-T-15", description: "CABLE TIE 15 INCH", quantity: 1 }
    ]
  }
];

export const BUNDLE_PERFORMANCE_DATA: BundlePerformanceTable[] = [
  {
    id: "csd2-falcon",
    bundleName: "ClimateSmart Direct 2 (Falcon)",
    heads: [1, 5, 10, 15, 20, 25, 30, 35, 40, 50, 60, 70, 80],
    rows: [
      {
        pump: "Kubwa Max FM1",
        flowsByHead: { 1: 7900, 5: 6800, 10: 5500, 15: 4200, 20: 3200, 25: 2300, 30: 1400, 35: 700, 40: 0 }
      },
      {
        pump: "RainMaker 2S",
        flowsByHead: { 1: 1269, 10: 1159, 20: 1011, 30: 883, 40: 662, 50: 441, 60: 226, 70: 0 }
      },
      {
        pump: "RainMaker 2S Max",
        flowsByHead: { 1: 2024, 10: 1888, 20: 1722, 30: 1561, 40: 1391, 50: 1231, 60: 998, 70: 765, 80: 497 }
      },
      {
        pump: "HydroMax Surface Pump",
        flowsByHead: { 1: 9800, 5: 8200, 10: 5800, 15: 3700, 20: 1500, 25: 0 }
      }
    ]
  },
  {
    id: "csb2",
    bundleName: "ClimateSmartBattery 2",
    heads: [1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65],
    rows: [
      {
        pump: "Kubwa Max FM1",
        flowsByHead: { 1: 6460, 5: 5240, 10: 3490, 15: 1370, 20: 0 }
      },
      {
        pump: "RainMaker 2S",
        flowsByHead: { 1: 1220, 5: 1110, 10: 1031, 15: 980, 20: 920, 25: 850, 30: 740, 35: 650, 40: 530, 45: 480, 50: 420, 55: 318, 60: 245, 65: 129 }
      },
      {
        pump: "SR1 Surface Pump",
        flowsByHead: { 1: 3472, 5: 3111, 10: 1593, 15: 843, 20: 0 }
      }
    ]
  },
  {
    id: "csd-legacy",
    bundleName: "ClimateSmart Direct (Legacy)",
    heads: [1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80],
    rows: [
      {
        pump: "Kubwa Max FM1",
        flowsByHead: { 1: 6100, 5: 5300, 10: 4900, 15: 3100, 20: 1700, 25: 400, 30: 0 }
      },
      {
        pump: "RainMaker 2S",
        flowsByHead: { 1: 1270, 5: 1200, 10: 1100, 15: 1020, 20: 930, 25: 860, 30: 720, 35: 560, 40: 430, 45: 330, 50: 220 }
      },
      {
        pump: "RainMaker 2S Max",
        flowsByHead: { 1: 1330, 5: 1300, 10: 1270, 15: 1250, 20: 1200, 25: 1150, 30: 1050, 35: 1000, 40: 950, 45: 900, 50: 800, 55: 750, 60: 700, 65: 600, 70: 500, 75: 400, 80: 250 }
      },
      {
        pump: "SR1 Surface Pump",
        flowsByHead: { 1: 2790, 5: 2200, 10: 1265, 15: 565 }
      }
    ]
  }
];

export const SELLABLE_HEAD_FLOW_DATA: SellablePerformanceRow[] = [
  { bundle: "ClimateSmartDirect 2", pump: "Kubwa Max FM1", sellableHeadM: 37, flowRateLph: 500 },
  { bundle: "ClimateSmartDirect 2", pump: "RainMaker 2S", sellableHeadM: 50, flowRateLph: 441 },
  { bundle: "ClimateSmartDirect 2", pump: "RainMaker 2S Max", sellableHeadM: 80, flowRateLph: 497 },
  { bundle: "ClimateSmartDirect 2", pump: "HydroMax Surface Pump", sellableHeadM: 20, flowRateLph: 1500 },
  { bundle: "ClimateSmartBattery 2", pump: "Kubwa Max FM1", sellableHeadM: 17, flowRateLph: 540 },
  { bundle: "ClimateSmartBattery 2", pump: "RainMaker 2S", sellableHeadM: 45, flowRateLph: 480 },
  { bundle: "ClimateSmartBattery 2", pump: "SR1 Surface Pump", sellableHeadM: 15, flowRateLph: 843 },
  { bundle: "ClimateSmartDirect (Legacy)", pump: "Kubwa Max FM1", sellableHeadM: 20, flowRateLph: 1700 },
  { bundle: "ClimateSmartDirect (Legacy)", pump: "RainMaker 2S", sellableHeadM: 40, flowRateLph: 430 },
  { bundle: "ClimateSmartDirect (Legacy)", pump: "RainMaker 2S Max", sellableHeadM: 70, flowRateLph: 500 },
  { bundle: "ClimateSmartDirect (Legacy)", pump: "SR1 Surface Pump", sellableHeadM: 15, flowRateLph: 565 }
];

export const RAW_MARKDOWN_CONTENT = `# SunCulture Technical Field Operations Guide Book

## 1. Submersible & Surface Pump Systems
Fully covers the RainMaker2 (RM2S NC), RainMaker2C, RainMaker Kubwa, and Surface pump motors, providing structural debugging steps.

### Specifications
- Nominal operating voltages: 24V - 48V DC bounds
- Delivery volume capability: 2,200 L/hour max
- Stator resistance balance: 1.5 - 3.5 ohms phase-to-phase

### Troubleshooting Guide
- **Problem**: Pump fails to start (No water flow, controller 0W).
  - *Causes*: Dry-run active locks, inputs under-voltage < 18V, blown inline fuses.
  - *Checks*: Measure input voltage, check dry run probes for mineral scale, measure phase resistances.
  - *Actions*: Scrub probes using steel wool, tighten copper plugs.
- **Problem**: Lower flow volume or pressure limit drops.
  - *Causes*: Strainer silt block, dusty PV panels, long friction poly runs.
  - *Actions*: Wash solar glasses, clean the water intake netting.
- **Problem**: Severe casing vibration or rattling (Submersible & Surface Motors).
  - *Causes*: Sedimentation jams, worn screws, broken spring non-return valves, under-voltage (<=36V), loose fasteners.
  - *Actions*: Prime pump casing, flush out borehole silts, tighten fasteners, supply >36V, re-test.
- **HydroMax Installation & Service (Engineer Only)**:
  - *Setup*: 2 x 360 W panels in series (Vmp >= 54 V), 50 mm HDPE PN10 pipe, delivery head <20 m, suction head <7 m, MC4 & C13-C14 (>10 A), recommended foot valve off muddy ground.
  - *Priming & Outlet*: Fill priming chamber via elbow/male adapter until water flows from inlet; seal threads with PTFE tape; lock camlock suction pipe.
  - *Service*: Open bolts to clean impeller chamber so impeller rotates freely; open inlet cap restrainer bolt to clean non-return valve, inspect spring & rubber seal, seal airtight with silicone paste + camlock thread seal.
- **Routine Checks & Bundle Sellable Heads**:
  - 6 routine checks: Visual inspection, Rinse pump, Flush inside in clean water, Clean panels, Intake strainer, Cable insulation.
  - Sellable Head/Flow: CSD2 (FM1 37m/500Lph, RM2S 50m/441Lph, RM2S Max 80m/497Lph, HydroMax 20m/1500Lph); CSB2 (FM1 17m/540Lph, RM2S 45m/480Lph, SR1 15m/843Lph); CSD Legacy (FM1 20m/1700Lph, RM2S 40m/430Lph, RM2S Max 70m/500Lph, SR1 15m/565Lph).

---

## 2. Lithium Energy Systems (CSB1 & CSB2)
Protective guidelines covering the ClimateSmart Battery 1 (CSB1) and ClimateSmart Battery 2 (CSB2) units.

### Specifications & CSB2 Runtime
- Core cell type: LFP (Lithium Iron Phosphate), 25.6V DC
- CSB2 Full-Charge Pump Runtime: ~3 h (RainMaker Kubwa Max FM1), ~3.5 h (RainMaker 2S), ~2 h (Surface Pump SR1)
- CSB2 Connections: PV MC4 (male) to PV extension MC4 (female), 12V lighting jacks, Pump to C20 via C19-C14 adaptor, Well sensor at GX plug, Tank sensor at TX plug

### CSB1 & CSB2 Troubleshooting Summary
- **CSB1**: Unit not powering ON (2-3 h OFF-switch charge or isolate pump), Unit not charging (test PS & panel assessment), Blank LCD rectangular bars (check 5 V LCD pins & C13 continuity for ESP32), Cycled reboot (isolate loads), DEVICE LOCKED (AMT check + 1-2 h good reception), Faulty USB hub (blue indicator off -> Warehouse), Battery reached LVD (2-3 h OFF-switch charge).
- **CSB2**: DRY RUN / TANK FULL LCD alerts (20-min well recheck / auto-restart on empty tank), Device restarts (USB/12V/pump shorts, 90W 12V max), Not charging (MC4 polarity, faulty panel Voc, normal PV-bars hidden when full), Fast discharge / LVD coulomb reset / Voltage spikes (2.5mm std, 4mm >75m) / Boot mode restart, Device locked (Tamper, IoT >34 days lock hours, AMT arrears).

---

## 3. Solar MPPT Controllers (CSDs — CSD1 LEDs & CSD2 Falcon)
Intelligent controller diagnostics monitoring and flashing alert signals.

### CSD1 (GD32 UX): LED States & Colors (Top: Blue, Middle: Red, Bottom: Green)
- **No LEDs Displayed**: Check PV MC4 cables, screw block, CSD switch, or overvoltage; escalate to SSC / T&R.
- **Solid green**: Pump switched ON (whether or not a pump is connected).
- **Green flashing every 500 ms**: Pump stalls or other pump faults (stall timeout cut from 10 s to 5 s) / check pump cable connection.
- **Solid green + blue**: MPPT (Maximum Power Point Tracking) is ON, delivering maximum power from the solar panel.
- **Solid green + red, blinking every 5 s**: Sunlight too low; pump cannot run (check weather, panels, or escalate).
- **Flashing green, red and blue**: Well dry or dry-run sensor disconnected/clogged; restarts in under 20 minutes once sensor reconnected & water rises.
- **Solid green, red and blue**: Device locked (verify AMT arrears, unlock on IoT / adjust lockhours).
- **Green, red and blue flashing for 10 s**: Motor profile changed successfully.
- **Erasing external flash memory**: Success shows solid green 1 s, then solid red 1 s, then solid blue 1 s.

### CSD2 (Falcon): Start-Up, Pump Config & Status Displays
- **Controller OFF / BOOTING**: No power button; powers on when PV is connected (BOOTING), then displays active configuration (CFG-1: RM2SNC, SM1, Old C-Kubwa; CFG-3: FM1 Kubwa 7.5, FR2 Kubwa 3.5).
- **Pump Config Change**: Hold green push button **65–67 s** (use stopwatch, hold through flicker) to advance CFG-1 -> CFG-2 -> CFG-3 -> CFG-4; disconnect PV **2 min** and reconnect to save.
- **014 DAYS / SUNCULTR / OFFLINE**: PAYG countdown (locks at 0 DAYS), Cash/paid-off (never locks), or pre-installed SIM awaiting GSM signal (Blue LED).
- **Blue LED (Low Priority)**: DRYWELL (20-min refill wait; DR sensor submersible only), TANKFULL (20-min wait), LOWPOWER (clouds, shade/dust, or wrong CFG).
- **Red LED & Special Modes**: LOCKED (arrears, incomplete JSF, FW <v6.75, low GSM, spoilt Simcom — resolve via Pump Metrics & AMT), !TAMPER (After Sales), !CONPUMP (2-min PV reset / config fix), !PUMP (cables/burnt terminal/short/config), UPDATING (<20 min OTA), Sleep mode (blank screen with running pump -> After Sales).
- **!VOLTAGE / !CURRENT / HIGHTEMP**: Array overvoltage, pump overcurrent, or >65°C thermal protection.
`;
