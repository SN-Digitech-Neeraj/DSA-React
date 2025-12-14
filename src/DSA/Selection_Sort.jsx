// Selection_Sort.jsx — FULL UI-MATCHING VERSION
import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";

export default function Selection_Sort({ initialSize = 12 }) {
  const [arr, setArr] = useState([]);
  const [size, setSize] = useState(initialSize);
  const [speed, setSpeed] = useState(300);
  const [isPlaying, setIsPlaying] = useState(false);
  const [steps, setSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [highlight, setHighlight] = useState({ i: -1, j: -1, min: -1 });
  const [swappedIndex, setSwappedIndex] = useState(null);
  const [theme, setTheme] = useState("light");

  const [message, setMessage] = useState("Ready — click Prepare to generate steps.");
  const [typedMessage, setTypedMessage] = useState("");

  const intervalRef = useRef(null);
  const initialRef = useRef(null);

  // -----------------------
  // AUDIO ENGINE
  // -----------------------
  const audioRef = useRef({ ctx: null, unlocked: false });

  function ensureAudio() {
    if (!audioRef.current.ctx) {
      try {
        const C = window.AudioContext || window.webkitAudioContext;
        audioRef.current.ctx = new C();
      } catch {
        audioRef.current.ctx = null;
      }
    }
  }

  function unlockAudio() {
    ensureAudio();
    if (!audioRef.current.ctx) return;
    if (audioRef.current.unlocked) return;
    audioRef.current.ctx.resume && audioRef.current.ctx.resume();
    audioRef.current.unlocked = true;
  }

  function playTone(freq = 440, duration = 0.06, type = "sine") {
    ensureAudio();
    const ctx = audioRef.current.ctx;
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();

    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    o.connect(g);
    g.connect(ctx.destination);

    const now = ctx.currentTime;
    g.gain.value = 0.0001;
    g.gain.exponentialRampToValueAtTime(0.05, now + 0.01);
    o.start(now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    o.stop(now + duration + 0.02);
  }

  // -----------------------
  // RANDOM ARRAY
  // -----------------------
  function randomArray(n) {
    const a = [];
    for (let i = 0; i < n; i++) a.push(Math.floor(Math.random() * 100) + 5);
    return a;
  }

  useEffect(() => {
    resetArray();
    return () => clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    resetArray();
  }, [size]);

  // -----------------------
  // SELECTION SORT — Step Recording
  // -----------------------
  function generateSelectionSteps(input) {
    const a = input.slice();
    const recorded = [];
    let n = a.length;

    for (let i = 0; i < n - 1; i++) {
      let minIndex = i;

      recorded.push({ type: "selectStart", i, min: minIndex });

      for (let j = i + 1; j < n; j++) {
        recorded.push({ type: "compare", i, j, min: minIndex });

        if (a[j] < a[minIndex]) {
          minIndex = j;
          recorded.push({ type: "newMin", i, j, min: minIndex });
        }
      }

      if (minIndex !== i) {
        const temp = a[i];
        a[i] = a[minIndex];
        a[minIndex] = temp;

        recorded.push({ type: "swap", i, min: minIndex, array: a.slice() });
      }

      recorded.push({ type: "pass", pass: i + 1, array: a.slice() });
    }

    recorded.push({ type: "done", array: a.slice() });
    return recorded;
  }

  // -----------------------
  // PREPARE + RESET
  // -----------------------
  function prepareSteps() {
    const s = generateSelectionSteps(arr);
    setSteps(s);
    setStepIndex(0);
    setHighlight({ i: -1, j: -1, min: -1 });
    setSwappedIndex(null);
    setIsPlaying(false);
    clearInterval(intervalRef.current);
    initialRef.current = arr.slice();
    setMessage("Steps prepared — ready to play.");
  }

  function resetArray() {
    const a = randomArray(size);
    setArr(a);
    setSteps([]);
    setStepIndex(0);
    setHighlight({ i: -1, j: -1, min: -1 });
    setSwappedIndex(null);
    setIsPlaying(false);
    clearInterval(intervalRef.current);
    setMessage("Array shuffled — click Prepare to generate steps.");
  }

  // -----------------------
  // AUTO PLAY
  // -----------------------
  useEffect(() => {
    if (isPlaying && steps.length > 0) {
      clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => stepForward(), Math.max(20, speed));
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isPlaying, speed, steps, stepIndex]);

  // -----------------------
  // TYPEWRITER MESSAGE EFFECT
  // -----------------------
  useEffect(() => {
    setTypedMessage("");
    const full = message || "";
    let i = 0;
    const typingSpeed = Math.max(8, 24 - Math.floor(speed / 50));

    const id = setInterval(() => {
      setTypedMessage((t) => t + full.charAt(i));
      i++;
      if (i >= full.length) clearInterval(id);
    }, typingSpeed);

    return () => clearInterval(id);
  }, [message]);

  // -----------------------
  // STEP FORWARD HANDLER
  // -----------------------
  function stepForward() {
    unlockAudio();

    if (stepIndex >= steps.length) {
      setMessage("Array fully sorted 🎉 Selection Sort complete.");
      setIsPlaying(false);
      playTone(880, 0.18, "sine");
      return;
    }

    const s = steps[stepIndex];

    if (s.type === "selectStart") {
      setHighlight({ i: s.i, j: -1, min: s.min });
      setMessage(`Starting pass ${s.i + 1}. Initial minimum is index ${s.i}.`);
      playTone(300, 0.06);
    }

    else if (s.type === "compare") {
      setHighlight({ i: s.i, j: s.j, min: s.min });
      setMessage(`Comparing arr[${s.j}] with current minimum arr[${s.min}].`);
      playTone(420 + (s.j % 6) * 40, 0.05);
    }

    else if (s.type === "newMin") {
      setHighlight({ i: s.i, j: s.j, min: s.min });
      setMessage(`New minimum found at index ${s.min}.`);
      playTone(650, 0.1, "square");
    }

    else if (s.type === "swap") {
      setArr(s.array.slice());
      setSwappedIndex(s.min);
      setMessage(`Swapping index ${s.i} with new minimum index ${s.min}.`);
      playTone(750, 0.12, "square");
    }

    else if (s.type === "pass") {
      setArr(s.array.slice());
      setHighlight({ i: -1, j: -1, min: -1 });
      setSwappedIndex(null);
      setMessage(`Pass ${s.pass} completed — smallest element placed at index ${s.pass - 1}.`);
      playTone(520, 0.08, "sine");
    }

    else if (s.type === "done") {
      setArr(s.array.slice());
      setHighlight({ i: -1, j: -1, min: -1 });
      setMessage("Array fully sorted 🎉 Selection Sort complete.");
      playTone(880, 0.18);
    }

    setStepIndex((x) => x + 1);
  }

  // -----------------------
  // THEME HANDLER
  // -----------------------
  function themeClasses() {
    switch (theme) {
      case "dark":
        return "bg-gray-900 text-gray-100";
      case "neon":
        return "bg-black text-green-200";
      case "glass":
        return "bg-white/60 backdrop-blur-sm text-gray-900";
      default:
        return "bg-gray-50 text-gray-900";
    }
  }

  function setPreset(p) {
    const presets = { slow: 700, medium: 300, fast: 120, turbo: 30 };
    setSpeed(presets[p] ?? 300);
  }

  // -----------------------
  // RENDER UI (MATCHES YOUR BUBBLE SORT)
  // -----------------------
  return (
    <div className={`${themeClasses()} min-h-screen p-6 font-sans`}>
      <div className="max-w-5xl mx-auto">

        {/* HEADER */}
        <header className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
          <h1 className="text-3xl font-extrabold">Selection Sort Visualizer</h1>

          <div className="flex items-center gap-3">
            <select value={theme} onChange={(e) => setTheme(e.target.value)} className="px-3 py-2 rounded-md border">
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="neon">Neon</option>
              <option value="glass">Glass</option>
            </select>

            <div className="flex gap-2">
              <button onClick={() => setPreset("slow")} className="px-2 py-1 rounded-md border">Slow</button>
              <button onClick={() => setPreset("medium")} className="px-2 py-1 rounded-md border">Medium</button>
              <button onClick={() => setPreset("fast")} className="px-2 py-1 rounded-md border">Fast</button>
              <button onClick={() => setPreset("turbo")} className="px-2 py-1 rounded-md border">Turbo</button>
            </div>
          </div>
        </header>

        {/* CONTROLS */}
        <div className="flex flex-wrap gap-4 mb-4 justify-center">

          <div className="flex items-center gap-2 bg-gray-100/60 p-2 rounded-xl shadow-sm">
            <label className="font-medium">Array Size</label>
            <input type="range" min={5} max={40} value={size} onChange={(e) => setSize(+e.target.value)} className="w-32" />
            <span className="w-8 text-center">{size}</span>
          </div>

          <div className="flex items-center gap-2 bg-gray-100/60 p-2 rounded-xl shadow-sm">
            <label className="font-medium">Speed (ms)</label>
            <input type="range" min={20} max={10000} value={speed} onChange={(e) => setSpeed(+e.target.value)} className="w-32" />
            <span className="w-20 text-center">{speed} ms</span>
          </div>

          <button className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700" onClick={() => { resetArray(); unlockAudio(); }}>Shuffle</button>
          <button className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700" onClick={() => { prepareSteps(); unlockAudio(); }}>Prepare</button>

          <button
            className={`px-4 py-2 rounded-lg text-white ${isPlaying ? "bg-yellow-500" : "bg-purple-600"}`}
            onClick={() => { if (!steps.length) prepareSteps(); unlockAudio(); setIsPlaying((p) => !p); }}>
            {isPlaying ? "Pause" : "Play"}
          </button>

          <button className="px-4 py-2 rounded-lg bg-gray-800 text-white hover:bg-gray-900" onClick={() => { stepForward(); unlockAudio(); }}>Step ▶</button>

          <button className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600"
            onClick={() => {
              setSteps([]);
              setStepIndex(0);
              setHighlight({ i: -1, j: -1, min: -1 });
              setMessage("Cleared steps — click Prepare to generate again.");
            }}>Clear</button>
        </div>

        {/* MAIN VISUALIZER */}
        <div className="bg-white/70 border p-5 rounded-xl shadow-md">

          {/* TYPEWRITER MESSAGE */}
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="mb-4 min-h-[48px] flex items-center justify-center">
            <div className={`px-4 py-2 rounded-md w-full text-center ${theme === "dark" ? "bg-gray-800/60" : "bg-white/60"}`}>
              <p className={`text-sm md:text-base ${theme === "dark" ? "text-gray-100" : "text-gray-800"}`}>{typedMessage}</p>
            </div>
          </motion.div>

          {/* SORT BARS */}
          <div className="flex items-end gap-2 h-72 md:h-80">
            {arr.map((v, idx) => {
              const height = Math.max(6, Math.floor((v / 110) * 100));

              const isCompare = highlight.j === idx;
              const isMin = highlight.min === idx;
              const isSwap = swappedIndex === idx;
              const isI = highlight.i === idx;

              return (
                <motion.div key={idx} className="flex-1 text-center" layout>
                  <motion.div
                    layout
                    initial={false}
                    animate={{ height: `${height}%` }}
                    transition={{ duration: Math.max(0.06, speed / 1000 * 0.6), ease: "easeOut" }}
                    className="w-full rounded-t-md"
                    style={{
                      background: isSwap
                        ? "linear-gradient(90deg,#16a34a,#059669)" // green
                        : isMin
                        ? "#ec4899" // pink - min index
                        : isCompare || isI
                        ? "#f59e0b" // yellow - compare
                        : "#3b82f6", // blue - normal
                    }}
                  />

                  {/* NUMBER CIRCLE */}
                  <div
                    className={`w-6 h-6 mx-auto mt-1 flex items-center justify-center rounded-full text-[10px] font-semibold
                     ${isSwap
                        ? "bg-green-500 text-white"
                        : isMin
                        ? "bg-pink-500 text-white"
                        : isCompare || isI
                        ? "bg-red-500 text-white"
                        : theme === "dark"
                        ? "bg-gray-700 text-gray-200"
                        : "bg-gray-200 text-gray-800"
                      }`}
                  >
                    {v}
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="flex gap-4 mt-5 text-sm items-center">
            <span className="w-4 h-4 bg-yellow-400 inline-block rounded"></span> Compare  
            <span className="w-4 h-4 bg-pink-400 inline-block rounded"></span> Current Minimum  
            <span className="w-4 h-4 bg-blue-500 inline-block rounded"></span> Normal  
            <span className="w-4 h-4 bg-green-500 inline-block rounded"></span> Swapped  
          </div>
        </div>
      </div>
    </div>
  );
}
