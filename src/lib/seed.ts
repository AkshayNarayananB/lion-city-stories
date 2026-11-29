/**
 * Local seed content. The site reads from here when Supabase isn't configured,
 * and `npm run seed` pushes all of this into Supabase.
 * Once Supabase is live, edit content at /admin instead of here.
 */
import type { Entry, Post } from "./types";

type SeedEntry = Omit<Entry, "id" | "published"> & { published?: boolean };
type SeedPost = Omit<Post, "id" | "published"> & { published?: boolean };

const entries: SeedEntry[] = [
  // ───────────────────────── STORY MISSIONS (research)
  {
    kind: "research",
    slug: "photons-or-flops",
    title: "Photons or FLOPs?",
    org: "First-author journal paper (in prep, target IEEE RA-L)",
    role: "First author · with A. Verma & S. Yalamanchili",
    period: "2026 – now",
    summary:
      "If your robot's camera is in the dark and you have a fixed time/energy budget, should you spend it capturing better photos or running more compute? First systematic study of that trade-off for VLM hallucination.",
    body: `## the question
Vision-language models hallucinate a LOT in low light. You can fight that two ways:

- **Photons:** spend the budget on the sensor (longer exposure, bursts, re-capture)
- **FLOPs:** spend it on compute (contrastive decoding, multi-view inference, learned restoration)

Nobody had actually compared these head-to-head under the same latency and energy budget. So I did.

## what I built
- A benchmark of **616 simulated sensor-capture settings × 1,000 images**, checked against real **HDR+** and **SID** raw bursts so the simulation isn't fake
- **3 VLMs** (LLaVA-1.5-7B, Qwen2.5-VL-7B, Qwen2.5-VL-3B) evaluated on **POPE** and **CHAIR**
- Ran it all on the **NSCC ASPIRE 2A** supercomputer through a GPU scheduler and worker pool I wrote myself

## what I found
1. **Visual contrastive decoding is mostly vibes.** It just shifts the yes/no threshold. AUROC doesn't move.
2. **In the darkest scenes the model's confidence is a coin flip** (AUROC 0.51), so "re-capture when unsure" can't work. The model doesn't know it's unsure.
3. **A sensor-aware fixed capture policy wins at every latency budget.** Photons > FLOPs, in the dark at least.

## my method
A multi-view readout with a **7.2M-parameter U-Net denoiser** (+12–16 dB PSNR) beats baseline AUROC in **26 of 27** degradation settings.`,
    tags: ["VLMs", "low-light", "hallucination", "HPC", "PyTorch"],
    stats: [
      { label: "capture settings", value: "616" },
      { label: "AUROC wins", value: "26/27" },
      { label: "denoiser gain", value: "+12–16 dB" },
      { label: "VLMs tested", value: "3" },
    ],
    links: [],
    featured: true,
    sort_order: 10,
  },
  {
    kind: "research",
    slug: "v2b-peak-shaving",
    title: "Vehicle-to-Building Peak Shaving with Constrained RL",
    org: "Final Year Project, NTU",
    role: "FYP student",
    period: "Aug 2026 – now",
    summary:
      "Buildings pay for their peak power. An e-taxi fleet parked on site is basically a giant shared battery, but drivers still need charge to do rides. Decentralised constrained RL to juggle both.",
    body: `## the problem
Commercial buildings get billed for their **peak** power demand, not just total energy. An electric taxi fleet parked on site is a big shared battery that could shave those peaks. The catch: drivers still need enough charge to complete rides.

## the approach
- Framed it as a **constrained MDP**: maximise completed rides, subject to a peak-power budget
- Training **decentralised per-vehicle agents** with **PPO-Lagrangian** and **PID-Lagrangian**
- Benchmarking head-to-head against **null, heuristic and MILP** schedulers

## the rigour part
- Extended the co-simulator with a battery-wear reward, charger-level metering and ride accounting. **All opt-in**, so default runs match upstream exactly
- Found that the specified **0.75 × daily-peak cap was physically infeasible** for the 13-vehicle fleet (≈397 kWh over budget), so I redesigned the budget as relative

Sometimes the most useful result is "the spec was impossible, here's the proof."`,
    tags: ["constrained RL", "PPO-Lagrangian", "energy", "MILP", "multi-agent"],
    stats: [
      { label: "fleet size", value: "13 EVs" },
      { label: "infeasibility found", value: "≈397 kWh" },
      { label: "baselines", value: "3" },
    ],
    links: [],
    featured: true,
    sort_order: 20,
  },
  {
    kind: "research",
    slug: "chance-constrained-fleets",
    title: "Chance-Constrained RL for Finite Fleets",
    org: "Independent research",
    role: "Solo",
    period: "Nov 2026 – now",
    summary:
      "N vehicles, one shared grid limit, plus common shocks like weather and demand surges. How do learned policies guarantee the total stays under the limit with high probability?",
    body: `## the question
When **N vehicles share one grid limit** and all get hit by the same shocks (weather, demand surges), how can learned policies **guarantee the aggregate limit holds with high probability**?

## the gap
A literature review showed that **model-free primal–dual RL under per-step aggregate chance constraints with common noise** is still open.

## the idea
Split the risk budget **δ = δ_common + δ_N**, with a safety margin conditioned on the common noise.

## a negative result (and why it's on here)
I tested a counterfactual cost-credit method for shared constraints. Its signal-to-noise gain was **1.22× at N = 13**, but it **vanished to ≈1.0× at N = 50 and 200**. So I dropped it. Killing your own idea early is a skill.`,
    tags: ["safe RL", "chance constraints", "theory", "multi-agent"],
    stats: [
      { label: "SNR gain @ N=13", value: "1.22×" },
      { label: "SNR gain @ N=200", value: "≈1.0×" },
    ],
    links: [],
    featured: false,
    sort_order: 30,
  },
  {
    kind: "research",
    slug: "marut-hypergraph-memory",
    title: "MARUT: Continuous-Time Hypergraph Memory",
    org: "Link prediction research",
    role: "Author",
    period: "Sep 2026 – now",
    summary:
      "Real interactions are group events (one email to five people). Pairwise temporal-graph models chop those into edges and forget who acted together. MARUT doesn't.",
    body: `## the problem
Real interactions are often **group events**: one email sent to five people, a thread with many answerers. Pairwise temporal-graph models split these into separate edges and lose *who acted together, and when*.

## the contribution
A **feature-injected, continuous-time hypergraph memory** that updates node states per group event.

- Outperforms temporal-graph baselines on the **Stanford Email** and **MathOverflow** networks
- Full manuscript written
- Documented open-source code released`,
    tags: ["graph ML", "hypergraphs", "temporal", "link prediction"],
    stats: [
      { label: "datasets beaten", value: "2" },
      { label: "code", value: "open source" },
    ],
    links: [],
    featured: false,
    sort_order: 40,
  },
  {
    kind: "research",
    slug: "archimedes-autonomous-vehicles",
    title: "Archimedes Autonomous Vehicles",
    org: "URECA · NTU School of MAE",
    role: "Communications Lead",
    period: "Aug 2024 – Jan 2026",
    summary:
      "Got a boat, a drone and a base station talking on one ROS network over Wi-Fi + cellular. Then figured out how someone could attack that link, and how to stop them.",
    body: `- Linked an **autonomous surface vessel**, an **aerial vehicle** and a **base station** into one ROS network over Wi-Fi and cellular, raising throughput by **30%**
- Studied security threats on the multi-vehicle link, designed protocol improvements and wrote them up as a **research paper (Feb 2025)**`,
    tags: ["ROS", "networking", "security", "multi-robot"],
    stats: [{ label: "throughput", value: "+30%" }],
    links: [],
    featured: false,
    sort_order: 50,
  },

  // ───────────────────────── SIDE HUSTLES (course / mod projects)
  {
    kind: "project",
    slug: "miniature-autonomous-car",
    title: "Miniature Autonomous Car",
    org: "SC2079 Multi-Disciplinary Project",
    role: "Full-stack (hardware → app)",
    period: "Sep – Nov 2025",
    summary:
      "A tiny self-driving car, built end to end: STM32 motor control, a Raspberry Pi path planner and a phone app, all talking over UART, Wi-Fi and Bluetooth.",
    body: `- Built the full stack: **STM32** motor control, a **Raspberry Pi** path planner and an app link over **UART, Wi-Fi and Bluetooth**
- Added real-time position tracking for trajectory self-correction
- Used the car's inertia to sharpen stopping accuracy (physics as a feature, not a bug)
- Cut planning time by **5%**`,
    tags: ["STM32", "Raspberry Pi", "embedded C", "path planning"],
    stats: [{ label: "planning time", value: "−5%" }],
    links: [],
    featured: true,
    sort_order: 10,
  },
  {
    kind: "project",
    slug: "event-data-recorder-firmware",
    title: "Automotive Event Data Recorder Firmware",
    org: "Independent R&D",
    role: "Solo",
    period: "Nov 2026 – now",
    summary:
      "A car's black box, from scratch in C: reference firmware for event data recorders under India's AIS-220 / UN R169 rules.",
    body: `Writing reference firmware in **C** for event data recorders under **AIS-220 / UN R169**:

- **J1939 CAN** decoding
- Crash-trigger logic
- **UDS / ISO-TP** readout
- Power-loss-safe event storage on **SPI NOR flash**

Fault-injection fuzzing of interrupted flash writes shows **zero corrupted events**. STM32 hardware bring-up is next.`,
    tags: ["C", "CAN / J1939", "UDS", "flash", "automotive"],
    stats: [{ label: "corrupted events under fuzzing", value: "0" }],
    links: [],
    featured: false,
    sort_order: 20,
  },

  // ───────────────────────── JOBS (work)
  {
    kind: "work",
    slug: "bosch-corporate-research",
    title: "Deep Learning R&D Intern",
    org: "Robert Bosch SEA · Corporate Research",
    role: "Deep Learning R&D Intern",
    period: "Jan – Jul 2026",
    summary:
      "Turned an industrial thermal-sensing classification problem into regression with physics-informed losses, and built a two-stage PatchTST pipeline.",
    body: `- Reframed an industrial thermal-sensing project from **classification to continuous regression**, and derived **physics-informed losses from thermodynamics**, cutting thermal prediction error by **18%**
- Designed a two-stage **PatchTST** pipeline (self-supervised pre-training on general data, fine-tuning on industrial sensors), raising downstream accuracy by **37%**
- Removed data-loading bottlenecks with distributed **Dask** pipelines over **30k+** high-dimensional files; vectorised patch extraction to max out GPU throughput
- Led delivery for stakeholders across regions through shifting requirements; shipped a working proof of concept and an R&D handover roadmap`,
    tags: ["PatchTST", "time series", "physics-informed ML", "Dask"],
    stats: [
      { label: "prediction error", value: "−18%" },
      { label: "downstream accuracy", value: "+37%" },
      { label: "files wrangled", value: "30k+" },
    ],
    links: [],
    featured: true,
    sort_order: 10,
  },
  {
    kind: "work",
    slug: "sasken-firmware-middleware",
    title: "Linux Application Firmware & Middleware Intern",
    org: "Sasken Technologies",
    role: "Firmware & Middleware Intern",
    period: "May – Aug 2025",
    summary:
      "Real-time surround-view and bird's-eye-view stitching for cars, plus a migration to OpenGL ES to hit Android latency targets.",
    body: `- Built real-time image and video stitching with **OpenCV** for in-vehicle **surround-view** and **bird's-eye-view** features
- Migrated legacy visualisation to **OpenGL ES** to meet real-time Android latency targets
- Integrated custom algorithms into **Qualcomm** buffer pipelines via **AOSP** internals for end-to-end hardware testing`,
    tags: ["OpenCV", "OpenGL ES", "AOSP", "automotive"],
    stats: [],
    links: [],
    featured: false,
    sort_order: 20,
  },
  {
    kind: "work",
    slug: "bosch-embedded-sensors",
    title: "Project Intern, Embedded Sensor Interfacing",
    org: "Robert Bosch SEA",
    role: "Project Intern",
    period: "Jan – Mar 2025",
    summary:
      "Set up an IoT prototyping lab from zero: Raspberry Pis wrangling mmWave radar, ultrasonic, cameras and mics, feeding detection and pose models.",
    body: `- Set up an IoT prototyping lab from scratch: **Home Assistant OS** and **ESPHome** on Raspberry Pi orchestrating multi-sensor networks
- Sensors: **mmWave radar, ultrasonic, face recognition, microphones**
- Fed it all into object-detection and pose-estimation models`,
    tags: ["IoT", "ESPHome", "Raspberry Pi", "sensors"],
    stats: [],
    links: [],
    featured: false,
    sort_order: 30,
  },
  {
    kind: "work",
    slug: "sasken-kernel-drivers",
    title: "Kernel & Drivers Intern",
    org: "Sasken Technologies",
    role: "Kernel & Drivers Intern",
    period: "May – Jul 2024",
    summary: "Linux device drivers for UART, I²C and ultrasonic sensors, plus new virtual components in Android's Vehicle HAL.",
    body: `- Wrote **Linux device drivers** for **UART, I²C** and ultrasonic sensors
- Extended the **Android Vehicle HAL (VHAL)** with new virtual components`,
    tags: ["Linux kernel", "drivers", "VHAL", "C"],
    stats: [],
    links: [],
    featured: false,
    sort_order: 40,
  },

  // ───────────────────────── COMMUNITY SERVICE (volunteering)
  {
    kind: "volunteering",
    slug: "pathways-in-python",
    title: "Pathways in Python Hackathon",
    org: "NTU College of Computing & Data Science",
    role: "Curriculum designer & mentor",
    period: "Sep 2024 – now",
    summary:
      "Designed a three-workshop curriculum for 40+ participants and mentored pre-uni students. Coached a team to 2nd runner-up.",
    body: `- Designed a **three-workshop curriculum** for **40+ participants**: dashboards, deterministic simulation engines, LLM-assisted prototyping
- Persuaded faculty to modernise how beginners get taught
- Mentored pre-university students in **NLP, neural networks and embedded programming**
- Coached a team to **2nd runner-up** 🏆`,
    tags: ["teaching", "mentoring", "Python"],
    stats: [
      { label: "participants", value: "40+" },
      { label: "team placed", value: "2nd runner-up" },
    ],
    links: [],
    featured: true,
    sort_order: 10,
  },
];

