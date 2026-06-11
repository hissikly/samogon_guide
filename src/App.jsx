import React, { useState, useRef, useEffect } from "react";
import {
  FlameKindling, ShieldAlert, FlaskConical, Thermometer, Droplets,
  Calculator, MessageCircleQuestion, Send, Loader2, TriangleAlert,
  ChevronRight, BookOpenText, Wrench, ListOrdered, Beaker, X,
} from "lucide-react";

/* ============================================================
   ОБРАЗОВАТЕЛЬНЫЙ ГАЙД ПО ДОМАШНЕЙ ДИСТИЛЛЯЦИИ (18+)
   Один файл · React + hooks · Tailwind core · без браузерного
   хранилища — всё состояние живёт в useState.
   ============================================================ */

// ---------- Палитра (для SVG и инлайн-акцентов) ----------
const C = {
  bg: "#1b1410",        // тёмный уголь с тёплым подтоном
  panel: "#241a13",
  panelUp: "#2d2118",
  line: "#3d2d1f",
  copper: "#c97f4a",    // медь
  copperHi: "#e8a45c",  // полированная медь / янтарь
  amber: "#f0b765",
  text: "#ece1d0",
  dim: "#a89378",
  danger: "#e06c55",
  steam: "#f3c98b",
  cool: "#7fb3c8",
};

// ---------- Контент: теория ----------
const THEORY = [
  {
    icon: FlaskConical,
    title: "Что такое дистилляция",
    body: "Дистилляция — это разделение жидкой смеси за счёт разницы температур кипения её компонентов. Этиловый спирт кипит при ~78,4 °C, вода — при 100 °C. Нагревая брагу, мы испаряем преимущественно спиртосодержащие пары, а затем конденсируем их обратно в жидкость. Это та же физика, что в нефтепереработке и парфюмерии — просто в масштабе кухни.",
  },
  {
    icon: Beaker,
    title: "Спирт и его спутники",
    body: "Брага — продукт брожения дрожжей — содержит не только этанол, но и десятки сопутствующих веществ: метанол, ацетон, альдегиды, сивушные масла (изоамилол и др.). У каждого своя температура кипения, и именно это позволяет их разделять при дробной перегонке.",
  },
  {
    icon: ListOrdered,
    title: "«Головы», «тело», «хвосты»",
    body: "Фракции выходят в порядке температур кипения. «Головы» — первые ~8–12% от абсолютного спирта: ацетон, альдегиды, метанол. Они токсичны и в напиток не идут никогда — только на технические нужды. «Тело» — питьевая фракция, преимущественно этанол. «Хвосты» — сивушные масла с тяжёлым запахом; их отсекают, когда крепость в струе падает примерно до 40%.",
  },
  {
    icon: TriangleAlert,
    title: "Почему метанол — это серьёзно",
    body: "Метанол по вкусу и запаху почти неотличим от этанола, но его метаболиты (формальдегид и муравьиная кислота) поражают зрительный нерв и ЦНС. Доза в 5–10 мл может вызвать слепоту, 30+ мл — летальна. Поэтому отбор и утилизация «голов» — не ритуал, а главное правило безопасности. Сомневаешься во фракции — выливай.",
  },
];

// ---------- Контент: оборудование ----------
const EQUIPMENT = [
  {
    id: "kub",
    name: "Перегонный куб",
    short: "Бак, где нагревается брага",
    full: "Герметичная ёмкость из нержавеющей стали или меди, в которой нагревается брага или спирт-сырец. Объём подбирают так, чтобы заполнение было не более 70–75% — иначе пена попадёт в царгу. Обязателен предохранительный клапан от избыточного давления.",
  },
  {
    id: "tsarga",
    name: "Царга",
    short: "Вертикальная труба укрепления",
    full: "Вертикальная труба между кубом и дефлегматором. Внутри пар частично конденсируется и стекает обратно (флегма), многократно обмениваясь теплом с восходящим паром. Чем выше царга и чем больше насадки (СПН, кольца Рашига), тем чище разделение фракций.",
  },
  {
    id: "deflegmator",
    name: "Дефлегматор",
    short: "Управляет возвратом флегмы",
    full: "Небольшой холодильник в верхней части колонны. Охлаждая часть пара, он возвращает конденсат (флегму) вниз по царге, а самые летучие пары пропускает дальше. Регулируя подачу воды в дефлегматор, управляют крепостью и чистотой отбора.",
  },
  {
    id: "thermometer",
    name: "Термометр",
    short: "Контроль температуры пара",
    full: "Ставится в паровой зоне (верх колонны) и/или в кубе. Температура пара — главный навигатор по фракциям: ~78 °C — идёт этанол, рост к 85–90 °C и выше — пошли «хвосты». Без термометра дробная перегонка превращается в гадание.",
  },
  {
    id: "cooler",
    name: "Холодильник",
    short: "Конденсирует пар в жидкость",
    full: "Прямоточный или змеевиковый теплообменник: пар идёт по внутренней трубке, навстречу ему — холодная вода по рубашке. На выходе продукт должен быть прохладным; тёплая струя — признак нехватки охлаждения и потерь спирта с паром.",
  },
  {
    id: "receiver",
    name: "Приёмная ёмкость",
    short: "Сюда стекает дистиллят",
    full: "Стеклянная или нержавеющая тара для сбора продукта. При дробной перегонке используют несколько небольших ёмкостей, чтобы отбирать фракции порциями и потом честно их разделить. Пластик не используют — спирт вытягивает из него примеси.",
  },
];

