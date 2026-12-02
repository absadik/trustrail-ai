
import { useMemo, useState } from "react";

import {
  Activity, AlertTriangle, AudioLines, Bell, BookOpen,
  BrainCircuit, CheckCircle2, ChevronRight, CircleHelp,
  Copy, FileSearch, Fingerprint, FlaskConical, Globe2,
  LayoutDashboard, LockKeyhole, Menu, Mic, Network,
  Play, RefreshCw, Search, Settings, Shield, ShieldAlert,
  ShieldCheck, Sparkles, UserRound, Wallet, X, Zap
} from "lucide-react";

import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from "recharts";

// ==========================================
// 1. APPLICATION TYPES
// ==========================================

type Section =
  | "overview"
  | "payment"
  | "intelligence"
  | "rules"
  | "policy"
  | "research"
  | "audit";

type RiskLevel =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "INCONCLUSIVE";

type Assessment = {
  id: string;
  date: string;
  amount: string;
  recipient: string;
  purpose: string;
  risk: RiskLevel;
  explanation: string;
  signals: string[];
  source: string;
};

type Scenario = {
  title: string;
  amount: string;
  recipient: string;
  purpose: string;
  message: string;
};

// ==========================================
// 2. APPLICATION CONFIGURATION
// ==========================================

const API_BASE =
  "https://trustrail-ai-we1c.onrender.com";

const navigation = [
  { id: "overview", label: "Command Centre", icon: LayoutDashboard },
  { id: "payment", label: "Payment Protection", icon: Wallet },
  { id: "intelligence", label: "AI Intelligence", icon: BrainCircuit },
  { id: "rules", label: "Security Engine", icon: ShieldCheck },
  { id: "policy", label: "Policy Centre", icon: BookOpen },
  { id: "research", label: "Research Lab", icon: FlaskConical },
  { id: "audit", label: "Audit Centre", icon: FileSearch }
] as const;

const scenarios: Scenario[] = [
  {
    title: "Urgent payment pressure",
    amount: "50000",
    recipient: "Unknown Seller",
    purpose: "Laptop purchase",
    message:
      "Send the money immediately. I have many buyers waiting. Do not call me. Pay now or lose this offer."
  },
  {
    title: "Request for OTP",
    amount: "25000",
    recipient: "Online Support",
    purpose: "Account assistance",
    message:
      "Your bank account has a problem. Send your OTP and PIN so we can secure your account immediately."
  },
  {
    title: "Normal purchase",
    amount: "35000",
    recipient: "Amina Yusuf",
    purpose: "Household items",
    message:
      "Here are the payment details for the household items. Please confirm the account name before sending payment."
  },
  {
    title: "Changed supplier account",
    amount: "180000",
    recipient: "New Supplier Account",
    purpose: "Business invoice",
    message:
      "Our company bank account has changed. Please pay this new account today. We cannot accept payment to the old account."
  }
];

const chartData = [
  { day: "Mon", assessments: 12, warnings: 3 },
  { day: "Tue", assessments: 18, warnings: 5 },
  { day: "Wed", assessments: 15, warnings: 2 },
  { day: "Thu", assessments: 25, warnings: 7 },
  { day: "Fri", assessments: 21, warnings: 4 },
  { day: "Sat", assessments: 29, warnings: 8 },
  { day: "Sun", assessments: 24, warnings: 5 }
];

const policies = [
  {
    title: "Customer consent and data access",
    category: "Data governance",
    description:
      "Customer information sharing must follow applicable consent, authentication and authorisation requirements.",
    source: "CBN Open Banking Operational Guidelines",
    status: "Reference required"
  },
  {
    title: "Account-name verification",
    category: "Payment security",
    description:
      "An authorised name enquiry can help compare the beneficiary account name with the intended recipient.",
    source: "NIBSS Name Enquiry",
    status: "Integration required"
  },
  {
    title: "Sensitive credential protection",
    category: "Security control",
    description:
      "Never request or disclose PINs, passwords or one-time authentication codes.",
    source: "TRUSTRAIL internal security policy",
    status: "Internal rule"
  },
  {
    title: "Evidence-based decisions",
    category: "AI governance",
    description:
      "Risk findings must explain their evidence and limitations. A risk signal alone does not establish wrongdoing.",
    source: "TRUSTRAIL decision governance",
    status: "Internal rule"
  }
];

// ==========================================
// 3. SECURITY ENGINE
// ==========================================

