"use client";

import { useState } from "react";
import Link from "next/link";
import { ToyProduct } from "@/types/store";
import { getGiftRecommendations } from "@/server/actions/product-actions";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import {
  Gift,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Check,
  ChevronRight,
  Smile,
  Heart,
  Loader2,
} from "lucide-react";

export default function GiftFinderPage() {
  const [step, setStep] = useState(1);
  const [targetRecipient, setTargetRecipient] = useState<string>("any");
  const [targetAge, setTargetAge] = useState<string>("5-7y");
  const [selectedInterests, setSelectedInterests] = useState<string[]>(["building"]);
  const [targetBudget, setTargetBudget] = useState<number>(3000);
  const [showResults, setShowResults] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [matchedProducts, setMatchedProducts] = useState<ToyProduct[]>([]);

  const interestOptions = [
    { id: "building", label: "Building & Bricks", emoji: "🧱" },
    { id: "stem", label: "Robotics & Science", emoji: "🔬" },
    { id: "rc", label: "RC Cars & Speed", emoji: "🏎️" },
    { id: "plush", label: "Plush & Soft Cuddles", emoji: "🧸" },
    { id: "arts", label: "Arts, Crafts & Clay", emoji: "🎨" },
    { id: "montessori", label: "Sensory & Toddler", emoji: "🍼" },
    { id: "puzzles", label: "Puzzles & Board Games", emoji: "🧩" },
  ];

  const handleInterestToggle = (id: string) => {
    setSelectedInterests((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleFinishQuiz = async () => {
    setIsLoading(true);
    try {
      const results = await getGiftRecommendations({
        ageRange: targetAge,
        maxBudget: targetBudget,
      });
      setMatchedProducts(results);
    } catch {
      setMatchedProducts([]);
    } finally {
      setIsLoading(false);
      setShowResults(true);
    }
  };

  const resetQuiz = () => {
    setStep(1);
    setShowResults(false);
    setMatchedProducts([]);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
      {/* Quiz Banner Header */}
      <div className="text-center space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--secondary-container)] text-[var(--on-secondary-container)] text-xs font-semibold">
          <Gift className="w-3.5 h-3.5" /> Interactive Toy Gift Matcher
        </span>
        <h1 className="font-headline text-3xl sm:text-[40px] sm:leading-[48px] font-bold text-[var(--text-primary)]">
          Find the Perfect Gift in 30 Seconds
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-lg mx-auto">
          Whether it&apos;s a birthday, celebration, or developmental milestone, our quiz curates safe toys matched to your child&apos;s age.
        </p>
      </div>

      {!showResults ? (
        <div className="bg-[var(--surface-container-lowest)] p-6 sm:p-10 rounded-2xl border border-[var(--outline-variant)] shadow-xs space-y-8">
          {/* Progress Indicator */}
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)] pb-4 border-b border-[var(--surface-container)]">
            <span>Question {step} of 4</span>
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className={`w-6 sm:w-10 h-2 rounded-full transition-colors ${
                    s <= step ? "bg-[var(--primary)]" : "bg-[var(--surface-container-high)]"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* STEP 1: Recipient */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="font-headline font-semibold text-xl text-[var(--text-primary)] text-center">
                Who are you shopping for?
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { id: "boy", label: "Boy", icon: "👦" },
                  { id: "girl", label: "Girl", icon: "👧" },
                  { id: "baby", label: "Baby / Toddler", icon: "👶" },
                  { id: "any", label: "Any Child", icon: "✨" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTargetRecipient(item.id)}
                    className={`p-6 rounded-xl border flex flex-col items-center gap-3 transition-colors duration-[120ms] cursor-pointer ${
                      targetRecipient === item.id
                        ? "border-[var(--primary)] bg-[var(--surface-variant)] text-[var(--primary)]"
                        : "border-[var(--outline-variant)] bg-[var(--surface-container-low)] hover:border-[var(--primary)]"
                    }`}
                  >
                    <span className="text-4xl">{item.icon}</span>
                    <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: Age */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="font-headline font-semibold text-xl text-[var(--text-primary)] text-center">
                How old is the child?
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { id: "0-12m", label: "0 – 12 Months", sub: "Baby / Sensory" },
                  { id: "1-2", label: "1 – 2 Years", sub: "Toddler / Walker" },
                  { id: "3-5", label: "3 – 5 Years", sub: "Preschooler" },
                  { id: "6-8", label: "6 – 8 Years", sub: "Builders & Active Play" },
                  { id: "9-12", label: "9 – 12 Years", sub: "STEM & Logic" },
                  { id: "12+", label: "12+ Years", sub: "Teen / Engineering" },
                ].map((age) => (
                  <button
                    key={age.id}
                    type="button"
                    onClick={() => setTargetAge(age.id)}
                    className={`p-4 rounded-xl border text-left transition-colors duration-[120ms] cursor-pointer ${
                      targetAge === age.id
                        ? "border-[var(--primary)] bg-[var(--surface-variant)]"
                        : "border-[var(--outline-variant)] bg-[var(--surface-container-low)] hover:border-[var(--primary)]"
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] block">
                      {age.label}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">{age.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: Interests */}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="font-headline font-semibold text-xl text-[var(--text-primary)] text-center">
                What do they enjoy doing most? (Pick 1 or more)
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {interestOptions.map((opt) => {
                  const selected = selectedInterests.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleInterestToggle(opt.id)}
                      className={`p-4 rounded-xl border flex items-center gap-3 transition-colors duration-[120ms] cursor-pointer ${
                        selected
                          ? "border-[var(--secondary)] bg-[var(--secondary-container)] text-[var(--on-secondary-container)]"
                          : "border-[var(--outline-variant)] bg-[var(--surface-container-low)] hover:border-[var(--primary)]"
                      }`}
                    >
                      <span className="text-2xl">{opt.emoji}</span>
                      <span className="text-xs font-semibold text-[var(--text-primary)] text-left flex-1">
                        {opt.label}
                      </span>
                      {selected && <Check className="w-4 h-4 text-[var(--secondary)]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: Budget */}
          {step === 4 && (
            <div className="space-y-6">
              <h2 className="font-headline font-semibold text-xl text-[var(--text-primary)] text-center">
                What is your approximate budget?
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { amount: 1500, label: "Up to ৳1,500", desc: "Thoughtful pocket gifts" },
                  { amount: 3000, label: "Up to ৳3,000", desc: "Popular birthday toys" },
                  { amount: 6000, label: "৳3,000 – ৳6,000+", desc: "Premium heirloom & RC gear" },
                ].map((b) => (
                  <button
                    key={b.amount}
                    type="button"
                    onClick={() => setTargetBudget(b.amount)}
                    className={`p-5 rounded-xl border text-center transition-colors duration-[120ms] cursor-pointer ${
                      targetBudget === b.amount
                        ? "border-[var(--primary)] bg-[var(--surface-variant)]"
                        : "border-[var(--outline-variant)] bg-[var(--surface-container-low)] hover:border-[var(--primary)]"
                    }`}
                  >
                    <span className="font-mono font-semibold text-lg text-[var(--text-primary)] block tabular-nums">
                      {b.label}
                    </span>
                    <span className="text-xs text-[var(--text-muted)] mt-1 block">{b.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step Actions */}
          <div className="pt-4 border-t border-[var(--surface-container)] flex items-center justify-between">
            {step > 1 ? (
              <Button type="button" onClick={() => setStep(step - 1)} variant="ghost" size="sm">
                Back
              </Button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <Button type="button" onClick={() => setStep(step + 1)} variant="primary" size="md">
                <span>Continue</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button type="button" onClick={handleFinishQuiz} disabled={isLoading} variant="primary" size="lg">
                {isLoading ? (
                  <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4 mr-1.5" />
                )}
                <span>{isLoading ? "Matching Toys..." : "Show Handpicked Toys"}</span>
              </Button>
            )}
          </div>
        </div>
      ) : (
        /* Results View */
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)]">
            <div>
              <h2 className="font-headline font-semibold text-xl text-[var(--text-primary)] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[var(--primary)]" />
                Top Handpicked Matches For You
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Matched for Ages {targetAge} &bull; Budget up to ৳{targetBudget.toLocaleString()}
              </p>
            </div>
            <Button type="button" onClick={resetQuiz} variant="outline" size="sm" className="gap-1.5">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake Quiz</span>
            </Button>
          </div>

          {matchedProducts.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {matchedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 px-4 rounded-xl bg-[var(--surface-container-lowest)] border border-[var(--outline-variant)] space-y-4">
              <p className="text-[var(--text-muted)] text-sm">
                No products found matching these exact criteria right now.
              </p>
              <Link href="/c/all">
                <Button variant="primary" size="md">
                  Browse All Available Toys
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
