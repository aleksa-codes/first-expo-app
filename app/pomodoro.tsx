import { useFocusStats } from "@/hooks/useFocusStats";
import { useRouter } from "expo-router";
import { Button, Card, CloseButton, Dialog, Typography } from "heroui-native";
import {
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from "lucide-react-native";
import { Image } from "expo-image";
import * as React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";

type Phase = "focus" | "break";

type Plan = {
  sessions: number;
  focusMinutes: number;
  breakMinutes: number;
};

const DEFAULT_PLAN: Plan = {
  sessions: 4,
  focusMinutes: 25,
  breakMinutes: 5,
};

const FOCUS_OPTIONS = [15, 25, 45, 60];
const BREAK_OPTIONS = [3, 5, 10, 15];
const MIN_SESSIONS = 1;
const MAX_SESSIONS = 8;

const PALETTE = {
  focus: {
    accent: "#16a34a",
    track: "#dcfce7",
    surface: "#f0fdf4",
    soft: "#bbf7d0",
  },
  break: {
    accent: "#0284c7",
    track: "#e0f2fe",
    surface: "#f0f9ff",
    soft: "#bae6fd",
  },
} as const;

const RING_SIZE = 280;
const RING_STROKE = 14;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function formatTime(totalSeconds: number) {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(safe / 60)
    .toString()
    .padStart(2, "0");
  const seconds = Math.floor(safe % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function buildSchedule(plan: Plan): Phase[] {
  const schedule: Phase[] = [];

  for (let index = 0; index < plan.sessions; index += 1) {
    schedule.push("focus");

    if (index < plan.sessions - 1) {
      schedule.push("break");
    }
  }

  return schedule;
}

function totalMinutes(plan: Plan) {
  const focus = plan.sessions * plan.focusMinutes;
  const breaks = Math.max(0, plan.sessions - 1) * plan.breakMinutes;

  return focus + breaks;
}

function formatDuration(minutes: number) {
  const rounded = Math.round(minutes * 100) / 100;
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;

  if (hours === 0) {
    return `${mins}m`;
  }

  if (mins === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${mins}m`;
}

export default function PomodoroScreen() {
  const router = useRouter();
  const { stats, recordSession } = useFocusStats();
  const [plan, setPlan] = React.useState<Plan>(DEFAULT_PLAN);
  const [activePlan, setActivePlan] = React.useState<Plan | null>(null);
  const [stepIndex, setStepIndex] = React.useState(0);
  const [remaining, setRemaining] = React.useState(0);
  const [isRunning, setIsRunning] = React.useState(false);
  const [isComplete, setIsComplete] = React.useState(false);
  const [confirmEnd, setConfirmEnd] = React.useState(false);
  const [resumeAfterEnd, setResumeAfterEnd] = React.useState(false);
  const [completedFocusSeconds, setCompletedFocusSeconds] = React.useState(0);

  const schedule = React.useMemo(
    () => (activePlan ? buildSchedule(activePlan) : []),
    [activePlan],
  );
  const currentPhase: Phase = schedule[stepIndex] ?? "focus";
  const focusCountTotal = activePlan?.sessions ?? 0;
  const focusCountCompleted = React.useMemo(
    () =>
      schedule.slice(0, stepIndex).filter((phase) => phase === "focus").length,
    [schedule, stepIndex],
  );
  const focusCountCurrent =
    currentPhase === "focus" ? focusCountCompleted + 1 : focusCountCompleted;
  const totalDuration = activePlan
    ? (currentPhase === "focus"
        ? activePlan.focusMinutes
        : activePlan.breakMinutes) * 60
    : 1;
  const progress = activePlan ? 1 - remaining / totalDuration : 0;
  const totalPlannedFocusSeconds = activePlan
    ? activePlan.sessions * activePlan.focusMinutes * 60
    : 1;
  const currentFocusProgress =
    currentPhase === "focus" ? (totalDuration - remaining) / totalDuration : 0;
  const cumulativeProgress = Math.min(
    (completedFocusSeconds +
      (currentPhase === "focus" ? totalDuration - remaining : 0)) /
      totalPlannedFocusSeconds,
    1,
  );
  const dashOffset =
    RING_CIRCUMFERENCE * (1 - Math.min(Math.max(progress, 0), 1));
  const palette = PALETTE[currentPhase];

  React.useEffect(() => {
    if (!isRunning || !activePlan) {
      return;
    }

    const interval = setInterval(() => {
      setRemaining((previous) => {
        if (previous > 1) {
          return previous - 1;
        }

        const completedPhase = schedule[stepIndex];
        const nextIndex = stepIndex + 1;
        const nextPhase = schedule[nextIndex];

        if (completedPhase === "focus") {
          recordSession(activePlan.focusMinutes);
          setCompletedFocusSeconds(
            (prev) => prev + activePlan.focusMinutes * 60,
          );
        }

        if (!nextPhase) {
          setIsRunning(false);
          setIsComplete(true);
          return 0;
        }

        const nextDuration =
          (nextPhase === "focus"
            ? activePlan.focusMinutes
            : activePlan.breakMinutes) * 60;

        setStepIndex(nextIndex);
        return nextDuration;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activePlan, isRunning, recordSession, schedule, stepIndex]);

  function startPlan() {
    setActivePlan(plan);
    setStepIndex(0);
    setRemaining(plan.focusMinutes * 60);
    setIsComplete(false);
    setIsRunning(true);
    setCompletedFocusSeconds(0);
  }

  function togglePause() {
    setIsRunning((value) => !value);
  }

  function restartPhase() {
    if (!activePlan) {
      return;
    }

    setRemaining(totalDuration);
  }

  function requestEndSession() {
    setResumeAfterEnd(isRunning);
    setIsRunning(false);
    setConfirmEnd(true);
  }

  function cancelEndSession() {
    setConfirmEnd(false);
    if (resumeAfterEnd) {
      setIsRunning(true);
    }
    setResumeAfterEnd(false);
  }

  function confirmEndSession() {
    setConfirmEnd(false);
    setResumeAfterEnd(false);
    setActivePlan(null);
    setIsComplete(false);
    setStepIndex(0);
    setRemaining(0);
  }

  function exitToSetup() {
    setActivePlan(null);
    setIsRunning(false);
    setIsComplete(false);
    setStepIndex(0);
    setRemaining(0);
  }

  if (!activePlan) {
    return (
      <SetupView
        plan={plan}
        onPlanChange={setPlan}
        onStart={startPlan}
        onClose={() => router.back()}
        stats={stats}
      />
    );
  }

  if (isComplete) {
    return (
      <CompletionView
        plan={activePlan}
        stats={stats}
        onStartAgain={startPlan}
        onClose={exitToSetup}
      />
    );
  }

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: palette.surface }}
      edges={["top", "bottom"]}
    >
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 8 }}>
        <Header
          title={currentPhase === "focus" ? "Focus" : "Break"}
          onClose={requestEndSession}
          closeLabel="End focus session"
        />

        <ScheduleDots
          schedule={schedule}
          stepIndex={stepIndex}
          palette={palette}
        />

        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
          }}
        >
          <View
            style={{
              width: RING_SIZE,
              height: RING_SIZE,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Svg
              width={RING_SIZE}
              height={RING_SIZE}
              style={{ position: "absolute", top: 0, left: 0 }}
            >
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                stroke={palette.track}
                strokeWidth={RING_STROKE}
                fill="none"
              />
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                stroke={palette.accent}
                strokeWidth={RING_STROKE}
                strokeLinecap="round"
                strokeDasharray={`${RING_CIRCUMFERENCE}`}
                strokeDashoffset={dashOffset}
                fill="none"
                rotation={-90}
                originX={RING_SIZE / 2}
                originY={RING_SIZE / 2}
              />
            </Svg>

            <View
              style={{
                alignItems: "center",
                justifyContent: "center",
                width: RING_SIZE,
                height: RING_SIZE,
              }}
            >
              <View
                style={{
                  position: "absolute",
                  alignItems: "center",
                  justifyContent: "center",
                  top: 38,
                }}
              >
                <PhaseIcon
                  phase={currentPhase}
                  progress={progress}
                  cumulativeProgress={cumulativeProgress}
                  palette={palette}
                />
              </View>
              <View
                style={{
                  position: "absolute",
                  alignItems: "center",
                  bottom: 44,
                }}
              >
                <Typography
                  style={{
                    fontSize: 48,
                    fontWeight: "700",
                    fontVariant: ["tabular-nums"],
                    color: "#0f172a",
                    letterSpacing: -1,
                    lineHeight: 52,
                  }}
                >
                  {formatTime(remaining)}
                </Typography>
                <Typography style={{ fontSize: 13, color: "#64748b" }}>
                  {currentPhase === "focus"
                    ? `Focus ${focusCountCurrent} of ${focusCountTotal}`
                    : "Stretch and breathe"}
                </Typography>
              </View>
            </View>
          </View>

          <Typography
            style={{
              fontSize: 14,
              color: "#475569",
              textAlign: "center",
              maxWidth: 280,
            }}
          >
            {currentPhase === "focus"
              ? isRunning
                ? "Stay in the app to help your tree grow."
                : "Paused. Tap resume when you are ready."
              : isRunning
                ? "Stretch, breathe, take a walk."
                : "Break paused."}
          </Typography>
        </View>

        <View style={{ gap: 12, marginTop: 8 }}>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <Button
              accessibilityLabel="Restart current phase"
              onPress={restartPhase}
              testID="restart-phase-button"
              variant="tertiary"
              isIconOnly
              style={{ height: 60, width: 60 }}
            >
              <RotateCcw color="#64748b" size={22} />
            </Button>
            <Button
              accessibilityLabel={isRunning ? "Pause timer" : "Resume timer"}
              onPress={togglePause}
              testID="toggle-timer-button"
              style={{
                flex: 1,
                height: 60,
                backgroundColor: palette.accent,
              }}
            >
              {isRunning ? (
                <Pause color="#ffffff" size={22} fill="#ffffff" />
              ) : (
                <Play color="#ffffff" size={22} fill="#ffffff" />
              )}
              <Button.Label
                style={{ color: "#ffffff", marginLeft: 8, fontSize: 16 }}
              >
                {isRunning ? "Pause" : "Resume"}
              </Button.Label>
            </Button>
          </View>
        </View>
      </View>

      <Dialog
        isOpen={confirmEnd}
        onOpenChange={(open) => !open && cancelEndSession()}
      >
        <Dialog.Portal>
          <Dialog.Overlay />
          <Dialog.Content
            style={{
              marginHorizontal: 16,
              marginBottom: 16,
              maxWidth: "92%",
              gap: 20,
              borderRadius: 16,
              padding: 20,
            }}
          >
            <View style={{ gap: 4 }}>
              <Dialog.Title className="text-2xl">End session?</Dialog.Title>
              <Dialog.Description>
                Your remaining focus and break time will be discarded.
              </Dialog.Description>
            </View>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <Button
                onPress={cancelEndSession}
                testID="cancel-end-button"
                variant="outline"
                style={{ flex: 1, height: 48 }}
              >
                <Button.Label>Keep going</Button.Label>
              </Button>
              <Button
                onPress={confirmEndSession}
                testID="confirm-end-button"
                variant="danger"
                style={{ flex: 1, height: 48 }}
              >
                <Button.Label>End</Button.Label>
              </Button>
            </View>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog>
    </SafeAreaView>
  );
}

function Header({
  title,
  onClose,
  closeLabel,
}: {
  title: string;
  onClose: () => void;
  closeLabel: string;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 24,
      }}
    >
      <CloseButton
        accessibilityLabel={closeLabel}
        onPress={onClose}
        iconProps={{ size: 20, color: "#111827" }}
      />
      <Typography style={{ fontSize: 17, fontWeight: "600", color: "#0f172a" }}>
        {title}
      </Typography>
      <View style={{ width: 32 }} />
    </View>
  );
}

function ScheduleDots({
  schedule,
  stepIndex,
  palette,
}: {
  schedule: Phase[];
  stepIndex: number;
  palette: (typeof PALETTE)[Phase];
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        marginBottom: 16,
      }}
    >
      {schedule.map((phase, index) => {
        const isCurrent = index === stepIndex;
        const isPast = index < stepIndex;
        const isFocus = phase === "focus";
        const baseColor = isFocus ? PALETTE.focus.accent : PALETTE.break.accent;

        return (
          <View
            key={`${phase}-${index}`}
            style={{
              height: 6,
              width: isFocus ? 22 : 12,
              borderRadius: 3,
              backgroundColor: isPast
                ? baseColor
                : isCurrent
                  ? palette.accent
                  : isFocus
                    ? "#e2e8f0"
                    : "#e2e8f0",
              opacity: isPast ? 0.5 : 1,
            }}
          />
        );
      })}
    </View>
  );
}

const TREE_STAGES = [
  require('../assets/images/tree-1.png'),
  require('../assets/images/tree-2.png'),
  require('../assets/images/tree-3.png'),
  require('../assets/images/tree-4.png'),
];

function getTreeStage(progress: number): number {
  return Math.min(Math.floor(progress * TREE_STAGES.length), TREE_STAGES.length - 1);
}

function TreeStageIcon({ stage, size }: { stage: number; size: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: 'hidden',
        backgroundColor: '#f0fdf4',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Image
        source={TREE_STAGES[stage]}
        style={{ width: size * 0.92, height: size * 0.92 }}
        contentFit="contain"
      />
    </View>
  );
}

function PhaseIcon({
  phase,
  progress,
  cumulativeProgress,
  palette,
}: {
  phase: Phase;
  progress: number;
  cumulativeProgress: number;
  palette: (typeof PALETTE)[Phase];
}) {
  const size = 120;

  if (phase === "break") {
    return (
      <Image
        source={require("../assets/images/coffee.png")}
        style={{ width: size * 0.7, height: size * 0.7, marginTop: 16 }}
        contentFit="contain"
      />
    );
  }

  const stage = getTreeStage(cumulativeProgress);
  return <TreeStageIcon stage={stage} size={size} />;
}

function SetupView({
  plan,
  onPlanChange,
  onStart,
  onClose,
  stats,
}: {
  plan: Plan;
  onPlanChange: (next: Plan) => void;
  onStart: () => void;
  onClose: () => void;
  stats: { totalSessions: number; totalFocusMinutes: number };
}) {
  const total = totalMinutes(plan);

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#ffffff" }}
      edges={["top", "bottom"]}
    >
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 8 }}>
        <Header
          title="Focus session"
          onClose={onClose}
          closeLabel="Close focus timer"
        />

        <ScrollView
          contentContainerStyle={{ paddingBottom: 24, gap: 28 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ gap: 6 }}>
            <Typography.Heading
              type="h1"
              style={{ fontSize: 28, fontWeight: "700" }}
            >
              Plan your session
            </Typography.Heading>
            <Typography style={{ fontSize: 14, color: "#64748b" }}>
              Mix focus and breaks. We will alternate them for you.
            </Typography>
          </View>

          <View style={{ gap: 12 }}>
            <Typography
              style={{ fontSize: 13, fontWeight: "600", color: "#475569" }}
            >
              FOCUS SESSIONS
            </Typography>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                backgroundColor: "#f8fafc",
                borderRadius: 16,
                paddingHorizontal: 8,
                paddingVertical: 8,
              }}
            >
              <Stepper
                accessibilityLabel="Decrease session count"
                onPress={() =>
                  onPlanChange({
                    ...plan,
                    sessions: Math.max(MIN_SESSIONS, plan.sessions - 1),
                  })
                }
                disabled={plan.sessions <= MIN_SESSIONS}
              >
                <Minus color="#0f172a" size={20} />
              </Stepper>
              <View style={{ alignItems: "center", flex: 1 }}>
                <Typography
                  style={{
                    fontSize: 40,
                    fontWeight: "700",
                    color: "#0f172a",
                    lineHeight: 48,
                    includeFontPadding: false,
                  }}
                >
                  {plan.sessions}
                </Typography>
                <Typography
                  style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}
                >
                  {plan.sessions === 1 ? "session" : "sessions"}
                </Typography>
              </View>
              <Stepper
                accessibilityLabel="Increase session count"
                onPress={() =>
                  onPlanChange({
                    ...plan,
                    sessions: Math.min(MAX_SESSIONS, plan.sessions + 1),
                  })
                }
                disabled={plan.sessions >= MAX_SESSIONS}
              >
                <Plus color="#0f172a" size={20} />
              </Stepper>
            </View>
          </View>

          <ChipGroup
            label="FOCUS LENGTH"
            options={FOCUS_OPTIONS}
            value={plan.focusMinutes}
            onChange={(value) => onPlanChange({ ...plan, focusMinutes: value })}
            suffix="min"
            accent={PALETTE.focus.accent}
            accentSoft={PALETTE.focus.track}
          />

          <ChipGroup
            label="BREAK LENGTH"
            options={BREAK_OPTIONS}
            value={plan.breakMinutes}
            onChange={(value) => onPlanChange({ ...plan, breakMinutes: value })}
            suffix="min"
            accent={PALETTE.break.accent}
            accentSoft={PALETTE.break.track}
          />

          <View
            style={{
              borderRadius: 14,
              backgroundColor: PALETTE.focus.surface,
              paddingHorizontal: 16,
              paddingVertical: 14,
              gap: 10,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "baseline",
                justifyContent: "space-between",
              }}
            >
              <Typography
                style={{ fontSize: 13, fontWeight: "600", color: "#475569" }}
              >
                TOTAL TIME
              </Typography>
              <Typography
                style={{
                  fontSize: 20,
                  fontWeight: "700",
                  color: PALETTE.focus.accent,
                  letterSpacing: -0.3,
                }}
              >
                {formatDuration(total)}
              </Typography>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                flexWrap: "wrap",
              }}
            >
              {buildSchedule(plan).map((phase, index) => (
                <View
                  key={`${phase}-${index}`}
                  style={{
                    height: 5,
                    width: phase === "focus" ? 20 : 10,
                    borderRadius: 3,
                    backgroundColor:
                      phase === "focus"
                        ? PALETTE.focus.accent
                        : PALETTE.break.accent,
                    opacity: phase === "focus" ? 1 : 0.55,
                  }}
                />
              ))}
            </View>
            <Typography style={{ fontSize: 12, color: "#64748b" }}>
              {plan.sessions} × {plan.focusMinutes}m focus
              {plan.sessions > 1
                ? `  ·  ${plan.sessions - 1} × ${plan.breakMinutes}m break`
                : ""}
            </Typography>
          </View>

          {stats.totalSessions > 0 ? (
            <View
              style={{
                borderRadius: 14,
                backgroundColor: PALETTE.focus.surface,
                paddingHorizontal: 16,
                paddingVertical: 14,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={{ flex: 1, alignItems: "center" }}>
                  <Text
                    style={{ fontSize: 20, fontWeight: "700", color: "#0f172a", includeFontPadding: false }}
                  >
                    {stats.totalSessions}
                  </Text>
                  <Text style={{ fontSize: 11, color: "#64748b", marginTop: 0 }}>
                    {stats.totalSessions === 1 ? "tree" : "trees"} grown
                  </Text>
                </View>
                <Image
                  source={require("../assets/images/tree-4.png")}
                  style={{ width: 48, height: 48, marginHorizontal: 16 }}
                  contentFit="contain"
                />
                <View style={{ flex: 1, alignItems: "center" }}>
                  <Text
                    style={{ fontSize: 20, fontWeight: "700", color: "#0f172a", includeFontPadding: false }}
                  >
                    {formatDuration(stats.totalFocusMinutes)}
                  </Text>
                  <Text style={{ fontSize: 11, color: "#64748b", marginTop: 0 }}>
                    total focused
                  </Text>
                </View>
              </View>
            </View>
          ) : null}
        </ScrollView>

        <Button
          accessibilityLabel="Start focus session"
          onPress={onStart}
          testID="start-session-button"
          style={{
            height: 60,
            marginTop: 12,
            backgroundColor: PALETTE.focus.accent,
          }}
        >
          <Play color="#ffffff" size={20} fill="#ffffff" />
          <Button.Label
            style={{ color: "#ffffff", marginLeft: 8, fontSize: 16 }}
          >
            Start session
          </Button.Label>
        </Button>
      </View>
    </SafeAreaView>
  );
}

function Stepper({
  children,
  onPress,
  disabled,
  accessibilityLabel,
}: {
  children: React.ReactNode;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: pressed && !disabled ? "#e2e8f0" : "#ffffff",
        opacity: disabled ? 0.4 : 1,
      })}
    >
      {children}
    </Pressable>
  );
}

function ChipGroup({
  label,
  options,
  value,
  onChange,
  suffix,
  accent,
  accentSoft,
}: {
  label: string;
  options: number[];
  value: number;
  onChange: (value: number) => void;
  suffix: string;
  accent: string;
  accentSoft: string;
}) {
  return (
    <View style={{ gap: 12 }}>
      <Typography style={{ fontSize: 13, fontWeight: "600", color: "#475569" }}>
        {label}
      </Typography>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {options.map((option) => {
          const active = option === value;

          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Set ${label.toLowerCase()} to ${option} ${suffix}`}
              accessibilityState={{ selected: active }}
              key={option}
              onPress={() => onChange(option)}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 12,
                borderRadius: 999,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: active
                  ? accentSoft
                  : pressed
                    ? "#f1f5f9"
                    : "#f8fafc",
                borderWidth: 1,
                borderColor: active ? accent : "transparent",
              })}
            >
              <Typography
                numberOfLines={1}
                style={{
                  fontSize: 14,
                  fontWeight: active ? "700" : "500",
                  color: active ? accent : "#475569",
                }}
              >
                {option} {suffix}
              </Typography>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function CompletionView({
  plan,
  stats,
  onStartAgain,
  onClose,
}: {
  plan: Plan;
  stats: { totalSessions: number; totalFocusMinutes: number };
  onStartAgain: () => void;
  onClose: () => void;
}) {
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: PALETTE.focus.surface }}
      edges={["top", "bottom"]}
    >
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 8 }}>
        <Header title="Done" onClose={onClose} closeLabel="Close completion" />

        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
          }}
        >
          <View
            style={{
              width: 140,
              height: 140,
              borderRadius: 70,
              overflow: "hidden",
              backgroundColor: "#f0fdf4",
            }}
          >
            <TreeStageIcon stage={3} size={140} />
          </View>
          <View style={{ alignItems: "center", gap: 6 }}>
            <Typography.Heading
              type="h1"
              style={{ fontSize: 28, fontWeight: "700" }}
            >
              Session complete
            </Typography.Heading>
            <Typography
              style={{
                fontSize: 15,
                color: "#475569",
                textAlign: "center",
                maxWidth: 280,
              }}
            >
              You grew {plan.sessions} {plan.sessions === 1 ? "tree" : "trees"}{" "}
              and focused for{" "}
              {formatDuration(plan.sessions * plan.focusMinutes)}.
            </Typography>
          </View>

          <Card
            style={{
              width: "100%",
              borderRadius: 16,
              backgroundColor: "#ffffff",
            }}
          >
            <Card.Body
              style={{
                flexDirection: "row",
                paddingHorizontal: 16,
                paddingVertical: 16,
              }}
            >
              <View style={{ flex: 1, alignItems: "center", gap: 4 }}>
                <Typography
                  style={{ fontSize: 22, fontWeight: "700", color: "#0f172a" }}
                >
                  {stats.totalSessions}
                </Typography>
                <Typography style={{ fontSize: 12, color: "#64748b" }}>
                  Trees grown
                </Typography>
              </View>
              <View style={{ width: 1, backgroundColor: "#e2e8f0" }} />
              <View style={{ flex: 1, alignItems: "center", gap: 4 }}>
                <Typography
                  style={{ fontSize: 22, fontWeight: "700", color: "#0f172a" }}
                >
                  {formatDuration(stats.totalFocusMinutes)}
                </Typography>
                <Typography style={{ fontSize: 12, color: "#64748b" }}>
                  Total focus
                </Typography>
              </View>
            </Card.Body>
          </Card>
        </View>

        <View style={{ gap: 12 }}>
          <Button
            accessibilityLabel="Start another session"
            onPress={onStartAgain}
            style={{ height: 60, backgroundColor: PALETTE.focus.accent }}
          >
            <Play color="#ffffff" size={20} fill="#ffffff" />
            <Button.Label
              style={{ color: "#ffffff", marginLeft: 8, fontSize: 16 }}
            >
              Start another
            </Button.Label>
          </Button>
          <Button
            accessibilityLabel="Back to setup"
            onPress={onClose}
            variant="outline"
            style={{ height: 56 }}
          >
            <Button.Label style={{ fontSize: 15 }}>Back to setup</Button.Label>
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}
