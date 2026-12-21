import {
  createContext,
  createElement,
  ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { CorporateProfile, FamilyMember, NutritionGoals, WellnessData } from "../lib/types";
import { calculateCorporateTargets } from "@/data/occupationalProfiles";

const MEMBER_COLORS = [
  "#c2410c", // orange-700
  "#047857", // emerald-700
  "#1d4ed8", // blue-700
  "#7e22ce", // purple-700
  "#be185d", // pink-700
  "#b45309", // amber-700
  "#0f766e", // teal-700
  "#b91c1c", // red-700
];

const DEFAULT_PROFILE: CorporateProfile = {
  occupation: "desk",
  stressCount: 5,
  workHours: 9,
  dietPreference: "vegetarian",
};

const DEFAULT_GOALS: NutritionGoals = calculateCorporateTargets(DEFAULT_PROFILE);

const getTodayDateString = () => new Date().toISOString().split("T")[0];

const DEFAULT_WELLNESS: WellnessData = {
  water: 0,
  steps: 0,
  sleep: 0,
  mood: "",
  weightNotes: "",
  date: getTodayDateString(),
};

const MEMBERS_KEY = "health_plate_members";
const ACTIVE_MEMBER_KEY = "health_plate_active_member";

const memberKey = (memberId: string, suffix: string) =>
  `health_plate_${suffix}_${memberId}`;

const generateId = () => `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const getOrCreateMembers = (): { members: FamilyMember[]; activeMemberId: string } => {
  const savedMembers = localStorage.getItem(MEMBERS_KEY);
  if (savedMembers) {
    const members: FamilyMember[] = JSON.parse(savedMembers);
    const activeMemberId =
      localStorage.getItem(ACTIVE_MEMBER_KEY) ?? members[0]?.id ?? generateId();
    return { members, activeMemberId };
  }

  // First-time setup: create default member and migrate any existing data
  const defaultId = generateId();
  const defaultMember: FamilyMember = {
    id: defaultId,
    name: "Me",
    color: MEMBER_COLORS[0],
  };

  // Migrate old un-namespaced keys to the default member
  const oldKeys = ["profile", "goals", "wellness", "last_generated_at", "personal_info"];
  for (const key of oldKeys) {
    const oldValue = localStorage.getItem(`health_plate_${key}`);
    if (oldValue) {
      localStorage.setItem(memberKey(defaultId, key), oldValue);
      localStorage.removeItem(`health_plate_${key}`);
    }
  }

  const members = [defaultMember];
  localStorage.setItem(MEMBERS_KEY, JSON.stringify(members));
  localStorage.setItem(ACTIVE_MEMBER_KEY, defaultId);
  return { members, activeMemberId: defaultId };
};

const readMemberProfile = (memberId: string): CorporateProfile => {
  const saved = localStorage.getItem(memberKey(memberId, "profile"));
  return saved ? { ...DEFAULT_PROFILE, ...JSON.parse(saved) } : DEFAULT_PROFILE;
};

const readMemberGoals = (memberId: string): NutritionGoals => {
  const saved = localStorage.getItem(memberKey(memberId, "goals"));
  return saved ? { ...DEFAULT_GOALS, ...JSON.parse(saved) } : DEFAULT_GOALS;
};

const readMemberWellness = (memberId: string): WellnessData => {
  const saved = localStorage.getItem(memberKey(memberId, "wellness"));
  if (saved) {
    const parsed = JSON.parse(saved);
    if (parsed.date === getTodayDateString()) return parsed;
  }
  return { ...DEFAULT_WELLNESS, date: getTodayDateString() };
};

const readMemberLastGeneratedAt = (memberId: string): string | null =>
  localStorage.getItem(memberKey(memberId, "last_generated_at"));

type HealthDataContextValue = {
  // Family member management
  members: FamilyMember[];
  activeMemberId: string;
  activeMember: FamilyMember;
  switchMember: (id: string) => void;
  addMember: (name: string) => FamilyMember;
  renameMember: (id: string, name: string) => void;
  deleteMember: (id: string) => void;
  // Health data (scoped to active member)
  profile: CorporateProfile;
  updateProfile: (newProfile: Partial<CorporateProfile>) => void;
  goals: NutritionGoals;
  updateGoals: (newGoals: Partial<NutritionGoals>) => void;
  generateTargets: (nextProfile?: CorporateProfile) => void;
  lastGeneratedAt: string | null;
  wellness: WellnessData;
  updateWellness: (newWellness: Partial<WellnessData>) => void;
  resetWellness: () => void;
};

const HealthDataContext = createContext<HealthDataContextValue | null>(null);

export function HealthDataProvider({ children }: { children: ReactNode }) {
  const initialized = useRef(false);
  const initData = initialized.current ? null : getOrCreateMembers();
  initialized.current = true;

  const [members, setMembers] = useState<FamilyMember[]>(
    () => getOrCreateMembers().members,
  );
  const [activeMemberId, setActiveMemberId] = useState<string>(
    () => getOrCreateMembers().activeMemberId,
  );

  const [profile, setProfile] = useState<CorporateProfile>(() =>
    readMemberProfile(initData?.activeMemberId ?? activeMemberId),
  );
  const [goals, setGoals] = useState<NutritionGoals>(() =>
    readMemberGoals(initData?.activeMemberId ?? activeMemberId),
  );
  const [lastGeneratedAt, setLastGeneratedAt] = useState<string | null>(() =>
    readMemberLastGeneratedAt(initData?.activeMemberId ?? activeMemberId),
  );
  const [wellness, setWellness] = useState<WellnessData>(() =>
    readMemberWellness(initData?.activeMemberId ?? activeMemberId),
  );

  // Persist to namespaced keys whenever values change
  useEffect(() => {
    localStorage.setItem(memberKey(activeMemberId, "profile"), JSON.stringify(profile));
  }, [profile, activeMemberId]);

  useEffect(() => {
    localStorage.setItem(memberKey(activeMemberId, "goals"), JSON.stringify(goals));
  }, [goals, activeMemberId]);

  useEffect(() => {
    if (lastGeneratedAt) {
      localStorage.setItem(memberKey(activeMemberId, "last_generated_at"), lastGeneratedAt);
    } else {
      localStorage.removeItem(memberKey(activeMemberId, "last_generated_at"));
    }
  }, [lastGeneratedAt, activeMemberId]);

  useEffect(() => {
    localStorage.setItem(memberKey(activeMemberId, "wellness"), JSON.stringify(wellness));
  }, [wellness, activeMemberId]);

  const switchMember = (id: string) => {
    localStorage.setItem(ACTIVE_MEMBER_KEY, id);
    setActiveMemberId(id);
    setProfile(readMemberProfile(id));
    setGoals(readMemberGoals(id));
    setLastGeneratedAt(readMemberLastGeneratedAt(id));
    setWellness(readMemberWellness(id));
  };

  const addMember = (name: string): FamilyMember => {
    const newMember: FamilyMember = {
      id: generateId(),
      name: name.trim() || "Member",
      color: MEMBER_COLORS[members.length % MEMBER_COLORS.length],
    };
    const nextMembers = [...members, newMember];
    setMembers(nextMembers);
    localStorage.setItem(MEMBERS_KEY, JSON.stringify(nextMembers));
    return newMember;
  };

  const renameMember = (id: string, name: string) => {
    const nextMembers = members.map((m) =>
      m.id === id ? { ...m, name: name.trim() || m.name } : m,
    );
    setMembers(nextMembers);
    localStorage.setItem(MEMBERS_KEY, JSON.stringify(nextMembers));
  };

  const deleteMember = (id: string) => {
    if (members.length <= 1) return;
    const nextMembers = members.filter((m) => m.id !== id);
    setMembers(nextMembers);
    localStorage.setItem(MEMBERS_KEY, JSON.stringify(nextMembers));
    // Clean up that member's data
    ["profile", "goals", "wellness", "last_generated_at", "personal_info"].forEach((k) => {
      localStorage.removeItem(memberKey(id, k));
    });
    if (activeMemberId === id) {
      switchMember(nextMembers[0].id);
    }
  };

  const updateProfile = (newProfile: Partial<CorporateProfile>) => {
    setProfile((prev) => ({ ...prev, ...newProfile }));
  };

  const updateGoals = (newGoals: Partial<NutritionGoals>) => {
    setGoals((prev) => ({ ...prev, ...newGoals }));
  };

  const generateTargets = (nextProfile = profile) => {
    const nextGoals = calculateCorporateTargets(nextProfile);
    setProfile(nextProfile);
    setGoals(nextGoals);
    setLastGeneratedAt(new Date().toISOString());
  };

  const updateWellness = (newWellness: Partial<WellnessData>) => {
    setWellness((prev) => ({ ...prev, ...newWellness }));
  };

  const resetWellness = () => {
    setWellness({ ...DEFAULT_WELLNESS, date: getTodayDateString() });
  };

  const activeMember = members.find((m) => m.id === activeMemberId) ?? members[0];

  return createElement(
    HealthDataContext.Provider,
    {
      value: {
        members,
        activeMemberId,
        activeMember,
        switchMember,
        addMember,
        renameMember,
        deleteMember,
        profile,
        updateProfile,
        goals,
        updateGoals,
        generateTargets,
        lastGeneratedAt,
        wellness,
        updateWellness,
        resetWellness,
      },
    },
    children,
  );
}

export function useHealthData() {
  const value = useContext(HealthDataContext);
  if (!value) throw new Error("useHealthData must be used inside HealthDataProvider");
  return value;
}
