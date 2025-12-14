// Insertion_Sort.jsx
import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

export default function Insertion_Sort({ initialSize = 8 }) {
  const [array, setArray] = useState([48, 15, 29, 3, 60, 22, 9, 40]);
  const [steps, setSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);

  const [displayMsg, setDisplayMsg] = useState("");
  const [highlight, setHighlight] = useState({ a: -1, b: -1 }); // indices being highlighted

  const intervalRef = useRef(null);
  const typerRef = useRef(null);

  // ------------------ TYPEWRITER ------------------
  const typeWriter = (text) => {
    // clear previous typer
    if (typerRef.current) clearInterval(typerRef.current);
    setDisplayMsg("");
    let i = 0;
    typerRef.current = setInterval(() => {
      setDisplayMsg((t) => t + text.charAt(i));
      i++;
      if (i >= text.length) {
        clearInterval(typerRef.current);
        typerRef.current = null;
      }
    }, 18);
  };

  // ------------------ RANDOM ARRAY ------------------
  const shuffleArray = (n = initialSize) => {
    // stop playback while reshuffling
    if (isPlaying) {
      setIsPlaying(false);
      clearInterval(intervalRef.current);
    }
    const newArr = Array.from({ length: n }, () => Math.floor(Math.random() * 90) + 10);
    setArray(newArr);
    setSteps([]);
    setStepIndex(0);
    setHighlight({ a: -1, b: -1 });
    typeWriter("New array generated!");
  };

  // ------------------ BUILD INSERTION SORT STEPS ------------------
  // Step types:
  // {type: 'start', i, key, array}
  // {type: 'compare', a, b, key, array}
  // {type: 'shift', from, to, array}
  // {type: 'insert', pos, key, array}
  const buildSteps = (arr) => {
    const outSteps = [];
    const a = arr.slice();

    for (let i = 1; i < a.length; i++) {
      const key = a[i];
      let j = i - 1;

      // mark start of insertion of key
      outSteps.push({ type: "start", i, key, array: a.slice() });

      // shift larger elements to right
      while (j >= 0 && a[j] > key) {
        // compare step (showing which indices compared)
        outSteps.push({ type: "compare", a: j, b: i, key, array: a.slice() });

        // shift: move a[j] -> a[j+1]
        a[j + 1] = a[j];
        outSteps.push({ type: "shift", from: j, to: j + 1, array: a.slice() });

        j--;
      }

      // insert key
      a[j + 1] = key;
      outSteps.push({ type: "insert", pos: j + 1, key, array: a.slice() });
    }

    return outSteps;
  };

  const prepareSteps = () => {
    if (isPlaying) {
      // avoid generating while playing
      setIsPlaying(false);
      clearInterval(intervalRef.current);
    }
    const s = buildSteps(array);
    setSteps(s);
    setStepIndex(0);
    setHighlight({ a: -1, b: -1 });
    typeWriter("Steps prepared — click Play.");
  };

  // ------------------ STEP FORWARD ------------------
  const stepForward = () => {
    if (!steps || stepIndex >= steps.length) {
      // finished
      setIsPlaying(false);
      clearInterval(intervalRef.current);
      setHighlight({ a: -1, b: -1 });
      typeWriter("Insertion Sort complete!");
      return;
    }

    const s = steps[stepIndex];

    switch (s.type) {
      case "start": {
        typeWriter(`Starting insertion for value ${s.key} at index ${s.i}`);
        setHighlight({ a: s.i, b: -1 });
        break;
      }
      case "compare": {
        // show comparison between index a and key at index b
        const valA = s.array[s.a];
        typeWriter(`Comparing key ${s.key} with ${valA} at index ${s.a}...`);
        setHighlight({ a: s.a, b: s.b });
        break;
      }
      case "shift": {
        typeWriter(`Shifting ${s.array[s.to]} to position ${s.to}`);
        setArray(s.array.slice()); // show shift
        setHighlight({ a: s.from, b: s.to });
        break;
      }
      case "insert": {
        typeWriter(`Inserting ${s.key} at position ${s.pos}`);
        setArray(s.array.slice());
        setHighlight({ a: s.pos, b: -1 });
        break;
      }
      default: {
        break;
      }
    }

    setStepIndex((x) => x + 1);
  };

  // ------------------ PLAY ENGINE ------------------
  useEffect(() => {
    // whenever playing state toggles, manage interval
    if (isPlaying) {
      // if no steps prepared, prepare them
      if (!steps || steps.length === 0) {
        const s = buildSteps(array);
        setSteps(s);
        setStepIndex(0);
        typeWriter("Steps prepared — starting playback.");
        // small delay before playing first step (let typewriter start)
        // set interval normally still works
      }

      // clear any existing interval
      clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        // use functional setStepIndex to make sure we get latest value
        setStepIndex((cur) => {
          // If we've reached end, stop and clear
          if (!steps || cur >= steps.length) {
            clearInterval(intervalRef.current);
            setIsPlaying(false);
            setHighlight({ a: -1, b: -1 });
            typeWriter("Insertion Sort complete!");
            return cur;
          }
          // call stepForward once (relies on current stepIndex state which will be previous cur here)
          // but we cannot call stepForward here because stepForward reads stepIndex from closure.
          // So we call stepForward directly below using the up-to-date cur
          // To avoid stale closure, compute nextStep using cur.
          return cur + 1;
        });
      }, Math.max(40, speed));

      // Instead of relying on the interval closure to call stepForward,
      // also run a watcher on stepIndex (see next useEffect) that triggers UI updates.
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, speed, steps, array]);

  // When stepIndex changes, perform the step's actions (so interval only advances the index)
  useEffect(() => {
    // if playback toggled off, still want single-step support
    // only proceed if steps exist
    if (!steps || steps.length === 0) return;

    // if stepIndex equals steps.length -> we've finished; handle finish
    if (stepIndex === steps.length) {
      // finished
      clearInterval(intervalRef.current);
      setIsPlaying(false);
      setHighlight({ a: -1, b: -1 });
      typeWriter("Insertion Sort complete!");
      return;
    }

    // perform the current step
    const s = steps[stepIndex];
    if (!s) return;

    // We intentionally do the same logic as stepForward but driven by the stepIndex watcher
    switch (s.type) {
      case "start": {
        typeWriter(`Starting insertion for value ${s.key} at index ${s.i}`);
        setHighlight({ a: s.i, b: -1 });
        break;
      }
      case "compare": {
        const valA = s.array[s.a];
        typeWriter(`Comparing key ${s.key} with ${valA} at index ${s.a}...`);
        setHighlight({ a: s.a, b: s.b });
        break;
      }
      case "shift": {
        typeWriter(`Shifting ${s.array[s.to]} to position ${s.to}`);
        setArray(s.array.slice());
        setHighlight({ a: s.from, b: s.to });
        break;
      }
      case "insert": {
        typeWriter(`Inserting ${s.key} at position ${s.pos}`);
        setArray(s.array.slice());
        setHighlight({ a: s.pos, b: -1 });
        break;
      }
      default:
        break;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex]);

  // ------------------ SINGLE-STEP handler (for Step ▶ button) ------------------
  const doSingleStep = () => {
    // if playing, ignore single-step
    if (isPlaying) return;

    // if steps not prepared, prepare them
    if (!steps || steps.length === 0) {
      const s = buildSteps(array);
      setSteps(s);
      setStepIndex(0);
      typeWriter("Steps prepared — use Step to move one step.");
      return;
    }

    if (stepIndex >= steps.length) {
      typeWriter("Already complete.");
      setHighlight({ a: -1, b: -1 });
      return;
    }

    // advance one step
    setStepIndex((x) => x + 1);
  };

  // ------------------ CLEANUP on unmount ------------------
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (typerRef.current) clearInterval(typerRef.current);
    };
  }, []);

  // ------------------ RENDER ------------------
  return (
    <div className="p-6 max-w-4xl mx-auto text-center select-none">
      <h1 className="text-3xl font-bold mb-4">Insertion Sort Visualizer</h1>

      {/* MESSAGE */}
      <div className="h-16 flex items-center justify-center text-lg font-semibold text-purple-600 mb-6">
        {displayMsg}
      </div>

      {/* CIRCLES */}
      <div className="flex justify-center gap-4 mb-10 flex-wrap">
        {array.map((num, idx) => {
          const active = highlight.a === idx || highlight.b === idx;
          return (
            <motion.div
              key={idx}
              layout
              animate={{ y: active ? -18 : 0, scale: active ? 1.12 : 1 }}
              transition={{ duration: 0.28 }}
              className={`w-16 h-16 flex items-center justify-center rounded-full text-white text-lg font-bold shadow-md
              ${active ? "bg-red-500" : "bg-blue-500"}`}
            >
              {num}
            </motion.div>
          );
        })}
      </div>

      {/* CONTROLS */}
      <div className="flex justify-center gap-4 mb-6 flex-wrap">
        <button
          onClick={() => shuffleArray(initialSize)}
          className="px-4 py-2 bg-gray-700 hover:bg-gray-800 text-white rounded-lg shadow"
        >
          Shuffle
        </button>

        <button
          onClick={prepareSteps}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow"
        >
          Prepare Steps
        </button>

        <button
          onClick={() => {
            // if no steps prepared, prepare them first
            if (!steps || steps.length === 0) {
              const s = buildSteps(array);
              setSteps(s);
              setStepIndex(0);
            }
            setIsPlaying((p) => {
              const next = !p;
              if (!next) {
                // going to pause: clear interval
                clearInterval(intervalRef.current);
              } else {
                // starting: ensure interval gets created by useEffect
              }
              return next;
            });
          }}
          className={`px-4 py-2 rounded-lg text-white ${isPlaying ? "bg-yellow-500" : "bg-purple-600"}`}
        >
          {isPlaying ? "Pause" : "Play"}
        </button>

        <button onClick={doSingleStep} className="px-4 py-2 bg-gray-800 text-white rounded-lg shadow">
          Step ▶
        </button>
      </div>

      {/* SPEED SLIDER */}
      <div className="mt-6">
        <label className="block mb-1 font-semibold">Speed: {speed} ms</label>
        <input
          type="range"
          min="40"
          max="1500"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-64"
        />
      </div>
    </div>
  );
}
