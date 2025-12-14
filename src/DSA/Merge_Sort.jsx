import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function Merge_Sort() {
  const [array, setArray] = useState([38, 27, 43, 3, 9, 82, 10]);
  const [steps, setSteps] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isSorting, setIsSorting] = useState(false);
  const [message, setMessage] = useState("");
  const [speed, setSpeed] = useState(600);

  // ------------------ TYPEWRITER EFFECT ------------------
  const typeMessage = (text) => {
    let i = 0;
    setMessage("");
    const typer = setInterval(() => {
      setMessage((prev) => prev + text.charAt(i));
      i++;
      if (i >= text.length) clearInterval(typer);
    }, 20);
  };

  // ------------------ GENERATE RANDOM ARRAY ------------------
  const generateRandom = () => {
    if (isSorting) return;
    const newArr = Array.from({ length: 8 }, () => Math.floor(Math.random() * 90) + 10);
    setArray(newArr);
    setSteps([]);
    setCurrentStep(0);
    setMessage("New array generated!");
  };

  // ------------------ MERGE SORT WITH STEP CAPTURE ------------------
  const mergeSortSteps = (arr) => {
    const resultSteps = [];

    const merge = (left, right, start) => {
      let merged = [];
      let i = 0, j = 0;

      while (i < left.length && j < right.length) {
        resultSteps.push({
          type: "compare",
          array: [...tempArray],
          indices: [start + i, start + left.length + j]
        });

        if (left[i] < right[j]) {
          merged.push(left[i]);
          i++;
        } else {
          merged.push(right[j]);
          j++;
        }
      }

      merged = [...merged, ...left.slice(i), ...right.slice(j)];

      // Save merge replacement
      for (let k = 0; k < merged.length; k++) {
        tempArray[start + k] = merged[k];
        resultSteps.push({
          type: "merge",
          array: [...tempArray],
          indices: [start + k]
        });
      }
    };

    const tempArray = [...arr];

    const divide = (start, end) => {
      if (start >= end) return;
      const mid = Math.floor((start + end) / 2);
      divide(start, mid);
      divide(mid + 1, end);
      merge(tempArray.slice(start, mid + 1), tempArray.slice(mid + 1, end + 1), start);
    };

    divide(0, arr.length - 1);
    return resultSteps;
  };

  // ------------------ START SORT ------------------
  const startSort = async () => {
    if (isSorting) return;
    setIsSorting(true);
    setSteps(mergeSortSteps(array));
    setCurrentStep(0);
  };

  // ------------------ PLAY STEPS ------------------
  useEffect(() => {
    if (!isSorting || steps.length === 0) return;

    if (currentStep < steps.length) {
      const step = steps[currentStep];

      if (step.type === "compare") {
        typeMessage(`Comparing elements at index ${step.indices[0]} and ${step.indices[1]}...`);
      }
      if (step.type === "merge") {
        typeMessage(`Placing ${step.array[step.indices[0]]} into merged position ${step.indices[0]}...`);
      }

      setArray(step.array);

      const timer = setTimeout(() => {
        setCurrentStep((prev) => prev + 1);
      }, speed);

      return () => clearTimeout(timer);
    }

    if (currentStep === steps.length) {
      typeMessage("Merge Sort Complete!");
      setIsSorting(false);
    }
  }, [currentStep, isSorting]);

  return (
    <div className="p-6 max-w-4xl mx-auto text-center select-none">
      <h1 className="text-3xl font-bold mb-4">Merge Sort Visualizer</h1>

      {/* MESSAGE AREA */}
      <div className="h-16 flex items-center justify-center text-lg font-semibold text-blue-600 mb-4">
        {message}
      </div>

      {/* NUMBER BARS */}
      <div className="flex justify-center gap-4 mb-10">
        {array.map((num, i) => {
          const activeStep = steps[currentStep] || {};
          const active = activeStep.indices?.includes(i);
          return (
            <motion.div
              key={i}
              animate={{ y: active ? -20 : 0, scale: active ? 1.2 : 1 }}
              transition={{ duration: 0.3 }}
              className={`w-12 h-12 flex items-center justify-center rounded-full text-white text-lg font-bold shadow-md
                ${active ? "bg-red-500" : "bg-green-500"}`}
            >
              {num}
            </motion.div>
          );
        })}
      </div>

      {/* CONTROLS */}
      <div className="flex justify-center gap-4 mb-6">
        <button
          onClick={generateRandom}
          className="px-4 py-2 bg-gray-700 hover:bg-gray-800 text-white rounded-lg shadow"
        >
          Generate Random
        </button>

        <button
          onClick={startSort}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow"
        >
          Start Merge Sort
        </button>
      </div>

      {/* SPEED SLIDER */}
      <div className="mt-6">
        <label className="block mb-1 font-semibold">Speed: {speed} ms</label>
        <input
          type="range"
          min="100"
          max="1500"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-64"
        />
      </div>
    </div>
  );
}