function assessRules(message: string, purpose: string) {
  const text = `${message} ${purpose}`.toLowerCase();
  const signals: string[] = [];

  if (
    /\b(otp|one.time.password|pin|password|passcode)\b/i.test(text)
  ) {
    signals.push(
      "Request for sensitive authentication credentials"
    );
  }

  if (
    /\b(immediately|urgent|right now|last chance|quickly|today only|now)\b/i.test(text)
  ) {
    signals.push("Urgency or time-pressure language");
  }

  if (
    /\b(do not call|don't call|keep secret|don't tell|do not tell|secret)\b/i.test(text)
  ) {
    signals.push("Discouraging independent verification");
  }

  if (
    /\b(new account|changed account|different account|bank account has changed)\b/i.test(text)
  ) {
    signals.push("Recipient payment-detail change");
  }

  if (
    /\b(guaranteed profit|double your money|free money|investment returns)\b/i.test(text)
  ) {
    signals.push("Unusually attractive financial promise");
  }

  if (
    signals.some((signal) =>
      signal.includes("authentication credentials")
    )
  ) {
    return {
      risk: "HIGH" as RiskLevel,
      signals,
      explanation:
        "The message requests sensitive authentication information. Never disclose your PIN, password or OTP to another person."
    };
  }

  if (signals.length >= 2) {
    return {
      risk: "HIGH" as RiskLevel,
      signals,
      explanation:
        "Multiple warning patterns were detected. Pause and independently verify the payment request."
    };
  }

  if (signals.length === 1) {
    return {
      risk: "MEDIUM" as RiskLevel,
      signals,
      explanation:
        "A warning signal was detected. Further information and independent verification are recommended."
    };
  }

  return {
    risk: "LOW" as RiskLevel,
    signals: [],
    explanation:
      "No warning pattern covered by the current local rules was detected. This does not establish that the payment is safe."
  };
}

function money(value: string) {
  const number = Number(value);

  if (!Number.isFinite(number)) return "₦0";

  return `₦${number.toLocaleString("en-NG")}`;
}

function riskClass(risk: RiskLevel) {
  return `risk-${risk.toLowerCase()}`;
}

// ==========================================
// 4. MAIN APPLICATION
// ==========================================