// ---------- Контент: процесс ----------
const STEPS = [
  {
    n: "I",
    title: "Брага",
    time: "5–14 дней",
    body: "Сахар (или зерно/фрукты), вода и дрожжи. Классическая пропорция сахарной браги: 1 кг сахара · 4 л воды · 20 г сухих дрожжей. Гидрозатвор обязателен. Брожение при 22–28 °C; готовность — горький вкус без сладости, осветление, тишина в гидрозатворе.",
  },
  {
    n: "II",
    title: "Первая перегонка",
    time: "2–4 часа",
    body: "Быстрая перегонка «досуха» без деления на фракции — цель получить спирт-сырец и отделить спирт от дрожжевой массы. Гоним, пока крепость в струе не упадёт до 5–10%. Сырец никогда не пьют: все примеси ещё внутри.",
  },
  {
    n: "III",
    title: "Дробная перегонка",
    time: "4–8 часов",
    body: "Сырец разбавляют до 20–30% и перегоняют медленно. Отбираем «головы» (≈10% от абсолютного спирта, покапельно) — в утиль. Затем «тело» — до падения крепости в струе до ~40% и/или роста температуры пара к 92–94 °C. Остаток — «хвосты», их можно копить и перегонять отдельно, но не пить.",
  },
  {
    n: "IV",
    title: "Разбавление",
    time: "30 минут",
    body: "Тело обычно выходит крепостью 80–93% — его доводят водой до питьевых 40–45%. Важно: лить спирт в воду, а не наоборот, использовать мягкую (бутилированную/фильтрованную) воду. Расчёт — в калькуляторе ниже.",
  },
  {
    n: "V",
    title: "Отдых",
    time: "7+ дней",
    body: "После разбавления напиток «женится» — идут реакции гидратации, вкус выравнивается. Минимум неделя в стекле в тёмном месте при стабильной температуре. Дальше — по желанию: углевание, выдержка на щепе, настаивание.",
  },
];

// ---------- Навигация ----------
const NAV = [
  { id: "law", label: "18+ и закон" },
  { id: "theory", label: "Теория" },
  { id: "apparatus", label: "Аппарат" },
  { id: "process", label: "Процесс" },
  { id: "calc", label: "Калькулятор" },
  { id: "ai", label: "AI-помощник" },
];

/* ============================================================
   SVG-СХЕМА АППАРАТА
   ============================================================ */
