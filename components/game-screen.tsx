"use client";

import React from "react"

import { useEffect, useState, useRef, useCallback } from "react";
import { useGameStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CheckCircle, XCircle, Clock, Settings2 } from "lucide-react";

interface FeedbackState {
  show: boolean;
  isCorrect: boolean;
  correctAnswer: number;
}

export function GameScreen() {
  const {
    currentQuestion,
    currentSettings,
    settings,
    correctCount,
    failureCount,
    submitAnswer,
    generateQuestion,
    setGamePhase,
    incrementTime,
    gamePhase,
  } = useGameStore();

  const [answer, setAnswer] = useState("");
  const [questionTimeLeft, setQuestionTimeLeft] = useState(currentSettings.timeLimit);
  const [feedback, setFeedback] = useState<FeedbackState>({
    show: false,
    isCorrect: false,
    correctAnswer: 0,
  });
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input on mount and after feedback
  useEffect(() => {
    if (!feedback.show && inputRef.current) {
      inputRef.current.focus();
    }
  }, [feedback.show]);

  // Global timer for time-based end condition
  useEffect(() => {
    if (gamePhase !== "playing" || feedback.show) return;

    const timer = setInterval(() => {
      incrementTime();
    }, 1000);

    return () => clearInterval(timer);
  }, [gamePhase, feedback.show, incrementTime]);

  // Question timer
  useEffect(() => {
    if (feedback.show || !currentQuestion) return;

    setQuestionTimeLeft(currentSettings.timeLimit);

    const timer = setInterval(() => {
      setQuestionTimeLeft((prev) => {
        if (prev <= 1) {
          // Time's up - auto submit wrong answer
          handleSubmit(true);
          return currentSettings.timeLimit;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentQuestion, currentSettings.timeLimit, feedback.show]);

  const handleSubmit = useCallback(
    (timeout = false) => {
      if (!currentQuestion || feedback.show) return;

      const numAnswer = timeout ? null : parseInt(answer);
      const isCorrect =
        !timeout && !isNaN(numAnswer as number) && numAnswer === currentQuestion.answer;

      // Call submitAnswer with the actual answer or a wrong value for timeout
      const actualAnswer = timeout ? -Infinity : (numAnswer as number);
      submitAnswer(actualAnswer);

      setFeedback({
        show: true,
        isCorrect,
        correctAnswer: currentQuestion.answer,
      });

      // Show feedback for 0.5 seconds then move to next question
      setTimeout(() => {
        // Check if game ended during this time
        const state = useGameStore.getState();
        if (state.gamePhase === "result") return;

        setFeedback({ show: false, isCorrect: false, correctAnswer: 0 });
        setAnswer("");
        generateQuestion();
      }, 500);
    },
    [answer, currentQuestion, feedback.show, submitAnswer, generateQuestion]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !feedback.show) {
      e.preventDefault();
      handleSubmit();
    }
  };

  if (!currentQuestion) return null;

  const timerProgress = (questionTimeLeft / currentSettings.timeLimit) * 100;
  const timerColor =
    questionTimeLeft <= 3
      ? "bg-destructive"
      : questionTimeLeft <= 5
        ? "bg-yellow-500"
        : "bg-primary";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Feedback Overlay */}
      {feedback.show && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center ${
            feedback.isCorrect ? "bg-success/20" : "bg-destructive/20"
          }`}
        >
          <div className="text-center">
            {feedback.isCorrect ? (
              <>
                <CheckCircle className="w-32 h-32 text-success mx-auto" />
                <p className="text-4xl font-bold text-success mt-4">正解！</p>
              </>
            ) : (
              <>
                <XCircle className="w-32 h-32 text-destructive mx-auto" />
                <p className="text-4xl font-bold text-destructive mt-4">不正解</p>
                <p className="text-2xl text-foreground mt-2">
                  答え: {feedback.correctAnswer}
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex justify-between items-start p-4 md:p-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-success" />
            <span className="text-foreground">正解: {correctCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <XCircle className="w-5 h-5 text-destructive" />
            <span className="text-foreground">失敗: {failureCount}</span>
          </div>
        </div>

        <div className="text-right space-y-1 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 justify-end">
            <Settings2 className="w-4 h-4" />
            <span>設定情報</span>
          </div>
          <p>記号: {settings.operators.join(" ")}</p>
          <p>基本数: {currentSettings.baseNumber}</p>
          <p>制限時間: {currentSettings.timeLimit}秒</p>
          <p>
            終了: {settings.endConditionType === "failures" ? "失敗" : "時間"}{" "}
            {settings.endConditionValue}
            {settings.endConditionType === "failures" ? "回" : "秒"}
          </p>
        </div>
      </header>

      {/* Timer Bar */}
      <div className="px-4 md:px-6">
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <div
            className={`h-full ${timerColor} transition-all duration-1000 ease-linear`}
            style={{ width: `${timerProgress}%` }}
          />
        </div>
        <div className="flex items-center justify-center gap-2 mt-2 text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span>{questionTimeLeft}秒</span>
        </div>
      </div>

      {/* Question Area */}
      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl bg-card border-border">
          <CardContent className="p-8 md:p-12">
            {/* Question Display */}
            <div className="flex items-center justify-center gap-4 md:gap-8 text-4xl md:text-6xl font-bold text-foreground mb-8">
              <span className="bg-secondary px-6 py-4 rounded-lg min-w-[100px] text-center">
                {currentQuestion.num1}
              </span>
              <span className="text-primary">{currentQuestion.operator}</span>
              <span className="bg-secondary px-6 py-4 rounded-lg min-w-[100px] text-center">
                {currentQuestion.num2}
              </span>
              <span className="text-muted-foreground">=</span>
              <span className="text-primary">?</span>
            </div>

            {/* Answer Input */}
            <div className="flex flex-col items-center gap-4">
              <Input
                ref={inputRef}
                type="number"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="答えを入力"
                className="text-3xl text-center h-16 max-w-xs bg-input border-border text-foreground placeholder:text-muted-foreground"
                disabled={feedback.show}
                autoFocus
              />
              <p className="text-muted-foreground text-sm">
                Enterキーで回答
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