function App() {
  const [section, setSection] =
    useState<Section>("overview");

  const [mobileMenu, setMobileMenu] = useState(false);
  const [language, setLanguage] = useState<"EN" | "HA">("EN");

  const [amount, setAmount] = useState("50000");
  const [bank, setBank] = useState("Access Bank");
  const [account, setAccount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [purpose, setPurpose] =
    useState("Purchase of goods");

  const [message, setMessage] = useState("");

  const [accountLookup, setAccountLookup] = useState(false);
  const [lookupStatus, setLookupStatus] = useState("");
  const [lookupName, setLookupName] = useState("");

  const [assessment, setAssessment] =
    useState<Assessment | null>(null);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] =
    useState<Record<string, unknown> | null>(null);

  const [aiError, setAiError] = useState("");

  const [history, setHistory] = useState<Assessment[]>([]);
  const [search, setSearch] = useState("");

  const [researchRuns, setResearchRuns] = useState(0);

  const [researchResults, setResearchResults] = useState<
    { title: string; risk: RiskLevel; signals: number }[]
  >([]);

  const [voiceStatus, setVoiceStatus] = useState("");
  const [notification, setNotification] = useState("");

  const rulesPreview = useMemo(
    () => assessRules(message, purpose),
    [message, purpose]
  );

  const warningCount = history.filter(
    (item) =>
      item.risk === "HIGH" || item.risk === "MEDIUM"
  ).length;

  // ========================================
  // 5. APPLICATION FUNCTIONS
  // ========================================

  function notify(text: string) {
    setNotification(text);

    window.setTimeout(
      () => setNotification(""),
      3500
    );
  }

  function navigate(id: Section) {
    setSection(id);
    setMobileMenu(false);
  }

  function loadScenario(index: number) {
    const scenario = scenarios[index];

    if (!scenario) return;

    setAmount(scenario.amount);
    setRecipient(scenario.recipient);
    setPurpose(scenario.purpose);
    setMessage(scenario.message);

    setAssessment(null);
    setAiResult(null);
    setLookupStatus("");
    setLookupName("");

    navigate("payment");

    notify(
      "Sample scenario loaded. Review its details before assessment."
    );
  }

  // ========================================
  // 6. SIMULATED RECIPIENT LOOKUP
  // ========================================

  function performSimulatedLookup() {
    if (!/^\d{10}$/.test(account)) {
      setLookupStatus(
        "Enter a valid 10-digit account number for this simulation."
      );

      setLookupName("");
      return;
    }

    setAccountLookup(true);
    setLookupStatus("Running simulated name enquiry...");
    setLookupName("");

    window.setTimeout(() => {
      setAccountLookup(false);

      setLookupStatus(
        "SIMULATION ONLY — no bank or NIBSS service was contacted."
      );

      setLookupName("Sample Recipient (Simulated)");

      notify(
        "Simulated result returned. This is not real account verification."
      );
    }, 900);
  }

  // ========================================
  // 7. AI + RULES ASSESSMENT
  // ========================================

  async function runAssessment() {
    if (!message.trim()) {
      notify(
        "Enter a payment message before starting the assessment."
      );
      return;
    }

    const local = assessRules(message, purpose);

    const record: Assessment = {
      id: `TR-${Date.now().toString().slice(-8)}`,
      date: new Date().toLocaleString(),
      amount: money(amount),
      recipient: recipient || "Not provided",
      purpose,
      risk: local.risk,
      explanation: local.explanation,
      signals: local.signals,
      source: "Local rules"
    };

    setAssessment(record);
    setAiResult(null);
    setAiError("");

    setHistory((previous) =>
      [record, ...previous].slice(0, 30)
    );

    setAiLoading(true);

    try {
      const response = await fetch(
        `${API_BASE}/api/v1/analyze-message`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message:
              `${message}\nPayment purpose: ${purpose}`
          })
        }
      );

      if (!response.ok) {
        throw new Error(
          `AI service returned HTTP ${response.status}`
        );
      }

      const data: unknown = await response.json();

      if (
        typeof data !== "object" ||
        data === null ||
        Array.isArray(data)
      ) {
        throw new Error("AI service returned an invalid response.");
      }

      setAiResult(data as Record<string, unknown>);

      setHistory((previous) =>
        previous.map((item) =>
          item.id === record.id
            ? { ...item, source: "AI + local rules" }
            : item
        )
      );
    } catch (error) {
      setAiError(
        error instanceof Error
          ? error.message
          : "AI service is currently unavailable."
      );
    } finally {
      setAiLoading(false);
    }
  }

  // ========================================
  // 8. VOICE INPUT
  // ========================================

  function startVoiceInput() {
    type SpeechRecognitionInstance = {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      onresult: ((event: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
    };

    type SpeechWindow = Window & {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };

    const speechWindow = window as SpeechWindow;

    const Recognition =
      speechWindow.SpeechRecognition ||
      speechWindow.webkitSpeechRecognition;

    if (!Recognition) {
      setVoiceStatus(
        "Speech recognition is not supported in this browser. Please type your request."
      );
      return;
    }

    const recognition = new Recognition();

    recognition.lang =
      language === "HA" ? "ha-NG" : "en-NG";

    recognition.continuous = false;
    recognition.interimResults = false;

    setVoiceStatus("Listening... Speak your payment request.");

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join(" ");

      setMessage((previous) =>
        previous
          ? `${previous} ${transcript}`
          : transcript
      );

      setVoiceStatus(
        "Transcript received. Check the amount and account details carefully."
      );
    };

    recognition.onerror = () => {
      setVoiceStatus(
        "Voice input failed. You can type your request instead."
      );
    };

    recognition.onend = () => {
      setVoiceStatus((previous) =>
        previous.startsWith("Listening")
          ? "Voice session ended."
          : previous
      );
    };

    try {
      recognition.start();
    } catch {
      setVoiceStatus(
        "Unable to start microphone. Check browser permissions."
      );
    }
  }

  // ========================================
  // 9. RESEARCH EXPERIMENT
  // ========================================

  function runResearch() {
    const results = scenarios.map((scenario) => {
      const result = assessRules(
        scenario.message,
        scenario.purpose
      );

      return {
        title: scenario.title,
        risk: result.risk,
        signals: result.signals.length
      };
    });

    setResearchResults(results);
    setResearchRuns((value) => value + 1);

    notify(
      "Controlled scenarios assessed using local rules."
    );
  }

  // ========================================
  // 10. AUDIT AND CLIPBOARD HELPERS
  // ========================================

  function copyAssessment() {
    if (!assessment) return;

    const text = [
      `TRUSTRAIL assessment: ${assessment.id}`,
      `Risk: ${assessment.risk}`,
      `Amount: ${assessment.amount}`,
      `Recipient: ${assessment.recipient}`,
      `Purpose: ${assessment.purpose}`,
      `Explanation: ${assessment.explanation}`,
      `Signals: ${assessment.signals.join("; ") || "None detected"}`,
      "This is a risk assessment, not a guarantee of safety."
    ].join("\n");

    if (!navigator.clipboard?.writeText) {
      notify("Clipboard access is unavailable in this browser.");
      return;
    }

    void navigator.clipboard.writeText(text)
      .then(() => notify("Assessment summary copied."))
      .catch(() => notify("Could not copy the assessment."));
  }

  const filteredHistory = history.filter((item) =>
    `${item.recipient} ${item.id} ${item.risk}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const isHausa = language === "HA";

  // PART 2 CONTINUES HERE:
  return (
  
