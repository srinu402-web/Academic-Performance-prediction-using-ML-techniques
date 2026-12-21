/* Data layer: demo data, local prediction logic (demo only), career + material catalogue, and API wrapper. */
(function () {
  const CATS = ["Poor", "Average", "Good", "Excellent"];
  const CAT_COLORS = { Poor: "#e5484d", Average: "#f5a524", Good: "#3b82f6", Excellent: "#16a34a" };
  const SUBJECTS = ["Signals & Systems", "Digital Electronics", "Analog Circuits", "EM Waves", "Communication Systems", "Microprocessors"];
  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- prediction (DEMO ONLY: mimics the ML model; real predictions come from the backend) ---------- */
  const score = s => 0.4 * s.prev + 0.3 * s.attendance + 0.3 * s.assignment;
  function probsFor(sc) {
    const centers = [40, 60, 70, 90], w = centers.map(c => Math.exp(-Math.pow(sc - c, 2) / (2 * 7 * 7)));
    const t = w.reduce((a, b) => a + b, 0), o = {};
    CATS.forEach((c, i) => (o[c] = w[i] / t));
    return o;
  }
  /* Adds category, probabilities, risk info. Fields already supplied by the backend are kept. */
  function enrich(s) {
    const e = { ...s };
    e.subjects = e.subjects || {};
    e.score = e.score ?? score(e);
    if (!e.probs) e.probs = probsFor(e.score);
    if (!e.category) e.category = CATS.reduce((b, c) => (e.probs[c] > e.probs[b] ? c : b), CATS[0]);
    e.weak = SUBJECTS.filter(k => e.subjects[k] != null && e.subjects[k] < 50);
    if (!e.reasons) {
      const r = [];
      if (e.category === "Poor") r.push("Predicted category is Poor");
      if (e.attendance < 75) r.push(`Attendance below 75% (${Math.round(e.attendance)}%)`);
      if (e.prev < 45) r.push(`Low previous marks (${Math.round(e.prev)}%)`);
      if (e.assignment < 50) r.push(`Low assignment score (${Math.round(e.assignment)}%)`);
      SUBJECTS.forEach(k => e.subjects[k] != null && e.subjects[k] < 40 && r.push(`Failing in ${k} (${Math.round(e.subjects[k])}%)`));
      e.reasons = r;
    }
    if (e.risk == null) e.risk = e.reasons.length > 0;
    e.riskLevel = !e.risk ? "None" : e.category === "Poor" || e.reasons.length >= 3 ? "High" : "Medium";
    return e;
  }

  /* ---------- demo students ---------- */
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const NAMES = ["G. Vijayalakshmi", "SK. Asha", "A. Srinivasa Rao", "G. Nageswara Rao", "J. Harikrishna", "P. Lakshmi Prasanna", "K. Venkata Ramana", "M. Sai Kumar", "B. Durga Devi", "T. Anil Kumar", "S. Mounika", "V. Ravi Teja", "N. Sravani", "D. Koteswara Rao", "R. Bhavani", "Ch. Manoj", "L. Swathi", "Y. Pavan Kalyan", "U. Divya", "A. Mahesh Babu", "K. Harika", "P. Naga Raju", "S. Rajeswari", "G. Tejaswi", "M. Prasad", "B. Sirisha", "V. Chaitanya", "N. Jyothi", "K. Sandeep", "D. Anusha", "R. Uday Kiran", "P. Keerthi", "T. Siva Nagaraju", "J. Prameela", "C. Venkatesh", "S. Pravallika", "A. Bhargav", "G. Ramya", "M. Charan Tej", "K. Lavanya", "P. Hemanth", "B. Gayathri", "V. Satish", "N. Madhavi", "L. Surya Teja", "Y. Bindu", "S. Harsha Vardhan", "D. Sowmya", "K. Ajay Kumar", "M. Padmaja", "R. Naveen", "G. Deepika", "P. Rakesh", "T. Meghana", "A. Jagadeesh", "S. Vamsi Krishna", "B. Tulasi", "V. Anitha", "N. Yaswanth", "K. Sneha", "C. Praveen", "M. Revathi", "D. Karthik", "P. Sushma", "J. Ganesh", "S. Kavya", "R. Venu Gopal", "G. Bhuvaneswari", "A. Siva Prasad", "T. Rohini", "K. Dinesh", "L. Pooja", "N. Srikanth", "B. Alekhya"];
  function generate() {
    const rnd = mulberry32(2026), secs = ["A", "B", "C"], out = [];
    NAMES.forEach((name, i) => {
      const a = (rnd() + rnd() + rnd()) / 3; // ability 0..1, bell-ish
      const prev = clamp(28 + a * 66 + (rnd() - .5) * 10);
      const attendance = clamp(52 + a * 46 + (rnd() - .5) * 14);
      const assignment = clamp(30 + a * 64 + (rnd() - .5) * 16);
      const subjects = {};
      SUBJECTS.forEach(k => (subjects[k] = Math.round(clamp(prev + (rnd() - .5) * 28))));
      out.push({ id: i + 1, regd: "23NE1A04" + String(i + 1).padStart(2, "0"), name, branch: "ECE", section: secs[i % 3], year: "IV",
        attendance: Math.round(attendance), prev: Math.round(prev), assignment: Math.round(assignment), subjects });
    });
    return out;
  }
  const KEY = "tec_students_v1";
  const store = {
    get() { try { const d = localStorage.getItem(KEY); if (d) return JSON.parse(d); } catch (e) {} const g = generate(); store.set(g); return g; },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- learning materials & careers ---------- */
  const TOPICS = {
    "Signals & Systems": ["Fourier series & transform", "LTI systems & convolution", "Laplace & Z-transforms", "Sampling theorem"],
    "Digital Electronics": ["Boolean algebra & K-maps", "Combinational circuits", "Flip-flops & counters", "FSM design"],
    "Analog Circuits": ["BJT/MOSFET biasing", "Small-signal amplifiers", "Op-amp applications", "Feedback & oscillators"],
    "EM Waves": ["Maxwell's equations", "Wave propagation", "Transmission lines & Smith chart", "Antenna basics"],
    "Communication Systems": ["AM/FM modulation", "Noise analysis", "Sampling, PCM & digital modulation", "Information theory"],
    "Microprocessors": ["8086 architecture", "Addressing modes & instruction set", "Interfacing (8255, 8251)", "Interrupts & 8051 basics"]
  };
  const q = s => encodeURIComponent(s);
  const MATERIALS = {};
  SUBJECTS.forEach(s => {
    MATERIALS[s] = [
      { type: "video", title: `${s} — video lecture playlist`, meta: "YouTube · concept building", url: `https://www.youtube.com/results?search_query=${q(s + " lectures engineering")}` },
      { type: "course", title: `NPTEL course material: ${s}`, meta: "NPTEL · structured course", url: `https://www.google.com/search?q=${q("NPTEL " + s)}` },
      { type: "practice", title: `${s} — solved problems & previous papers`, meta: "Practice · exam preparation", url: `https://www.google.com/search?q=${q(s + " previous question papers JNTUK ECE")}` }
    ];
  });
  const CAREERS = [
    { title: "Embedded Systems Engineer", desc: "Design firmware and hardware for microcontroller-based products.", subjects: { "Digital Electronics": 3, "Microprocessors": 3, "Analog Circuits": 1 }, skills: ["Embedded C", "ARM Cortex-M / STM32", "RTOS basics", "UART / SPI / I2C"] },
    { title: "VLSI Design Engineer", desc: "Design and verify digital and analog integrated circuits.", subjects: { "Digital Electronics": 3, "Analog Circuits": 3, "Signals & Systems": 1 }, skills: ["Verilog / VHDL", "Cadence / Xilinx Vivado", "CMOS design", "Static timing analysis"] },
    { title: "Communication / Telecom Engineer", desc: "Work on 4G/5G, networks and wireless communication systems.", subjects: { "Communication Systems": 3, "Signals & Systems": 2, "EM Waves": 1 }, skills: ["MATLAB / Python", "5G NR fundamentals", "Networking (TCP/IP)", "Wireless link design"] },
    { title: "RF & Antenna Engineer", desc: "Develop antennas, microwave circuits and radar subsystems.", subjects: { "EM Waves": 3, "Communication Systems": 2, "Analog Circuits": 1 }, skills: ["HFSS / CST", "Smith chart & matching", "S-parameters", "PCB for RF"] },
    { title: "Signal Processing / Data Analyst", desc: "Apply DSP and machine learning to audio, image and sensor data.", subjects: { "Signals & Systems": 3, "Communication Systems": 1, "Digital Electronics": 1 }, skills: ["Python (NumPy, SciPy)", "Machine learning basics", "MATLAB", "Image / audio processing"] },
    { title: "IoT Solutions Developer", desc: "Build connected devices combining sensors, controllers and cloud.", subjects: { "Microprocessors": 2, "Digital Electronics": 2, "Communication Systems": 2 }, skills: ["ESP32 / Arduino / Raspberry Pi", "MQTT & REST APIs", "Python / JavaScript", "Cloud dashboards"] },
    { title: "Higher Studies (GATE / M.Tech)", desc: "Strong theory base suits GATE ECE and postgraduate research.", subjects: { "Signals & Systems": 2, "EM Waves": 2, "Analog Circuits": 2, "Digital Electronics": 2, "Communication Systems": 2, "Microprocessors": 1 }, skills: ["GATE previous papers", "Engineering mathematics", "Network theory", "Research reading habit"] }
  ];
  function careerMatches(st) {
    const TARGET = 65;
    return CAREERS.map(c => {
      let num = 0, den = 0; const gaps = [], strengths = [];
      Object.entries(c.subjects).forEach(([sub, w]) => {
        const m = st.subjects[sub] ?? st.prev;
        num += m * w; den += w;
        (m < TARGET ? gaps : strengths).push({ sub, mark: Math.round(m), need: TARGET });
      });
      const perf = num / den, fit = Math.round(clamp(perf * 0.85 + st.attendance * 0.05 + st.assignment * 0.10));
      return { ...c, fit, gaps, strengths };
    }).sort((a, b) => b.fit - a.fit);
  }

  /* ---------- API wrapper ---------- */
  const demo = !window.CONFIG.API_BASE;
  async function http(path, opts = {}) {
    const r = await fetch(window.CONFIG.API_BASE + path, { ...opts, headers: { "Content-Type": "application/json", Authorization: "Bearer " + (sessionStorage.getItem("tec_token") || "") } });
    if (!r.ok) throw new Error((await r.text()) || r.statusText);
    return r.json();
  }
  const API = {
    demo,
    async login(email, password, role) {
      if (demo) {
        await new Promise(r => setTimeout(r, 350));
        if (password !== window.CONFIG.DEMO_PASSWORD) throw new Error("Invalid credentials. Demo password is " + window.CONFIG.DEMO_PASSWORD);
        const nm = email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, c => c.toUpperCase());
        return { token: "demo", user: { name: nm || "Staff", email, role } };
      }
      return http("/api/login", { method: "POST", body: JSON.stringify({ email, password, role }) });
    },
    async students() { const d = demo ? store.get() : await http("/api/students"); return d.map(enrich); },
    async addStudent(s) {
      if (demo) { const all = store.get(); s.id = Math.max(0, ...all.map(x => x.id)) + 1; all.push(s); store.set(all); return enrich(s); }
      return enrich(await http("/api/students", { method: "POST", body: JSON.stringify(s) }));
    },
    async addMany(list) {
      if (demo) { const all = store.get(); let id = Math.max(0, ...all.map(x => x.id)); list.forEach(s => { s.id = ++id; all.push(s); }); store.set(all); return list.length; }
      return (await http("/api/students/bulk", { method: "POST", body: JSON.stringify(list) })).count;
    },
    async predict(input) {
      if (demo) { await new Promise(r => setTimeout(r, 450)); return enrich({ ...input }); }
      return enrich(await http("/api/predict", { method: "POST", body: JSON.stringify(input) }));
    },
    resetDemo() { try { localStorage.removeItem(KEY); localStorage.removeItem("tec_counselled"); } catch (e) {} }
  };

  window.TEC = { CATS, CAT_COLORS, SUBJECTS, TOPICS, MATERIALS, CAREERS, careerMatches, API, enrich, esc, clamp };
})();
