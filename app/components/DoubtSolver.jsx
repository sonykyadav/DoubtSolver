"use client";
import { useState } from "react";

export default function DoubtSolver() {
  const [doubt, setDoubt] = useState("");
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const solveDoubt = () => {
    if (!doubt) return;
    setIsLoading(true);

    fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.NEXT_PUBLIC_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-5-nano",
        messages: [
          {
            role: "system",
            content:
              "You are an AI Doubt Solver.",
          },
          {
            role: "user",
            content: doubt,
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "doubt_solution",
            schema: {
              type: "object",
              properties: {
                answer: {
                  type: "string",
                  description: "Direct and clear answer to the doubt",
                },
                explanation: {
                  type: "string",
                  description: "Step-by-step explanation in simple language",
                },
                example: {
                  type: "string",
                  description: "Easy example to understand the concept",
                },
                common_mistakes: {
                  type: "array",
                  items: { type: "string" },
                  description: "Mistakes students often make",
                },
                difficulty_level: {
                  type: "string",
                  description: "Easy / Medium / Hard",
                },
              },
              required: [
                "answer",
                "explanation",
                "example",
                "common_mistakes",
                "difficulty_level",
              ],
            },
          },
        },
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        const parsed = JSON.parse(data.choices[0].message.content);
        setResult(parsed);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6">
      <div className="bg-orange-500 p-8 rounded-2xl w-full max-w-3xl shadow-xl">
        <h1 className="text-3xl font-bold text-center mb-4 text-cyan-600">
          AI Doubt Solver
        </h1>

        <textarea
          value={doubt}
          onChange={(e) => setDoubt(e.target.value)}
          placeholder="Type your doubt here..."
          className="w-full h-32 p-4 border rounded-xl mb-4 text-gray-700 font-bold"
        />

        <button
          onClick={solveDoubt}
          className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold"
        >
          Solve Doubt
        </button>

        {isLoading && (
          <p className="text-center mt-4 text-cyan-600 animate-pulse">
            Solving your doubt...
          </p>
        )}

        {result && (
          <div className="mt-6 space-y-4">
            <div>
              <h2 className="font-semibold text-green-600"> Answer</h2>
              <p>{result.answer}</p>
            </div>

            <div>
              <h2 className="font-semibold text-blue-600"> Explanation</h2>
              <p>{result.explanation}</p>
            </div>

            <div>
              <h2 className="font-semibold text-purple-600"> Example</h2>
              <p>{result.example}</p>
            </div>

            <div>
              <h2 className="font-semibold text-red-600"> Common Mistakes</h2>
              <ul className="list-disc ml-6">
                {result.common_mistakes.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-semibold text-gray-700">
                 Difficulty Level
              </h2>
              <p>{result.difficulty_level}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
