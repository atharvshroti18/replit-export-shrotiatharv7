import { useRef, useState, useCallback, useEffect } from "react";
import { Link } from "wouter";
import { useScanPlate } from "@workspace/api-client-react";
import type { ScanResult } from "@workspace/api-client-react";
import { useScanHistory } from "@/hooks/useScanHistory";
import { ScanHistory } from "@/components/ScanHistory";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Camera, Upload, ArrowLeft, ScanLine, Loader2, Utensils,
  Flame, Leaf, Bluetooth, BluetoothConnected, BluetoothOff, CircleDot,
} from "lucide-react";
import { useHealthData } from "@/hooks/useHealthData";
import { FamilyMemberSwitcher } from "@/components/FamilyMemberSwitcher";
import { useBluetoothLED, type LEDSignal } from "@/hooks/useBluetoothLED";
import { occupationalPresets } from "@/data/occupationalProfiles";

type Gender = "male" | "female" | "other";

interface PersonalInfo {
  age: number;
  height: number;
  weight: number;
  gender: Gender;
}

const DEFAULT_PERSONAL_INFO: PersonalInfo = { age: 28, height: 165, weight: 65, gender: "male" };

const readPersonalInfo = (memberId: string): PersonalInfo => {
  const saved = localStorage.getItem(`health_plate_personal_info_${memberId}`);
  if (saved) return JSON.parse(saved);
  return DEFAULT_PERSONAL_INFO;
};

const savePersonalInfoToStorage = (memberId: string, info: PersonalInfo) => {
  localStorage.setItem(`health_plate_personal_info_${memberId}`, JSON.stringify(info));
};

const BALANCE_CONFIG = {
  balanced: {
    signal: "G" as LEDSignal,
    label: "Balanced",
    description: "Green LED",
    classes: "bg-emerald-50 border-emerald-200 text-emerald-800",
    badgeClasses: "bg-emerald-100 text-emerald-800 border-emerald-200",
    dotClass: "bg-emerald-500",
    ledClass: "bg-emerald-400 shadow-emerald-400/60",
  },
  moderate: {
    signal: "Y" as LEDSignal,
    label: "Moderately Balanced",
    description: "Yellow LED",
    classes: "bg-amber-50 border-amber-200 text-amber-800",
    badgeClasses: "bg-amber-100 text-amber-800 border-amber-200",
    dotClass: "bg-amber-500",
    ledClass: "bg-amber-400 shadow-amber-400/60",
  },
  unbalanced: {
    signal: "R" as LEDSignal,
    label: "Unbalanced",
    description: "Red LED",
    classes: "bg-red-50 border-red-200 text-red-800",
    badgeClasses: "bg-red-100 text-red-800 border-red-200",
    dotClass: "bg-red-500",
    ledClass: "bg-red-400 shadow-red-400/60",
  },
};

