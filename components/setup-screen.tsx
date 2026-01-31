"use client";

import { useGameStore, type Operator, type EndConditionType } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calculator, Clock, Target } from "lucide-react";

const operators: { value: Operator; label: string }[] = [
  { value: "+", label: "+" },
  { value: "-", label: "-" },
  { value: "×", label: "×" },
  { value: "÷", label: "÷" },
];

export function SetupScreen() {
  const { settings, setSettings, startGame } = useGameStore();

  const toggleOperator = (op: Operator) => {
    const current = settings.operators;
    if (current.includes(op)) {
      if (current.length > 1) {
        setSettings({ operators: current.filter((o) => o !== op) });
      }
    } else {
      setSettings({ operators: [...current, op] });
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg bg-card border-border">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-3xl font-bold text-foreground">
            計算ゲーム
          </CardTitle>
          <p className="text-muted-foreground mt-2">設定を選んでゲームを始めよう</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Operators */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-foreground">
              <Calculator className="w-4 h-4 text-primary" />
              計算記号
            </Label>
            <div className="flex gap-2">
              {operators.map((op) => (
                <Button
                  key={op.value}
                  variant={settings.operators.includes(op.value) ? "default" : "outline"}
                  className={`flex-1 text-xl h-12 ${
                    settings.operators.includes(op.value)
                      ? "bg-primary text-primary-foreground"
                      : "border-border text-foreground hover:bg-secondary"
                  }`}
                  onClick={() => toggleOperator(op.value)}
                >
                  {op.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Base Number */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-foreground">
              <Target className="w-4 h-4 text-primary" />
              基本数（難易度の目安）
            </Label>
            <Input
              type="number"
              min={5}
              max={100}
              value={settings.baseNumber}
              onChange={(e) =>
                setSettings({ baseNumber: Math.max(5, Math.min(100, parseInt(e.target.value) || 10)) })
              }
              className="h-12 text-lg bg-input border-border text-foreground"
            />
          </div>

          {/* Time Limit */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-foreground">
              <Clock className="w-4 h-4 text-primary" />
              1問の制限時間（秒）
            </Label>
            <Input
              type="number"
              min={3}
              max={60}
              value={settings.timeLimit}
              onChange={(e) =>
                setSettings({ timeLimit: Math.max(3, Math.min(60, parseInt(e.target.value) || 10)) })
              }
              className="h-12 text-lg bg-input border-border text-foreground"
            />
          </div>

          {/* End Condition */}
          <div className="space-y-3">
            <Label className="text-foreground">終了条件</Label>
            <div className="flex gap-3">
              <Select
                value={settings.endConditionType}
                onValueChange={(value: EndConditionType) =>
                  setSettings({ endConditionType: value })
                }
              >
                <SelectTrigger className="flex-1 h-12 bg-input border-border text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="failures">失敗数</SelectItem>
                  <SelectItem value="time">制限時間（秒）</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="number"
                min={1}
                max={settings.endConditionType === "failures" ? 20 : 600}
                value={settings.endConditionValue}
                onChange={(e) =>
                  setSettings({
                    endConditionValue: Math.max(
                      1,
                      Math.min(
                        settings.endConditionType === "failures" ? 20 : 600,
                        parseInt(e.target.value) || 3
                      )
                    ),
                  })
                }
                className="w-24 h-12 text-lg bg-input border-border text-foreground"
              />
            </div>
          </div>

          {/* Start Button */}
          <Button
            onClick={startGame}
            className="w-full h-14 text-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 mt-4"
          >
            スタート
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
