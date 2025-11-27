import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, XCircle } from "lucide-react";

type QuizState = "idle" | "loading" | "question" | "checking" | "result";

interface Question {
  enunciado: string;
  alternativas: {
    A: string;
    B: string;
    C: string;
    D: string;
    E: string;
  };
}

interface Result {
  correta: boolean;
  explicacao: string;
}

const getRandomSubject = () => {
  const subjects = [
    "matemática",
    "português",
    "ciências",
    "história",
    "geografia"
  ];

  const index = Math.floor(Math.random() * subjects.length);
  return subjects[index];
};

export default function Home() {
  const [state, setState] = useState<QuizState>("idle");
  const [question, setQuestion] = useState<Question | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generateQuestion = async () => {
    setState("loading");
    setError(null);

    const materia = getRandomSubject();
    console.log(materia)

    const prompt = `Gere uma pergunta de múltipla escolha com 5 alternativas sobre algum assunto de vestibulinho na materia ${materia}. 

Formato da resposta (IMPORTANTE - responda EXATAMENTE assim e não pode conter "\n" no enunciado a não ser que seja pra ):

Pergunta: [enunciado da pergunta]

A) [alternativa A]
B) [alternativa B]
C) [alternativa C]
D) [alternativa D]
E) [alternativa E]`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${import.meta.env.VITE_GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: prompt,
                  },
                ],
              },
            ],
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Erro ao gerar pergunta");
      }

      const data = await response.json();
      const responseText =
        data.candidates[0].content.parts[0].text;

      // Parse the response
      const lines = responseText.split("\n").filter((line: string) => line.trim());
      let enunciado = "";
      const alternativas: Record<string, string> = {};

      for (const line of lines) {
        if (line.startsWith("Pergunta:")) {
          enunciado = line.replace("Pergunta:", "").trim();
        } else if (line.match(/^[A-E]\)/)) {
          const letter = line[0];
          const text = line.substring(2).trim();
          alternativas[letter] = text;
        }
      }

      if (!enunciado || Object.keys(alternativas).length !== 5) {
        throw new Error("Formato de resposta inválido");
      }

      setQuestion({
        enunciado,
        alternativas: alternativas as Question["alternativas"],
      });
      setSelectedAnswer(null);
      setResult(null);
      setState("question");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao gerar pergunta"
      );
      setState("idle");
    }
  };

  const checkAnswer = async () => {
    if (!question || !selectedAnswer) return;

    setState("checking");
    setError(null);

    const prompt = `Na pergunta abaixo, o usuário escolheu a alternativa ${selectedAnswer}.

Pergunta: ${question.enunciado}

A) ${question.alternativas.A}
B) ${question.alternativas.B}
C) ${question.alternativas.C}
D) ${question.alternativas.D}
E) ${question.alternativas.E}

Resposta do usuário: ${selectedAnswer}

Analise a alternativa escolhida e diga se está correta ou incorreta. Depois, explique de forma clara e objetiva o motivo.

Responda no seguinte formato não poder conter "\n" no meio da explicação:
RESULTADO: [CORRETO ou INCORRETO]
EXPLICAÇÃO: [sua explicação aqui]`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${import.meta.env.VITE_GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: prompt,
                  },
                ],
              },
            ],
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Erro ao verificar resposta");
      }

      const data = await response.json();
      const responseText =
        data.candidates[0].content.parts[0].text;

      // Parse the response
      const resultMatch = responseText.match(
        /RESULTADO:\s*(CORRETO|INCORRETO)/i
      );
      const explicacaoMatch = responseText.match(
        /EXPLICAÇÃO:[\s\S]*?(.+?)(?=\n|$)/
      );

      const correta = resultMatch && resultMatch[1].toUpperCase() === "CORRETO";
      const explicacao = explicacaoMatch
        ? explicacaoMatch[1].trim()
        : "Não foi possível obter a explicação";
      
      // Clean up explanation by removing any extra whitespace
      const cleanedExplicacao = explicacao.replace(/\n+/g, " ").trim();

      setResult({
        correta,
        explicacao: cleanedExplicacao,
      });
      setState("result");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao verificar resposta"
      );
      setState("question");
    }
  };

  const resetQuiz = () => {
    setState("idle");
    setQuestion(null);
    setSelectedAnswer(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">VestQuiz</h1>
          <p className="text-gray-600">
            Pratique perguntas de vestibulinho com IA
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Idle State */}
          {state === "idle" && (
            <div className="text-center space-y-6">
              <p className="text-gray-600 text-lg">
                Clique no botão abaixo para gerar uma pergunta
              </p>
              <Button
                onClick={generateQuestion}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg rounded-lg"
              >
                Gerar Pergunta
              </Button>
              {error && (
                <div className="text-red-600 text-sm mt-4">{error}</div>
              )}
            </div>
          )}

          {/* Loading State */}
          {state === "loading" && (
            <div className="text-center space-y-4">
              <Loader2 className="animate-spin w-12 h-12 mx-auto text-blue-600" />
              <p className="text-gray-600">Gerando pergunta...</p>
            </div>
          )}

          {/* Question State */}
          {state === "question" && question && (
            <div className="space-y-8">
              {/* Question Text */}
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  {question.enunciado}
                </h2>
              </div>

              {/* Alternatives */}
              <div className="space-y-3">
                {["A", "B", "C", "D", "E"].map((letter) => (
                  <button
                    key={letter}
                    onClick={() => setSelectedAnswer(letter)}
                    className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                      selectedAnswer === letter
                        ? "border-blue-600 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                          selectedAnswer === letter
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {letter}
                      </div>
                      <span className="text-gray-700">
                        {question.alternativas[letter as keyof typeof question.alternativas]}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Check Answer Button */}
              <Button
                onClick={checkAnswer}
                disabled={!selectedAnswer}
                className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-300 text-white py-6 text-lg rounded-lg font-semibold"
              >
                Verificar Resposta
              </Button>

              {error && (
                <div className="text-red-600 text-sm">{error}</div>
              )}
            </div>
          )}

          {/* Checking State */}
          {state === "checking" && (
            <div className="text-center space-y-4">
              <Loader2 className="animate-spin w-12 h-12 mx-auto text-blue-600" />
              <p className="text-gray-600">Verificando resposta...</p>
            </div>
          )}

          {/* Result State */}
          {state === "result" && result && (
            <div className="space-y-6">
              {/* Result Header */}
              <div className="text-center">
                {result.correta ? (
                  <div className="space-y-2">
                    <CheckCircle className="w-16 h-16 text-green-600 mx-auto" />
                    <h3 className="text-2xl font-bold text-green-600">
                      Resposta Correta!
                    </h3>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <XCircle className="w-16 h-16 text-red-600 mx-auto" />
                    <h3 className="text-2xl font-bold text-red-600">
                      Resposta Incorreta
                    </h3>
                  </div>
                )}
              </div>

              {/* Explanation */}
              <div className="bg-gray-50 rounded-lg p-6">
                <p className="text-gray-700 leading-relaxed">
                  {result.explicacao}
                </p>
              </div>

              {/* Next Question Button */}
              <Button
                onClick={resetQuiz}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg rounded-lg font-semibold"
              >
                Próxima Pergunta
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
