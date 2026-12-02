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
  name: "Battery Systems (ClimateSmart & CSB1 Kits)",
  description: "Advanced energy storage packs including the Lithium Iron Phosphate (LiFePO4) series and the multi-output CSB1 base units. Powers dynamic lighting, TV, and pumping backup.",
  modelDetails: "ClimateSmart 24V / CSB1 Power Pack units featuring integrated micro-BMS balances, dedicated USB, and 12V DC accessory outputs.",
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
    {
      id: "b1",
      title: "System won't start (No output voltage, completely dead)",
      symptoms: [
        "Controller LCD remains off when connected",
        "No LED indicators light up on the battery case or controller screen",
        "Multimeter reading at the battery outlet terminals is 0V"
      ],
      causes: [
        "External inline battery fuse (40A high-current MIDI/MAXI fuse) is blown",
        "BMS has tripped open-circuit due to extreme deep discharge protect (<20V)",
        "Over-current event tripped the BMS (motor short circuit or high surge)",
        "Battery main wiring terminal crimp has broken due to extreme vibrations"
      ],
      checks: [
        "Inspect the 40A inline block fuse located alongside the red battery cable. Check for melted bridge.",
        "Connect a battery charger or active solar panel directly to the input to see if it delivers a kick-start voltage to reset BMS protection.",
        "Check battery outer case temperature. If it exceeds 55°C, thermal protection may have triggered.",
        "Measure voltage directly at the internal terminal contacts (if opening covers is authorized)."
      ],
      actions: [
        "Replace the blown 40A inline automotive-fuse with an identical rated heavy-duty terminal fuse. Never bypass with wires!",
        "If deep discharged, leave the solar panels connected for at least 30 minutes. The controller will slowly trickle-charge at 100mA until the cells reach 21.5V, then resume normal MPPT bulk charging.",
        "Move the battery box into a shaded, naturally ventilated position if it feels hot to the touch."
      ],
      supportThreshold: "Contact SunCulture support if the battery reads 0V and will not accept charging after 1 hour under direct noon-sun solar input, or if the battery shell shows swelling, bowing, or physical heat deformation."
    },
    {
      id: "b2",
      title: "Short battery runtime",
      symptoms: [
        "Battery drains from 100% to 0% within 15-30 minutes of running the pump",
        "State of Charge (SOC) indicator jumps down rapidly from 60% to 10% in seconds"
      ],
      causes: [
        "Cells are heavily out-of-balance (some cells reach the low limit early causing BMS cutoff)",
        "Aged battery cells with lost capacity (exceeded 3,005 cycles)",
        "High continuous mechanical load matching (pump impellers clogged causing high motor friction/current)",
        "Incomplete charge cycle during day due to dirty panels or wrong solar angle"
      ],
      checks: [
        "Run the system on full charge and monitor the output current draw (Amperes) using a DC clamp-on meter.",
        "Check the 'Daily Charge Ah' log on the SunCulture mobile diagnostic app. Verify if at least 15Ah was processed during the day.",
        "Check the historical installation date to identify battery cycle age."
      ],
      actions: [
        "Leave the battery fully connected to active solar with zero load for 24-48 continuous hours. This allows the internal slow-passive BMS balancing circuits to top off and balance individual cells.",
        "Clean pump impellers to lower motor strain and reduce motor amp draw back to standard 6A spec.",
        "Tilt solar panels to match the local latitude angles to increase solar harvest."
      ],
      supportThreshold: "Contact SunCulture support if full solar charging still yields less than 20% of nominal runtime under rated discharge current, indicating standard end-of-life battery degradation or a single shorted internal lithium pouch cell."
    },
    {
      id: "b3",
      title: "Battery fails to charge (Solar current reads 0A)",
      symptoms: [
        "Charge controller indicates no active incoming solar currents",
        "PV panel indicator light continues to blink red or does not illuminate",
        "Battery level remains unchanged after hours under bright sky"
      ],
      causes: [
        "Input diode failed, or solar cable reverse polarity wired (+ and - reversed)",
        "BMS high-temperature charging lockout triggered (>45°C)",
        "Corroded or loose battery-to-controller charging cable terminals",
        "Solar panel voltage is lower than battery voltage (e.g. 18V panel connected to 24V battery pack)"
      ],
      checks: [
        "Measure the open-circuit voltage (Voc) of the solar array disconnected at the input plug. It must be at least 32V to charge a 24V battery.",
        "Verify reverse-polarity with a digital multimeter. Red terminal must be strictly positive.",
        "Check controller temperature readout. If battery housing is kept enclosed inside a metal shed in full sun, internal temperatures can exceed 50°C."
      ],
      actions: [
        "Re-wire solar inputs matching the positive and negative terminals properly.",
        "Relocate the battery system to run cooler in a shaded area beneath the solar panel platform.",
        "Scrape terminal rings clean of oxide and corrosion with medium sandpaper, wipe, and grease-protect."
      ],
      supportThreshold: "Contact SunCulture support if solar open voltage is high, battery is cool, and connections are clean but the system absolutely refuses to accept charging currents."
    },
    {
      id: "b4",
      title: "CSB1 battery is not charging at all",
      symptoms: [
        "No charging indicators active on CSB1 module panel",
        "System remains in permanent Low Voltage Disconnect (LVD) shutdown even in full daylight"
      ],
      causes: [
        "Faulty CSB battery pack or faulty solar panel",
        "Disconnected, loose, or severed PV solar input cables",
        "Burnt MC4 extension connectors, loose PV screw block inside casing, or shorted LT/M2 elements"
      ],
      checks: [
        "Ensure PV (Solar panel) cables are plugged in correctly and deliver direct voltage (Voc).",
        "Check MC4 metal clip terminals for carbonization or physical water ingress."
      ],
      actions: [
        "Examine and securely push the solar cables in. Clean MC4 contact pins.",
        "Ensure the inline physical terminal connections have zero play."
      ],
      supportThreshold: "If the issue persists, advise the client to bring the CSB unit to the nearest SSC or warehouse, and escalate the case to SSC or T&R teams via Fargo."
    },
    {
      id: "b5",
      title: "CSB1 accessory outputs not working (USB or 12V failing)",
      symptoms: [
        "USB ports refuse to charge cellphones",
        "Connected 12V outputs (e.g. lamps, TV) remain dead, reading zero voltage dynamic loads"
      ],
      causes: [
        "Shorted electronics board inside the USB hub",
        "Sustained electrical short circuit on the direct 12V circular outputs, triggering protective auto-fuses"
      ],
      checks: [
        "Disconnect all auxiliary devices and test ports with a standalone, healthy phone or meter.",
        "Look for metal debris or water inside auxiliary port barrels."
      ],
      actions: [
        "Isolate and disconnect shorted load appliances. Let the built-in electronic fuses cool down to self-reset."
      ],
      supportThreshold: "Agent to escalate the case to SSC or T&R teams and advise the client to send the CSB to SSC or WH (Warehouse) via Fargo."
    },
    {
      id: "b6",
      title: "CSB1 Power unit runs on cyclical reboot patterns",
      symptoms: [
        "Main CSB board boots up, lights indicators, cuts out, and immediately restarts in loop",
        "Flickering lights and unstable screen telemetry outputs"
      ],
      causes: [
        "Airgain cellular antenna interference causing spikes in the motherboard circuitry",
        "Direct wiring short circuits on active 12V or 24V outputs",
        "Faulty, dirty, or carbonized 6-pin toggle power switch contacts"
      ],
      checks: [
        "Disconnect all loads, TV, and Bulbs from CSB. Let the unit run unloaded to see if reboots persist.",
        "Check for wire rubbing alongside the cellular communication modem block."
      ],
      actions: [
        "Disconnect all loads (Light bulbs and TV) observe if loop halts. If device stops cycle rebooting, reconnect loads each at a time to identify which load causes the fault."
      ],
      supportThreshold: "If cyclereboots are unresolved un-loaded, Agent to escalate the case to SSC or T&R teams and advise the client to send the CSB to SSC or WH via Fargo."
    },
    {
      id: "b7",
      title: "CSB produces hissing or sizzling sound (Critical Safety Error)",
      symptoms: [
        "Audible air escape sound, sizzling, bubbling or whistling heard from the battery pack chassis",
        "Pungent smells (sweet organic solvent chemical odors) detected near the enclosure"
      ],
      causes: [
        "Faulty internal Li-ion battery envelope, cell swelling, thermal runaway, or internal plate micro-shunts"
      ],
      checks: [
        "Touch battery box exterior (gloved) to determine if severe local hot-spots exist. Observe for physical bowing/bloating."
      ],
      actions: [
        "**IMMEDIATE FIELD SAFETY ACTION:** Advise client to stop usage instantly! Disconnect PV input and loads. Move the battery box into an open outdoor concrete surface away from dry, flammable materials."
      ],
      supportThreshold: "Agent to escalate the case to SSC or T&R teams and advise the client to send the CSB to SSC Or WH via Fargo."
    },
    {
      id: "b8",
      title: "CSB LED Screen displays blurry lines, flickers, or is blank blue",
      symptoms: [
        "LCD is totally dark, dim, blurry, or showing frozen static solid blue colour",
        "No character blocks or telemetry measurements are readable"
      ],
      causes: [
        "Faulty, dirty, or dislodged internal LCD controller chips (M20 & M21)",
        "Under-voltage disconnect deep drop, or physical screen shock damage"
      ],
      checks: [
        "Verify if indicators respond to switch toggling despite screen dark state."
      ],
      actions: [
        "Advise the client to flip the switch on and off for a couple of times and leave it off for 10 seconds then power it on again to hard-reset display."
      ],
      supportThreshold: "If it does not work then Agent to escalate the case to SSC or T&R teams and advise the client to send the CSB to SSC or WH via Fargo."
    },
    {
      id: "b9",
      title: "Bulbs or TV Accessories refuse to power up",
      symptoms: [
        "Lamps stay dark; television power light does not illuminate",
        "CSB main panel holds complete normal charge indications"
      ],
      causes: [
        "Faulty 12V output ports, ruptured or severely kinked bulb cables",
        "Faulty/broken bulb Holder, fried/blown bulb elements, or faulty TV power cables"
      ],
      checks: [
        "Check If the 12v out cables to bulb or TV are not damaged physically.",
        "Double check bulb contact pins inside holder sockets."
      ],
      actions: [
        "Clean terminal contact metals, replace bulb if internal filigree is melted."
      ],
      supportThreshold: "If verified accessories are functional on secondary bases but fail on CSB, Agent to escalate the case to SSC or T&R teams and advise the client to send the CSB to SSC Or WH via Fargo."
    },
    {
      id: "b10",
      title: "CSB not powering on / CSB LCD is DIM (LVD Lockout)",
      symptoms: [
        "CSB completely unresponsive or screen has extremely low brightness",
        "Device does not power on even after hitting switch"
      ],
      causes: [
        "Possible low voltage disconnect (LVD) triggered due to deep discharge",
        "Faulty CSB from water damage, lightning strike, or long stored periods in dark warehouses"
      ],
      checks: [
        "Isolate the unit and check if there are physical split lines or water infiltration stains underneath casing."
      ],
      actions: [
        "If device shut down abruptly (with the pump not connected), advise the client to escalate to the SSC/Warehouse.",
        "If device has not been in use for a while (weeks or months), advise the client to charge the device with the switch in OFF position for 2-3 hours. If device does not power ON after charging, escalate to Warehouse.",
        "If device shut down abruptly (with the pump connected), disconnect pump from the device then connect the device to solar panel and flip switch ON. If device powers ON without the Pump connected, try connecting another pump."
      ],
      supportThreshold: "If it does not charge after 3 hours, Agent to escalate the case to SSC or T&R teams and advise the client to send the CSB to SSC Or WH via Fargo."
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
      action: "**Possible Causes:**\n- Faulty CSD switch\n- CSD with overvoltage\n- Loose PV screw block\n- Loosely connected PV MC4 cables\n\n**Troubleshooting Procedure:**\n- Ensure PV cables are connected properly\n- Otherwise escalate the case to SSC or T&R teams"
    },
    {
      code: "Continuous blinking Green LED",
      meaning: "Pump Cable Disconnected from Controller",
      action: "**Possible Causes:**\n- Pump cable disconnect from the controller to the pump\n\n**Troubleshooting Procedure:**\n- Check if pump cable is connected to the controller\n- Escalate to SSC and T&R teams"
    },
    {
      code: "Persistent dry run",
      meaning: "Loose / Broken / Clogged Water Level Sensor",
      action: "**Possible Causes:**\n- Loose sensor switch\n- Broken sensor jack pin\n- Clogged sensor switch\n\n**Troubleshooting Procedure:**\n- Ensure the water level is sufficient\n- Escalate the case to SSC or T&R teams"
    },
    {
      code: "Solid green, blue and red LEDs & pump not running",
      meaning: "Firmware Glitch / Lockhours Arrears / Device Locked",
      action: "**Possible Causes:**\n- Firmware Glitch\n- 840/99999 connectivity lockhours/Arrears\n- Device locked\n\n**Troubleshooting Procedure:**\n- Confirm on AMT whether the customer is in arrears\n- Check on IoT to unlock the device and/or adjust the lock hours setting\n- Escalate to SSC and T&R teams if there is no change"
    },
    {
      code: "Solid green and red LEDs & Pump is not running",
      meaning: "Available Sunlight Too Low to Run Pump",
      action: "**Possible Causes:**\n- Available sunlight is too low and the pump cannot run\n\n**Troubleshooting Procedure:**\n- Check weather conditions\n- Assign engineer to assess the panel and/or pump\n- Escalate to SSC and T&R teams"
    },
    {
      code: "Solid Green",
      meaning: "CSD ON & Pump Working",
      action: "**Status Confirmation:**\nCSD controller is ON and the water pump is actively working under normal operation.\n\n**Troubleshooting Procedure:**\n- System operating normally; no technician intervention required.\n- Ensure PV array remains in direct sunlight and pump inlet stays submerged."
    },
    {
      code: "Blinking Green",
      meaning: "CSD Standby / Tank Full Signal Active",
      action: "**Status Confirmation:**\nStorage water reservoir is full or CSD controller is in standby sleep mode.\n\n**Troubleshooting Procedure:**\n- Check water tank level.\n- CSD controller will automatically resume pumping as soon as water level drops."
    },
    {
      code: "Solid Green and Red (Ground Fault)",
      meaning: "Cable Earth Leakage / Ground Resistance Fault",
      action: "**Possible Causes:**\n- Electrical ground leakage into borewell water from submersible cable splice.\n\n**Troubleshooting Procedure:**\n- Inspect middle splice joint for waterproof sealing breach.\n- Clean and reinstall joint using self-amalgamating vulcanising rubber tape."
    },
    {
      code: "Solid Green and Blue",
      meaning: "PAYG Pending Activation or GSM Telematics Syncing",
      action: "**Possible Causes:**\n- Establishing GPRS handshake with SunCulture cellular servers or PAYG credit depleted.\n\n**Troubleshooting Procedure:**\n- Verify GSM cellular signal strength and antenna orientation.\n- Assist customer with solar credit payments."
    },
    {
      code: "Blinking Green, Red and blue",
      meaning: "OTA Firmware Update / Flash Mode Active",
      action: "**Possible Causes:**\n- Controller micro-assemblies downloading over-the-air system firmware updates via GPRS modem.\n\n**Troubleshooting Procedure:**\n- STRICT CRITICAL WARNING: Do not isolate power or turn off CSD switch!\n- Wait 10 to 15 minutes for flashing sequence to finalize. System will reboot automatically."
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
        "!PUMP (Connections & cables): Inspect pump wiring for loose connections or broken cables and repair/re-seat securely.",
        "!PUMP (Terminals & short circuit): Inspect the terminal block for burn marks/melting and check the pump power cable for short circuits.",
        "!PUMP (Config verification): Confirm the controller is saved on the right configuration for the installed pump."
      ],
      actions: [
        "Power-cycle PV (2-min wait), verify CFG profile (65–67 s hold), and inspect terminal block & pump power cables."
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
  - *Causes*: Sedimentation jams, worn screws, broken spring non-return valves.
  - *Actions*: Prime pump casing, flush out borehole silts, re-test.

---

## 2. Lithium Energy Systems & CSB1 Bases
Protective guidelines covering the ClimateSmart LiFePO4 packs and multi-socket CSB1 backup stations.

### Specifications
- Core cell type: LFP (Lithium Iron Phosphate)
- Nominal output: 25.6V DC, 512Wh / 1024Wh capacity scale
- Multi-connections: 5V dual USB and 12V concentric DC outputs

### Troubleshooting Guide
- **Problem**: Completely dead system (0V reading on master terminals).
  - *Causes*: Meltdown of 40A MIDI fuse, deep discharge protection, high BMS thermal cutoff.
  - *Actions*: Replace 40A inline automotive cartridge lines, float charge on solar panels.
- **Problem**: Aux USB or 12V output slots fail.
  - *Causes*: Burnt interior USB hubs, direct shorts triggering fuses.
  - *Actions*: Disconnect shorted load appliances. Let auto-fuse cool down.
- **Problem**: CSB Cyclical system reboot drops.
  - *Causes*: Antenna radiation signals, output wiring shorts.
  - *Actions*: Reconnect bulb/TV loads one-by-one to trace faults.

---

## 3. Solar MPPT Controllers (CSD1 LEDs & CSD2 Falcon Series)
Intelligent controller diagnostics monitoring and flashing alert signals.

### CSD2 (Falcon): Start-Up, Pump Config & Status Displays
- **Controller OFF / BOOTING**: No power button; powers on when PV is connected (BOOTING), then displays active configuration (CFG-1: RM2SNC, SM1, Old C-Kubwa; CFG-3: FM1 Kubwa 7.5, FR2 Kubwa 3.5).
- **Pump Config Change**: Hold green push button **65–67 s** (use stopwatch, hold through flicker) to advance CFG-1 -> CFG-2 -> CFG-3 -> CFG-4; disconnect PV **2 min** and reconnect to save.
- **014 DAYS / SUNCULTR / OFFLINE**: PAYG countdown (locks at 0 DAYS), Cash/paid-off (never locks), or pre-installed SIM awaiting GSM signal (Blue LED).
- **Blue LED (Low Priority)**: DRYWELL (20-min refill wait; DR sensor submersible only), TANKFULL (20-min wait), LOWPOWER (clouds, shade/dust, or wrong CFG).
- **Red LED & Special Modes**: LOCKED (arrears, incomplete JSF, FW <v6.75, low GSM, spoilt Simcom — resolve via Pump Metrics & AMT), !TAMPER (After Sales), !CONPUMP (2-min PV reset / config fix), !PUMP (cables/burnt terminal/short/config), UPDATING (<20 min OTA), Sleep mode (blank screen with running pump -> After Sales).
- **!VOLTAGE / !CURRENT / HIGHTEMP**: Array overvoltage, pump overcurrent, or >65°C thermal protection.
`;
