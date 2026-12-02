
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

  const aiAnalysis =
    aiResult &&
    typeof aiResult.analysis === "object" &&
    aiResult.analysis !== null
      ? (aiResult.analysis as Record<string, unknown>)
      : null;

  const aiWarningSigns =
    aiAnalysis && Array.isArray(aiAnalysis.warning_signs)
      ? (aiAnalysis.warning_signs as unknown[]).map(String)
      : [];

  return (
    <div className="app-shell">

      {/* SIDEBAR */}
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <ShieldCheck size={27} />
          </div>
          <div>
            <h2>TRUSTRAIL <span>AI</span></h2>
            <small>PAYMENT TRUST INTELLIGENCE</small>
          </div>
          <button
            className="icon-button mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nav-item ${section === item.id ? "active" : ""}`}
                onClick={() => navigate(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {section === item.id && (
                  <ChevronRight size={16} className="nav-arrow" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="security-status">
            <div className="status-indicator">
              <span className="status-dot" />
              PROTOTYPE ONLINE
            </div>
            <p>Research environment</p>
            <small>Banking integrations are not connected.</small>
          </div>

          <div className="sidebar-credit">
            <Shield size={15} />
            <span>BUILT BY ABSADIK TECH</span>
          </div>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="workspace">

        {/* TOP BAR */}
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu-button"
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>

            <div>
              <div className="breadcrumb">
                ABSADIK TECH <ChevronRight size={13} /> TRUSTRAIL AI
              </div>
              <h1>
                {navigation.find((item) => item.id === section)?.label}
              </h1>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="system-online">
              <span className="status-dot" />
              SYSTEM ONLINE
            </div>

            <button
              className={`language-button ${language === "HA" ? "selected" : ""}`}
              onClick={() => setLanguage(isHausa ? "EN" : "HA")}
              title="Switch interface language"
            >
              <Globe2 size={16} />
              {language}
            </button>

            <button
              className="icon-button notification-button"
              onClick={() => notify("You are viewing the research prototype.")}
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>

            <div className="profile-avatar">A</div>
          </div>
        </header>

        {/* CONTENT */}
        <main className="main-content">

          {/* COMMAND CENTRE */}
          {section === "overview" && (
            <>
              <section className="welcome-banner">
                <div className="welcome-copy">
                  <div className="eyebrow">
                    <Sparkles size={15} />
                    INTELLIGENT PAYMENT SECURITY
                  </div>

                  <h2>
                    Trust every signal.<br />
                    <span>Question every risk.</span>
                  </h2>

                  <p>
                    A policy-governed intelligence framework designed
                    to help people assess payment requests, identify
                    suspicious patterns and make more informed decisions.
                  </p>

                  <div className="welcome-actions">
                    <button
                      className="primary-button"
                      onClick={() => navigate("payment")}
                    >
                      <ShieldCheck size={17} />
                      Start payment assessment
                    </button>

                    <button
                      className="secondary-button"
                      onClick={() => navigate("research")}
                    >
                      <FlaskConical size={17} />
                      Explore research lab
                    </button>
                  </div>
                </div>

                <div className="hero-graphic">
                  <div className="hero-orbit orbit-one" />
                  <div className="hero-orbit orbit-two" />
                  <div className="hero-shield">
                    <ShieldCheck size={76} strokeWidth={1.3} />
                  </div>
                  <div className="hero-chip chip-one">
                    <BrainCircuit size={17} /> AI
                  </div>
                  <div className="hero-chip chip-two">
                    <Fingerprint size={17} /> TRUST
                  </div>
                  <div className="hero-chip chip-three">
                    <LockKeyhole size={17} /> POLICY
                  </div>
                </div>
              </section>

              <section className="metric-grid">
                <div className="metric-card">
                  <div className="metric-icon teal">
                    <Activity size={21} />
                  </div>
                  <div className="metric-label">ASSESSMENTS</div>
                  <div className="metric-value">{history.length}</div>
                  <div className="metric-foot">
                    In this browser session
                  </div>
                </div>

                <div className="metric-card">
                  <div className="metric-icon orange">
                    <AlertTriangle size={21} />
                  </div>
                  <div className="metric-label">WARNINGS IDENTIFIED</div>
                  <div className="metric-value">{warningCount}</div>
                  <div className="metric-foot">
                    Medium and high local-rule findings
                  </div>
                </div>

                <div className="metric-card">
                  <div className="metric-icon blue">
                    <BrainCircuit size={21} />
                  </div>
                  <div className="metric-label">AI SERVICE</div>
                  <div className="metric-value metric-text">CONNECTED*</div>
                  <div className="metric-foot">
                    Connection checked when an assessment runs
                  </div>
                </div>

                <div className="metric-card">
                  <div className="metric-icon purple">
                    <FlaskConical size={21} />
                  </div>
                  <div className="metric-label">RESEARCH RUNS</div>
                  <div className="metric-value">{researchRuns}</div>
                  <div className="metric-foot">
                    Controlled local-rule experiments
                  </div>
                </div>
              </section>

              <section className="content-grid">
                <div className="panel chart-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Research activity overview</h3>
                      <p>Illustrative sample data, not live transaction data</p>
                    </div>
                    <span className="panel-tag">SAMPLE DATA</span>
                  </div>

                  <div className="chart-legend">
                    <span><i className="legend-teal" /> Assessments</span>
                    <span><i className="legend-orange" /> Warnings</span>
                  </div>

                  <div className="chart-area">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="assessmentGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#20c9b0" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#20c9b0" stopOpacity={0} />
                          </linearGradient>
                        </defs>

                        <CartesianGrid strokeDasharray="3 3" stroke="#203747" />
                        <XAxis dataKey="day" stroke="#8da1af" />
                        <YAxis stroke="#8da1af" />
                        <Tooltip
                          contentStyle={{
                            background: "#102432",
                            border: "1px solid #294252",
                            borderRadius: "10px",
                            color: "#ffffff"
                          }}
                        />

                        <Area
                          type="monotone"
                          dataKey="assessments"
                          stroke="#20c9b0"
                          fill="url(#assessmentGradient)"
                          strokeWidth={2}
                        />

                        <Area
                          type="monotone"
                          dataKey="warnings"
                          stroke="#f0a45d"
                          fill="none"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="panel architecture-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Intelligence architecture</h3>
                      <p>Four coordinated assessment layers</p>
                    </div>
                    <Network size={19} />
                  </div>

                  <div className="architecture-list">
                    <div className="architecture-step">
                      <span className="architecture-number">01</span>
                      <div>
                        <strong>Payment context</strong>
                        <small>Intent, purpose and message</small>
                      </div>
                      <CheckCircle2 size={17} />
                    </div>

                    <div className="architecture-step">
                      <span className="architecture-number">02</span>
                      <div>
                        <strong>AI intelligence</strong>
                        <small>Language and social-engineering signals</small>
                      </div>
                      <BrainCircuit size={17} />
                    </div>

                    <div className="architecture-step">
                      <span className="architecture-number">03</span>
                      <div>
                        <strong>Independent rules</strong>
                        <small>Deterministic security checks</small>
                      </div>
                      <ShieldCheck size={17} />
                    </div>

                    <div className="architecture-step">
                      <span className="architecture-number">04</span>
                      <div>
                        <strong>Policy governance</strong>
                        <small>Evidence, limitations and decisions</small>
                      </div>
                      <LockKeyhole size={17} />
                    </div>
                  </div>
                </div>
              </section>

              <section className="panel scenarios-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Explore controlled scenarios</h3>
                    <p>Load an example into the payment assessment workspace</p>
                  </div>
                  <Zap size={19} />
                </div>

                <div className="scenario-grid">
                  {scenarios.map((scenario, index) => (
                    <button
                      className="scenario-card"
                      key={scenario.title}
                      onClick={() => loadScenario(index)}
                    >
                      <span className="scenario-index">
                        CASE 0{index + 1}
                      </span>
                      <strong>{scenario.title}</strong>
                      <small>{scenario.purpose}</small>
                      <span className="scenario-open">
                        Open case <ChevronRight size={15} />
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* PAYMENT PROTECTION */}
          {section === "payment" && (
            <>
              <section className="page-intro">
                <div className="eyebrow">
                  <ShieldCheck size={15} />
                  PAYMENT TRUST ASSESSMENT
                </div>
                <h2>Understand the payment before you proceed.</h2>
                <p>
                  Review recipient information, payment purpose and
                  communication signals before making your own decision.
                </p>
              </section>

              <div className="notice-banner">
                <AlertTriangle size={19} />
                <div>
                  <strong>Research prototype — no money is transferred.</strong>
                  <p>
                    Account-name lookup below is simulated. No bank,
                    NIBSS or payment network is contacted.
                  </p>
                </div>
              </div>

              <section className="payment-layout">
                <div className="panel payment-form-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Payment request details</h3>
                      <p>Provide the information you want assessed</p>
                    </div>
                    <Wallet size={20} />
                  </div>

                  <div className="form-section-label">
                    <span>01</span> PAYMENT INFORMATION
                  </div>

                  <label className="field-label" htmlFor="payment-amount">
                    Payment amount
                  </label>

                  <div className="amount-input-wrap">
                    <span>₦</span>
                    <input
                      id="payment-amount"
                      type="number"
                      min="0"
                      value={amount}
                      onChange={(event) => setAmount(event.target.value)}
                      placeholder="50000"
                    />
                  </div>

                  <label className="field-label" htmlFor="payment-purpose">
                    Payment purpose
                  </label>

                  <input
                    id="payment-purpose"
                    className="text-input"
                    value={purpose}
                    onChange={(event) => setPurpose(event.target.value)}
                    placeholder="What are you paying for?"
                  />

                  <div className="form-section-label">
                    <span>02</span> RECIPIENT INFORMATION
                  </div>

                  <label className="field-label" htmlFor="recipient-name">
                    Intended recipient name
                  </label>

                  <input
                    id="recipient-name"
                    className="text-input"
                    value={recipient}
                    onChange={(event) => setRecipient(event.target.value)}
                    placeholder="Enter recipient's name"
                  />

                  <label className="field-label" htmlFor="bank-name">
                    Bank or financial institution
                  </label>

                  <select
                    id="bank-name"
                    className="text-input"
                    value={bank}
                    onChange={(event) => setBank(event.target.value)}
                  >
                    <option>Access Bank</option>
                    <option>First Bank</option>
                    <option>GTBank</option>
                    <option>Zenith Bank</option>
                    <option>UBA</option>
                    <option>United Bank for Africa</option>
                    <option>OPay</option>
                    <option>Moniepoint</option>
                    <option>PalmPay</option>
                    <option>Other / Not specified</option>
                  </select>

                  <label className="field-label" htmlFor="account-number">
                    Account number
                  </label>

                  <input
                    id="account-number"
                    className="text-input"
                    inputMode="numeric"
                    maxLength={10}
                    value={account}
                    onChange={(event) =>
                      setAccount(event.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="10-digit account number"
                  />

                  <button
                    className="secondary-button full-button"
                    onClick={performSimulatedLookup}
                    disabled={accountLookup}
                  >
                    <Fingerprint size={17} />
                    {accountLookup ? "Checking..." : "Simulate account-name enquiry"}
                  </button>

                  {lookupStatus && (
                    <div className="lookup-result">
                      <AlertTriangle size={17} />
                      <div>
                        <strong>{lookupStatus}</strong>
                        {lookupName && <p>{lookupName}</p>}
                      </div>
                    </div>
                  )}

                  <div className="form-section-label">
                    <span>03</span> PAYMENT COMMUNICATION
                  </div>

                  <label className="field-label" htmlFor="payment-message">
                    Message, instruction or payment request
                  </label>

                  <textarea
                    id="payment-message"
                    className="message-input"
                    rows={6}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Paste the payment request or describe what the person told you..."
                  />

                  <div className="voice-controls">
                    <button
                      className="secondary-button"
                      onClick={startVoiceInput}
                    >
                      <Mic size={17} />
                      Record voice
                    </button>

                    <span>
                      <AudioLines size={15} />
                      {voiceStatus || "English / Hausa browser support varies"}
                    </span>
                  </div>

                  <div className="privacy-note">
                    <LockKeyhole size={16} />
                    Do not paste passwords, PINs, OTPs or other private credentials.
                  </div>

                  <button
                    className="primary-button full-button assess-button"
                    onClick={runAssessment}
                    disabled={aiLoading}
                  >
                    <Sparkles size={17} />
                    {aiLoading ? "Assessing..." : "Assess Payment"}
                  </button>
                </div>

                <aside className="panel result-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Assessment result</h3>
                      <p>Risk guidance for this payment request</p>
                    </div>
                    <ShieldCheck size={20} />
                  </div>

                  {!assessment ? (
                    <div className="result-empty">
                      <FileSearch size={34} />
                      <strong>No assessment yet</strong>
                      <p>
                        Fill in the payment details, then select
                        Assess Payment to see the result here.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="result-summary">
                        <span className={`risk-pill ${riskClass(assessment.risk)}`}>
                          {assessment.risk} RISK
                        </span>
                        <h3>{assessment.id}</h3>
                        <p>{assessment.explanation}</p>
                      </div>

                      <div className="result-list">
                        {assessment.signals.length > 0 ? (
                          assessment.signals.map((signal) => (
                            <div className="result-item" key={signal}>
                              <AlertTriangle size={15} />
                              <span>{signal}</span>
                            </div>
                          ))
                        ) : (
                          <div className="result-item">
                            <CheckCircle2 size={15} />
                            <span>
                              No warning pattern covered by the local
                              rules was detected.
                            </span>
                          </div>
                        )}
                      </div>

                      {aiLoading && (
                        <div className="ai-response">
                          <h4>AI analysis</h4>
                          <p>Checking the message with the AI service...</p>
                        </div>
                      )}

                      {aiError && (
                        <div className="ai-response">
                          <h4>AI analysis unavailable</h4>
                          <p>
                            {aiError}. The local rules result above is
                            still valid.
                          </p>
                        </div>
                      )}

                      {aiAnalysis && (
                        <div className="ai-response">
                          <h4>
                            <BrainCircuit size={14} /> AI analysis
                            {typeof aiAnalysis.risk_level === "string"
                              ? ` · ${aiAnalysis.risk_level.toUpperCase()}`
                              : ""}
                          </h4>

                          {typeof aiAnalysis.explanation === "string" && (
                            <p>{aiAnalysis.explanation}</p>
                          )}

                          {aiWarningSigns.length > 0 && (
                            <div className="result-list">
                              {aiWarningSigns.map((sign) => (
                                <div className="result-item" key={sign}>
                                  <AlertTriangle size={15} />
                                  <span>{sign}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {typeof aiAnalysis.limitations === "string" &&
                            aiAnalysis.limitations && (
                              <p>
                                <small>{aiAnalysis.limitations}</small>
                              </p>
                            )}
                        </div>
                      )}

                      {aiAnalysis &&
                        typeof aiAnalysis.recommended_action === "string" &&
                        aiAnalysis.recommended_action && (
                          <div className="result-action">
                            <strong>Suggested next step: </strong>
                            {aiAnalysis.recommended_action}
                          </div>
                        )}

                      <button
                        className="secondary-button full-button"
                        onClick={copyAssessment}
                      >
                        <Copy size={16} />
                        Copy assessment
                      </button>

                      <div className="result-disclaimer">
                        This is a risk assessment, not a guarantee of
                        safety. Always verify the recipient independently.
                      </div>
                    </>
                  )}
                </aside>
              </section>
            </>
          )}

          {/* RESEARCH LAB */}
          {section === "research" && (
            <>
              <section className="page-intro">
                <div className="eyebrow">
                  <FlaskConical size={15} />
                  EXPERIMENTAL RESEARCH ENVIRONMENT
                </div>
                <h2>Measure intelligence. Validate the evidence.</h2>
                <p>
                  Explore controlled payment scenarios and compare
                  assessment approaches. This research environment
                  does not claim validated fraud-detection accuracy.
                </p>
              </section>

              <div className="notice-banner">
                <CircleHelp size={19} />
                <div>
                  <strong>Experimental results are not benchmark results.</strong>
                  <p>
                    The current experiment runs the local deterministic
                    rules engine. AI-only and hybrid benchmark comparisons
                    still require a labelled evaluation dataset.
                  </p>
                </div>
              </div>

              <section className="metric-grid">
                <div className="metric-card">
                  <div className="metric-icon teal">
                    <FlaskConical size={21} />
                  </div>
                  <div className="metric-label">EXPERIMENT RUNS</div>
                  <div className="metric-value">{researchRuns}</div>
                  <div className="metric-foot">This browser session</div>
                </div>

                <div className="metric-card">
                  <div className="metric-icon blue">
                    <FileSearch size={21} />
                  </div>
                  <div className="metric-label">CONTROLLED CASES</div>
                  <div className="metric-value">{scenarios.length}</div>
                  <div className="metric-foot">Built-in sample scenarios</div>
                </div>

                <div className="metric-card">
                  <div className="metric-icon purple">
                    <Globe2 size={21} />
                  </div>
                  <div className="metric-label">LANGUAGE TARGET</div>
                  <div className="metric-value metric-text">EN / HA</div>
                  <div className="metric-foot">English and Hausa research goal</div>
                </div>

                <div className="metric-card">
                  <div className="metric-icon orange">
                    <Activity size={21} />
                  </div>
                  <div className="metric-label">VALIDATED ACCURACY</div>
                  <div className="metric-value metric-text">NOT MEASURED</div>
                  <div className="metric-foot">No validated benchmark yet</div>
                </div>
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Research experiment controller</h3>
                    <p>Run the built-in cases against the local rules engine</p>
                  </div>
                  <FlaskConical size={21} />
                </div>

                <div className="experiment-intro">
                  <div>
                    <span className="experiment-label">EXPERIMENT</span>
                    <h4>Initial payment-risk scenario evaluation</h4>
                    <p>
                      Four controlled examples cover urgency pressure,
                      credential requests, ordinary purchases and changed
                      supplier account details.
                    </p>
                  </div>

                  <button
                    className="primary-button"
                    onClick={runResearch}
                  >
                    <Play size={17} />
                    Run experiment
                  </button>
                </div>

                <div className="scenario-table">
                  <div className="scenario-table-head">
                    <span>TEST CASE</span>
                    <span>PAYMENT CONTEXT</span>
                    <span>STATUS</span>
                  </div>

                  {scenarios.map((scenario, index) => (
                    <div className="scenario-table-row" key={scenario.title}>
                      <strong>CASE 0{index + 1}</strong>
                      <span>{scenario.title}</span>
                      <span className="panel-tag">READY</span>
                    </div>
                  ))}
                </div>
              </section>

              {researchResults.length > 0 && (
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Experiment output</h3>
                      <p>
                        Local rule findings from the most recent run
                      </p>
                    </div>
                    <span className="panel-tag">RUN {researchRuns}</span>
                  </div>

                  <div className="research-results">
                    {researchResults.map((result, index) => (
                      <div className="research-result-row" key={result.title}>
                        <div className="research-case-number">
                          0{index + 1}
                        </div>

                        <div className="research-case-info">
                          <strong>{result.title}</strong>
                          <small>
                            {result.signals} warning signal(s) detected
                          </small>
                        </div>

                        <span className={`risk-pill ${riskClass(result.risk)}`}>
                          {result.risk}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="research-disclaimer">
                    These outcomes show what the current rules detect.
                    They do not establish precision, recall, F1 score,
                    false-positive rate or real-world fraud detection
                    performance.
                  </div>
                </section>
              )}

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Research evaluation framework</h3>
                    <p>Proposed comparison for future controlled studies</p>
                  </div>
                  <Activity size={20} />
                </div>

                <div className="comparison-grid">
                  <div className="comparison-card">
                    <span>MODEL 01</span>
                    <h4>AI only</h4>
                    <p>Evaluate language and contextual interpretation.</p>
                  </div>

                  <div className="comparison-card">
                    <span>MODEL 02</span>
                    <h4>Rules only</h4>
                    <p>Evaluate transparent deterministic warning patterns.</p>
                  </div>

                  <div className="comparison-card">
                    <span>MODEL 03</span>
                    <h4>AI + rules</h4>
                    <p>Evaluate combined evidence and disagreement handling.</p>
                  </div>

                  <div className="comparison-card">
                    <span>MODEL 04</span>
                    <h4>Policy-governed hybrid</h4>
                    <p>Evaluate AI, rules, behavioural context and policy controls.</p>
                  </div>
                </div>

                <div className="metrics-framework">
                  <strong>Metrics required for a proper research study</strong>
                  <div className="metrics-tags">
                    <span>Precision</span>
                    <span>Recall</span>
                    <span>F1 score</span>
                    <span>False-positive rate</span>
                    <span>Missed-threat rate</span>
                    <span>Hausa / English performance</span>
                    <span>Adversarial robustness</span>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* AUDIT CENTRE */}
          {section === "audit" && (
            <>
              <section className="page-intro">
                <div className="eyebrow">
                  <FileSearch size={15} />
                  ASSESSMENT RECORDS
                </div>
                <h2>Review the evidence behind each assessment.</h2>
                <p>
                  Search the current session's assessment history
                  and inspect recorded risk findings.
                </p>
              </section>

              <section className="metric-grid">
                <div className="metric-card">
                  <div className="metric-icon teal">
                    <FileSearch size={21} />
                  </div>
                  <div className="metric-label">TOTAL RECORDS</div>
                  <div className="metric-value">{history.length}</div>
                  <div className="metric-foot">Current browser session</div>
                </div>

                <div className="metric-card">
                  <div className="metric-icon orange">
                    <AlertTriangle size={21} />
                  </div>
                  <div className="metric-label">WARNINGS</div>
                  <div className="metric-value">{warningCount}</div>
                  <div className="metric-foot">Medium and high rule findings</div>
                </div>

                <div className="metric-card">
                  <div className="metric-icon blue">
                    <Search size={21} />
                  </div>
                  <div className="metric-label">SEARCH RESULTS</div>
                  <div className="metric-value">{filteredHistory.length}</div>
                  <div className="metric-foot">Matching records</div>
                </div>
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Assessment history</h3>
                    <p>Records created during this browser session</p>
                  </div>
                  <Settings size={20} />
                </div>

                <div className="audit-toolbar">
                  <div className="search-box">
                    <Search size={17} />
                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search recipient, reference or risk..."
                    />
                  </div>

                  <button
                    className="secondary-button"
                    onClick={() => {
                      setHistory([]);
                      setSearch("");
                      notify("Session assessment history cleared.");
                    }}
                    disabled={history.length === 0}
                  >
                    <RefreshCw size={16} />
                    Clear history
                  </button>
                </div>

                {filteredHistory.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">
                      <FileSearch size={29} />
                    </div>
                    <strong>No assessment records found</strong>
                    <p>
                      Run a payment assessment to create a record.
                      Records are currently kept only in browser memory.
                    </p>
                    <button
                      className="primary-button"
                      onClick={() => navigate("payment")}
                    >
                      Start an assessment
                    </button>
                  </div>
                ) : (
                  <div className="audit-list">
                    {filteredHistory.map((item) => (
                      <div className="audit-record" key={item.id}>
                        <div className="audit-record-icon">
                          <ShieldCheck size={19} />
                        </div>

                        <div className="audit-record-main">
                          <strong>{item.recipient}</strong>
                          <small>{item.id} · {item.date}</small>
                          <p>
                            {item.amount} · {item.purpose}
                          </p>
                          <span className="audit-source">
                            SOURCE: {item.source}
                          </span>
                        </div>

                        <div className="audit-record-side">
                          <span className={`risk-pill ${riskClass(item.risk)}`}>
                            {item.risk}
                          </span>
                          <small>
                            {item.signals.length} signal(s)
                          </small>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <div className="notice-banner">
                <LockKeyhole size={19} />
                <div>
                  <strong>Audit storage limitation</strong>
                  <p>
                    These records are temporary browser-session records.
                    They are not a permanent audit log, tamper-proof
                    record or institutional compliance archive.
                  </p>
                </div>
              </div>
            </>
          )}

        </main>

        {/* FOOTER */}
        <footer className="app-footer">
          <div>
            <ShieldCheck size={15} />
            <span>TRUSTRAIL AI</span>
            <span className="footer-divider">·</span>
            <span>ABSADIK TECH</span>
          </div>

          <span>
            Research prototype · Not a payment execution system
          </span>

          <span>Version 1.0.0</span>
        </footer>
      </div>

      {/* NOTIFICATION */}
      {notification && (
        <div className="toast-notification" role="status">
          <CheckCircle2 size={18} />
          <span>{notification}</span>
          <button
            onClick={() => setNotification("")}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}

    </div>
  );
}

export default App;
              
