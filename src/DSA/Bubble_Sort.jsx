// Bubble_Sort.jsx
import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

export default function Bubble_Sort({ initialSize = 8 }) {
  // main state
  const [array, setArray] = useState([45, 12, 99, 32, 18, 76, 54, 8]);
  const [size, setSize] = useState(initialSize);
  const [speed, setSpeed] = useState(500); // ms per step
  const [steps, setSteps] = useState([]); // recorded steps
  const [stepIndex, setStepIndex] = useState(0);

  // UI state
  const [isPlaying, setIsPlaying] = useState(false);
  const [displayMsg, setDisplayMsg] = useState("");
  const [highlight, setHighlight] = useState({ a: -1, b: -1 });

  // refs to avoid stale closures
  const stepsRef = useRef(steps);
  const stepIndexRef = useRef(stepIndex);
  const isPlayingRef = useRef(isPlaying);
  const intervalRef = useRef(null);
  const typerRef = useRef(null);

  // keep refs in sync with state
  useEffect(() => {
    stepsRef.current = steps;
  }, [steps]);

  useEffect(() => {
    stepIndexRef.current = stepIndex;
  }, [stepIndex]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // ---------------- TYPEWRITER ----------------
  const typeWriter = (text) => {
    if (typerRef.current) {
      clearInterval(typerRef.current);
      typerRef.current = null;
    }
    setDisplayMsg("");
    let i = 0;
    typerRef.current = setInterval(() => {
      setDisplayMsg((s) => s + (text.charAt(i) || ""));
      i++;
      if (i >= text.length) {
        clearInterval(typerRef.current);
        typerRef.current = null;
      }
    }, 16);
  };

  // ---------------- UTILITIES ----------------
  const randomArray = (n) =>
    Array.from({ length: n }, () => Math.floor(Math.random() * 90) + 10);

  // ---------------- STEP GENERATOR ----------------
  // recorded steps: {type: 'compare', a, b, array}
  //                 {type: 'swap', a, b, array}
  //                 {type: 'pass', pass, array}
  //                 {type: 'done', array}
  function generateBubbleSteps(input) {
    const a = input.slice();
    const rec = [];
    const n = a.length;

    for (let pass = 0; pass < n - 1; pass++) {
      let swapped = false;
      for (let j = 0; j < n - 1 - pass; j++) {
        rec.push({ type: "compare", a: j, b: j + 1, array: a.slice() });
        if (a[j] > a[j + 1]) {
          const tmp = a[j];
          a[j] = a[j + 1];
          a[j + 1] = tmp;
          swapped = true;
          rec.push({ type: "swap", a: j, b: j + 1, array: a.slice() });
        }
      }
      rec.push({ type: "pass", pass: pass + 1, array: a.slice() });
      if (!swapped) break;
    }
    rec.push({ type: "done", array: a.slice() });
    return rec;
  }

  // ---------------- PREPARE / RESET ----------------
  function prepareSteps() {
    const s = generateBubbleSteps(array);
    setSteps(s);
    setStepIndex(0);
    setHighlight({ a: -1, b: -1 });
    typeWriter("Steps prepared — ready to play.");
  }

  function resetArray(newSize = size) {
    // stop any running playback
    stopPlaying();
    const a = randomArray(newSize);
    setArray(a);
    setSteps([]);
    setStepIndex(0);
    setHighlight({ a: -1, b: -1 });
    typeWriter("Array shuffled — click Prepare to generate steps.");
  }

  // ---------------- PLAY CONTROL (robust) ----------------
  // advance one logical step (applies step at stepIndexRef.current)
  const advanceOneStep = () => {
    const sIndex = stepIndexRef.current;
    const sArray = stepsRef.current;

    if (!sArray || sIndex >= sArray.length) {
      // completed
      stopPlaying();
      setHighlight({ a: -1, b: -1 });
      typeWriter("Array fully sorted 🎉 Bubble Sort complete.");
      return;
    }

    const s = sArray[sIndex];

    if (!s) {
      // defensive
      stopPlaying();
      return;
    }

    if (s.type === "compare") {
      setHighlight({ a: s.a, b: s.b });
      typeWriter(`Comparing arr[${s.a}] = ${s.array[s.a]} and arr[${s.b}] = ${s.array[s.b]}`);
    } else if (s.type === "swap") {
      setArray(s.array.slice()); // snapshot after swap
      setHighlight({ a: s.a, b: s.b });
      typeWriter(`Swapped values at indices ${s.a} and ${s.b}.`);
    } else if (s.type === "pass") {
      setHighlight({ a: -1, b: -1 });
      typeWriter(`Pass ${s.pass} complete — largest of the pass moved to end.`);
    } else if (s.type === "done") {
      setArray(s.array.slice());
      setHighlight({ a: -1, b: -1 });
      typeWriter("Array fully sorted 🎉 Bubble Sort complete.");
      // we'll still increment index below then stop if beyond length
    }

    // increment index
    setStepIndex((idx) => idx + 1);
  };

  function startPlaying() {
    if (isPlayingRef.current) return;
    // if no steps prepared, prepare automatically
    if (!stepsRef.current || stepsRef.current.length === 0) {
      const s = generateBubbleSteps(array);
      setSteps(s);
    }
    setIsPlaying(true);

    // clear previous interval
    clearInterval(intervalRef.current);

    // create interval that reads refs
    intervalRef.current = setInterval(() => {
      // guard: if playback stopped externally
      if (!isPlayingRef.current) {
        clearInterval(intervalRef.current);
        return;
      }

      // if index already beyond steps, stop
      const sArr = stepsRef.current || [];
      if (stepIndexRef.current >= sArr.length) {
        clearInterval(intervalRef.current);
        setIsPlaying(false);
        return;
      }

      // perform step using latest refs
      advanceOneStep();
    }, Math.max(40, speed));
  }

  function stopPlaying() {
    setIsPlaying(false);
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  }

  // toggle play/pause
  function togglePlay() {
    if (isPlayingRef.current) {
      stopPlaying();
    } else {
      startPlaying();
    }
  }

  // single-step (works when paused)
  function singleStep() {
    // if playing ignore
    if (isPlayingRef.current) return;
    // if no steps prepared generate them
    if (!steps || steps.length === 0) {
      const s = generateBubbleSteps(array);
      setSteps(s);
      setStepIndex(0);
      typeWriter("Steps prepared — use Step to advance.");
      return;
    }
    // if already finished
    if (stepIndex >= steps.length) {
      typeWriter("Already complete.");
      setHighlight({ a: -1, b: -1 });
      return;
    }

    // advance one step (works because we're paused)
    advanceOneStep();
  }

  // cleanup on unmount
  useEffect(() => {
    return () => {
      clearInterval(intervalRef.current);
      if (typerRef.current) clearInterval(typerRef.current);
    };
  }, []);

  // when speed changes and isPlaying, restart interval with new speed
  useEffect(() => {
    if (isPlayingRef.current) {
      stopPlaying();
      startPlaying();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speed]);

  // when size changes, reshuffle with new size
  useEffect(() => {
    resetArray(size);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);

  return (
    <div className="p-6 max-w-4xl mx-auto text-center select-none">
      <h1 className="text-3xl font-bold mb-4">Bubble Sort Visualizer</h1>

      {/* controls row: size + speed */}
      <div className="flex flex-wrap justify-center gap-4 mb-4">
        <div className="flex items-center gap-2 bg-gray-100 p-2 rounded-xl shadow-sm">
          <label className="font-medium">Array Size</label>
          <input
            type="range"
            min={3}
            max={14}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="w-32"
          />
          <span className="w-8 text-center">{size}</span>
        </div>

        <div className="flex items-center gap-2 bg-gray-100 p-2 rounded-xl shadow-sm">
          <label className="font-medium">Speed (ms)</label>
          <input
            type="range"
            min={40}
            max={1500}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-32"
          />
          <span className="w-20 text-center">{speed} ms</span>
        </div>
      </div>

      {/* MESSAGE AREA */}
      <div className="h-16 flex items-center justify-center text-lg font-semibold text-blue-600 mb-6">
        {displayMsg}
      </div>

      {/* SWAPPING ARROW (floating while a swap step is active) */}
      {steps[stepIndex] && steps[stepIndex].type === "swap" && (
        <div className="flex justify-center mb-4 pointer-events-none">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ yoyo: Infinity, duration: 0.8 }}
            className="text-xl font-mono text-gray-700"
          >
            &lt;--------&gt;
          </motion.div>
        </div>
      )}

      {/* CIRCLES */}
      <div className="flex justify-center gap-4 mb-10 flex-wrap">
        {array.map((num, idx) => {
          const active = highlight.a === idx || highlight.b === idx;
          return (
            <motion.div
              key={idx}
              layout
              animate={{ y: active ? -18 : 0, scale: active ? 1.12 : 1 }}
              transition={{ duration: 0.25 }}
              className={`w-16 h-16 flex items-center justify-center rounded-full text-white text-lg font-bold shadow-md
                ${active ? "bg-red-500" : "bg-blue-500"}`}
            >
              {num}
            </motion.div>
          );
        })}
      </div>

      {/* CONTROL BUTTONS */}
      <div className="flex justify-center gap-4 mb-6 flex-wrap">
        <button
          onClick={() => resetArray(size)}
          className="px-4 py-2 bg-gray-700 hover:bg-gray-800 text-white rounded-lg shadow"
        >
          Shuffle
        </button>

        <button
          onClick={prepareSteps}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow"
        >
          Prepare
        </button>

        <button
          onClick={togglePlay}
          className={`px-4 py-2 rounded-lg text-white ${isPlaying ? "bg-yellow-500" : "bg-purple-600"}`}
        >
          {isPlaying ? "Pause" : "Play"}
        </button>

        <button onClick={singleStep} className="px-4 py-2 bg-gray-800 text-white rounded-lg shadow">
          Step ▶
        </button>
      </div>

      {/* LEGEND */}
      <div className="flex gap-4 justify-center text-sm text-gray-700 mb-4">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-red-500 inline-block rounded" /> Comparing/Active
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-blue-500 inline-block rounded" /> Normal
        </div>
      </div>
    </div>
  );
}
