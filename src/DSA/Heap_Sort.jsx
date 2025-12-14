import React, { useEffect, useState, useRef } from "react";

export default function Heap_Sort({ initialSize = 12 }) {
  const [arr, setArr] = useState([]);
  const [size, setSize] = useState(initialSize);
  const [speed, setSpeed] = useState(300);
  const [isPlaying, setIsPlaying] = useState(false);
  const [steps, setSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [highlight, setHighlight] = useState({ i: -1, j: -1 });
  const [swappedIndex, setSwappedIndex] = useState(null);
  const [message, setMessage] = useState("");
  const [typing, setTyping] = useState("");
  const intervalRef = useRef(null);

  function randomArray(n) {
    return Array.from({ length: n }, () => Math.floor(Math.random() * 100) + 5);
  }

  // Typewriter effect
  function typeMessage(text) {
    let i = 0;
    setTyping("");
    const interval = setInterval(() => {
      setTyping((prev) => prev + text[i]);
      i++;
      if (i >= text.length) clearInterval(interval);
    }, 20);
  }

  useEffect(() => {
    resetArray();
  }, []);

  useEffect(() => {
    resetArray();
  }, [size]);

  function heapifySteps(a, n, i, recorded) {
    let largest = i;
    let left = 2 * i + 1;
    let right = 2 * i + 2;

    if (left < n) recorded.push({ type: "compare", i: largest, j: left });
    if (right < n) recorded.push({ type: "compare", i: largest, j: right });

    if (left < n && a[left] > a[largest]) largest = left;
    if (right < n && a[right] > a[largest]) largest = right;

    if (largest !== i) {
      [a[i], a[largest]] = [a[largest], a[i]];
      recorded.push({ type: "swap", i, j: largest, array: a.slice() });
      heapifySteps(a, n, largest, recorded);
    }
  }

  function generateHeapSteps(input) {
    const a = input.slice();
    const recorded = [];
    const n = a.length;

    // Build max heap
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      heapifySteps(a, n, i, recorded);
    }

    // Extract elements one by one
    for (let i = n - 1; i > 0; i--) {
      [a[0], a[i]] = [a[i], a[0]];
      recorded.push({ type: "swap", i: 0, j: i, array: a.slice() });
      heapifySteps(a, i, 0, recorded);
    }

    return recorded;
  }

  function prepareSteps() {
    const s = generateHeapSteps(arr);
    setSteps(s);
    setStepIndex(0);
    setIsPlaying(false);
    setHighlight({ i: -1, j: -1 });
    setSwappedIndex(null);
    clearInterval(intervalRef.current);
  }

  function resetArray() {
    const a = randomArray(size);
    setArr(a);
    setSteps([]);
    setStepIndex(0);
    setHighlight({ i: -1, j: -1 });
    setSwappedIndex(null);
    setTyping("");
    setIsPlaying(false);
    clearInterval(intervalRef.current);
  }

  useEffect(() => {
    if (isPlaying && steps.length > 0) {
      clearInterval(intervalRef.current);
      intervalRef.current = setInterval(stepForward, Math.max(30, speed));
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, speed, steps]);

  function stepForward() {
    if (stepIndex >= steps.length) {
      setIsPlaying(false);
      setHighlight({ i: -1, j: -1 });
      setSwappedIndex(null);
      typeMessage("Sorting Complete! 🎉");
      return;
    }

    const s = steps[stepIndex];

    if (s.type === "compare") {
      setHighlight({ i: s.i, j: s.j });
      setSwappedIndex(null);
      typeMessage(`Comparing elements at index ${s.i} and ${s.j}`);
    }

    if (s.type === "swap") {
      setArr(s.array.slice());
      setHighlight({ i: s.i, j: s.j });
      setSwappedIndex(s.j);
      typeMessage(`Swapping ${arr[s.i]} and ${arr[s.j]}`);
    }

    setStepIndex((x) => x + 1);
  }

  return (
    <div className="max-w-5xl mx-auto p-5 font-sans">
      <h2 className="text-3xl font-bold mb-6 text-center">Heap Sort Visualizer</h2>

      {/* Typewriter Message */}
      <div className="min-h-10 text-center text-lg mb-4 font-semibold text-purple-700">
        {typing}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-4 mb-6 justify-center">
        <div className="flex items-center gap-2 bg-gray-100 p-2 rounded-xl shadow-sm">
          <label className="font-medium">Array Size</label>
          <input type="range" min={5} max={40} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-32" />
          <span>{size}</span>
        </div>

        <div className="flex items-center gap-2 bg-gray-100 p-2 rounded-xl shadow-sm">
          <label className="font-medium">Speed (ms)</label>
          <input type="range" min={30} max={1000} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-32" />
          <span>{speed}ms</span>
        </div>

        <button className="px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600" onClick={resetArray}>Shuffle</button>
        <button className="px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600" onClick={prepareSteps}>Prepare</button>

        <button
          className={`px-4 py-2 rounded-lg text-white ${isPlaying ? "bg-yellow-500" : "bg-purple-600"}`}
          onClick={() => setIsPlaying((p) => !p)}
        >
          {isPlaying ? "Pause" : "Play"}
        </button>

        <button className="px-4 py-2 rounded-lg bg-gray-800 text-white hover:bg-gray-900" onClick={stepForward}>Step ▶</button>
      </div>

      {/* Visualizer */}
      <div className="bg-white border p-5 rounded-xl shadow-md">
        <div className="flex items-end gap-2 h-72 md:h-80">
          {arr.map((v, idx) => {
            const height = Math.max(6, Math.floor((v / 110) * 100));
            const isCompare = highlight.i === idx || highlight.j === idx;
            const isSwap = swappedIndex === idx;

            return (
              <div key={idx} className="flex-1 text-center">
                <div
                  className={`w-full rounded-t-md transition-all duration-300
                    ${isSwap ? "bg-green-500 shadow-lg" : isCompare ? "bg-yellow-400" : "bg-blue-500"}`}
                  style={{ height: `${height}%` }}></div>
                <small className="text-xs text-gray-700">{v}</small>
              </div>
            );
          })}
        </div>

        <div className="flex gap-4 mt-5 text-sm items-center">
          <span className="w-4 h-4 bg-yellow-400 inline-block rounded"></span> Compare
          <span className="w-4 h-4 bg-blue-500 inline-block rounded"></span> Normal
          <span className="w-4 h-4 bg-green-500 inline-block rounded"></span> Swapped
        </div>
      </div>
    </div>
  );
}