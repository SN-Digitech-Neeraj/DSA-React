import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function Radix_Sort() {
  const [array, setArray] = useState([170, 45, 75, 90, 2, 802, 24]);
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
    const newArr = Array.from({ length: 8 }, () => Math.floor(Math.random() * 900) + 10);
    setArray(newArr);
    setSteps([]);
    setCurrentStep(0);
    setMessage("New array generated!");
  };

  // ------------------ CAPTURE RADIX SORT STEPS ------------------
  const radixSortSteps = (arr) => {
    let resultSteps = [];
    let output = [...arr];

    const getMax = (arr) => Math.max(...arr);

    const countSortDigit = (arr, exp) => {
      let count = Array(10).fill(0);
      let out = Array(arr.length).fill(0);

      // COUNT OCCURRENCES
      arr.forEach((num, idx) => {
        let digit = Math.floor(num / exp) % 10;
        count[digit]++;

        resultSteps.push({
          type: "count",
          array: [...output],
          highlightIndex: idx,
          highlightDigit: digit,
          digitPlace: exp,
          count: [...count],
        });
      });

      // PREFIX SUM
      for (let i = 1; i < 10; i++) {
        count[i] += count[i - 1];

        resultSteps.push({
          type: "prefix",
          array: [...output],
          highlightDigit: i,
          digitPlace: exp,
          count: [...count],
        });
      }

      // PLACE INTO OUTPUT (stable)
      for (let i = arr.length - 1; i >= 0; i--) {
        let digit = Math.floor(arr[i] / exp) % 10;
        count[digit]--;
        out[count[digit]] = arr[i];

        resultSteps.push({
          type: "place",
          array: [...out],
          highlightIndex: count[digit],
          highlightDigit: digit,
          digitPlace: exp,
          count: [...count],
        });
      }

      return out;
    };

    const max = getMax(arr);

    for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
      resultSteps.push({
        type: "startDigit",
        array: [...output],
        digitPlace: exp,
      });

      output = countSortDigit(output, exp);

      resultSteps.push({
        type: "digitComplete",
        array: [...output],
        digitPlace: exp,
      });
    }

    return resultSteps;
  };

  // ------------------ START SORT ------------------
  const startSort = async () => {
    if (isSorting) return;
    setIsSorting(true);
    setSteps(radixSortSteps(array));
    setCurrentStep(0);
  };

  // ------------------ PLAY STEPS ------------------
  useEffect(() => {
    if (!isSorting || steps.length === 0) return;

    if (currentStep < steps.length) {
      const step = steps[currentStep];

      if (step.type === "startDigit") {
        typeMessage(`Sorting numbers by digit place ${step.digitPlace}...`);
      }
      if (step.type === "count") {
        typeMessage(
          `Counting digit ${step.highlightDigit} of number at index ${step.highlightIndex}...`
        );
      }
      if (step.type === "prefix") {
        typeMessage(`Building prefix sum for digit ${step.highlightDigit}...`);
      }
      if (step.type === "place") {
        typeMessage(
          `Placing number into final position for digit place ${step.digitPlace}...`
        );
      }
      if (step.type === "digitComplete") {
        typeMessage(`Completed sorting for digit place ${step.digitPlace}!`);
      }

      setArray(step.array);

      const t = setTimeout(() => {
        setCurrentStep((p) => p + 1);
      }, speed);

      return () => clearTimeout(t);
    }

    if (currentStep === steps.length) {
      typeMessage("Radix Sort Complete!");
      setIsSorting(false);
    }
  }, [currentStep, isSorting]);

  return (
    <div className="p-6 max-w-4xl mx-auto text-center select-none">
      <h1 className="text-3xl font-bold mb-4">Radix Sort Visualizer</h1>

      {/* MESSAGE AREA */}
      <div className="h-16 flex items-center justify-center text-lg font-semibold text-blue-600 mb-6">
        {message}
      </div>

      {/* NUMBER CIRCLES */}
      <div className="flex justify-center gap-4 mb-10 flex-wrap">
        {array.map((num, i) => {
          const step = steps[currentStep] || {};
          const active =
            step.highlightIndex === i ||
            (step.type === "count" && i === step.highlightIndex);

          return (
            <motion.div
              key={i}
              animate={{ y: active ? -18 : 0, scale: active ? 1.2 : 1 }}
              transition={{ duration: 0.3 }}
              className={`w-16 h-16 flex items-center justify-center rounded-full text-white text-lg font-bold shadow-md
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
          Start Radix Sort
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
