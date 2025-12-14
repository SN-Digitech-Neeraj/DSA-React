// Quick_Sort.jsx
import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

export default function Quick_Sort({ initialSize = 8 }) {
  const [arr, setArr] = useState([]);
  const [size, setSize] = useState(initialSize);
  const [speed, setSpeed] = useState(400); // ms per step
  const [steps, setSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // UI states
  const [pivotIndex, setPivotIndex] = useState(-1);
  const [compareIndex, setCompareIndex] = useState(-1);
  const [swapIndices, setSwapIndices] = useState(null); // [i,j] when swapping
  const [message, setMessage] = useState("Ready — click Prepare to generate steps.");
  const [typedMessage, setTypedMessage] = useState("");

  const intervalRef = useRef(null);

  // utility: random array
  function randomArray(n) {
    return Array.from({ length: n }, () => Math.floor(Math.random() * 90) + 10);
  }

  // initialize
  useEffect(() => {
    resetArray();
    // cleanup
    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    resetArray();
  }, [size]);

  // -------------------------
  // QuickSort: generate recorded steps
  // -------------------------
  // Steps: {type: 'pivot', index, pivot}
  //        {type: 'compare', i, pivotIndex}
  //        {type: 'swap', i, j, array}
  //        {type: 'partition_done', index}
  //        {type: 'done', array}
  function generateQuickSteps(aInput) {
    const a = aInput.slice();
    const recorded = [];

    function swap(i, j) {
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
      recorded.push({ type: "swap", i, j, array: a.slice() });
    }

    function partition(low, high) {
      const pivot = a[high];
      recorded.push({ type: "pivot", index: high, pivot });
      let i = low - 1;

      for (let j = low; j < high; j++) {
        recorded.push({ type: "compare", i: j, pivotIndex: high });
        if (a[j] < pivot) {
          i++;
          swap(i, j);
        }
      }

      swap(i + 1, high);
      recorded.push({ type: "partition_done", index: i + 1 });
      return i + 1;
    }

    function quickSort(low, high) {
      if (low < high) {
        const pi = partition(low, high);
        quickSort(low, pi - 1);
        quickSort(pi + 1, high);
      }
    }

    quickSort(0, a.length - 1);
    recorded.push({ type: "done", array: a.slice() });
    return recorded;
  }

  // prepare
  function prepareSteps() {
    const s = generateQuickSteps(arr);
    setSteps(s);
    setStepIndex(0);
    setIsPlaying(false);
    setPivotIndex(-1);
    setCompareIndex(-1);
    setSwapIndices(null);
    setMessage("Steps prepared — ready to play.");
  }

  // reset
  function resetArray() {
    clearInterval(intervalRef.current);
    setIsPlaying(false);
    setArr(randomArray(size));
    setSteps([]);
    setStepIndex(0);
    setPivotIndex(-1);
    setCompareIndex(-1);
    setSwapIndices(null);
    setMessage("Array shuffled — click Prepare to generate steps.");
  }

  // autoplay with interval
  useEffect(() => {
    if (isPlaying && steps.length > 0) {
      clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => stepForward(), Math.max(20, speed));
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, speed, steps, stepIndex]);

  // typewriter for message
  useEffect(() => {
    setTypedMessage("");
    const full = message || "";
    let i = 0;
    const id = setInterval(() => {
      setTypedMessage((t) => t + full.charAt(i));
      i++;
      if (i >= full.length) clearInterval(id);
    }, 14);
    return () => clearInterval(id);
  }, [message]);

  // step forward handler
  function stepForward() {
    if (stepIndex >= steps.length) {
      setIsPlaying(false);
      setPivotIndex(-1);
      setCompareIndex(-1);
      setSwapIndices(null);
      setMessage("Array fully sorted 🎉 Quick Sort complete.");
      return;
    }

    const s = steps[stepIndex];

    if (s.type === "pivot") {
      setPivotIndex(s.index);
      setCompareIndex(-1);
      setSwapIndices(null);
      setMessage(`Selecting pivot: arr[${s.index}] = ${s.pivot}`);
    } else if (s.type === "compare") {
      setCompareIndex(s.i);
      setPivotIndex(s.pivotIndex);
      setSwapIndices(null);
      setMessage(`Comparing arr[${s.i}] with pivot at ${s.pivotIndex}`);
    } else if (s.type === "swap") {
      // show floating arrows during swap
      setSwapIndices([s.i, s.j]);
      setCompareIndex(-1);
      setPivotIndex(-1);
      setMessage(`Swapping arr[${s.i}] and arr[${s.j}]...`);
      // apply new array (Framer Motion layout will animate positions)
      setArr(s.array.slice());
      // clear swapIndices after a little longer than the step duration so arrow is visible
      setTimeout(() => {
        setSwapIndices(null);
      }, Math.max(60, Math.min(speed, 600)));
    } else if (s.type === "partition_done") {
      setPivotIndex(s.index);
      setCompareIndex(-1);
      setSwapIndices(null);
      setMessage(`Partition complete — pivot placed at index ${s.index}.`);
    } else if (s.type === "done") {
      setArr(s.array.slice());
      setPivotIndex(-1);
      setCompareIndex(-1);
      setSwapIndices(null);
      setMessage("Array fully sorted 🎉 Quick Sort complete.");
    }

    setStepIndex((x) => x + 1);
  }

  // UI helpers
  const activeStep = steps[stepIndex] || {};

  return (
    <div className="p-6 max-w-4xl mx-auto text-center select-none">
      <h1 className="text-3xl font-bold mb-4">Quick Sort Visualizer</h1>

      {/* MESSAGE AREA */}
      <div className="h-16 flex items-center justify-center text-lg font-semibold text-blue-600 mb-4">
        {typedMessage}
      </div>

      {/* FLOATING ARROWS (show when swapping) */}
      {swapIndices && (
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

      {/* NUMBER BUBBLES */}
      <div className="flex justify-center gap-4 mb-10 flex-wrap">
        {arr.map((num, i) => {
          const isPivot = i === pivotIndex;
          const isCompare = i === compareIndex;
          const isSwapping = swapIndices && (swapIndices[0] === i || swapIndices[1] === i);

          return (
            <motion.div
              key={i}
              layout // enables smooth position transitions when array changes
              transition={{ layout: { type: "spring", stiffness: 350, damping: 26, mass: 0.2 } }}
              animate={{
                y: isCompare ? -18 : isSwapping ? -10 : 0,
                scale: isCompare ? 1.15 : isSwapping ? 1.05 : 1,
              }}
              transition={{ duration: 0.28 }}
              className={`w-14 h-14 flex items-center justify-center rounded-full text-white text-lg font-bold shadow-md ${
                isSwapping ? "bg-green-500" : isPivot ? "bg-yellow-400 text-gray-900" : isCompare ? "bg-red-500" : "bg-blue-500"
              }`}
            >
              {num}
            </motion.div>
          );
        })}
      </div>

      {/* CONTROLS */}
      <div className="flex justify-center gap-4 mb-6">
        <button
          onClick={() => {
            if (isPlaying) return;
            setArr(randomArray(size));
            setSteps([]);
            setStepIndex(0);
            setPivotIndex(-1);
            setCompareIndex(-1);
            setSwapIndices(null);
            setMessage("New array generated!");
          }}
          className="px-4 py-2 bg-gray-700 hover:bg-gray-800 text-white rounded-lg shadow"
        >
          Generate Random
        </button>

        <button
          onClick={() => {
            prepareSteps();
          }}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow"
        >
          Prepare
        </button>

        <button
          onClick={() => {
            if (!steps.length) prepareSteps();
            setIsPlaying((p) => !p);
          }}
          className={`px-4 py-2 rounded-lg text-white ${isPlaying ? "bg-yellow-500" : "bg-purple-600"}`}
        >
          {isPlaying ? "Pause" : "Play"}
        </button>

        <button
          onClick={() => {
            stepForward();
          }}
          className="px-4 py-2 bg-gray-800 text-white rounded-lg"
        >
          Step ▶
        </button>
      </div>

      {/* SPEED SLIDER */}
      <div className="mt-6 mb-6">
        <label className="block mb-1 font-semibold">Speed: {speed} ms</label>
        <input
          type="range"
          min="50"
          max="1200"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-64"
        />
      </div>

      {/* LEGEND */}
      <div className="flex gap-4 justify-center text-sm text-gray-700">
        <div className="flex items-center gap-2"><span className="w-3 h-3 bg-yellow-400 inline-block rounded" /> Pivot</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 bg-red-500 inline-block rounded" /> Comparing</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 bg-green-500 inline-block rounded" /> Swapping</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 bg-blue-500 inline-block rounded" /> Normal</div>
      </div>
    </div>
  );
}