export default function ScanPlate() {
  const { profile, updateProfile, activeMemberId, activeMember } = useHealthData();
  const { toast } = useToast();
  const ble = useBluetoothLED();
  const { history, addEntry, clearHistory } = useScanHistory(activeMemberId, activeMember.name);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>(() =>
    readPersonalInfo(activeMemberId),
  );
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);

  useEffect(() => {
    setPersonalInfo(readPersonalInfo(activeMemberId));
    setCapturedImage(null);
    setResult(null);
  }, [activeMemberId]);

  // Auto-send BLE signal whenever a new result arrives
  useEffect(() => {
    if (!result?.balanceRating) return;
    const rating = result.balanceRating as keyof typeof BALANCE_CONFIG;
    const cfg = BALANCE_CONFIG[rating] ?? BALANCE_CONFIG.moderate;
    if (ble.status === "connected") {
      ble.sendSignal(cfg.signal).then((ok) => {
        if (ok) {
          toast({
            title: `LED signal sent: ${cfg.signal}`,
            description: `${cfg.description} activated for ${cfg.label.toLowerCase()} meal.`,
          });
        }
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const mutation = useScanPlate({
    mutation: {
      onSuccess: (data) => {
        setResult(data);
        addEntry(data);
        toast({ title: "Plate scanned", description: "Personalised meal plan is ready below." });
      },
      onError: () => {
        toast({
          title: "Scan failed",
          description: "Could not analyse the plate. Please try again.",
          variant: "destructive",
        });
      },
    },
  });

  const updatePersonalInfo = (next: PersonalInfo) => {
    setPersonalInfo(next);
    savePersonalInfoToStorage(activeMemberId, next);
  };

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
      setCapturedImage(null);
    } catch {
      toast({
        title: "Camera not available",
        description: "Please use the upload option instead.",
        variant: "destructive",
      });
    }
  }, [toast]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  }, []);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    setCapturedImage(canvas.toDataURL("image/jpeg", 0.85));
    stopCamera();
  }, [stopCamera]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setCapturedImage(ev.target?.result as string);
      setResult(null);
    };
    reader.readAsDataURL(file);
  };

  const handleScan = () => {
    if (!capturedImage) {
      toast({ title: "No image", description: "Please capture or upload a plate photo first." });
      return;
    }
    mutation.mutate({
      data: {
        imageBase64: capturedImage.split(",")[1],
        age: personalInfo.age,
        height: personalInfo.height,
        weight: personalInfo.weight,
        gender: personalInfo.gender,
        occupation: profile.occupation,
        workHours: profile.workHours,
        stressCount: profile.stressCount,
        dietPreference: profile.dietPreference,
      },
    });
  };

  const retake = () => {
    setCapturedImage(null);
    setResult(null);
    if (cameraActive) stopCamera();
  };

  const handleManualSignal = async () => {
    if (!result?.balanceRating) return;
    const cfg = BALANCE_CONFIG[result.balanceRating as keyof typeof BALANCE_CONFIG] ?? BALANCE_CONFIG.moderate;
    const ok = await ble.sendSignal(cfg.signal);
    if (ok) {
      toast({ title: "Signal resent", description: `Sent "${cfg.signal}" to ${ble.deviceName}.` });
    }
  };

  const balanceConfig = result?.balanceRating
    ? (BALANCE_CONFIG[result.balanceRating as keyof typeof BALANCE_CONFIG] ?? BALANCE_CONFIG.moderate)
    : null;

  return (
    <div className="min-h-[100dvh] bg-background selection:bg-primary/20">
      <header className="border-b border-border/40 bg-white/50 dark:bg-black/20 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <img src="/logo-icon.png" alt="Aarogya Chakra" className="h-9 w-9 object-contain flex-shrink-0" />
              <h1 className="text-xl font-serif font-semibold tracking-tight text-foreground">Aarogya Chakra</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Bluetooth status chip */}
            {ble.status === "connected" ? (
              <button
                onClick={ble.disconnect}
                className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100 transition-colors"
              >
                <BluetoothConnected className="h-3.5 w-3.5" />
                {ble.deviceName ?? "LED Connected"}
              </button>
            ) : ble.status === "connecting" ? (
              <span className="flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Connecting...
              </span>
            ) : (
              <button
                onClick={ble.connect}
                disabled={!ble.isSupported}
                title={ble.isSupported ? "Connect Bluetooth LED" : "Web Bluetooth not supported in this browser"}
                className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground hover:border-primary hover:text-primary hover:bg-primary/5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Bluetooth className="h-3.5 w-3.5" />
                Connect LED
              </button>
            )}
            <p className="text-sm font-medium text-muted-foreground hidden sm:block">
              Scanning for <span className="text-foreground font-semibold">{activeMember.name}</span>
            </p>
            <FamilyMemberSwitcher />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left: profile form */}
          <div className="lg:col-span-4 space-y-6">

            {/* Bluetooth setup card */}
            {ble.status !== "connected" && (
              <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Bluetooth className="h-4 w-4 text-primary" />
                    Bluetooth LED Setup
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="ble-uuid" className="text-xs text-muted-foreground">
                      ESP32 Service UUID
                    </Label>
                    <Input
                      id="ble-uuid"
                      placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                      value={ble.serviceUuid}
                      onChange={(e) => ble.setServiceUuid(e.target.value)}
                      className="font-mono text-xs bg-white dark:bg-black/20"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Copy the <code className="bg-muted px-1 rounded">SERVICE_UUID</code> from your Arduino sketch and paste it here.
                    </p>
                  </div>
                  <button
                    onClick={ble.connect}
                    disabled={!ble.isSupported || !ble.serviceUuid || ble.status === "connecting"}
                    className="w-full flex items-center justify-center gap-2 rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm font-medium text-primary hover:bg-primary/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {ble.status === "connecting" ? (
                      <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Connecting...</>
                    ) : (
                      <><Bluetooth className="h-3.5 w-3.5" /> Connect to ESP32</>
                    )}
                  </button>
                  {ble.errorMessage && (
                    <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded px-2 py-1.5">
                      {ble.errorMessage}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-xl text-primary">{activeMember.name}&rsquo;s Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="age">Age</Label>
                    <Input
                      id="age"
                      type="number"
                      min={16}
                      max={80}
                      value={personalInfo.age}
                      onChange={(e) => updatePersonalInfo({ ...personalInfo, age: Number(e.target.value) })}
                      className="bg-white dark:bg-black/20"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="gender">Gender</Label>
                    <select
                      id="gender"
                      value={personalInfo.gender}
                      onChange={(e) => updatePersonalInfo({ ...personalInfo, gender: e.target.value as Gender })}
                      className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring dark:bg-black/20"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="height">Height (cm)</Label>
                    <Input
                      id="height"
                      type="number"
                      min={140}
                      max={220}
                      value={personalInfo.height}
                      onChange={(e) => updatePersonalInfo({ ...personalInfo, height: Number(e.target.value) })}
                      className="bg-white dark:bg-black/20"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="weight">Weight (kg)</Label>
                    <Input
                      id="weight"
                      type="number"
                      min={30}
                      max={200}
                      value={personalInfo.weight}
                      onChange={(e) => updatePersonalInfo({ ...personalInfo, weight: Number(e.target.value) })}
                      className="bg-white dark:bg-black/20"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="occupation-scan">Occupation</Label>
                  <select
                    id="occupation-scan"
                    value={profile.occupation}
                    onChange={(e) => updateProfile({ occupation: e.target.value as typeof profile.occupation })}
                    className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring dark:bg-black/20"
                  >
                    {Object.entries(occupationalPresets).map(([key, preset]) => (
                      <option key={key} value={key}>{preset.label}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="workHours-scan">Work hrs/day</Label>
                    <Input
                      id="workHours-scan"
                      type="number"
                      min={4}
                      max={16}
                      value={profile.workHours}
                      onChange={(e) => updateProfile({ workHours: Number(e.target.value) })}
                      className="bg-white dark:bg-black/20"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="diet-scan">Food preference</Label>
                    <select
                      id="diet-scan"
                      value={profile.dietPreference}
                      onChange={(e) => updateProfile({ dietPreference: e.target.value as typeof profile.dietPreference })}
                      className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring dark:bg-black/20"
                    >
                      <option value="vegetarian">Vegetarian</option>
                      <option value="non-vegetarian">Non-vegetarian</option>
                      <option value="vegan">Vegan</option>
                      <option value="flexible">Flexible</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2 rounded-xl bg-primary/5 p-3">
                  <div className="flex items-center justify-between">
                    <Label>Stress count</Label>
                    <span className="rounded-full bg-primary px-2.5 py-0.5 text-sm font-semibold text-primary-foreground">{profile.stressCount}/10</span>
                  </div>
                  <input
                    type="range"
                    value={profile.stressCount}
                    min={1}
                    max={10}
                    step={1}
                    onChange={(e) => updateProfile({ stressCount: Number(e.target.value) })}
                    className="w-full accent-primary"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Bluetooth LED panel */}
            <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2 text-foreground">
                  <Bluetooth className="h-4 w-4 text-primary" />
                  Smart LED System
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* LED signal legend */}
                <div className="space-y-2 text-sm">
                  {(["balanced", "moderate", "unbalanced"] as const).map((rating) => {
                    const cfg = BALANCE_CONFIG[rating];
                    const isActive = result?.balanceRating === rating;
                    return (
                      <div
                        key={rating}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${isActive ? cfg.classes + " border font-medium" : "text-muted-foreground"}`}
                      >
                        <span
                          className={`h-3 w-3 rounded-full shrink-0 ${cfg.dotClass} ${isActive ? "shadow-lg " + cfg.ledClass + " ring-2 ring-offset-1 ring-white" : "opacity-40"}`}
                        />
                        <span className="flex-1">{cfg.label}</span>
                        <code className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded ${isActive ? "bg-white/60" : "bg-muted"}`}>
                          &ldquo;{cfg.signal}&rdquo;
                        </code>
                      </div>
                    );
                  })}
                </div>

                {/* Connection / action area */}
                {ble.status === "connected" ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2">
                      <BluetoothConnected className="h-4 w-4 text-emerald-600 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-emerald-800 truncate">{ble.deviceName}</p>
                        {ble.lastSignal && (
                          <p className="text-xs text-emerald-600">Last sent: &ldquo;{ble.lastSignal}&rdquo;</p>
                        )}
                      </div>
                      <button
                        onClick={ble.disconnect}
                        className="text-emerald-500 hover:text-emerald-800 transition-colors"
                        title="Disconnect"
                      >
                        <BluetoothOff className="h-4 w-4" />
                      </button>
                    </div>
                    {result?.balanceRating && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full gap-2 text-xs"
                        onClick={handleManualSignal}
                      >
                        <CircleDot className="h-3.5 w-3.5" />
                        Resend LED signal
                      </Button>
                    )}
                  </div>
                ) : ble.status === "connecting" ? (
                  <div className="flex items-center gap-2 rounded-lg bg-primary/5 border border-primary/20 px-3 py-2">
                    <Loader2 className="h-4 w-4 text-primary animate-spin" />
                    <p className="text-xs text-primary font-medium">Connecting to LED device...</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {ble.errorMessage && (
                      <p className="text-xs text-destructive bg-destructive/10 rounded px-2 py-1">{ble.errorMessage}</p>
                    )}
                    {!ble.isSupported && (
                      <p className="text-xs text-muted-foreground bg-muted rounded px-2 py-1">
                        Web Bluetooth requires Chrome or Edge on desktop.
                      </p>
                    )}
                    <Button
                      size="sm"
                      className="w-full gap-2"
                      onClick={ble.connect}
                      disabled={!ble.isSupported}
                    >
                      <Bluetooth className="h-3.5 w-3.5" />
                      Connect Bluetooth LED
                    </Button>
                  </div>
                )}

                <p className="text-xs text-muted-foreground leading-relaxed">
                  After each scan, the app automatically sends a signal (&ldquo;G&rdquo;, &ldquo;Y&rdquo;, or &ldquo;R&rdquo;) to your LED controller via Bluetooth. Compatible with Nordic UART Service (NUS) BLE modules.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Right: scanner + results */}
          <div className="lg:col-span-8 space-y-6">
            <div>
              <h2 className="text-2xl font-serif text-secondary-foreground mb-1">Plate Scanner</h2>
              <p className="text-muted-foreground text-sm">
                Point your camera at your divided plate. The AI will identify each compartment, suggest the best Indian meals based on {activeMember.name}&rsquo;s profile, and rate the meal balance.
              </p>
            </div>

            <Card className="border-none shadow-sm overflow-hidden">
              <CardContent className="p-0">
                {!capturedImage && !cameraActive && (
                  <div className="flex flex-col items-center justify-center gap-5 p-10 bg-primary/5">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                      <ScanLine className="h-8 w-8 text-primary" />
                    </div>
                    <div className="text-center">
                      <p className="font-serif text-xl text-foreground">Scan your plate</p>
                      <p className="mt-1 text-sm text-muted-foreground max-w-sm">Use your camera or upload a photo of your divided plate — empty or partially filled.</p>
                    </div>
                    <div className="flex gap-3">
                      <Button onClick={startCamera} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                        <Camera className="h-4 w-4" /> Open Camera
                      </Button>
                      <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="gap-2">
                        <Upload className="h-4 w-4" /> Upload Photo
                      </Button>
                    </div>
                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                  </div>
                )}

                {cameraActive && (
                  <div className="relative bg-black">
                    <video ref={videoRef} className="w-full max-h-80 object-cover" playsInline muted />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-64 h-64 border-2 border-white/60 rounded-2xl shadow-lg" />
                    </div>
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3">
                      <Button onClick={capturePhoto} className="bg-white text-foreground hover:bg-white/90 gap-2 shadow-lg">
                        <Camera className="h-4 w-4" /> Capture Plate
                      </Button>
                      <Button variant="secondary" onClick={stopCamera}>Cancel</Button>
                    </div>
                  </div>
                )}

                {capturedImage && (
                  <div className="relative">
                    <img src={capturedImage} alt="Captured plate" className="w-full max-h-80 object-cover" />
                    <div className="absolute top-3 right-3">
                      <Button size="sm" variant="secondary" onClick={retake} className="shadow">Retake</Button>
                    </div>
                  </div>
                )}

                <canvas ref={canvasRef} className="hidden" />
              </CardContent>
            </Card>

            {capturedImage && (
              <Button
                onClick={handleScan}
                disabled={mutation.isPending}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2 py-6 text-base"
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Analysing your plate...
                  </>
                ) : (
                  <>
                    <ScanLine className="h-5 w-5" />
                    Analyse Plate and Get Meal Options
                  </>
                )}
              </Button>
            )}

            {result && balanceConfig && (
              <div className="space-y-4">
                {/* Balance rating banner */}
                <Card className={`border shadow-sm ${balanceConfig.classes}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      {/* Animated LED indicator */}
                      <div className="shrink-0 mt-0.5 relative">
                        <div className={`h-8 w-8 rounded-full ${balanceConfig.ledClass} shadow-lg`} />
                        <div className={`absolute inset-0 h-8 w-8 rounded-full ${balanceConfig.ledClass} animate-ping opacity-40`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm">{balanceConfig.label}</span>
                          <Badge variant="outline" className={`text-xs ${balanceConfig.badgeClasses}`}>
                            LED: {balanceConfig.description} &mdash; sends &ldquo;{balanceConfig.signal}&rdquo;
                          </Badge>
                          {ble.status === "connected" && (
                            <Badge variant="outline" className="text-xs bg-white/60 border-current gap-1">
                              <BluetoothConnected className="h-3 w-3" />
                              Signal sent
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1 text-sm opacity-80">{result.balanceSummary}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Plate analysis + daily target */}
                <Card className="border-none bg-gradient-to-br from-primary/10 via-card to-secondary/10 shadow-sm">
                  <CardContent className="p-5">
                    <p className="text-xs font-medium uppercase tracking-wider text-primary">Plate detected</p>
                    <p className="mt-1 text-sm text-foreground">{result.plateAnalysis}</p>
                    <div className="mt-3 rounded-lg bg-white/60 px-4 py-2 dark:bg-black/20">
                      <p className="text-xs text-muted-foreground">Personalised daily target for {activeMember.name}</p>
                      <p className="text-sm font-medium text-foreground">{result.dailyTarget}</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Meal cards */}
                <div className="grid gap-4">
                  {result.meals.map((meal, idx) => (
                    <Card key={idx} className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow duration-300">
                      <CardContent className="p-0">
                        <div className="flex flex-col md:flex-row">
                          <div className="p-6 flex-1">
                            <h3 className="font-serif text-xl mb-1 text-foreground">{meal.suggestion}</h3>
                            <p className="text-sm text-muted-foreground mb-3 leading-relaxed">{meal.reason}</p>
                            <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-foreground/80">
                              <div className="flex items-center gap-1">
                                <Flame className="w-4 h-4 text-orange-500" />
                                <span>{meal.nutrients}</span>
                              </div>
                            </div>
                            <div className="mt-3 flex items-start gap-2">
                              <Utensils className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                              <p className="text-xs text-muted-foreground">{meal.prepIdea}</p>
                            </div>
                          </div>
                          <div className="bg-primary/5 p-6 md:w-40 flex flex-col justify-center border-t md:border-t-0 md:border-l border-primary/10">
                            <Badge variant="secondary" className="mb-2 self-start bg-primary/10 text-primary hover:bg-primary/20">
                              {meal.compartment}
                            </Badge>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Leaf className="h-3.5 w-3.5 text-accent" />
                              AI suggestion
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Scan history */}
          <div className="mt-6">
            <ScanHistory history={history} onClear={clearHistory} />
          </div>

        </div>
      </main>
    </div>
  );
}
