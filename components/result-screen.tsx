"use client";

import { useGameStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CheckCircle, XCircle, RotateCcw, TrendingUp, TrendingDown } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export function ResultScreen() {
  const {
    correctCount,
    failureCount,
    questionLogs,
    settings,
    currentSettings,
    resetGame,
    elapsedTime,
  } = useGameStore();

  const totalQuestions = correctCount + failureCount;
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const baseNumberChange = currentSettings.baseNumber - settings.baseNumber;
  const timeLimitChange = currentSettings.timeLimit - settings.timeLimit;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-foreground mb-2">ゲーム終了</h1>
          <p className="text-muted-foreground">お疲れ様でした！</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-card border-border">
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <CheckCircle className="w-5 h-5 text-success" />
                <span className="text-muted-foreground text-sm">正解</span>
              </div>
              <p className="text-3xl font-bold text-success">{correctCount}</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <XCircle className="w-5 h-5 text-destructive" />
                <span className="text-muted-foreground text-sm">不正解</span>
              </div>
              <p className="text-3xl font-bold text-destructive">{failureCount}</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-4 text-center">
              <div className="mb-2">
                <span className="text-muted-foreground text-sm">正答率</span>
              </div>
              <p className="text-3xl font-bold text-foreground">{accuracy}%</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-4 text-center">
              <div className="mb-2">
                <span className="text-muted-foreground text-sm">経過時間</span>
              </div>
              <p className="text-3xl font-bold text-foreground">{elapsedTime}秒</p>
            </CardContent>
          </Card>
        </div>

        {/* Difficulty Adjustment Info */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-foreground">難易度自動調整の結果</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                <span className="text-muted-foreground">基本数</span>
                <div className="flex items-center gap-2">
                  <span className="text-foreground">{settings.baseNumber}</span>
                  <span className="text-muted-foreground">→</span>
                  <span className="text-foreground">{currentSettings.baseNumber}</span>
                  {baseNumberChange !== 0 && (
                    <span
                      className={`flex items-center ${baseNumberChange > 0 ? "text-success" : "text-destructive"}`}
                    >
                      {baseNumberChange > 0 ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : (
                        <TrendingDown className="w-4 h-4" />
                      )}
                      {baseNumberChange > 0 ? "+" : ""}
                      {baseNumberChange}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                <span className="text-muted-foreground">制限時間</span>
                <div className="flex items-center gap-2">
                  <span className="text-foreground">{settings.timeLimit}秒</span>
                  <span className="text-muted-foreground">→</span>
                  <span className="text-foreground">{currentSettings.timeLimit}秒</span>
                  {timeLimitChange !== 0 && (
                    <span
                      className={`flex items-center ${timeLimitChange < 0 ? "text-success" : "text-destructive"}`}
                    >
                      {timeLimitChange < 0 ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : (
                        <TrendingDown className="w-4 h-4" />
                      )}
                      {timeLimitChange > 0 ? "+" : ""}
                      {timeLimitChange}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Question Log */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-foreground">問題ログ</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px]">
              <Table>
                <TableHeader>
                  <TableRow className="border-border">
                    <TableHead className="text-muted-foreground">#</TableHead>
                    <TableHead className="text-muted-foreground">問題</TableHead>
                    <TableHead className="text-muted-foreground">あなたの回答</TableHead>
                    <TableHead className="text-muted-foreground">正答</TableHead>
                    <TableHead className="text-muted-foreground">結果</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {questionLogs.map((log, index) => (
                    <TableRow key={index} className="border-border">
                      <TableCell className="text-foreground">{index + 1}</TableCell>
                      <TableCell className="text-foreground font-mono">{log.question}</TableCell>
                      <TableCell className="text-foreground">
                        {log.userAnswer === -Infinity ? "時間切れ" : log.userAnswer}
                      </TableCell>
                      <TableCell className="text-foreground">{log.correctAnswer}</TableCell>
                      <TableCell>
                        {log.isCorrect ? (
                          <CheckCircle className="w-5 h-5 text-success" />
                        ) : (
                          <XCircle className="w-5 h-5 text-destructive" />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Restart Button */}
        <div className="flex justify-center">
          <Button
            onClick={resetGame}
            className="h-14 px-8 text-lg font-bold bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            もう一度プレイ
          </Button>
        </div>
      </div>
    </div>
  );
}
