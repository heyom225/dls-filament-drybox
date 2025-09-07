"use client";

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Fan, Thermometer, Droplets, Power, Play, Pause, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import MetricCard from './metric-card';

// Helper to format time
const formatTime = (seconds: number): string => {
  if (seconds < 0) return "00:00:00";
  const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
  const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${h}:${m}:${s}`;
};

export default function Dashboard() {
  const [isOn, setIsOn] = useState<boolean>(false);
  const [fanSpeed, setFanSpeed] = useState<number[]>([50]);
  const [targetTemp, setTargetTemp] = useState<number>(70);
  const [currentTemp, setCurrentTemp] = useState<number>(25);
  const [currentHumidity, setCurrentHumidity] = useState<number>(60);

  const [timerHours, setTimerHours] = useState<number>(0);
  const [timerMinutes, setTimerMinutes] = useState<number>(30);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  const statusColor = useMemo(() => isOn ? 'text-green-400' : 'text-red-400', [isOn]);
  const statusBgColor = useMemo(() => isOn ? 'bg-green-500/20' : 'bg-red-500/20', [isOn]);

  // Simulate sensor data changes
  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    if (!isOn) {
      // Drift back to ambient when off
      intervalId = setInterval(() => {
        setCurrentTemp(t => t > 25.1 ? parseFloat((t - 0.1).toFixed(1)) : 25);
        setCurrentHumidity(h => h < 59.9 ? parseFloat((h + 0.1).toFixed(1)) : 60);
      }, 2000);
    } else {
      intervalId = setInterval(() => {
        setCurrentTemp(t => {
          const diff = targetTemp - t;
          const change = diff * 0.1 + (Math.random() - 0.5);
          return parseFloat((t + change).toFixed(1));
        });
        setCurrentHumidity(h => {
          const change = (fanSpeed[0]/100) * 0.2 + (Math.random() * 0.1);
          return parseFloat(Math.max(15, h - change).toFixed(1));
        });
      }, 2000);
    }
    return () => clearInterval(intervalId);
  }, [isOn, targetTemp, fanSpeed]);

  // Timer countdown logic
  useEffect(() => {
    if (!isTimerRunning || timeRemaining <= 0) {
      if (timeRemaining <= 0 && isTimerRunning) {
        setIsOn(false);
        setIsTimerRunning(false);
      }
      return;
    }

    const timerId = setInterval(() => {
      setTimeRemaining(t => t - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [isTimerRunning, timeRemaining]);
  
  const handleTimerAction = () => {
    if (isTimerRunning) {
      // Pause timer
      setIsTimerRunning(false);
    } else {
      if (timeRemaining > 0) {
        // Resume timer
        setIsTimerRunning(true);
        if(!isOn) setIsOn(true);
      } else {
        // Start new timer
        const totalSeconds = timerHours * 3600 + timerMinutes * 60;
        if (totalSeconds > 0) {
          setTimeRemaining(totalSeconds);
          setIsTimerRunning(true);
          if(!isOn) setIsOn(true);
        }
      }
    }
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setTimeRemaining(0);
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto font-body">
      <header className="text-center mb-10">
        <h1 className="text-5xl font-bold text-primary font-headline tracking-tight">DLS Filament Dry Box</h1>
        <p className="text-muted-foreground mt-2 text-lg">Your modern filament drying solution.</p>
      </header>

      <main className="space-y-8">
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <MetricCard icon={<Power size={24} />} label="Status">
            <div className="flex items-center justify-center">
              <span className={cn("px-4 py-2 rounded-full text-2xl font-bold transition-colors", statusBgColor, statusColor)}>
                {isOn ? 'ON' : 'OFF'}
              </span>
            </div>
          </MetricCard>
          <MetricCard icon={<Thermometer size={24} />} label="Temperature" value={currentTemp.toFixed(1)} unit="°C" />
          <MetricCard icon={<Droplets size={24} />} label="Humidity" value={currentHumidity.toFixed(1)} unit="%" />
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <Card className="lg:col-span-3 transition-shadow duration-300 hover:shadow-glow-primary border-primary/20">
            <CardHeader>
              <CardTitle className="text-2xl font-semibold">Controls</CardTitle>
              <CardDescription>Adjust your dry box settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8 pt-2">
              <div className="flex items-center justify-between p-4 rounded-lg bg-background">
                <div className="flex items-center space-x-3">
                  <Power className="text-primary" />
                  <span className="text-lg font-medium">Dry Box</span>
                </div>
                <Switch checked={isOn} onCheckedChange={setIsOn} aria-label="Toggle Dry Box" />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Fan className="text-primary" />
                    <span className="text-lg font-medium">Fan Speed</span>
                  </div>
                  <span className="font-bold text-lg text-primary">{fanSpeed[0]}%</span>
                </div>
                <Slider value={fanSpeed} onValueChange={setFanSpeed} max={100} step={1} disabled={!isOn} />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Thermometer className="text-primary" />
                    <span className="text-lg font-medium">Target Temp.</span>
                  </div>
                  <div className="w-24">
                    <Input
                      type="number"
                      value={targetTemp}
                      onChange={(e) => setTargetTemp(Number(e.target.value))}
                      className="text-right font-bold text-lg text-primary bg-transparent border-0 ring-offset-0 focus-visible:ring-1 focus-visible:ring-primary"
                      disabled={!isOn}
                    />
                  </div>
                </div>
                <Slider value={[targetTemp]} onValueChange={(v) => setTargetTemp(v[0])} max={80} step={1} disabled={!isOn} />
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 flex flex-col transition-shadow duration-300 hover:shadow-glow-primary border-primary/20">
            <CardHeader>
              <CardTitle className="text-2xl font-semibold">Timer</CardTitle>
              <CardDescription>Set a countdown for drying.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col justify-center items-center space-y-6">
              <div className="text-6xl font-bold font-mono text-primary tracking-wider">
                {formatTime(timeRemaining)}
              </div>
              <div className="flex items-center space-x-4">
                <Input
                  type="number"
                  placeholder="H"
                  className="w-20 text-center"
                  value={timerHours || ''}
                  onChange={(e) => setTimerHours(Math.max(0, Number(e.target.value)))}
                  disabled={isTimerRunning}
                />
                <span className="text-xl font-bold">:</span>
                <Input
                  type="number"
                  placeholder="M"
                  className="w-20 text-center"
                  value={timerMinutes || ''}
                  onChange={(e) => setTimerMinutes(Math.max(0, Number(e.target.value)))}
                  disabled={isTimerRunning}
                />
              </div>
              <div className="flex space-x-4 w-full">
                <Button onClick={handleTimerAction} className="flex-grow shadow-md hover:shadow-glow-primary transition-all duration-300" disabled={!isOn && timeRemaining === 0 && (timerHours * 3600 + timerMinutes * 60) === 0}>
                  {isTimerRunning ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                  {isTimerRunning ? 'Pause' : timeRemaining > 0 ? 'Resume' : 'Start'}
                </Button>
                <Button variant="outline" onClick={handleResetTimer} disabled={timeRemaining === 0 && !isTimerRunning} className="hover:border-primary">
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