function ApparatusScheme({ active, setActive }) {
  const sel = (id) => active === id;
  const partStroke = (id) => (sel(id) ? C.copperHi : C.copper);
  const partFill = (id) => (sel(id) ? "rgba(232,164,92,0.16)" : "rgba(201,127,74,0.07)");
  const glow = (id) => (sel(id) ? { filter: "drop-shadow(0 0 6px rgba(232,164,92,0.6))" } : {});

  const Part = ({ id, children }) => (
    <g
      style={{ cursor: "pointer", ...glow(id) }}
      onClick={() => setActive(sel(id) ? null : id)}
      onMouseEnter={() => setActive(id)}
      role="button"
      aria-label={EQUIPMENT.find((e) => e.id === id)?.name}
    >
      {children}
    </g>
  );

  return (
    <svg
      viewBox="0 0 640 460"
      className="w-full h-auto select-none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Схема самогонного аппарата"
    >
      <defs>
        <marker id="arrowSteam" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill={C.steam} />
        </marker>
        <marker id="arrowCool" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill={C.cool} />
        </marker>
      </defs>

      {/* ---- плита / горелка ---- */}
      <rect x="80" y="408" width="180" height="14" rx="4" fill={C.line} />
      <g className="flame">
        <path d="M150 408 q5 -16 10 0 q5 -16 10 0 q5 -16 10 0" stroke={C.danger} strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>

      {/* ---- ПЕРЕГОННЫЙ КУБ ---- */}
      <Part id="kub">
        <rect x="90" y="280" width="160" height="128" rx="14" fill={partFill("kub")} stroke={partStroke("kub")} strokeWidth="3" />
        {/* брага */}
        <path d="M96 330 q20 -8 40 0 t40 0 t40 0 t34 0 v66 a12 12 0 0 1 -12 12 h-130 a12 12 0 0 1 -12 -12 z" fill="rgba(201,127,74,0.18)" />
        <text x="170" y="378" textAnchor="middle" fill={C.dim} fontSize="13" fontFamily="ui-monospace, monospace">брага</text>
        <text x="170" y="266" textAnchor="middle" fill={partStroke("kub")} fontSize="14" fontWeight="600">Перегонный куб</text>
      </Part>

      {/* ---- ЦАРГА ---- */}
      <Part id="tsarga">
        <rect x="150" y="120" width="40" height="160" rx="8" fill={partFill("tsarga")} stroke={partStroke("tsarga")} strokeWidth="3" />
        {/* насадка */}
        {[140, 162, 184, 206, 228, 250].map((y) => (
          <line key={y} x1="156" y1={y} x2="184" y2={y + 8} stroke={C.line} strokeWidth="2" />
        ))}
        <text x="142" y="205" textAnchor="end" fill={partStroke("tsarga")} fontSize="14" fontWeight="600">Царга</text>
      </Part>

      {/* ---- ДЕФЛЕГМАТОР ---- */}
      <Part id="deflegmator">
        <rect x="142" y="58" width="56" height="62" rx="10" fill={partFill("deflegmator")} stroke={partStroke("deflegmator")} strokeWidth="3" />
        <path d="M150 70 h40 M150 84 h40 M150 98 h40" stroke={C.cool} strokeWidth="2" opacity="0.7" />
        <text x="134" y="80" textAnchor="end" fill={partStroke("deflegmator")} fontSize="14" fontWeight="600">Дефлегматор</text>
        {/* вода дефлегматора */}
        <line x1="198" y1="112" x2="232" y2="112" stroke={C.cool} strokeWidth="2.5" markerEnd="url(#arrowCool)" opacity="0.8" />
        <line x1="232" y1="66" x2="198" y2="66" stroke={C.cool} strokeWidth="2.5" markerEnd="url(#arrowCool)" opacity="0.8" />
        <text x="238" y="116" fill={C.cool} fontSize="11" fontFamily="ui-monospace, monospace">вода →</text>
      </Part>

      {/* ---- ТЕРМОМЕТР ---- */}
      <Part id="thermometer">
        <line x1="170" y1="58" x2="170" y2="26" stroke={partStroke("thermometer")} strokeWidth="3" />
        <circle cx="170" cy="20" r="9" fill={partFill("thermometer")} stroke={partStroke("thermometer")} strokeWidth="3" />
        <circle cx="170" cy="20" r="3" fill={C.danger} />
        <text x="186" y="24" fill={partStroke("thermometer")} fontSize="14" fontWeight="600">Термометр · 78.4 °C</text>
      </Part>

      {/* ---- паропровод ---- */}
      <path d="M198 90 h150 q14 0 14 14 v36" fill="none" stroke={C.copper} strokeWidth="3" />

      {/* ---- ХОЛОДИЛЬНИК ---- */}
      <Part id="cooler">
        <rect x="336" y="140" width="52" height="150" rx="10" fill={partFill("cooler")} stroke={partStroke("cooler")} strokeWidth="3" />
        {/* змеевик */}
        <path d="M362 150 q-16 10 0 20 q16 10 0 20 q-16 10 0 20 q16 10 0 20 q-16 10 0 20 q16 10 0 20" fill="none" stroke={C.copper} strokeWidth="3" />
        <text x="398" y="200" fill={partStroke("cooler")} fontSize="14" fontWeight="600">Холодильник</text>
        {/* вода рубашки */}
        <line x1="318" y1="280" x2="334" y2="280" stroke={C.cool} strokeWidth="2.5" markerEnd="url(#arrowCool)" />
        <line x1="390" y1="150" x2="408" y2="150" stroke={C.cool} strokeWidth="2.5" markerEnd="url(#arrowCool)" />
        <text x="412" y="154" fill={C.cool} fontSize="11" fontFamily="ui-monospace, monospace">вода ↑</text>
        <text x="280" y="284" fill={C.cool} fontSize="11" fontFamily="ui-monospace, monospace">вода</text>
      </Part>

      {/* ---- слив конденсата ---- */}
      <path d="M362 290 v40 q0 12 12 12 h60" fill="none" stroke={C.copper} strokeWidth="3" />

      {/* ---- ПРИЁМНАЯ ЁМКОСТЬ ---- */}
      <Part id="receiver">
        <path d="M448 330 h70 l-8 76 a10 10 0 0 1 -10 9 h-34 a10 10 0 0 1 -10 -9 z" fill={partFill("receiver")} stroke={partStroke("receiver")} strokeWidth="3" />
        <path d="M455 372 h56 l-4 34 a8 8 0 0 1 -8 7 h-32 a8 8 0 0 1 -8 -7 z" fill="rgba(240,183,101,0.25)" />
        <text x="483" y="320" textAnchor="middle" fill={partStroke("receiver")} fontSize="14" fontWeight="600">Приёмная ёмкость</text>
      </Part>

      {/* ---- АНИМАЦИЯ: пар (вверх по царге и к холодильнику) ---- */}
      <path
        className="flow-steam"
        d="M170 330 V96 h178 q14 0 14 14 v40"
        fill="none" stroke={C.steam} strokeWidth="3.5"
        strokeDasharray="6 12" strokeLinecap="round"
        markerEnd="url(#arrowSteam)" opacity="0.9"
      />
      {/* ---- АНИМАЦИЯ: конденсат (вниз по змеевику в ёмкость) ---- */}
      <path
        className="flow-cond"
        d="M362 155 v135 v40 q0 12 12 12 h66 q14 0 14 14 v14"
        fill="none" stroke={C.amber} strokeWidth="3"
        strokeDasharray="3 9" strokeLinecap="round"
        markerEnd="url(#arrowSteam)" opacity="0.85"
      />
      {/* флегма: вниз внутри царги */}
      <path
        className="flow-reflux"
        d="M182 124 V272"
        fill="none" stroke={C.cool} strokeWidth="2"
        strokeDasharray="2 10" strokeLinecap="round" opacity="0.6"
      />

      {/* легенда потоков */}
      <g fontFamily="ui-monospace, monospace" fontSize="11">
        <line x1="448" y1="58" x2="478" y2="58" stroke={C.steam} strokeWidth="3" strokeDasharray="6 6" />
        <text x="484" y="62" fill={C.dim}>пар ↑</text>
        <line x1="448" y1="78" x2="478" y2="78" stroke={C.amber} strokeWidth="3" strokeDasharray="3 6" />
        <text x="484" y="82" fill={C.dim}>конденсат ↓</text>
        <line x1="448" y1="98" x2="478" y2="98" stroke={C.cool} strokeWidth="2" strokeDasharray="2 6" />
        <text x="484" y="102" fill={C.dim}>флегма / вода</text>
      </g>
    </svg>
  );
}