const posts: SeedPost[] = [
  {
    slug: "welcome-to-lion-city",
    title: "welcome to lion city (yes, this is my portfolio)",
    excerpt: "why my portfolio is a tiny open-world game instead of a PDF with extra steps.",
    category: "life",
    tags: ["meta", "site"],
    cover_url: null,
    published_at: "2026-11-29",
    body: `ok so. most portfolios are a CV with a navbar. I wanted mine to feel like something you'd actually poke around in.

So here's the deal:

- **Story Missions** = my research. The main quest.
- **Side Hustles** = course projects and things I build for fun.
- **Jobs** = internships.
- **Community Service** = teaching and mentoring.
- **Radio** = this blog. TECH FM for the nerdy posts, VIBES FM for everything else.

If you just want to read, every page is plain text, big font, no 3D required. If you want to drive a tiny car around a fake Singapore at night, the front page has you covered.

> *This is a starter post written while setting up the site. Edit or delete it from /admin.*`,
  },
  {
    slug: "how-the-3d-city-works",
    title: "how the 3D city on the homepage works",
    excerpt: "procedural buildings, a fake car physics model, and why it doesn't melt your laptop.",
    category: "tech",
    tags: ["three.js", "react-three-fiber", "webgl"],
    cover_url: null,
    published_at: "2026-11-28",
    body: `The homepage city is built with **React Three Fiber** (React bindings for three.js). Some notes:

## the city is procedural
The city is a grid of blocks. Each block spawns a few buildings with random heights from a seeded RNG, so the skyline is the same every visit. All buildings are **one instanced mesh**: hundreds of boxes, one draw call.

## the windows are a canvas texture
One small \`<canvas>\` gets painted with lit and unlit windows at load time and reused as an emissive map on every building. No image downloads.

## the car is arcade physics, not real physics
\`\`\`ts
speed += throttle * accel * dt
speed *= 1 - drag * dt
heading += steer * turnRate * (speed / maxSpeed) * dt
\`\`\`
Collisions are just "are you inside a block's bounding box? then bounce back". It's a portfolio, not CARLA.

## mission markers
Each section of the site is a glowing marker. Drive into one, press **E** (or tap), and you get routed to that page.

> *Starter post. Edit or delete from /admin.*`,
  },
];

export const seedEntries: Entry[] = entries.map((e) => ({
  ...e,
  id: `seed-${e.slug}`,
  published: e.published ?? true,
}));

export const seedPosts: Post[] = posts.map((p) => ({
  ...p,
  id: `seed-${p.slug}`,
  published: p.published ?? true,
}));
