import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function Counting_Sort() {
  const [array, setArray] = useState([4, 2, 2, 8, 3, 3, 1]);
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
    const newArr = Array.from({ length: 8 }, () => Math.floor(Math.random() * 9) + 1);
    setArray(newArr);
    setSteps([]);
    setCurrentStep(0);
    setMessage("New array generated!");
  };

  // ------------------ COUNTING SORT WITH STEP CAPTURE ------------------
  const countingSortSteps = (arr) => {
    let resultSteps = [];

    const max = Math.max(...arr);
    const count = new Array(max + 1).fill(0);
    const output = [...arr];

    // COUNT FREQUENCIES
    for (let i = 0; i < arr.length; i++) {
      count[arr[i]]++;
      resultSteps.push({
        type: "count",
        array: [...output],
        count: [...count],
        highlightValue: arr[i],
        highlightIndex: i
      });
    }

    // BUILD PREFIX SUMS
    for (let i = 1; i < count.length; i++) {
      count[i] += count[i - 1];
      resultSteps.push({
        type: "prefix",
        array: [...output],
        count: [...count],
        highlightValue: i
      });
    }

    // PLACE INTO OUTPUT ARRAY (stable placement)
    for (let i = arr.length - 1; i >= 0; i--) {
      const val = arr[i];
      count[val]--;
      const pos = count[val];
      output[pos] = val;

      resultSteps.push({
        type: "place",
        array: [...output],
        count: [...count],
        highlightIndex: pos,
        highlightValue: val
      });
    }

    return resultSteps;
  };

  // ------------------ START SORT ------------------
  const startSort = async () => {
    if (isSorting) return;
    setIsSorting(true);
    setSteps(countingSortSteps(array));
    setCurrentStep(0);
  };

  // ------------------ PLAY STEPS ------------------
  useEffect(() => {
    if (!isSorting || steps.length === 0) return;

    if (currentStep < steps.length) {
      const step = steps[currentStep];

      if (step.type === "count") {
        typeMessage(`Counting value ${step.highlightValue} at index ${step.highlightIndex}...`);
      }
      if (step.type === "prefix") {
        typeMessage(`Building prefix sum for value ${step.highlightValue}...`);
      }
      if (step.type === "place") {
        typeMessage(
          `Placing value ${step.highlightValue} into final sorted position ${step.highlightIndex}...`
        );
      }

      setArray(step.array);

      const timer = setTimeout(() => {
        setCurrentStep((prev) => prev + 1);
      }, speed);

      return () => clearTimeout(timer);
    }

    if (currentStep === steps.length) {
      typeMessage("Counting Sort Complete!");
      setIsSorting(false);
    }
  }, [currentStep, isSorting]);

  return (
    <div className="p-6 max-w-4xl mx-auto text-center select-none">
      <h1 className="text-3xl font-bold mb-4">Counting Sort Visualizer</h1>

      {/* MESSAGE AREA */}
      <div className="h-16 flex items-center justify-center text-lg font-semibold text-blue-600 mb-6">
        {message}
      </div>

      {/* NUMBER CIRCLES */}
      <div className="flex justify-center gap-4 mb-10 flex-wrap">
        {array.map((num, i) => {
          const activeStep = steps[currentStep] || {};
          const active =
            activeStep.highlightIndex === i || activeStep.highlightValue === num;

          return (
            <motion.div
              key={i}
              animate={{ y: active ? -18 : 0, scale: active ? 1.2 : 1 }}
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
          Start Counting Sort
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