/* ============================================================
   КАЛЬКУЛЯТОР (формула Фертмана)
   ============================================================ */
function Field({ label, unit, value, onChange }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs uppercase tracking-widest" style={{ color: C.dim }}>{label}</span>
      <div className="flex items-center rounded-lg border px-3" style={{ borderColor: C.line, background: C.panelUp }}>
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent py-2.5 font-mono text-lg outline-none"
          style={{ color: C.text }}
        />
        <span className="font-mono text-sm" style={{ color: C.dim }}>{unit}</span>
      </div>
    </label>
  );
}

function DilutionCalc() {
  const [cur, setCur] = useState("92");
  const [vol, setVol] = useState("1000");
  const [target, setTarget] = useState("40");

  const c = parseFloat(cur.replace(",", "."));
  const v = parseFloat(vol.replace(",", "."));
  const t = parseFloat(target.replace(",", "."));

  let error = null;
  let water = null;
  if ([c, v, t].some((x) => Number.isNaN(x))) error = "Заполните все три поля числами.";
  else if (c <= 0 || c > 100 || t <= 0 || t > 100) error = "Крепость задаётся в процентах: от 0 до 100.";
  else if (v <= 0) error = "Объём должен быть больше нуля.";
  else if (t >= c) error = "Целевая крепость должна быть ниже текущей — водой спирт не укрепить.";
  else water = v * (c / t - 1); // Фертман: X = V·(C₁/C₂ − 1)

  const totalAfter = water != null ? v + water : null;

  return (
    <div className="rounded-2xl border p-5 sm:p-7" style={{ borderColor: C.line, background: C.panel }}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Текущая крепость" unit="% об." value={cur} onChange={setCur} />
        <Field label="Объём спирта" unit="мл" value={vol} onChange={setVol} />
        <Field label="Целевая крепость" unit="% об." value={target} onChange={setTarget} />
      </div>

      <div className="mt-6 rounded-xl border px-5 py-4" style={{ borderColor: error ? C.danger : C.copper, background: C.bg }}>
        {error ? (
          <p className="flex items-center gap-2 text-sm" style={{ color: C.danger }}>
            <TriangleAlert size={16} className="shrink-0" /> {error}
          </p>
        ) : (
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <div>
              <div className="text-xs uppercase tracking-widest" style={{ color: C.dim }}>добавить воды</div>
              <div className="font-mono text-3xl sm:text-4xl" style={{ color: C.copperHi }}>
                {Math.round(water)} <span className="text-lg" style={{ color: C.dim }}>мл</span>
              </div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-widest" style={{ color: C.dim }}>итоговый объём</div>
              <div className="font-mono text-xl" style={{ color: C.text }}>≈ {Math.round(totalAfter)} мл</div>
            </div>
          </div>
        )}
      </div>

      <p className="mt-4 text-sm leading-relaxed" style={{ color: C.dim }}>
        Формула Фертмана: <span className="font-mono" style={{ color: C.text }}>X = V · (C₁ / C₂ − 1)</span>,
        где X — вода (мл), V — объём спирта, C₁ и C₂ — текущая и целевая крепость. Формула не учитывает
        контракцию (сжатие смеси), поэтому реальная крепость выйдет на ~0,5–1% выше расчётной — финальную
        проверку делайте ареометром при 20 °C. Лейте <em>спирт в воду</em>, а не наоборот.
      </p>
    </div>
  );
}

/* ============================================================
   AI-ЧАТ
   ============================================================ */
const SYSTEM_PROMPT =
  "Ты эксперт по домашней дистилляции, отвечаешь на вопросы о процессе, безопасности и рецептах. Всегда подчёркивай безопасность и отделение метанола (голов). Отвечай на русском, по делу, без воды.";

function AiChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  const QUICK = [
    "Сколько «голов» отбирать с 5 л сырца 30%?",
    "Какая температура пара при отборе тела?",
    "Почему нельзя гнать брагу досуха при втором перегоне?",
  ];

  async function send(text) {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    setError(null);
    const nextHistory = [...messages, { role: "user", content }];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);
    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY}`
        },
        body: JSON.stringify({
          model: "google/gemma-4-31b-it:free",
          max_tokens: 1000,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...nextHistory.map(({ role, content }) => ({ role, content })),
          ],
        }),
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error.message || "API вернул ошибку");
      // OpenRouter отвечает в формате OpenAI: choices[0].message.content
      const reply = data.choices?.[0]?.message?.content ?? "";
      if (!reply) throw new Error("Пустой ответ модели");
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch (e) {
      setError(`Не удалось получить ответ: ${e.message}. Попробуйте ещё раз.`);
      setMessages((m) => m.slice(0, -1)); // откатываем неотвеченный вопрос
      setInput(content);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col rounded-2xl border overflow-hidden" style={{ borderColor: C.line, background: C.panel }}>
      <div className="flex items-center gap-2 border-b px-5 py-3" style={{ borderColor: C.line, background: C.panelUp }}>
        <MessageCircleQuestion size={18} style={{ color: C.copperHi }} />
        <span className="text-sm font-semibold" style={{ color: C.text }}>Мастер-винокур · AI</span>
        <span className="ml-auto font-mono text-xs" style={{ color: C.dim }}>google/gemma-2-9b-it</span>
      </div>

      <div ref={scrollRef} className="h-80 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 && !loading && (
          <div className="space-y-3">
            <p className="text-sm" style={{ color: C.dim }}>
              Задайте вопрос о процессе, безопасности или рецептах — или начните с готового:
            </p>
            <div className="flex flex-col items-start gap-2">
              {QUICK.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="rounded-full border px-3.5 py-1.5 text-left text-sm transition-colors hover:border-amber-500"
                  style={{ borderColor: C.line, color: C.text, background: C.panelUp }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className="max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed"
              style={
                m.role === "user"
                  ? { background: C.copper, color: "#1c120a", borderBottomRightRadius: 6 }
                  : { background: C.panelUp, color: C.text, border: `1px solid ${C.line}`, borderBottomLeftRadius: 6 }
              }
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-sm" style={{ color: C.dim }}>
            <Loader2 size={16} className="animate-spin" /> Винокур думает…
          </div>
        )}
        {error && (
          <p className="flex items-start gap-2 text-sm" style={{ color: C.danger }}>
            <TriangleAlert size={16} className="mt-0.5 shrink-0" /> {error}
          </p>
        )}
      </div>

      <div className="flex items-end gap-2 border-t px-4 py-3" style={{ borderColor: C.line, background: C.panelUp }}>
        <textarea
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder="Например: как понять, что головы закончились?"
          className="max-h-28 w-full resize-none rounded-xl border bg-transparent px-3.5 py-2.5 text-sm outline-none"
          style={{ borderColor: C.line, color: C.text }}
        />
        <button
          onClick={() => send()}
          disabled={loading || !input.trim()}
          aria-label="Отправить"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-opacity disabled:opacity-40"
          style={{ background: C.copper, color: "#1c120a" }}
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   ВОЗРАСТНОЙ ГЕЙТ
   ============================================================ */
function AgeGate({ onConfirm }) {
  const [denied, setDenied] = useState(false);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4" style={{ background: "rgba(12,8,5,0.92)", backdropFilter: "blur(6px)" }}>
      <div className="w-full max-w-md rounded-2xl border p-6 sm:p-8 text-center" style={{ borderColor: C.copper, background: C.panel }}>
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full border-2" style={{ borderColor: C.copperHi }}>
          <span className="font-mono text-xl font-bold" style={{ color: C.copperHi }}>18+</span>
        </div>
        <h2 className="font-serif text-2xl" style={{ color: C.text }}>Только для совершеннолетних</h2>
        <p className="mt-3 text-sm leading-relaxed" style={{ color: C.dim }}>
          Этот гайд — образовательный материал о химии и технологии дистилляции как хобби.
          Он предназначен исключительно для лиц старше 18 лет и предполагает использование
          только там, где домашняя дистилляция для личных нужд разрешена законом.
        </p>
        {denied ? (
          <p className="mt-5 rounded-xl border px-4 py-3 text-sm" style={{ borderColor: C.danger, color: C.danger }}>
            Доступ к материалу возможен только с 18 лет. Возвращайтесь, когда подрастёте.
          </p>
        ) : (
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              onClick={onConfirm}
              className="rounded-xl px-4 py-3 text-sm font-semibold transition-transform hover:scale-[1.02]"
              style={{ background: C.copper, color: "#1c120a" }}
            >
              Мне есть 18 лет
            </button>
            <button
              onClick={() => setDenied(true)}
              className="rounded-xl border px-4 py-3 text-sm transition-colors"
              style={{ borderColor: C.line, color: C.dim }}
            >
              Мне нет 18
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   ОБЩИЕ ЭЛЕМЕНТЫ
   ============================================================ */
function SectionHead({ icon: Icon, kicker, title }) {
  return (
    <div className="mb-6">
      <div className="mb-2 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em]" style={{ color: C.copperHi }}>
        <Icon size={14} /> {kicker}
      </div>
      <h2 className="font-serif text-3xl sm:text-4xl" style={{ color: C.text }}>{title}</h2>
    </div>
  );
}

/* ============================================================
   ПРИЛОЖЕНИЕ
   ============================================================ */
export default function App() {
  const [adult, setAdult] = useState(false);
  const [activePart, setActivePart] = useState(null);
  const activeInfo = EQUIPMENT.find((e) => e.id === activePart);

  return (
    <div className="min-h-screen antialiased" style={{ background: C.bg, color: C.text }}>
      <style>{`
        .flow-steam  { animation: flow 1.4s linear infinite; }
        .flow-cond   { animation: flow 1.8s linear infinite; }
        .flow-reflux { animation: flowDown 2.2s linear infinite; }
        .flame       { animation: flicker 0.9s ease-in-out infinite alternate; transform-origin: 175px 408px; }
        @keyframes flow     { to { stroke-dashoffset: -36; } }
        @keyframes flowDown { to { stroke-dashoffset: 24; } }
        @keyframes flicker  { from { opacity: 0.6; transform: scaleY(0.9);} to { opacity: 1; transform: scaleY(1.08);} }
        @media (prefers-reduced-motion: reduce) {
          .flow-steam, .flow-cond, .flow-reflux, .flame { animation: none; }
        }
        html { scroll-behavior: smooth; }
        ::selection { background: ${C.copper}; color: #1c120a; }
      `}</style>

      {!adult && <AgeGate onConfirm={() => setAdult(true)} />}

      {/* ---------- ШАПКА ---------- */}
      <header className="sticky top-0 z-40 border-b backdrop-blur" style={{ borderColor: C.line, background: "rgba(27,20,16,0.88)" }}>
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
          <a href="#top" className="flex items-center gap-2">
            <FlameKindling size={20} style={{ color: C.copperHi }} />
            <span className="font-serif text-lg tracking-wide" style={{ color: C.text }}>Медный куб</span>
          </a>
          <nav className="ml-auto hidden gap-1 md:flex">
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className="rounded-lg px-3 py-1.5 text-sm transition-colors hover:text-amber-300"
                style={{ color: C.dim }}
              >
                {n.label}
              </a>
            ))}
          </nav>
          <span className="ml-auto md:ml-3 rounded-full border px-2.5 py-1 font-mono text-xs" style={{ borderColor: C.copper, color: C.copperHi }}>
            18+
          </span>
        </div>
        {/* мобильная навигация */}
        <nav className="flex gap-1 overflow-x-auto px-4 pb-2 md:hidden">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              className="shrink-0 rounded-full border px-3 py-1 text-xs"
              style={{ borderColor: C.line, color: C.dim }}
            >
              {n.label}
            </a>
          ))}
        </nav>
      </header>

      <main id="top" className="mx-auto max-w-5xl px-4">
        {/* ---------- ГЕРОЙ ---------- */}
        <section className="py-14 sm:py-20">
          <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: C.copperHi }}>
            образовательный гайд · химия как хобби
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight sm:text-6xl" style={{ color: C.text }}>
            Домашняя дистилляция:
            <span style={{ color: C.copperHi }}> от браги до чистого тела</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed sm:text-lg" style={{ color: C.dim }}>
            Спокойно и без мифов: физика разделения фракций, устройство аппарата, пошаговый процесс,
            точный калькулятор разбавления и AI-винокур для вопросов. Красной нитью — безопасность
            и беспощадное отделение «голов».
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#apparatus" className="flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold" style={{ background: C.copper, color: "#1c120a" }}>
              К схеме аппарата <ChevronRight size={16} />
            </a>
            <a href="#calc" className="flex items-center gap-2 rounded-xl border px-5 py-3 text-sm" style={{ borderColor: C.line, color: C.text }}>
              <Calculator size={16} style={{ color: C.copperHi }} /> Калькулятор
            </a>
          </div>
        </section>

        {/* ---------- 1. ЗАКОН ---------- */}
        <section id="law" className="scroll-mt-24 py-10">
          <SectionHead icon={ShieldAlert} kicker="раздел 01" title="18+ и юридическое предупреждение" />
          <div className="rounded-2xl border-l-4 border p-5 sm:p-6 space-y-3 text-sm leading-relaxed" style={{ borderColor: C.line, borderLeftColor: C.danger, background: C.panel, color: C.text }}>
            <p>
              <strong style={{ color: C.danger }}>Материал предназначен только для совершеннолетних.</strong>{" "}
              Это образовательный разбор технологии и химии дистилляции как хобби.
            </p>
            <p style={{ color: C.dim }}>
              Законодательство о домашней дистилляции сильно различается по странам. Где-то перегонка для
              личного потребления разрешена, где-то требует регистрации оборудования или лицензии, а где-то
              запрещена полностью. Продажа самодельного алкоголя запрещена практически везде. Перед любыми
              практическими шагами проверьте действующие нормы вашей юрисдикции — ответственность лежит на вас.
            </p>
            <p style={{ color: C.dim }}>
              И главное: алкоголь — не безобидный продукт. Чрезмерное употребление вредит здоровью,
              а нарушение технологии (особенно неотделённые «головы») опасно для жизни.
            </p>
          </div>
        </section>

        {/* ---------- 2. ТЕОРИЯ ---------- */}
        <section id="theory" className="scroll-mt-24 py-10">
          <SectionHead icon={BookOpenText} kicker="раздел 02" title="Теория: фракции и физика" />
          <div className="grid gap-4 sm:grid-cols-2">
            {THEORY.map((t) => (
              <article key={t.title} className="rounded-2xl border p-5" style={{ borderColor: C.line, background: C.panel }}>
                <div className="mb-3 flex items-center gap-2.5">
                  <t.icon size={18} style={{ color: C.copperHi }} />
                  <h3 className="font-serif text-xl" style={{ color: C.text }}>{t.title}</h3>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: C.dim }}>{t.body}</p>
              </article>
            ))}
          </div>
          {/* шкала температур */}
          <div className="mt-5 rounded-2xl border p-5" style={{ borderColor: C.line, background: C.panel }}>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold" style={{ color: C.text }}>
              <Thermometer size={16} style={{ color: C.copperHi }} /> Ориентиры по температуре пара
            </div>
            <div className="grid gap-2 font-mono text-sm sm:grid-cols-3">
              <div className="rounded-lg border px-3 py-2" style={{ borderColor: C.danger, color: C.danger }}>&lt; 78 °C · головы — в утиль</div>
              <div className="rounded-lg border px-3 py-2" style={{ borderColor: C.copperHi, color: C.copperHi }}>78–85 °C · тело — отбираем</div>
              <div className="rounded-lg border px-3 py-2" style={{ borderColor: C.dim, color: C.dim }}>&gt; 92 °C · хвосты — отсекаем</div>
            </div>
          </div>
        </section>

        {/* ---------- 3. АППАРАТ ---------- */}
        <section id="apparatus" className="scroll-mt-24 py-10">
          <SectionHead icon={Wrench} kicker="раздел 03" title="Аппарат: интерактивная схема" />
          <p className="mb-5 text-sm" style={{ color: C.dim }}>
            Наведите курсор или коснитесь элемента схемы — описание появится под ней. Пунктирные линии
            показывают движение пара (янтарный, вверх) и конденсата (вниз, к ёмкости).
          </p>
          <div className="rounded-2xl border p-3 sm:p-6" style={{ borderColor: C.line, background: C.panel }}>
            <ApparatusScheme active={activePart} setActive={setActivePart} />
            <div
              className="mt-3 min-h-[88px] rounded-xl border px-4 py-3 transition-colors"
              style={{ borderColor: activeInfo ? C.copper : C.line, background: C.bg }}
              aria-live="polite"
            >
              {activeInfo ? (
                <>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="font-serif text-lg" style={{ color: C.copperHi }}>{activeInfo.name}</span>
                    <button onClick={() => setActivePart(null)} aria-label="Закрыть описание" style={{ color: C.dim }}>
                      <X size={16} />
                    </button>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: C.text }}>{activeInfo.full}</p>
                </>
              ) : (
                <p className="text-sm" style={{ color: C.dim }}>
                  Выберите элемент аппарата, чтобы прочитать о его функции.
                </p>
              )}
            </div>
          </div>
          {/* список частей для мобайла / доступности */}
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {EQUIPMENT.map((e) => (
              <button
                key={e.id}
                onClick={() => setActivePart(activePart === e.id ? null : e.id)}
                className="rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors"
                style={{
                  borderColor: activePart === e.id ? C.copperHi : C.line,
                  background: activePart === e.id ? C.panelUp : C.panel,
                  color: C.text,
                }}
              >
                <span className="font-semibold">{e.name}</span>
                <span className="block text-xs" style={{ color: C.dim }}>{e.short}</span>
              </button>
            ))}
          </div>
        </section>

        {/* ---------- 4. ПРОЦЕСС ---------- */}
        <section id="process" className="scroll-mt-24 py-10">
          <SectionHead icon={ListOrdered} kicker="раздел 04" title="Процесс: пять этапов" />
          <ol className="relative space-y-4 border-l-2 pl-6" style={{ borderColor: C.line }}>
            {STEPS.map((s) => (
              <li key={s.n} className="relative">
                <span
                  className="absolute -left-[37px] grid h-7 w-7 place-items-center rounded-full border-2 font-serif text-xs"
                  style={{ borderColor: C.copper, background: C.bg, color: C.copperHi }}
                >
                  {s.n}
                </span>
                <div className="rounded-2xl border p-5" style={{ borderColor: C.line, background: C.panel }}>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="font-serif text-xl" style={{ color: C.text }}>{s.title}</h3>
                    <span className="font-mono text-xs" style={{ color: C.copperHi }}>{s.time}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: C.dim }}>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex items-start gap-3 rounded-2xl border px-5 py-4 text-sm" style={{ borderColor: C.danger, background: "rgba(224,108,85,0.07)", color: C.text }}>
            <Droplets size={18} className="mt-0.5 shrink-0" style={{ color: C.danger }} />
            <p>
              <strong style={{ color: C.danger }}>Правило без исключений:</strong> «головы» (первые ≈10% от
              абсолютного спирта при дробной перегонке) содержат метанол и ацетон. Их не «облагораживают»,
              не подмешивают и не дарят — только утилизация или технические нужды.
            </p>
          </div>
        </section>

        {/* ---------- 5. КАЛЬКУЛЯТОР ---------- */}
        <section id="calc" className="scroll-mt-24 py-10">
          <SectionHead icon={Calculator} kicker="раздел 05" title="Калькулятор разбавления" />
          <DilutionCalc />
        </section>

        {/* ---------- 6. AI ---------- */}
        <section id="ai" className="scroll-mt-24 py-10 pb-20">
          <SectionHead icon={MessageCircleQuestion} kicker="раздел 06" title="AI-помощник винокура" />
          <AiChat />
        </section>
      </main>

      {/* ---------- ПОДВАЛ ---------- */}
      <footer className="border-t px-4 py-8 text-center text-xs leading-relaxed" style={{ borderColor: C.line, color: C.dim }}>
        <p>«Медный куб» — образовательный проект о дистилляции как химическом хобби. 18+.</p>
        <p className="mt-1">Соблюдайте законы вашей страны. Чрезмерное употребление алкоголя вредит вашему здоровью.</p>
      </footer>
    </div>
  );
}
