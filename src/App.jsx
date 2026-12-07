import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView, useReducedMotion, useScroll, useSpring } from "motion/react";
import {
  ArrowRight, ArrowUpRight, Brain, ChartLineUp, ChatCircleDots, Check,
  Compass, Heart, Leaf, Lightbulb, List, Pulse, Sparkle, Strategy, BookOpen,
  Play, UsersThree, X,
} from "@phosphor-icons/react";
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip,
} from "recharts";
import "./styles.css";
import "./home-v2.css";

const dimensions = [
  {
    name: "Vision",
    value: 72,
    icon: Compass,
    accent: "vision",
    text: "Shared direction that acts as a structural force.",
    signal: "Direction is present, but it may not yet guide every decision under pressure.",
    affects: ["Prioritization", "Decision speed", "Cultural alignment"],
    question: "Do people know what matters most when no leader is in the room?",
  },
  {
    name: "Leadership",
    value: 58,
    icon: UsersThree,
    accent: "leadership",
    text: "The quality of decisions, presence, and alignment between what leaders say and how the organization moves.",
    signal: "Leadership energy is visible, but the system may be receiving mixed signals.",
    affects: ["Ownership", "Trust", "Escalation patterns"],
    question: "Where are people waiting for permission instead of moving with clarity?",
  },
  {
    name: "Strategy",
    value: 65,
    icon: Strategy,
    accent: "strategy",
    text: "The degree to which priorities are clear, shared, and connected to day-to-day execution.",
    signal: "Strategic intent is active, but daily work may still be pulling attention in too many directions.",
    affects: ["Focus", "Execution rhythm", "Resource allocation"],
    question: "Which priority is absorbing energy without moving the system forward?",
  },
  {
    name: "Collaboration",
    value: 48,
    icon: Sparkle,
    accent: "collaboration",
    text: "How well teams communicate, coordinate, and build trust across roles and levels.",
    signal: "The strongest friction is relational: information may be arriving late, softened, or fragmented.",
    affects: ["Feedback loops", "Cross-team trust", "Rework"],
    question: "What truth is the organization learning too late?",
  },
  {
    name: "Well-Being",
    value: 67,
    icon: Heart,
    accent: "wellbeing",
    text: "The structural conditions that allow people to perform sustainably without depleting capacity.",
    signal: "Capacity is holding, but the system may be relying on personal resilience more than healthy structure.",
    affects: ["Burnout risk", "Retention", "Sustainable performance"],
    question: "Where is performance being maintained by exhaustion?",
  },
];

const radarData = dimensions.map((item) => ({
  subject: item.name,
  value: item.value,
  fullMark: 100,
}));

const dashboardInsights = {
  Vision: {
    title: "Vision is present, but not yet guiding every decision.",
    text: "GiA is seeing moments where priorities may still depend on leadership interpretation instead of shared direction.",
  },
  Leadership: {
    title: "Leadership signals are active, but alignment may be uneven.",
    text: "GiA suggests reviewing where ownership, permission, and decision rights are slowing the system down.",
  },
  Strategy: {
    title: "Strategy has momentum, but focus may be spreading too thin.",
    text: "GiA is detecting a gap between strategic intent and what teams are actually protecting day to day.",
  },
  Collaboration: {
    title: "Collaboration is limiting the system's evolutionary potential.",
    text: "People are holding back with managers. Review collaboration and leadership together.",
  },
  "Well-Being": {
    title: "Well-Being is holding, but capacity may depend on personal resilience.",
    text: "GiA recommends checking whether sustainable performance is designed into the system or carried by individuals.",
  },
};

const fitQuestions = [
  {
    prompt: "When something goes wrong, people in my organization know instinctively what the right call is, without needing to ask me.",
    dimension: "Vision",
  },
  {
    prompt: "My leadership team has the difficult conversations about what isn't working, not just about what is.",
    dimension: "Leadership",
  },
  {
    prompt: "The priorities we agreed on three months ago still reflect what people are actually working on today.",
    dimension: "Strategy",
  },
  {
    prompt: "People in my organization speak up when they see something going wrong, even when it's uncomfortable to do so.",
    dimension: "Collaboration",
  },
  {
    prompt: "My highest performers are also the most sustainable in how they work, I'm not worried about losing them.",
    dimension: "Well-Being",
  },
];

const chatQuickPrompts = [
  "Could COIREA help us?",
  "What does the platform do?",
  "Who is GiA?",
  "Can I talk to someone?",
];

const chatFollowUpPrompts = [
  "How does the first step work?",
  "What should I ask a Steward?",
  "Show me something to read",
];

function normalizeChatInput(value = "") {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isSpanishInput(value = "") {
  return /\b(que|como|para|nosotros|empresa|organizacion|liderazgo|bienestar|estrategia|colaboracion|vision|precio|agenda|postular|conversacion|funciona|sirve|hola)\b/.test(normalizeChatInput(value));
}

function chatAnswer(text = "") {
  const normalized = normalizeChatInput(text);
  const spanish = isSpanishPath() || isSpanishInput(text);
  const includes = (...words) => words.some((word) => normalized.includes(word));
  const actionApply = { label: spanish ? "Habla con un Steward" : "Talk to a Steward", href: localizedPath("/conversation", spanish) };
  const actionInsights = { label: spanish ? "Ver insights" : "Explore insights", href: "/insights" };
  const actionAbout = { label: spanish ? "Conocer la historia" : "Meet COIREA", href: "/about" };

  if (includes("hello", "hi", "hola")) {
    return {
      text: spanish
        ? "Hola, soy GiA. Estoy aqui para ayudarte a entender COIREA sin hacerlo complicado. Puedo aclarar dudas, orientarte por la plataforma y, si sientes que esto toca algo real en tu organizacion, ayudarte a abrir una conversacion con un Steward."
        : "Hi, I’m GiA. I’m here to make COIREA easier to understand, not to overwhelm you. I can clarify doubts, guide you through the platform, and if something feels relevant, point you toward a real conversation with a Steward.",
      prompts: chatQuickPrompts,
    };
  }

  if (includes("right for us", "fit", "for us", "sirve", "aplica", "adecuado", "para nosotros", "could coirea help")) {
    return {
      text: spanish
        ? "Puede ser. COIREA suele ayudar cuando hay una sensacion de: “algo en el sistema no esta fluyendo, pero no sabemos exactamente donde mirar”. Puede ser direccion poco clara, liderazgo cansado, estrategia que no aterriza, comunicacion entrecortada o equipos sosteniendo demasiado. Yo puedo ayudarte a orientarlo, pero la conversacion importante la tiene un Steward contigo."
        : "It might. COIREA tends to help when there’s a feeling of: “something in the system isn’t flowing, but we’re not sure where to look.” That might be unclear direction, tired leadership, strategy not landing, communication gaps, or teams carrying too much. I can help you name the shape of it, but the real next step is a human conversation with a Steward.",
      actions: [actionApply],
      prompts: ["What friction should we look for?", "What happens in the first conversation?"],
    };
  }

  if (includes("friction", "look for", "tension", "problem", "pain", "bloqueo", "friccion", "tension", "problema")) {
    return {
      text: spanish
        ? "Buena pregunta. Muchas veces la friccion se muestra en cosas pequeñas que se repiten: decisiones que vuelven a la misma mesa, conversaciones que nadie quiere abrir, equipos que trabajan mucho pero no avanzan juntos, o personas clave que empiezan a apagarse. Si algo de eso suena familiar, puede valer la pena conversarlo con alguien de COIREA."
        : "Good question. Friction often shows up in small things that repeat: decisions coming back to the same table, conversations people avoid, teams working hard but not moving together, or key people starting to fade. If any of that feels familiar, it may be worth talking it through with someone from COIREA.",
      actions: [actionApply],
      prompts: ["What are the five dimensions?", "Could COIREA help us?", "How does the first step work?"],
    };
  }

  if (includes("platform", "plataforma", "how does it work", "what does the platform do", "funciona", "dashboard", "soil")) {
    return {
      text: spanish
        ? "La plataforma funciona como un espejo del sistema. Recoge señales, las organiza en dimensiones y ayuda a ver patrones que normalmente aparecen tarde: cansancio, falta de alineacion, tensiones entre equipos o estrategia que se queda en palabras. Yo ayudo a traducir esas señales en preguntas mas claras."
        : "The platform works like a mirror for the system. It gathers signals, organizes them across dimensions, and helps reveal patterns leaders often notice too late: fatigue, misalignment, team tension, or strategy staying as words. My job is to help translate those signals into clearer questions.",
      prompts: ["What is OVI?", "Who is GiA?", "Can I talk to someone?"],
    };
  }

  if (includes("ovi", "assessment", "diagnostic", "score", "evaluacion", "diagnostico", "indice", "vitality")) {
    return {
      text: spanish
        ? "OVI es el pulso inicial. No es una nota para juzgar a la organizacion; es una forma de ver donde hay vitalidad, donde hay tension y donde conviene mirar primero. Despues, un Steward ayuda a interpretar lo que aparece con contexto humano."
        : "OVI is the first pulse check. It is not a score to judge the organization; it is a way to see where there is vitality, where there is tension, and where it may be useful to look first. Then a Steward helps interpret what shows up with human context.",
      prompts: ["What are the five dimensions?", "What happens in the first conversation?"],
    };
  }

  if (includes("gia", "who is gia", "ai", "artificial", "intelligence", "ia", "inteligencia")) {
    return {
      text: spanish
        ? "Soy GiA: Guided Intelligence for Alignment. Piensame como una guia ligera dentro de COIREA. No reemplazo a una persona, y no pretendo tener toda la respuesta. Ayudo a ordenar señales, explicar conceptos y acercarte al momento correcto para hablar con un Steward."
        : "I’m GiA: Guided Intelligence for Alignment. Think of me as a light guide inside COIREA. I do not replace a person, and I’m not here to pretend I have the whole answer. I help organize signals, explain concepts, and guide you toward the right moment to speak with a Steward.",
      prompts: ["Give me an example", "Can I talk to someone?"],
    };
  }

  if (includes("example", "ejemplo")) {
    return {
      text: spanish
        ? "Claro. Si varias personas dicen que les cuesta hablar con sus managers, yo no lo leo como “quejas sueltas”. Lo miro como una señal: quizas hay algo fragile entre liderazgo y colaboracion. Entonces la pregunta no seria “quien tiene la culpa?”, sino “que entorno permitiria que la verdad aparezca antes?”"
        : "Of course. If several people say it is hard to speak up with managers, I would not frame that as “random complaints.” I would treat it as a signal: maybe something is fragile between leadership and collaboration. The question becomes less “who is wrong?” and more “what environment would let the truth appear earlier?”",
      prompts: ["What should I ask a Steward?", "Can I talk to someone?"],
    };
  }

  if (includes("dimension", "pillar", "vision", "leadership", "strategy", "collaboration", "well being", "wellbeing", "pilar", "liderazgo", "estrategia", "colaboracion", "bienestar")) {
    return {
      text: spanish
        ? "COIREA mira cinco puertas de entrada al sistema: Vision, Leadership, Strategy, Collaboration y Well-Being. A veces una tension se siente como “problema de personas”, pero al mirarla por dimensiones aparece algo mas claro: falta de direccion, decisiones trabadas, baja confianza o ritmo poco sostenible."
        : "COIREA looks at five doorways into the system: Vision, Leadership, Strategy, Collaboration, and Well-Being. Sometimes a tension feels like a “people problem,” but through the dimensions it becomes clearer: unclear direction, stuck decisions, low trust, or an unsustainable rhythm.",
      prompts: ["Which dimension matters most?", "What should I ask a Steward?"],
    };
  }

  if (includes("platform or consultancy", "platform and consultancy", "software or consultancy", "plataforma o consultoria", "software o consultoria")) {
    return {
      text: spanish
        ? "Es las dos cosas, pero con una idea muy clara: la plataforma muestra el patron, y el acompaniamiento humano ayuda a trabajarlo. COIREA no quiere dejarte solo frente a un dashboard bonito. El valor esta en convertir lo visible en una conversacion y luego en movimiento."
        : "It is both, with a very clear idea: the platform reveals the pattern, and the human accompaniment helps work with it. COIREA does not want to leave you alone with a beautiful dashboard. The value is turning what becomes visible into a conversation, and then into movement.",
      actions: [actionApply],
      prompts: ["What does the platform do?", "Can I talk to someone?"],
    };
  }

  if (includes("steward", "stewards", "human", "acompan", "facilitador")) {
    return {
      text: spanish
        ? "Un Steward es la persona que acompaña el proceso. Yo puedo ayudarte a entender las piezas; un Steward puede escuchar tu contexto, hacer mejores preguntas y ver contigo si COIREA tiene sentido para tu organizacion."
        : "A Steward is the person who accompanies the process. I can help you understand the pieces; a Steward can listen to your context, ask better questions, and explore with you whether COIREA makes sense for your organization.",
      actions: [actionAbout],
      prompts: ["Can I talk to someone?", "What happens in the first conversation?"],
    };
  }

  if (includes("apply", "book", "conversation", "contact", "email", "postular", "agenda", "reunion", "conversacion", "contacto", "talk to someone", "specialist", "especialista", "steward")) {
    return {
      text: spanish
        ? "Si quieres hablar con alguien, ese es probablemente el mejor siguiente paso. Yo puedo aclarar dudas aqui, pero una persona de COIREA puede escuchar el contexto real de tu organizacion. Puedes dejar la solicitud y un Steward la revisa personalmente."
        : "If you want to talk to someone, that is probably the best next step. I can clarify things here, but someone from COIREA can listen to the real context of your organization. You can leave a request and a Steward will review it personally.",
      actions: [actionApply],
      prompts: ["What should I ask a Steward?", "Could COIREA help us?"],
    };
  }

  if (includes("after we apply", "after applying", "what happens after", "first conversation", "first step", "prepare", "preparar", "despues de aplicar", "despues de postular", "primer paso")) {
    return {
      text: spanish
        ? "El primer paso no tiene que ser perfecto. Basta con contar donde sienten friccion y que les gustaria entender mejor. Si hay afinidad, un Steward puede continuar la conversacion y ayudar a ver si COIREA es el contenedor correcto."
        : "The first step does not need to be perfect. It is enough to share where you are sensing friction and what you would like to understand more clearly. If there is a fit, a Steward can continue the conversation and help see whether COIREA is the right container.",
      actions: [actionApply],
      prompts: ["What friction should we look for?", "Can I talk to someone?"],
    };
  }

  if (includes("price", "pricing", "cost", "cuanto", "precio", "costo", "vale")) {
    return {
      text: spanish
        ? "Buena pregunta, y aqui prefiero no inventar. COIREA no se presenta como una compra generica de software; depende del contexto, tamaño y tipo de acompañamiento. Lo mas honesto es conversarlo con una persona de COIREA."
        : "Good question, and I’d rather not invent an answer here. COIREA is not presented as a generic software purchase; it depends on context, size, and the kind of accompaniment needed. The most honest next step is to talk it through with someone from COIREA.",
      actions: [actionApply],
      prompts: ["Can I talk to someone?", "What happens in the first conversation?"],
    };
  }

  if (includes("blog", "insight", "article", "resources", "recurso", "articulo")) {
    return {
      text: spanish
        ? "Si quieres sentir mejor el pensamiento de COIREA antes de hablar con alguien, los insights son un buen lugar. Hay textos sobre liderazgo consciente, bienestar, cultura, sistemas organizacionales y nuevas formas de trabajar."
        : "If you want to feel the thinking behind COIREA before talking to someone, the insights are a good place to wander. They cover conscious leadership, well-being, culture, organizational systems, and new ways of working.",
      actions: [actionInsights],
      prompts: ["What is a People Operating System?", "Could COIREA help us?"],
    };
  }

  if (includes("people operating system", "operating system", "sistema operativo", "sistema humano")) {
    return {
      text: spanish
        ? "Un People Operating System es la forma real en que una organizacion decide, colabora, ejecuta y cuida su energia. No siempre esta escrito en un documento, pero se siente todos los dias. COIREA ayuda a hacerlo visible para que el proposito no dependa solo de esfuerzo individual."
        : "A People Operating System is the real way an organization decides, collaborates, executes, and protects its energy. It is not always written in a document, but people feel it every day. COIREA helps make it visible so purpose does not depend only on individual effort.",
      prompts: ["What are the five dimensions?", "What does the platform do?"],
    };
  }

  if (includes("which dimension", "matters most", "most important", "dimension importa", "mas importante")) {
    return {
      text: spanish
        ? "Depende del momento del sistema. A veces parece estrategia, pero el nudo esta en liderazgo. A veces parece bienestar, pero nace en colaboracion o falta de direccion compartida. Por eso COIREA mira el sistema completo antes de saltar a soluciones."
        : "It depends on the system’s moment. Sometimes it looks like strategy, but the knot is in leadership. Sometimes it looks like well-being, but it comes from collaboration or unclear direction. That is why COIREA looks at the whole system before jumping into solutions.",
      prompts: ["What should I ask a Steward?", "Can I talk to someone?"],
    };
  }

  if (includes("what should i ask", "ask a steward", "preguntar", "que pregunto")) {
    return {
      text: spanish
        ? "Podrias preguntarle: “Que patron creen que estamos repitiendo?”, “Que señales deberiamos mirar primero?”, “Como sabremos si COIREA es buen fit?” y “Que tipo de acompañamiento necesita una organizacion en nuestro momento?”. Son preguntas simples, pero abren bastante."
        : "You could ask: “What pattern do you think we may be repeating?”, “Which signals should we look at first?”, “How will we know if COIREA is a good fit?”, and “What kind of support does an organization at our stage usually need?” Simple questions, but they open the right door.",
      actions: [actionApply],
      prompts: ["What friction should we look for?", "Show me something to read"],
    };
  }

  return {
    text: spanish
      ? "Te sigo. Para ayudarte mejor, cuentame si quieres entender la plataforma, explorar si COIREA podria servirles, leer algun insight o hablar con una persona. Yo puedo orientarte, y si hace sentido te llevo hacia un Steward."
      : "I’m with you. To help better, tell me if you want to understand the platform, explore whether COIREA could help, read an insight, or talk with a person. I can guide you here, and if it makes sense I’ll point you toward a Steward.",
    prompts: chatQuickPrompts,
  };
}

const applicationFrictionOptions = [
  "Our direction isn't as shared as it needs to be",
  "Leadership doesn't always move as one",
  "Our strategy doesn't translate into how we actually work day to day",
  "There are communication gaps between teams or levels",
  "The pace we're working at isn't sustainable",
];

const teamSizeOptions = ["5-20", "21-50", "51-100", "101-300", "300+"];

const impactSignals = [
  {
    before: "The same decision, postponed again.",
    after: "Leadership aligned on the same signal.",
  },
  {
    before: "The same meeting, every other week.",
    after: "Issues visible before they become crises.",
  },
  {
    before: "Good people who quietly disengage.",
    after: "Teams that move without constant realignment.",
  },
];

const frictionSignals = ["The same decision, postponed again", "The same meeting, every other week", "Good people who quietly disengage"];
const harmonySignals = ["Shared visibility", "Aligned decisions", "Focused execution", "Sustained capacity", "Early signals"];

const platformJourney = [
  {
    stage: "Signal detected",
    title: "Difficulty speaking up with managers appears across multiple responses.",
    text: "The organization is already talking. COIREA listens for the signals leaders usually hear too late.",
    outcome: "The hidden tension becomes visible.",
    icon: Pulse,
  },
  {
    stage: "Insight",
    title: "Psychological safety is fragile at the leadership interface.",
    text: "GiA connects the signal across collaboration and leadership, separating isolated comments from a real system pattern.",
    outcome: "The symptom becomes a pattern.",
    icon: Lightbulb,
  },
  {
    stage: "Next action",
    title: "Review collaboration and leadership together with a Steward.",
    text: "The platform turns the pattern into a focused next move, supported by human judgment and measurable follow-through.",
    outcome: "Leaders hear the truth earlier.",
    icon: Check,
  },
];

const platformBenefits = [
  {
    icon: Pulse,
    title: "Listen before friction becomes visible",
    text: "Surveys, reflection, behavior, and context reveal what leaders usually hear too late.",
  },
  {
    icon: Brain,
    title: "See the pattern beneath the symptom",
    text: "GiA connects signals across vision, leadership, strategy, collaboration, and well-being.",
  },
  {
    icon: UsersThree,
    title: "Move with human stewardship",
    text: "A Steward helps leaders interpret the signal and choose the right next move.",
  },
  {
    icon: ChartLineUp,
    title: "Measure whether the system is changing",
    text: "OVI shows whether alignment, trust, and execution are improving over time.",
  },
];

const aiSeoFaqs = [
  [
    "What is COIREA?",
    "COIREA is a People Operating System: it makes the human system behind your results visible so your organization can grow without breaking. It combines a platform (OVI and GiA) with the guidance of a certified Steward.",
  ],
  [
    "What is a People Operating System?",
    "A People Operating System is the living structure behind how people make decisions, collaborate, execute strategy, and sustain performance. It makes the invisible patterns of an organization visible enough to improve.",
  ],
  [
    "Is COIREA a platform or a consultancy?",
    "COIREA is both a platform and a strategic support system. The platform measures organizational health, while stewardship helps leaders interpret signals and turn insight into action.",
  ],
  [
    "What does COIREA measure?",
    "COIREA measures organizational health through five pillars: Vision, Leadership, Strategy, Collaboration, and Well-Being. Together, these pillars show whether the organization is coherent, aligned, and able to perform sustainably.",
  ],
  [
    "What is OVI?",
    "OVI means Organizational Vitality Index. It is COIREA's diagnostic view of how healthy and coherent an organization is across the five pillars.",
  ],
  [
    "What is GiA?",
    "GiA means Guided Intelligence for Alignment. It is COIREA's intelligence layer that turns organizational signals into questions, insights, and suggested next actions for leaders.",
  ],
];

const peopleOperatingSystemArticle = {
  title: "What Is a People Operating System?",
  updated: "Last updated: July 2026",
  author: "Maria Jose Figueroa",
  intro:
    "A People Operating System is the living structure behind how people make decisions, collaborate, execute strategy, and sustain performance. It is not a motivational idea or a survey score. It is the real operating layer of the organization.",
  sections: [
    {
      heading: "Why organizations need a People Operating System",
      body:
        "Most organizations already have tools for finance, sales, operations, and delivery. Far fewer have a clear way to see the human system that makes those functions work. When that system is invisible, leaders often treat symptoms as isolated problems: a slow decision, a tense meeting, a burned-out team, or a strategy that keeps stalling.",
    },
    {
      heading: "What a People Operating System makes visible",
      body:
        "A People Operating System makes visible the patterns that shape performance: whether people share direction, whether leadership behavior matches stated values, whether strategy is understood, whether collaboration is healthy, and whether people can perform without depletion.",
    },
    {
      heading: "How COIREA defines organizational health",
      body:
        "COIREA maps organizational health through five pillars: Vision, Leadership, Strategy, Collaboration, and Well-Being. These pillars help leaders understand where the system is coherent, where friction is building, and which part of the organization needs attention first.",
    },
    {
      heading: "How COIREA uses OVI and GiA",
      body:
        "The OVI, Organizational Vitality Index, gives leaders a diagnostic view of the system. GiA, Guided Intelligence for Alignment, converts signals into reflection questions and next actions. Together, they help leaders move from intuition to evidence without losing the human nuance of the work.",
    },
  ],
};

const migratedBlogClusters = [
  "All",
  "Stories",
  "COIREA Voices",
  "Workplace Evolution",
  "Leadership Consciousness",
  "People Operating System",
];

const spanishClusterLabels = {
  All: "Todos",
  "Workplace Evolution": "Evolución del trabajo",
  "Leadership Consciousness": "Liderazgo consciente",
  "People Operating System": "Sistema operativo",
  Stories: "Casos",
  "COIREA Voices": "Podcast",
};

// Etiquetas visibles en inglés (los nombres internos de cluster no cambian).
const englishClusterLabels = {
  "People Operating System": "Operating system",
  Stories: "Cases",
  "COIREA Voices": "Podcast",
};

const spanishPostFallbacks = {
  "coirea-evolution": {
    title: "De lo lineal a lo regenerativo: el camino detrás de COIREA",
    preview: "Una mirada al origen de COIREA y al cambio de paradigma que invita a ver las organizaciones como sistemas vivos, no como máquinas.",
    body: `<article>
      <p>COIREA nace de una intuición muy simple: las organizaciones no son máquinas. Son sistemas vivos. Cuando se las gestiona solo desde control, velocidad y eficiencia, empiezan a aparecer señales conocidas: desconexión, agotamiento, decisiones lentas y equipos que trabajan mucho pero pierden coherencia.</p>
      <p>El paso de una organización lineal a una organización regenerativa no ocurre agregando más herramientas. Ocurre cuando el sistema aprende a observarse, a escuchar sus señales y a transformar la tensión en aprendizaje.</p>
      <h2>De control a coherencia</h2>
      <p>La lógica lineal busca predecir, controlar y corregir. La lógica regenerativa busca entender relaciones, ritmos y condiciones. En lugar de preguntar únicamente “qué está fallando”, pregunta “qué está intentando mostrar el sistema”.</p>
      <h2>La evolución de COIREA</h2>
      <p>COIREA fue creada para hacer visible esa capa humana del rendimiento: propósito, liderazgo, estrategia, colaboración y bienestar. Su trabajo no es reemplazar la intuición humana, sino darle estructura, evidencia y acompañamiento.</p>
      <p>Por eso COIREA combina plataforma, inteligencia guiada y Stewards humanos. La tecnología ayuda a leer patrones; las personas ayudan a interpretarlos con contexto, cuidado y criterio.</p>
    </article>`,
  },
  "five-pillars-regenerative-business": {
    title: "El sistema operativo de COIREA: los cinco pilares de las organizaciones regenerativas",
    preview: "Una guía práctica sobre los cinco pilares que sostienen la salud organizacional: propósito, liderazgo, colaboración, bienestar y estructura.",
    body: `<article>
      <p>En un contexto de cambio constante, el éxito ya no puede medirse solo por crecimiento, eficiencia o resultados trimestrales. También depende de la resiliencia, la coherencia y la vitalidad del sistema humano que sostiene la organización.</p>
      <p>En COIREA observamos cada empresa como un sistema vivo. Como cualquier ecosistema, su salud depende de la relación entre sus partes fundamentales.</p>
      <h2>Los cinco pilares</h2>
      <ul>
        <li><strong>Cultura y propósito:</strong> el suelo donde las decisiones toman raíz.</li>
        <li><strong>Liderazgo:</strong> la energía que da forma al comportamiento del sistema.</li>
        <li><strong>Colaboración:</strong> la capacidad de coordinarse con confianza y claridad.</li>
        <li><strong>Bienestar:</strong> la condición que permite sostener rendimiento sin agotamiento.</li>
        <li><strong>Estructura organizacional:</strong> el ritmo que ordena roles, decisiones y ejecución.</li>
      </ul>
      <h2>Por qué no se trabajan por separado</h2>
      <p>Una tensión en colaboración puede tener raíz en liderazgo. Un problema de bienestar puede venir de una estructura confusa. Una estrategia clara puede fallar si la cultura no la encarna. Por eso COIREA mira el sistema completo.</p>
      <p>El futuro del trabajo no se trata de más control. Se trata de más coherencia: estructuras más humanas, decisiones más claras y crecimiento que no destruya la capacidad de las personas.</p>
    </article>`,
  },
  "businesses-need-renewal": {
    title: "Por qué las empresas necesitan ciclos de renovación, no solo crecimiento lineal",
    preview: "Las organizaciones vivas no crecen siempre en línea recta. Necesitan pausas, lectura del sistema y ciclos de renovación para sostener su evolución.",
    body: `<article>
      <p>Muchas empresas operan como si crecer significara avanzar siempre más rápido. Pero los sistemas vivos no funcionan así. Crecen, descansan, integran, se adaptan y vuelven a moverse con nueva energía.</p>
      <p>Cuando una organización ignora sus ciclos de renovación, el rendimiento puede continuar por un tiempo, pero empieza a depender de desgaste acumulado.</p>
      <h2>Las señales de un sistema sin renovación</h2>
      <ul>
        <li>Decisiones que se repiten sin resolverse.</li>
        <li>Equipos que trabajan más pero avanzan menos.</li>
        <li>Liderazgos que contienen demasiada tensión.</li>
        <li>Estrategias que pierden conexión con la experiencia diaria.</li>
      </ul>
      <h2>Renovar no es detenerse</h2>
      <p>Renovar es recuperar claridad. Es mirar qué está drenando energía, qué necesita cambiar de forma y qué capacidades deben fortalecerse antes de seguir escalando.</p>
      <p>COIREA ayuda a leer esos momentos para que el crecimiento construya capacidad en lugar de consumirla.</p>
    </article>`,
  },
  "cultural-reset": {
    title: "Señales de que tu empresa necesita un reinicio cultural y cómo empezar",
    preview: "Un reinicio cultural no empieza con un manifiesto nuevo. Empieza cuando la organización se atreve a mirar lo que está repitiendo.",
    body: `<article>
      <p>La cultura no es lo que una organización declara. Es lo que las personas hacen cuando nadie está mirando, especialmente bajo presión.</p>
      <p>Un reinicio cultural se vuelve necesario cuando los comportamientos reales ya no sostienen el propósito, la estrategia o el bienestar del sistema.</p>
      <h2>Señales frecuentes</h2>
      <ul>
        <li>Valores que se nombran, pero no guían decisiones.</li>
        <li>Conversaciones difíciles que se evitan.</li>
        <li>Equipos que se protegen en silos.</li>
        <li>Confianza erosionada por incoherencias repetidas.</li>
      </ul>
      <h2>Cómo empezar</h2>
      <p>El primer paso no es imponer una nueva cultura. Es escuchar la cultura que ya existe. ¿Qué premia? ¿Qué castiga? ¿Qué permite? ¿Qué silencios mantiene?</p>
      <p>COIREA convierte esas señales en un mapa para que líderes y equipos puedan trabajar la cultura desde evidencia, no desde intuiciones aisladas.</p>
    </article>`,
  },
  "tealorganizations": {
    title: "El futuro del trabajo es teal: por qué las organizaciones con propósito llegaron para quedarse",
    preview: "Las organizaciones teal invitan a repensar liderazgo, autonomía y propósito desde una mirada más viva y distribuida.",
    body: `<article>
      <p>Las organizaciones teal proponen una forma distinta de entender el trabajo: menos control jerárquico, más propósito vivo, más autonomía responsable y mayor conciencia del sistema completo.</p>
      <p>No se trata de eliminar estructura. Se trata de diseñar una estructura que permita que la inteligencia distribuida aparezca.</p>
      <h2>Qué cambia en una organización teal</h2>
      <ul>
        <li>El liderazgo se vuelve más distribuido.</li>
        <li>Las decisiones se acercan al lugar donde vive la información.</li>
        <li>El propósito guía más que el control.</li>
        <li>La confianza deja de ser un valor decorativo y se vuelve diseño organizacional.</li>
      </ul>
      <h2>El desafío real</h2>
      <p>La autogestión sin claridad puede convertirse en confusión. La libertad sin acuerdos puede generar desgaste. Por eso las organizaciones teal necesitan un sistema operativo humano que haga visible la coherencia, las tensiones y la capacidad real.</p>
      <p>COIREA acompaña esa transición mirando el sistema vivo detrás de la estructura.</p>
    </article>`,
  },
  "delegation-without-burnout": {
    title: "Delegar sin quemarse: prácticas holacráticas para el liderazgo moderno",
    preview: "Delegar no es soltar tareas al azar. Es diseñar claridad, autoridad y confianza para que el trabajo pueda moverse sin depender de una sola persona.",
    body: `<article>
      <p>Muchos líderes quieren delegar, pero terminan sosteniendo el sistema desde el centro. Revisan todo, desbloquean todo y cargan con decisiones que podrían vivir en otros lugares.</p>
      <p>La delegación saludable necesita más que buena intención. Necesita roles claros, límites, acuerdos y confianza operativa.</p>
      <h2>Delegar no es desaparecer</h2>
      <p>Delegar significa crear condiciones para que otras personas puedan decidir con contexto. Requiere claridad sobre propósito, autoridad, expectativas y mecanismos de feedback.</p>
      <h2>Prácticas útiles</h2>
      <ul>
        <li>Definir roles por responsabilidad, no solo por cargo.</li>
        <li>Nombrar decisiones que pueden tomarse sin aprobación.</li>
        <li>Crear ritmos de revisión sin microgestión.</li>
        <li>Hacer visible cuándo una decisión vuelve innecesariamente al centro.</li>
      </ul>
      <p>COIREA ayuda a identificar dónde la delegación está bloqueada y qué dimensión del sistema necesita fortalecerse para distribuir liderazgo sin aumentar el caos.</p>
    </article>`,
  },
  "culture-is-what-you-do-when-no-one-s-watching": {
    title: "La cultura es lo que haces cuando nadie está mirando",
    preview: "La cultura real aparece en las decisiones pequeñas, en los silencios, en lo que se tolera y en lo que se repite bajo presión.",
    body: `<article>
      <p>La cultura no vive en una presentación. Vive en el calendario, en las conversaciones, en los criterios invisibles de decisión y en la forma en que las personas se tratan cuando hay presión.</p>
      <p>Por eso una organización puede declarar colaboración, pero operar desde silos. Puede declarar bienestar, pero premiar el agotamiento. Puede declarar propósito, pero decidir solo desde urgencia.</p>
      <h2>Mirar la cultura real</h2>
      <p>Para transformar la cultura, primero hay que verla sin maquillaje. ¿Qué comportamientos se repiten? ¿Qué conversaciones se evitan? ¿Qué señales dan los líderes, incluso sin querer?</p>
      <h2>De valores a comportamiento</h2>
      <p>Los valores solo importan cuando se vuelven criterios de acción. COIREA ayuda a conectar lo declarado con lo vivido para que la cultura deje de ser aspiracional y se convierta en estructura.</p>
    </article>`,
  },
  "company-as-a-body-safety-nervous-system": {
    title: "Si tu empresa fuera un cuerpo, ¿se sentiría segura?",
    preview: "Una organización también tiene sistema nervioso: señales de amenaza, protección, tensión, regulación y confianza.",
    body: `<article>
      <p>Si una empresa fuera un cuerpo, podríamos preguntarnos: ¿respira? ¿descansa? ¿se tensa frente a ciertas conversaciones? ¿se protege demasiado? ¿puede decir la verdad temprano?</p>
      <p>Las organizaciones tienen patrones parecidos a un sistema nervioso. Cuando no hay seguridad psicológica, las personas se adaptan: callan, suavizan, evitan, esperan permiso o se desconectan.</p>
      <h2>La seguridad como condición de rendimiento</h2>
      <p>La seguridad no significa comodidad permanente. Significa que el sistema puede procesar información difícil sin colapsar, castigar o negar lo que aparece.</p>
      <h2>Qué observa COIREA</h2>
      <p>COIREA lee señales de colaboración, liderazgo y bienestar para entender si la organización puede sostener conversaciones honestas. Porque una verdad que llega tarde suele costar mucho más que una verdad escuchada a tiempo.</p>
    </article>`,
  },
  "what-s-missing-in-company-culture-today": {
    title: "Qué falta hoy en la cultura de las empresas",
    preview: "A muchas culturas organizacionales no les falta inspiración. Les falta coherencia entre lo que dicen, lo que miden y lo que sostienen.",
    body: `<article>
      <p>Hoy muchas empresas hablan de cultura, propósito y bienestar. Pero las personas sienten rápidamente cuándo esas palabras no están conectadas con la experiencia diaria.</p>
      <p>Lo que suele faltar no es más lenguaje. Es coherencia.</p>
      <h2>La brecha cultural</h2>
      <p>La brecha aparece cuando una organización dice valorar la colaboración, pero recompensa la competencia interna; dice valorar la innovación, pero castiga el error; dice cuidar a las personas, pero diseña ritmos imposibles de sostener.</p>
      <h2>La cultura como sistema</h2>
      <p>La cultura se fortalece cuando propósito, liderazgo, estructura y bienestar se alinean. COIREA ayuda a ver dónde esa alineación se rompe y qué patrón conviene trabajar primero.</p>
    </article>`,
  },
  "conscious-companies-and-leaders-keys-to-sustainable-success": {
    title: "Empresas y líderes conscientes: claves para un éxito sostenible",
    preview: "El liderazgo consciente no es suavidad. Es presencia, responsabilidad y capacidad de leer el impacto que las decisiones tienen en todo el sistema.",
    body: `<article>
      <p>Una empresa consciente entiende que rendimiento y humanidad no son fuerzas opuestas. El éxito sostenible aparece cuando la organización puede crecer sin desconectarse de las personas que la hacen posible.</p>
      <h2>Qué distingue a un liderazgo consciente</h2>
      <ul>
        <li>Observa su impacto en el sistema.</li>
        <li>Toma decisiones con claridad y responsabilidad.</li>
        <li>Puede sostener conversaciones difíciles sin perder presencia.</li>
        <li>Diseña condiciones para que otros también lideren.</li>
      </ul>
      <h2>Sostenibilidad humana</h2>
      <p>El liderazgo consciente no busca hacer más con menos hasta agotar el sistema. Busca crear coherencia: dirección clara, confianza suficiente, estrategia aterrizada y capacidad sostenible.</p>
      <p>COIREA convierte estas dimensiones en señales visibles para que los líderes puedan actuar antes de que la tensión se transforme en crisis.</p>
    </article>`,
  },
  "10-well-being-programs": {
    title: "Programas de bienestar laboral: 10 ejemplos clave para tu empresa",
    preview: "El bienestar no debería ser un beneficio aislado. Debe integrarse al diseño real del trabajo, los ritmos y la cultura.",
    body: `<article>
      <p>El bienestar organizacional no se resuelve solo con actividades puntuales. Un programa de bienestar funciona cuando toca la forma en que el trabajo está diseñado.</p>
      <h2>Ejemplos de prácticas útiles</h2>
      <ul>
        <li>Pulsos de energía y carga de trabajo.</li>
        <li>Rituales de cierre y recuperación después de proyectos intensos.</li>
        <li>Revisión de reuniones y foco.</li>
        <li>Espacios de conversación segura.</li>
        <li>Prácticas de regulación antes de decisiones complejas.</li>
        <li>Claridad de prioridades para reducir urgencia artificial.</li>
        <li>Diseño de roles que evite sobrecarga invisible.</li>
        <li>Medición de riesgo de burnout.</li>
        <li>Feedback temprano sobre tensiones del sistema.</li>
        <li>Acompañamiento de liderazgo para sostener cambios.</li>
      </ul>
      <p>COIREA mira el bienestar como una dimensión estructural del rendimiento, no como un accesorio.</p>
    </article>`,
  },
  "strategic-leadership-retreats-": {
    title: "Retiros estratégicos de liderazgo: un catalizador para la transformación",
    preview: "Un retiro bien diseñado no es una pausa decorativa. Puede ser el espacio donde el sistema logra verse y decidir distinto.",
    body: `<article>
      <p>Los equipos de liderazgo suelen estar tan dentro de la operación que pierden perspectiva del sistema completo. Un retiro estratégico crea distancia suficiente para observar patrones, tensiones y decisiones que la urgencia diaria tapa.</p>
      <h2>Qué hace poderoso a un retiro</h2>
      <ul>
        <li>Claridad sobre las preguntas que importan.</li>
        <li>Seguridad para nombrar tensiones reales.</li>
        <li>Datos y señales que eviten conversaciones abstractas.</li>
        <li>Acuerdos concretos para volver a la operación con nuevo ritmo.</li>
      </ul>
      <h2>De inspiración a acción</h2>
      <p>El valor no está solo en el encuentro, sino en lo que cambia después. COIREA puede preparar el terreno leyendo señales del sistema antes del retiro y ayudando a convertir la claridad en seguimiento.</p>
    </article>`,
  },
  "regenerative-business-restoring-planet-and-society": {
    title: "Negocios regenerativos: restaurar planeta, sociedad y organizaciones",
    preview: "Lo regenerativo no es solo impacto externo. También implica diseñar organizaciones que restauren capacidad humana y relacional.",
    body: `<article>
      <p>Un negocio regenerativo no se conforma con reducir daño. Busca restaurar capacidad: en el planeta, en las comunidades y también dentro de la propia organización.</p>
      <p>Muchas empresas con propósito cuidan su impacto externo mientras internamente sostienen ritmos que agotan a las personas. Esa contradicción termina debilitando la misión.</p>
      <h2>Regenerar desde dentro</h2>
      <p>La regeneración empieza por mirar cómo se toman decisiones, cómo se distribuye la carga, cómo se cuida la energía y cómo se sostiene la colaboración.</p>
      <h2>El rol de COIREA</h2>
      <p>COIREA ayuda a organizaciones con propósito a medir y fortalecer las condiciones internas que permiten que el impacto sea sostenible en el tiempo.</p>
    </article>`,
  },
  "ancient-tools-modern-performance": {
    title: "Bienestar en el trabajo: herramientas antiguas para equipos modernos",
    preview: "Respiración, pausa, presencia y escucha no son prácticas blandas. Son capacidades operativas para sistemas bajo presión.",
    body: `<article>
      <p>En un mundo de trabajo acelerado, algunas herramientas antiguas vuelven a tener sentido: respiración, pausa, silencio, presencia, escucha profunda y regulación del cuerpo.</p>
      <p>No son prácticas decorativas. Ayudan a que las personas tomen mejores decisiones, escuchen señales tempranas y respondan con más claridad bajo presión.</p>
      <h2>Rendimiento y regulación</h2>
      <p>Un sistema desregulado se vuelve reactivo. Interpreta tensión como amenaza, evita conversaciones difíciles y consume energía en protección. La regulación permite abrir espacio entre estímulo y respuesta.</p>
      <h2>Integrar sin forzar</h2>
      <p>El bienestar real no exige convertir la empresa en un retiro espiritual. Requiere insertar pequeñas prácticas en momentos clave del trabajo: antes de reuniones difíciles, después de cierres intensos y durante ciclos de alta exigencia.</p>
    </article>`,
  },
  "conscious-leadership-practice": {
    title: "Liderazgo consciente en la práctica",
    preview: "El liderazgo consciente se demuestra en cómo una persona decide, escucha, regula su energía y sostiene conversaciones difíciles.",
    body: `<article>
      <p>El liderazgo consciente no es una identidad. Es una práctica. Aparece en momentos pequeños y repetidos: cuando algo sale mal, cuando alguien desafía una decisión, cuando el sistema necesita verdad y no solo tranquilidad.</p>
      <h2>Prácticas concretas</h2>
      <ul>
        <li>Pausar antes de responder desde reactividad.</li>
        <li>Preguntar qué señal trae una tensión antes de cerrarla.</li>
        <li>Nombrar expectativas con claridad.</li>
        <li>Escuchar cómo las decisiones impactan al sistema completo.</li>
        <li>Revisar incoherencias entre discurso y comportamiento.</li>
      </ul>
      <p>COIREA ayuda a líderes y equipos a hacer visibles esas dinámicas para que el liderazgo deje de depender solo de intención y se vuelva una capacidad del sistema.</p>
    </article>`,
  },
};

function sortBlogPosts(posts = []) {
  return [...posts].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

let blogPostsCache = null;
let blogPostsPromise = null;

async function loadBlogPosts() {
  if (blogPostsCache) return blogPostsCache;
  if (!blogPostsPromise) {
    blogPostsPromise = import("./data/migratedPosts.json").then((module) => {
      blogPostsCache = sortBlogPosts(module.default || []);
      return blogPostsCache;
    });
  }
  return blogPostsPromise;
}

function normalizeAuthor(author) {
  return author?.trim() || "María José Figueroa";
}

function formatPostDate(dateString, withDay = false, locale = "en-US") {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    ...(withDay ? { day: "numeric" } : {}),
  });
}

function stripHtml(html = "") {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function estimateReadingTime(html = "") {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

function extractFirstImage(html = "") {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match?.[1] || "";
}

function sanitizeBlogHtml(html = "") {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/\shref=["']javascript:[^"']*["']/gi, "")
    .replace(/\ssrc=["']javascript:[^"']*["']/gi, "");
}

function displayCluster(cluster = "", title = "") {
  const normalized = `${cluster} ${title}`.toLowerCase();
  if (normalized.includes("coirea voices")) return "COIREA Voices";
  if (normalized.includes("conscious")) return "Leadership Consciousness";
  if (normalized.includes("stories")) return "Stories";
  if (normalized.includes("business pillars") || normalized.includes("operating system") || normalized.includes("well-being")) return "People Operating System";
  return "Workplace Evolution";
}

function localizedCluster(cluster = "", title = "", spanish = isSpanishPath()) {
  const label = displayCluster(cluster, title);
  return spanish ? spanishClusterLabels[label] || label : englishClusterLabels[label] || label;
}

function localizedPost(post, spanish = isSpanishPath()) {
  if (!post) return post;
  if (!spanish) return post;
  const fallback = spanishPostFallbacks[post.slug] || {};
  const title = post.title_es || fallback.title || translateSpanishText(post.title);
  const preview = post.preview_snippet_es || fallback.preview || translateSpanishText(post.preview_snippet);
  const body = post.body_content_es || post.body_content;
  const directAnswer = post.direct_answer_es || "";
  return {
    ...post,
    title,
    preview_snippet: preview,
    body_content: body,
    direct_answer: directAnswer,
    seo_title: post.seo_title_es || (title ? `${title} | COIREA Insights` : post.seo_title),
    meta_description: post.meta_description_es || preview || post.meta_description,
    tags: (post.tags_es || post.tags || []).map((tag) => translateSpanishText(tag)),
  };
}

function localizedPosts(posts = [], spanish = isSpanishPath()) {
  return posts.map((post) => localizedPost(post, spanish));
}

function clusterClass(cluster = "") {
  const normalized = cluster.toLowerCase();
  if (normalized.includes("voices")) return "category-tag--voices";
  if (normalized.includes("leadership")) return "category-tag--leadership-consciousness";
  if (normalized.includes("workplace")) return "category-tag--workplace-evolution";
  if (normalized.includes("stories")) return "category-tag--stories";
  if (normalized.includes("people")) return "category-tag--people-operating-system";
  return "category-tag--workplace-evolution";
}

function getArticleConceptLinks(post) {
  if (!post) return [];
  const searchable = `${post.title} ${post.cluster} ${(post.tags || []).join(" ")} ${post.preview_snippet} ${stripHtml(post.body_content)}`.toLowerCase();
  const links = [
    {
      label: "People Operating System",
      href: "/insights/what-is-a-people-operating-system",
      text: "The core COIREA concept behind organizational coherence.",
    },
    {
      label: "Book a Conversation",
      href: "/conversation",
      text: "Apply to explore whether COIREA is the right fit.",
    },
  ];

  if (/ovi|vitality|diagnostic|measure|score|scanner|health/.test(searchable)) {
    links.splice(1, 0, {
      label: "OVI",
      href: "/answer-engine.md",
      text: "The Organizational Vitality Index across COIREA's five dimensions.",
    });
  }

  if (/gia|ai|artificial intelligence|signal|insight|intelligence|platform/.test(searchable)) {
    links.splice(1, 0, {
      label: "GiA",
      href: "/answer-engine.md",
      text: "Guided Intelligence for Alignment turns signals into next actions.",
    });
  }

  if (/well-being|burnout|resilience|sustainable|regenerative|culture|leadership|collaboration/.test(searchable)) {
    links.splice(1, 0, {
      label: "COIREA Insights",
      href: "/insights",
      text: "More essays on leadership, culture, and organizational evolution.",
    });
  }

  return links.slice(0, 5);
}

function useMigratedBlogPosts() {
  const [state, setState] = useState({
    posts: blogPostsCache || [],
    loading: !blogPostsCache,
    error: "",
  });

  useEffect(() => {
    let active = true;
    loadBlogPosts()
      .then((posts) => {
        if (active) setState({ posts, loading: false, error: "" });
      })
      .catch(() => {
        if (active) setState({ posts: [], loading: false, error: "Insights could not be loaded right now." });
      });
    return () => {
      active = false;
    };
  }, []);

  return state;
}

function useMigratedBlogPost(slug) {
  const [state, setState] = useState({
    post: blogPostsCache?.find((item) => item.slug === slug) || null,
    posts: blogPostsCache || [],
    loading: !blogPostsCache,
    error: "",
  });

  useEffect(() => {
    let active = true;
    loadBlogPosts()
      .then((posts) => {
        if (!active) return;
        const post = posts.find((item) => item.slug === slug) || null;
        setState({ post, posts, loading: false, error: post ? "" : "This post was not found." });
      })
      .catch(() => {
        if (active) setState({ post: null, posts: [], loading: false, error: "This post could not be loaded right now." });
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return state;
}

function upsertJsonLd(id, data) {
  if (typeof document === "undefined") return;
  let script = document.getElementById(id);
  if (!script) {
    script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = id;
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

function removeJsonLd(id) {
  if (typeof document === "undefined") return;
  document.getElementById(id)?.remove();
}

const platformPillars = [
  ["Vision", "Clarity and Direction", "Anchors decisions in shared direction, reducing drift and internal friction."],
  ["Leadership", "Ownership and Accountability", "Clarifies roles, decision rights, and responsibility so authority is distributed with trust."],
  ["Collaboration", "Trust and Coordination", "Reduces silos and strengthens feedback, communication, and collective intelligence."],
  ["Well-Being", "Energy and Sustainability", "Makes capacity, burnout signals, and resilience visible before they affect performance."],
  ["Strategy & Execution", "Structure and Momentum", "Connects long-term vision to quarterly priorities, ownership, and measurable progress."],
];

const foundingStewards = [
  {
    name: "Juan Carlos",
    role: "Systemic vision",
    contribution: "Systemic gaze",
    location: "Ecuador",
    photo: "/assets/stewards/juan_carlos.jpg",
    description: "Accompanying organizations to see what the system already knows about itself before touching anything.",
    bio: [
      "From the middle of the world, I have spent more than two decades weaving networks among territories, organizations, and institutions. My work has always been the same, though it has taken different forms: accompanying companies, communities, and leaders to build regenerative models that are not imposed on the territory, but emerge from it.",
      "I have collaborated with international organizations including UNESCO, the European Union, the Presencing Institute, and the World Bank. From public service, I have designed territorial, agricultural, and educational policy in highly complex contexts.",
      "What moves me, always, is the same question: what does this system want to do with its own intelligence? In COIREA I found a body where that question has a home.",
    ],
  },
  {
    name: "Tanya",
    role: "Systemic trust",
    contribution: "Systemic trust",
    location: "Chile",
    photo: "/assets/stewards/tanya.jpeg",
    description: "Holding collective processes with care, especially when something can no longer continue as before.",
    bio: [
      "From Valparaíso, with global reach, I have spent more than fifteen years accompanying organizations in their transition processes. My work lives in the territories that systems usually avoid: ambiguity, difficult conversations, and necessary closures.",
      "I dedicate myself to organizational social regeneration. I actively drive diversity and inclusion processes, accompanying women's networks and affinity groups from Conscious Relational Leadership.",
      "I believe systems do not change only by strategy. They transform when care allows people to collaborate and dissent without losing themselves in the attempt. Through Systemic Trust, I facilitate the network that sustains organizations when everything else is in transition.",
    ],
  },
  {
    name: "Gabriela",
    role: "Natural systems intelligence",
    contribution: "Natural intelligence",
    location: "Peru",
    photo: "/assets/stewards/gabriela.jpg",
    description: "A biologist who reads organizations as ecosystems, from the inside out.",
    bio: [
      "My path began at the root, deciphering life from biology, and then expanded toward environmental management, sustainability, and circular economy. Today, that sap nourishes my vocation for personal and organizational regeneration.",
      "Walking alongside diverse public and private organizations, I discovered a silent truth in work ecosystems: the internal disconnection we inhabit is the same crack that separates us from collective purpose.",
      "Inspired by the vital link between mental health and reconnection with the natural, I have learned to observe from stillness. My compass is simple: remember that we are nature.",
    ],
  },
  {
    name: "Marcela",
    role: "Coherence",
    contribution: "Coherence",
    location: "Argentina",
    photo: "/assets/stewards/marcela.jpeg",
    description: "Accompanying leaders and teams back to alignment when doing has outpaced being.",
    bio: [
      "With my gaze on the present and on the speed at which the world evolves, I build network. Today, alongside COIREA, I accompany people, leaders, and companies to walk through life models with a unique perspective: integrating who we are into each of our roles.",
      "For two decades I grew, learned, and developed in the world of Latin American organizations, especially in the financial sector, from the perspective of business growth and the implementation of technology to simplify and make organizations profitable.",
      "Today I walk with my eyes set on accompanying this historic moment in which everything will take a new course alongside AI and new technologies. COIREA brings a new way to walk hand in hand with transformation, in a simpler and more guided way.",
    ],
  },
];

const visionValues = [
  ["Clarity of Purpose", "Design from the inside out, anchored in strategic vision and long-term direction."],
  ["Coherence at Every Level", "Align purpose, leadership, culture, teams, and decisions across the system."],
  ["Human-Centered Systems", "People are not separate from performance. They are the system."],
  ["Reciprocity as Strategy", "Regeneration begins with how we relate to ourselves, to others, and to the system."],
];

const aboutFaqs = [
  ["What is COIREA?", "COIREA is a People Operating System, an organizational intelligence platform that helps purpose-driven organizations measure systemic health and align execution across five pillars: Vision, Leadership, Strategy, Collaboration, and Well-Being."],
  ["What is OVI?", "The Organizational Vitality Index is a 0-100 composite score that maps your organization's state: Systemic Coherence (80-100), Emerging Alignment (60-79), Fragile Stability (40-59), or Structural Risk (0-39). It updates continuously as your organization evolves."],
  ["What is GiA?", "GiA stands for Guided Intelligence for Alignment, COIREA's trained organizational AI. Unlike generic tools, GiA learns from your organization's own signals and surfaces them in a Signal, Insight, Question format, built for reflection and action, not just reporting."],
  ["What does COIREA do with our data?", "Intelligence is generated from inside your own system. Your data is not shared, sold, or used for cross-organization benchmarking by default. Your organization's signals belong to your organization."],
  ["Who is COIREA built for?", "COIREA works best with founder-led or mission-driven organizations between 15 and 300 people, typically navigating growth complexity, team misalignment, or a leadership transition. If you're not sure whether it's a fit, the first step is a short, honest conversation."],
  ["How does the SOIL assessment work?", "SOIL is COIREA's entry phase. It starts with a diagnostic conversation and an OVI measurement across all five pillars. Within 30 days, you have a clear picture of where your system is strong and where it's leaking energy, and a specific roadmap for what to strengthen first."],
];

const founderTags = ["Systems thinking", "Organizational design", "Regenerative business", "Latam"];

const naturePrinciples = [
  ["Living systems", "Nature does not separate intelligence from relationship. COIREA reads organizations the same way: as connected systems where each signal affects the whole."],
  ["Regeneration", "A healthy organization is not only efficient. It renews energy, trust, clarity, and capacity as it grows."],
  ["Distributed intelligence", "Like a forest, an organization already holds information everywhere. COIREA helps leaders listen to it without reducing people to data points."],
];

function getCurrentPathname() {
  return typeof window === "undefined" ? "/" : window.location.pathname || "/";
}

function isSpanishPath(pathname = getCurrentPathname()) {
  return pathname === "/es" || pathname.startsWith("/es/");
}

function routeFromPath(pathname = getCurrentPathname()) {
  const path = pathname || "/";
  if (path === "/es") return "/";
  return path.replace(/^\/es(?=\/)/, "") || "/";
}

const spanishTextMap = {
  "Home": "Inicio",
  "Insights": "Insights",
  "About Us": "Sobre COIREA",
  "Book a Conversation": "Agendar una conversación",
  "Book a conversation": "Agendar una conversación",
  "Book a call to see it live": "Agenda una llamada para verlo en vivo",
  "See how it works": "Ver cómo funciona",
  "See the system": "Ver el sistema",
  "The People Operating System": "El People Operating System",
  "COIREA · People Operating System": "COIREA · People Operating System",
  "Make the human system behind your results visible.": "Haz visible el sistema humano detrás de tus resultados.",
  "Organizational intelligence and human stewardship for purpose-driven organizations that are growing. Because growth should increase coherence, not deplete capacity.": "Inteligencia organizacional y acompañamiento humano para organizaciones con propósito que están creciendo. Porque el crecimiento debería aumentar la coherencia, no agotar la capacidad.",
  "AI + Human Wisdom. Grounded in systemic thinking.": "IA + sabiduría humana. Basado en pensamiento sistémico.",
  "Live system view": "Vista viva del sistema",
  "People Operating System": "People Operating System",
  "Updated now": "Actualizado ahora",
  "system score": "puntaje del sistema",
  "Scores shown are illustrative. In your live platform, these update continuously.": "Los puntajes son ilustrativos. En la plataforma real se actualizan continuamente.",
  "GiA insight": "Insight de GiA",
  "View insight": "Ver insight",
  "Vision": "Visión",
  "Leadership": "Liderazgo",
  "Strategy": "Estrategia",
  "Collaboration": "Colaboración",
  "Well-Being": "Bienestar",
  "Five dimensions that determine if your organization can grow without breaking.": "Cinco dimensiones que determinan si tu organización puede crecer sin romperse.",
  "The People Operating System is not a framework to read. It is a living structure to measure, align, and strengthen over time.": "El People Operating System no es un marco para leer. Es una estructura viva para medir, alinear y fortalecer con el tiempo.",
  "Explore the system": "Explora el sistema",
  "Watch the system move, or select a dimension to explore.": "Observa cómo se mueve el sistema o selecciona una dimensión para explorar.",
  "Explore": "Explorar",
  "signal": "señal",
  "What this affects": "Lo que afecta",
  "Reflection question": "Pregunta de reflexión",
  "Scores are illustrative. In the live platform, they update as the organization evolves.": "Los puntajes son ilustrativos. En la plataforma real se actualizan a medida que la organización evoluciona.",
  "The platform": "La plataforma",
  "A platform that reads the signals your organization is already sending.": "Una plataforma que lee las señales que tu organización ya está enviando.",
  "Real scores. Real patterns. Real action. COIREA follows the path from what people feel, to what the system is signaling, to what leaders can do next.": "Puntajes reales. Patrones reales. Acción real. COIREA acompaña el camino desde lo que las personas sienten, hacia lo que el sistema está señalando, y hacia lo que los líderes pueden hacer después.",
  "Listen before friction becomes visible": "Escuchar antes de que la fricción se vuelva visible",
  "Surveys, reflection, behavior, and context reveal what leaders usually hear too late.": "Encuestas, reflexión, comportamiento y contexto revelan lo que los líderes suelen escuchar demasiado tarde.",
  "See the pattern beneath the symptom": "Ver el patrón debajo del síntoma",
  "GiA connects signals across vision, leadership, strategy, collaboration, and well-being.": "GiA conecta señales entre visión, liderazgo, estrategia, colaboración y bienestar.",
  "Move with human stewardship": "Avanzar con acompañamiento humano",
  "A Steward helps leaders interpret the signal and choose the right next move.": "Un Steward ayuda a los líderes a interpretar la señal y elegir el siguiente movimiento correcto.",
  "Measure whether the system is changing": "Medir si el sistema está cambiando",
  "OVI shows whether alignment, trust, and execution are improving over time.": "El OVI muestra si la alineación, la confianza y la ejecución mejoran con el tiempo.",
  "COIREA system tour": "Tour del sistema COIREA",
  "20 sec loop": "Recorrido de 20 seg",
  "Sense": "Sentir",
  "Survey signals arrive": "Llegan señales de encuestas",
  "Read": "Leer",
  "GiA detects patterns": "GiA detecta patrones",
  "Act": "Actuar",
  "Leaders align next moves": "Los líderes alinean los próximos pasos",
  "SOIL": "SOIL",
  "Real platform preview": "Vista real de la plataforma",
  "Preview the dashboard flow: OVI score, pillar signals, and GiA prompts moving from signal to insight to action.": "Vista previa del flujo del dashboard: puntaje OVI, señales por pilar y prompts de GiA que avanzan de señal a insight y acción.",
  "Signal detected": "Señal detectada",
  "Difficulty speaking up with managers appears across multiple responses.": "La dificultad para hablar con managers aparece en múltiples respuestas.",
  "The organization is already talking. COIREA listens for the signals leaders usually hear too late.": "La organización ya está hablando. COIREA escucha las señales que los líderes suelen oír demasiado tarde.",
  "The hidden tension becomes visible.": "La tensión oculta se vuelve visible.",
  "Insight": "Insight",
  "Psychological safety is fragile at the leadership interface.": "La seguridad psicológica está frágil en la relación con el liderazgo.",
  "GiA connects the signal across collaboration and leadership, separating isolated comments from a real system pattern.": "GiA conecta la señal entre colaboración y liderazgo, separando comentarios aislados de un patrón real del sistema.",
  "The symptom becomes a pattern.": "El síntoma se convierte en patrón.",
  "Next action": "Siguiente acción",
  "Review collaboration and leadership together with a Steward.": "Revisar colaboración y liderazgo junto a un Steward.",
  "The platform turns the pattern into a focused next move, supported by human judgment and measurable follow-through.": "La plataforma convierte el patrón en un siguiente paso enfocado, apoyado por criterio humano y seguimiento medible.",
  "Leaders hear the truth earlier.": "Los líderes escuchan la verdad antes.",
  "View full analysis": "Ver análisis completo",
  "High": "Alto",
  "Medium": "Medio",
  "Low": "Bajo",
  "Suggested actions": "Acciones sugeridas",
  "Manager listening ritual": "Ritual de escucha con managers",
  "Leadership calibration": "Calibración de liderazgo",
  "Team norms reset": "Renovar acuerdos del equipo",
  "High impact": "Alto impacto",
  "Medium impact": "Impacto medio",
  "The business impact": "El impacto en el negocio",
  "Turn hidden friction into visible momentum.": "Convierte fricción oculta en momentum visible.",
  "Before COIREA, the company may still be moving, but energy leaks through miscommunication, rework, bottlenecks, and invisible capacity strain. COIREA makes those patterns visible, then helps leaders convert them into aligned action.": "Antes de COIREA, la empresa puede seguir moviéndose, pero pierde energía en mala comunicación, retrabajo, cuellos de botella y desgaste invisible. COIREA hace visibles esos patrones y ayuda a los líderes a convertirlos en acción alineada.",
  "Before COIREA": "Antes de COIREA",
  "The system is working, but leaking energy.": "El sistema funciona, pero pierde energía.",
  "unclear center": "centro poco claro",
  "The same decision, postponed again": "La misma decisión, postergada otra vez",
  "The same meeting, every other week": "La misma reunión, semana por medio",
  "Good people who quietly disengage": "Buenas personas que se desconectan en silencio",
  "With COIREA": "Con COIREA",
  "The system connects and starts moving in rhythm.": "El sistema se conecta y empieza a moverse en ritmo.",
  "living signal": "señal viva",
  "Shared visibility": "Visibilidad compartida",
  "Aligned decisions": "Decisiones alineadas",
  "Focused execution": "Ejecución enfocada",
  "Sustained capacity": "Capacidad sostenible",
  "Early signals": "Señales tempranas",
  "Leadership aligned on the same signal": "Liderazgo alineado sobre la misma señal",
  "Issues visible before they become crises": "Problemas visibles antes de convertirse en crisis",
  "Teams that move without constant realignment": "Equipos que avanzan sin realineación constante",
  "sees itself": "se ve a sí mismo",
  "The system": "El sistema",
  "GiA does not give generic answers. It reads your organization and helps you reflect.": "GiA no entrega respuestas genéricas. Lee tu organización y ayuda a reflexionar.",
  "GiA means Guided Intelligence for Alignment. Instead of external models, it learns from your organization's own signals and turns them into specific, contextual guidance.": "GiA significa Guided Intelligence for Alignment. En lugar de modelos externos, aprende de las señales de tu propia organización y las convierte en orientación específica y contextual.",
  "AI + Human Wisdom": "IA + sabiduría humana",
  "Question": "Pregunta",
  "What environment could you create so people feel safe enough to tell the truth early?": "¿Qué entorno podrías crear para que las personas se sientan lo suficientemente seguras para decir la verdad antes?",
  "Is COIREA for you?": "¿Es COIREA para ti?",
  "Starting signal": "Señal inicial",
  "Apply to work with COIREA": "Postular para trabajar con COIREA",
  "Try again": "Intentar de nuevo",
  "Ready for next step": "Listo para el siguiente paso",
  "Keep going": "Sigue avanzando",
  "Questions leaders ask": "Preguntas que hacen los líderes",
  "Clear answers about COIREA and the People Operating System.": "Respuestas claras sobre COIREA y el People Operating System.",
  "These answers are written for leaders evaluating COIREA.": "Estas respuestas están escritas para líderes que evalúan COIREA.",
  "Read the full People Operating System article": "Leer el artículo completo sobre People Operating System",
  "Is Your Organization Ready to See Itself Clearly?": "¿Está tu organización lista para verse con claridad?",
  "COIREA is not for every organization. It is for purpose-driven organizations of 15 to 300 people that are growing, misaligned, or in a leadership transition, and are ready to look at it honestly.": "COIREA no es para todas las organizaciones. Es para organizaciones con propósito de 15 a 300 personas que están creciendo, desalineadas o en transición de liderazgo, y que están listas para mirarlo honestamente.",
  "Every organization enters with a Steward. This is not a software subscription. It is an accompanied transformation. Applications are reviewed personally.": "Cada organización entra con un Steward. Esto no es una suscripción de software. Es una transformación acompañada. Las solicitudes se revisan personalmente.",
  "Start with fit.": "Empieza por conocernos.",
  "COIREA is for organizations that sense something needs to shift, and are ready to look at it honestly with the right support alongside them.": "COIREA es para organizaciones que sienten que algo necesita cambiar y están listas para mirarlo honestamente con el apoyo correcto.",
  "Complete the application below. If there is a genuine fit, COIREA will reach out within 5 business days.": "Completa la solicitud abajo. Si vemos que COIREA es para tu organización, te contactaremos dentro de 5 días hábiles.",
  "Who you are": "Quién eres",
  "Your name": "Tu nombre",
  "Email address": "Correo electrónico",
  "Organization name": "Nombre de la organización",
  "Your role": "Tu rol",
  "Your system": "Tu sistema",
  "Where does your organization feel the most friction right now? Select what resonates.": "¿Dónde siente más fricción tu organización ahora? Selecciona lo que resuene.",
  "Our direction isn't as shared as it needs to be": "Nuestra dirección no está tan compartida como debería",
  "Leadership doesn't always move as one": "El liderazgo no siempre se mueve como uno",
  "Our strategy doesn't translate into how we actually work day to day": "Nuestra estrategia no se traduce en cómo trabajamos día a día",
  "There are communication gaps between teams or levels": "Hay brechas de comunicación entre equipos o niveles",
  "The pace we're working at isn't sustainable": "El ritmo al que estamos trabajando no es sostenible",
  "What would shift in your organization if this changed?": "¿Qué cambiaría en tu organización si esto se moviera?",
  "2-3 sentences is enough": "2-3 frases son suficientes",
  "Context": "Contexto",
  "Team size": "Tamaño del equipo",
  "Send my application": "Enviar mi solicitud",
  "Sending...": "Enviando...",
  "A Steward reads every application personally. If there is a genuine fit, we will reach out within 5 business days.": "Un Steward lee cada solicitud personalmente. Si vemos que COIREA es para tu organización, te responderemos dentro de 5 días hábiles.",
  "About": "Sobre COIREA",
  "Organizations don't fail from lack of strategy. They fail when people can't sustain it.": "Las organizaciones no fallan por falta de estrategia. Fallan cuando las personas no pueden sostenerla.",
  "COIREA was founded to close the gap between how organizations are designed and how people actually experience them. Not through restructuring. Through coherence.": "COIREA nace para cerrar la brecha entre cómo se diseñan las organizaciones y cómo las personas realmente las viven. No a través de reestructuración. A través de coherencia.",
  "Inspired by nature": "Inspirado en la naturaleza",
  "COIREA is inspired by the intelligence of living systems.": "COIREA se inspira en la inteligencia de los sistemas vivos.",
  "Forests, mycelium, rivers, and ecosystems show us that resilience is relational. Nothing evolves alone. The same is true inside organizations.": "Bosques, micelio, ríos y ecosistemas nos muestran que la resiliencia es relacional. Nada evoluciona solo. Lo mismo ocurre dentro de las organizaciones.",
  "Living systems": "Sistemas vivos",
  "Regeneration": "Regeneración",
  "Distributed intelligence": "Inteligencia distribuida",
  "Why we exist": "Por qué existimos",
  "Organizations are living systems. When they're well-designed, people don't just work, they grow.": "Las organizaciones son sistemas vivos. Cuando están bien diseñadas, las personas no solo trabajan: crecen.",
  "Our mission is to help purpose-driven organizations measure and strengthen the conditions that allow both business and people to regenerate. We call this the People Operating System, five pillars that determine whether an organization can grow without breaking.": "Nuestra misión es ayudar a organizaciones con propósito a medir y fortalecer las condiciones que permiten que el negocio y las personas se regeneren. A esto le llamamos People Operating System: cinco pilares que determinan si una organización puede crecer sin romperse.",
  "What we believe": "Lo que creemos",
  "Frequently asked questions": "Preguntas frecuentes",
  "The concepts behind COIREA, clarified.": "Los conceptos detrás de COIREA, aclarados.",
  "Every organization enters with a Steward. Applications are reviewed personally so the first conversation begins with context, care, and honesty.": "Cada organización entra con un Steward. Las solicitudes se revisan personalmente para que la primera conversación comience con contexto, cuidado y honestidad.",
  "A Steward reads every application personally.": "Un Steward lee cada solicitud personalmente.",
  "If there is a genuine fit, COIREA will reach out within 5 business days.": "Si vemos que COIREA es para tu organización, te responderemos dentro de 5 días hábiles.",
  "Thinking for organizations ready to evolve.": "Ideas para organizaciones listas para evolucionar.",
  "Featured": "Destacado",
  "The Five Pillars of the People Operating System": "Los cinco pilares del People Operating System",
  "A guide to the five dimensions that determine how well your organization functions as a living system, and what to strengthen first.": "Una guía sobre las cinco dimensiones que determinan qué tan bien funciona tu organización como sistema vivo, y qué fortalecer primero.",
  "Read more": "Leer más",
  "Explore by theme": "Explorar por tema",
  "Search insights...": "Buscar insights...",
  "Loading posts...": "Cargando posts...",
  "insights available.": "insights disponibles.",
  "No insights match that search yet. Try another theme or keyword.": "Todavía no hay insights que coincidan. Prueba otro tema o palabra clave.",
  "The operating system for purpose-driven organizations.": "El sistema operativo de las organizaciones con propósito.",
  "Events": "Eventos",
  "Ask GiA": "Pregúntale a GiA",
  "Questions, clarity, or a human next step": "Preguntas, claridad o un siguiente paso humano",
  "Friendly guide, not a replacement for a human": "Guía cercana, no reemplazo de una persona",
  "Ask about COIREA, OVI, GiA...": "Pregunta sobre COIREA, OVI, GiA...",
  "Hi, I'm GiA. Think of me as a friendly guide inside COIREA. I can clarify doubts, help you explore what your organization may be sensing, and point you toward a Steward when a real conversation would be better.": "Hola, soy GiA. Piénsame como una guía cercana dentro de COIREA. Puedo aclarar dudas, ayudarte a explorar lo que tu organización podría estar sintiendo y orientarte hacia un Steward cuando una conversación humana sea mejor.",
  "Could COIREA help us?": "¿Podría COIREA ayudarnos?",
  "What does the platform do?": "¿Qué hace la plataforma?",
  "Who is GiA?": "¿Quién es GiA?",
  "Can I talk to someone?": "¿Puedo hablar con alguien?",
  "How does the first step work?": "¿Cómo funciona el primer paso?",
  "What should I ask a Steward?": "¿Qué debería preguntarle a un Steward?",
  "Show me something to read": "Muéstrame algo para leer",
  "Shared direction that acts as a structural force.": "Dirección compartida que actúa como una fuerza estructural.",
  "Direction is present, but it may not yet guide every decision under pressure.": "La dirección está presente, pero quizás todavía no guía cada decisión bajo presión.",
  "Prioritization": "Priorización",
  "Decision speed": "Velocidad de decisión",
  "Cultural alignment": "Alineación cultural",
  "Do people know what matters most when no leader is in the room?": "¿Las personas saben qué es lo más importante cuando ningún líder está en la sala?",
  "The quality of decisions, presence, and alignment between what leaders say and how the organization moves.": "La calidad de las decisiones, la presencia y la alineación entre lo que los líderes dicen y cómo se mueve la organización.",
  "Leadership energy is visible, but the system may be receiving mixed signals.": "La energía de liderazgo es visible, pero el sistema podría estar recibiendo señales mixtas.",
  "Ownership": "Responsabilidad",
  "Trust": "Confianza",
  "Escalation patterns": "Patrones de escalamiento",
  "Where are people waiting for permission instead of moving with clarity?": "¿Dónde están las personas esperando permiso en vez de moverse con claridad?",
  "The degree to which priorities are clear, shared, and connected to day-to-day execution.": "El grado en que las prioridades son claras, compartidas y conectadas con la ejecución diaria.",
  "Strategic intent is active, but daily work may still be pulling attention in too many directions.": "La intención estratégica está activa, pero el trabajo diario puede estar dispersando la atención en demasiadas direcciones.",
  "Focus": "Foco",
  "Execution rhythm": "Ritmo de ejecución",
  "Resource allocation": "Asignación de recursos",
  "Which priority is absorbing energy without moving the system forward?": "¿Qué prioridad está absorbiendo energía sin mover el sistema hacia adelante?",
  "How well teams communicate, coordinate, and build trust across roles and levels.": "Qué tan bien los equipos se comunican, coordinan y construyen confianza entre roles y niveles.",
  "The strongest friction is relational: information may be arriving late, softened, or fragmented.": "La fricción más fuerte es relacional: la información puede estar llegando tarde, suavizada o fragmentada.",
  "Feedback loops": "Ciclos de feedback",
  "Cross-team trust": "Confianza entre equipos",
  "Rework": "Retrabajo",
  "What truth is the organization learning too late?": "¿Qué verdad está aprendiendo la organización demasiado tarde?",
  "The structural conditions that allow people to perform sustainably without depleting capacity.": "Las condiciones estructurales que permiten rendir de forma sostenible sin agotar capacidad.",
  "Capacity is holding, but the system may be relying on personal resilience more than healthy structure.": "La capacidad se sostiene, pero el sistema podría estar dependiendo más de resiliencia personal que de una estructura sana.",
  "Burnout risk": "Riesgo de burnout",
  "Retention": "Retención",
  "Sustainable performance": "Rendimiento sostenible",
  "Where is performance being maintained by exhaustion?": "¿Dónde se está sosteniendo el rendimiento a costa del agotamiento?",
  "Vision is present, but not yet guiding every decision.": "La visión está presente, pero aún no guía cada decisión.",
  "GiA is seeing moments where priorities may still depend on leadership interpretation instead of shared direction.": "GiA observa momentos donde las prioridades todavía pueden depender de la interpretación del liderazgo en vez de una dirección compartida.",
  "Leadership signals are active, but alignment may be uneven.": "Las señales de liderazgo están activas, pero la alineación puede ser desigual.",
  "GiA suggests reviewing where ownership, permission, and decision rights are slowing the system down.": "GiA sugiere revisar dónde la responsabilidad, el permiso y los derechos de decisión están ralentizando el sistema.",
  "Strategy has momentum, but focus may be spreading too thin.": "La estrategia tiene momentum, pero el foco puede estar demasiado disperso.",
  "GiA is detecting a gap between strategic intent and what teams are actually protecting day to day.": "GiA detecta una brecha entre la intención estratégica y lo que los equipos realmente protegen día a día.",
  "Collaboration is limiting the system's evolutionary potential.": "La colaboración está limitando el potencial evolutivo del sistema.",
  "People are holding back with managers. Review collaboration and leadership together.": "Las personas se están guardando cosas con sus managers. Revisa colaboración y liderazgo en conjunto.",
  "Well-Being is holding, but capacity may depend on personal resilience.": "El bienestar se sostiene, pero la capacidad puede depender de resiliencia personal.",
  "GiA recommends checking whether sustainable performance is designed into the system or carried by individuals.": "GiA recomienda revisar si el rendimiento sostenible está diseñado en el sistema o si lo cargan las personas.",
  "When something goes wrong, people in my organization know instinctively what the right call is, without needing to ask me.": "Cuando algo sale mal, las personas en mi organización saben instintivamente cuál es la decisión correcta, sin tener que preguntarme.",
  "My leadership team has the difficult conversations about what isn't working, not just about what is.": "Mi equipo de liderazgo tiene conversaciones difíciles sobre lo que no está funcionando, no solo sobre lo que sí funciona.",
  "The priorities we agreed on three months ago still reflect what people are actually working on today.": "Las prioridades que acordamos hace tres meses todavía reflejan lo que las personas realmente están trabajando hoy.",
  "People in my organization speak up when they see something going wrong, even when it's uncomfortable to do so.": "Las personas en mi organización hablan cuando ven que algo va mal, incluso cuando hacerlo es incómodo.",
  "My highest performers are also the most sustainable in how they work, I'm not worried about losing them.": "Mis personas de mayor rendimiento también trabajan de forma sostenible; no me preocupa perderlas.",
  "60-second system signal check": "Chequeo de señales del sistema en 60 segundos",
  "Answer honestly. This is not a scorecard. It is a first signal of how your organization behaves under pressure.": "Responde con honestidad. Esto no es una evaluación final. Es una primera señal de cómo se comporta tu organización bajo presión.",
  "Five dimensions": "Cinco dimensiones",
  "One starting signal": "Una señal inicial",
  "Clear next step": "Siguiente paso claro",
  "OVI tiers": "Niveles OVI",
  "Systemic Coherence": "Coherencia sistémica",
  "Emerging Alignment": "Alineación emergente",
  "Fragile Stability": "Estabilidad frágil",
  "Structural Risk": "Riesgo estructural",
  "OVI scoring tiers": "Niveles de puntaje OVI",
  "Diagnostic progress": "Progreso del diagnóstico",
  "Choose the number that feels most true today.": "Elige el número que se sienta más verdadero hoy.",
  "Rate from strongly disagree to strongly agree": "Califica desde muy en desacuerdo hasta muy de acuerdo",
  "Signal captured": "Señal capturada",
  "Strongly disagree": "Muy en desacuerdo",
  "Strongly agree": "Muy de acuerdo",
  "Starting system signal": "Señal inicial del sistema",
  "Pattern emerging": "Patrón emergente",
  "Early signal": "Señal temprana",
  "Awaiting first signal": "Esperando la primera señal",
  "Your system may be carrying hidden friction.": "Tu sistema podría estar cargando fricción oculta.",
  "A full COIREA diagnostic would help identify where energy is leaking and which dimension needs attention first.": "Un diagnóstico completo de COIREA ayudaría a identificar dónde se está filtrando energía y qué dimensión necesita atención primero.",
  "Your system shows potential, but alignment may be inconsistent.": "Tu sistema muestra potencial, pero la alineación puede ser inconsistente.",
  "There are useful signals here. COIREA can help connect them across the five dimensions before friction becomes structural.": "Hay señales útiles aquí. COIREA puede ayudar a conectarlas entre las cinco dimensiones antes de que la fricción se vuelva estructural.",
  "Your system may already have strong coherence.": "Tu sistema podría tener una coherencia fuerte.",
  "COIREA can help protect that coherence as the organization grows, adds complexity, or enters a new strategic phase.": "COIREA puede ayudar a proteger esa coherencia mientras la organización crece, suma complejidad o entra en una nueva etapa estratégica.",
  "What is COIREA?": "¿Qué es COIREA?",
  "COIREA is a People Operating System: it makes the human system behind your results visible so your organization can grow without breaking. It combines a platform (OVI and GiA) with the guidance of a certified Steward.": "COIREA es un People Operating System: hace visible el sistema humano detrás de tus resultados para que tu organización crezca sin romperse. Combina una plataforma (OVI y GiA) con el acompañamiento de un Steward certificado.",
  "What is a People Operating System?": "¿Qué es un People Operating System?",
  "A People Operating System is the living structure behind how people make decisions, collaborate, execute strategy, and sustain performance. It makes the invisible patterns of an organization visible enough to improve.": "Un People Operating System es la estructura viva detrás de cómo las personas deciden, colaboran, ejecutan estrategia y sostienen rendimiento. Hace visibles los patrones invisibles de una organización para poder mejorarlos.",
  "Is COIREA a platform or a consultancy?": "¿COIREA es una plataforma o una consultoría?",
  "COIREA is both a platform and a strategic support system. The platform measures organizational health, while stewardship helps leaders interpret signals and turn insight into action.": "COIREA es una plataforma y también un sistema de acompañamiento estratégico. La plataforma mide salud organizacional, mientras el stewardship ayuda a interpretar señales y convertir insight en acción.",
  "What does COIREA measure?": "¿Qué mide COIREA?",
  "COIREA measures organizational health through five pillars: Vision, Leadership, Strategy, Collaboration, and Well-Being. Together, these pillars show whether the organization is coherent, aligned, and able to perform sustainably.": "COIREA mide la salud organizacional a través de cinco pilares: Visión, Liderazgo, Estrategia, Colaboración y Bienestar. Juntos muestran si la organización está coherente, alineada y puede rendir de forma sostenible.",
  "What is OVI?": "¿Qué es OVI?",
  "OVI means Organizational Vitality Index. It is COIREA's diagnostic view of how healthy and coherent an organization is across the five pillars.": "OVI significa Organizational Vitality Index. Es la mirada diagnóstica de COIREA sobre qué tan sana y coherente está una organización en los cinco pilares.",
  "What is GiA?": "¿Qué es GiA?",
  "GiA means Guided Intelligence for Alignment. It is COIREA's intelligence layer that turns organizational signals into questions, insights, and suggested next actions for leaders.": "GiA significa Guided Intelligence for Alignment. Es la capa de inteligencia de COIREA que convierte señales organizacionales en preguntas, insights y siguientes acciones sugeridas para líderes.",
  "Show more insights": "Mostrar más insights",
  "min read": "min de lectura",
  "By": "Por",
  "Direct answer": "Respuesta directa",
  "COIREA context": "Contexto COIREA",
  "Connect this insight to the system": "Conecta este insight con el sistema",
  "Keep reading": "Seguir leyendo",
  "Related insights": "Insights relacionados",
  "Back to Insights": "Volver a Insights",
  "Loading article...": "Cargando artículo...",
  "Preparing this COIREA insight.": "Preparando este insight de COIREA.",
  "Loading the article...": "Cargando el artículo...",
  "Post not found": "Artículo no encontrado",
  "This article could not be found.": "Este artículo no se pudo encontrar.",
  "The post may have moved or may not be published.": "El artículo puede haber cambiado de lugar o no estar publicado.",
  "COIREA insight": "Insight COIREA",
  "Select one": "Selecciona una opción",
  "Thank you. Your application was sent to COIREA. A Steward will review it personally.": "Gracias. Tu solicitud fue enviada a COIREA. Un Steward la revisará personalmente.",
  "The application form is ready, but the email service still needs to be connected. Please email hello@coirea.com directly for now.": "El formulario está listo, pero el servicio de email todavía necesita conectarse. Por ahora, escribe directamente a hello@coirea.com.",
  "Something went wrong. Please try again.": "Algo salió mal. Inténtalo nuevamente.",
  "Something went wrong. Please email hello@coirea.com directly.": "Algo salió mal. Por favor escribe directamente a hello@coirea.com.",
  "The core COIREA concept behind organizational coherence.": "El concepto central de COIREA detrás de la coherencia organizacional.",
  "Apply to explore whether COIREA is the right fit.": "Postula para explorar si COIREA es para tu organización.",
  "The Organizational Vitality Index across COIREA's five dimensions.": "El Organizational Vitality Index a través de las cinco dimensiones de COIREA.",
  "Guided Intelligence for Alignment turns signals into next actions.": "Guided Intelligence for Alignment convierte señales en siguientes acciones.",
  "More essays on leadership, culture, and organizational evolution.": "Más ensayos sobre liderazgo, cultura y evolución organizacional.",
  "The process": "El proceso",
  "Three phases. One continuous system.": "Tres fases. Un sistema continuo.",
  "Diagnose": "Diagnosticar",
  "The OVI maps the current state of your organization across all five pillars. This is the SOIL phase, where GiA surfaces the first signals and tensions.": "El OVI mapea el estado actual de tu organización en los cinco pilares. Esta es la etapa SOIL, donde GiA hace visibles las primeras señales y tensiones.",
  "Align and execute": "Alinear y ejecutar",
  "The five pillars are implemented step by step. A certified Steward accompanies the work.": "Los cinco pilares se implementan paso a paso. Un Steward certificado acompaña el trabajo.",
  "Evolve and regenerate": "Evolucionar y regenerar",
  "The organization keeps learning. Capacity grows alongside performance.": "La organización sigue aprendiendo. La capacidad crece junto con el rendimiento.",
  "Signal": "Señal",
  "Difficulty speaking up with managers is appearing across multiple responses.": "La dificultad para hablar con los managers está apareciendo en múltiples respuestas.",
  "Psychological safety is fragile at the leadership interface. This is a structural gap, not a personal issue.": "La seguridad psicológica está frágil en la relación con el liderazgo. Esto es una brecha estructural, no un problema personal.",
  "COIREA is a People Operating System, an organizational intelligence platform that helps purpose-driven organizations measure systemic health and align execution across five pillars: Vision, Leadership, Strategy, Collaboration, and Well-Being.": "COIREA es un People Operating System, una plataforma de inteligencia organizacional que ayuda a organizaciones con propósito a medir su salud sistémica y alinear la ejecución en cinco pilares: Visión, Liderazgo, Estrategia, Colaboración y Bienestar.",
  "The Organizational Vitality Index is a 0-100 composite score that maps your organization's state: Systemic Coherence (80-100), Emerging Alignment (60-79), Fragile Stability (40-59), or Structural Risk (0-39). It updates continuously as your organization evolves.": "El Organizational Vitality Index es un puntaje compuesto de 0 a 100 que ubica el estado de tu organización: Coherencia sistémica (80-100), Alineación emergente (60-79), Estabilidad frágil (40-59) o Riesgo estructural (0-39). Se actualiza continuamente a medida que tu organización evoluciona.",
  "GiA stands for Guided Intelligence for Alignment, COIREA's trained organizational AI. Unlike generic tools, GiA learns from your organization's own signals and surfaces them in a Signal, Insight, Question format, built for reflection and action, not just reporting.": "GiA significa Guided Intelligence for Alignment, la IA organizacional entrenada de COIREA. A diferencia de las herramientas genéricas, GiA aprende de las señales propias de tu organización y las presenta en un formato de Señal, Insight, Pregunta, pensado para la reflexión y la acción, no solo para reportar.",
  "What does COIREA do with our data?": "¿Qué hace COIREA con nuestros datos?",
  "Intelligence is generated from inside your own system. Your data is not shared, sold, or used for cross-organization benchmarking by default. Your organization's signals belong to your organization.": "La inteligencia se genera desde dentro de tu propio sistema. Tus datos no se comparten, venden ni se usan por defecto para comparar entre organizaciones. Las señales de tu organización le pertenecen a tu organización.",
  "Who is COIREA built for?": "¿Para quién está pensado COIREA?",
  "COIREA works best with founder-led or mission-driven organizations between 15 and 300 people, typically navigating growth complexity, team misalignment, or a leadership transition. If you're not sure whether it's a fit, the first step is a short, honest conversation.": "COIREA funciona mejor con organizaciones lideradas por sus fundadores o con propósito, de entre 15 y 300 personas, que suelen estar atravesando complejidad de crecimiento, desalineación de equipos o una transición de liderazgo. Si no estás segura de si encaja, el primer paso es una conversación breve y honesta.",
  "How does the SOIL assessment work?": "¿Cómo funciona la evaluación SOIL?",
  "SOIL is COIREA's entry phase. It starts with a diagnostic conversation and an OVI measurement across all five pillars. Within 30 days, you have a clear picture of where your system is strong and where it's leaking energy, and a specific roadmap for what to strengthen first.": "SOIL es la etapa de entrada de COIREA. Empieza con una conversación diagnóstica y una medición OVI en los cinco pilares. En 30 días tenés una imagen clara de dónde tu sistema es fuerte y dónde está perdiendo energía, además de una hoja de ruta concreta de qué fortalecer primero.",
  "Clarity of Purpose": "Claridad de propósito",
  "Design from the inside out, anchored in strategic vision and long-term direction.": "Diseñar desde adentro hacia afuera, anclado en una visión estratégica y una dirección de largo plazo.",
  "Coherence at Every Level": "Coherencia en cada nivel",
  "Align purpose, leadership, culture, teams, and decisions across the system.": "Alinear propósito, liderazgo, cultura, equipos y decisiones en todo el sistema.",
  "Human-Centered Systems": "Sistemas centrados en las personas",
  "People are not separate from performance. They are the system.": "Las personas no están separadas del rendimiento. Son el sistema.",
  "Reciprocity as Strategy": "Reciprocidad como estrategia",
  "Regeneration begins with how we relate to ourselves, to others, and to the system.": "La regeneración empieza por cómo nos relacionamos con nosotros mismos, con los demás y con el sistema.",
  "Nature does not separate intelligence from relationship. COIREA reads organizations the same way: as connected systems where each signal affects the whole.": "La naturaleza no separa la inteligencia de la relación. COIREA lee a las organizaciones de la misma forma: como sistemas conectados donde cada señal afecta al conjunto.",
  "A healthy organization is not only efficient. It renews energy, trust, clarity, and capacity as it grows.": "Una organización sana no es solo eficiente. Renueva energía, confianza, claridad y capacidad a medida que crece.",
  "Like a forest, an organization already holds information everywhere. COIREA helps leaders listen to it without reducing people to data points.": "Como un bosque, una organización ya guarda información en todas partes. COIREA ayuda a los líderes a escucharla sin reducir a las personas a datos.",
  "What friction should we look for?": "¿Qué fricción deberíamos buscar?",
  "What happens in the first conversation?": "¿Qué pasa en la primera conversación?",
  "What are the five dimensions?": "¿Cuáles son las cinco dimensiones?",
  "Give me an example": "Dame un ejemplo",
  "Which dimension matters most?": "¿Qué dimensión importa más?",
  "Presence": "Presencia",
};

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const spanishTextEntriesByLength = Object.entries(spanishTextMap).sort(
  (a, b) => b[0].length - a[0].length
);

function translateSpanishText(text = "") {
  const compact = text.replace(/\s+/g, " ").trim();
  if (!compact) return text;
  if (spanishTextMap[text]) return spanishTextMap[text];
  if (spanishTextMap[compact]) return spanishTextMap[compact];
  let translated = compact;
  spanishTextEntriesByLength.forEach(([source, target]) => {
    const sourceCompact = source.replace(/\s+/g, " ").trim();
    if (!sourceCompact) return;
    // Word-boundary match only: a short key like "Act" must not match inside an
    // already-translated word like "Actualizado" (this previously corrupted text,
    // since this function can run more than once on the same already-Spanish string).
    const pattern = new RegExp(`\\b${escapeRegExp(sourceCompact)}\\b`, "g");
    if (pattern.test(translated)) {
      translated = translated.replace(pattern, target);
    }
  });
  return translated === compact ? text : translated;
}

function t(text = "", spanish = isSpanishPath()) {
  return spanish ? translateSpanishText(text) : text;
}

function SpanishCopyLayer() {
  useEffect(() => {
    if (!isSpanishPath()) return undefined;

    const translateNode = (node) => {
      if (!node || node.nodeType !== Node.TEXT_NODE) return;
      const parent = node.parentElement;
      if (!parent || ["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "INPUT"].includes(parent.tagName)) return;
      if (parent.closest(".legacy-article-content")) return;
      const next = translateSpanishText(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
    };

    const translateAttributes = (root = document.body) => {
      root.querySelectorAll("[placeholder], [aria-label], [alt], [title]").forEach((element) => {
        ["placeholder", "aria-label", "alt", "title"].forEach((attr) => {
          const value = element.getAttribute(attr);
          if (!value) return;
          const next = translateSpanishText(value);
          if (next !== value) element.setAttribute(attr, next);
        });
      });
    };

    const translateAll = () => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(translateNode);
      translateAttributes();
      document.documentElement.lang = "es";
    };

    translateAll();
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) translateNode(node);
          if (node.nodeType === Node.ELEMENT_NODE) {
            const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
            const nodes = [];
            while (walker.nextNode()) nodes.push(walker.currentNode);
            nodes.forEach(translateNode);
            translateAttributes(node);
          }
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return null;
}

function localizedPath(path, isEs = isSpanishPath()) {
  if (!path || path === "#") return path || "/";
  if (/^(https?:|mailto:|tel:)/i.test(path)) return path;
  const cleanPath = routeFromPath(path);
  if (cleanPath === "/") return isEs ? "/es" : "/";
  return isEs ? `/es${cleanPath}` : cleanPath;
}

function alternateLanguagePath(pathname = getCurrentPathname()) {
  const isEs = isSpanishPath(pathname);
  return localizedPath(routeFromPath(pathname), !isEs);
}

function BrandMark({ compact = false, isEs = isSpanishPath() }) {
  return (
    <a className={`brand ${compact ? "brand--compact" : ""}`} href={localizedPath("/", isEs)} aria-label="COIREA home">
      <img src="/assets/coirea-logo.png" alt="COIREA" />
    </a>
  );
}

function Reveal({ children, className = "", delay = 0, amount = 0.15, id }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      id={id}
      className={className}
      initial={reduced ? false : { opacity: 0, y: 34, filter: "blur(10px)" }}
      whileInView={reduced ? {} : { opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.78, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.2 });
  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}

const seoByRoute = {
  "/": {
    title: "COIREA - The operating system for purpose-driven organizations",
    description:
      "COIREA brings together a platform and a certified Steward to help purpose-driven organizations of 15 to 300 people align their strategy with the people who sustain it.",
  },
  "/about": {
    title: "About COIREA - People Operating System and Founder Story",
    description:
      "Learn why COIREA exists, meet founder María José Figueroa, and understand the living-systems principles behind the People Operating System.",
  },
  "/insights": {
    title: "Blog & podcast - COIREA",
    description:
      "Real cases, conversations with Stewards and ideas for organizations ready to evolve.",
  },
  "/stewards": {
    title: "Stewards - COIREA",
    description:
      "Meet the certified COIREA Stewards who accompany organizations in their own country, or apply to join the Steward network.",
  },
  "/stewards/academia": {
    title: "COIREA Academy - Steward Training",
    description:
      "Learn to accompany living organizations with the COIREA framework, platform and community. Cohort 2 starts February 2, 2027. Apply now.",
  },
  "/conversation": {
    title: "Talk to a Steward - COIREA",
    description:
      "Apply to work with COIREA. Share where your organization feels friction and request a conversation with a COIREA Steward.",
  },
  "/insights/what-is-a-people-operating-system": {
    title: "What Is a People Operating System? - COIREA",
    description:
      "A People Operating System is the human infrastructure behind how organizations make decisions, collaborate, execute strategy, and sustain performance.",
  },
};

const spanishSeoByRoute = {
  "/": {
    title: "COIREA - El sistema operativo de las organizaciones con propósito",
    description:
      "COIREA une una plataforma y un Steward certificado para que organizaciones con propósito de 15 a 300 personas alineen su estrategia con las personas que la sostienen.",
  },
  "/about": {
    title: "Sobre COIREA - People Operating System e historia fundadora",
    description:
      "Conoce por qué existe COIREA y los principios de sistemas vivos detrás del People Operating System.",
  },
  "/insights": {
    title: "Blog y podcast - COIREA",
    description:
      "Casos reales, conversaciones con Stewards e ideas para organizaciones listas para evolucionar.",
  },
  "/stewards": {
    title: "Stewards - COIREA",
    description:
      "Conoce a los Stewards certificados de COIREA que acompañan a organizaciones en su país, o postula a la red Steward.",
  },
  "/stewards/academia": {
    title: "COIREA Academia - Formación Steward",
    description:
      "Aprende a acompañar organizaciones vivas con el marco, la plataforma y la comunidad COIREA. La Cohorte 2 comienza el 2 de febrero de 2027. Postula aquí.",
  },
  "/conversation": {
    title: "Habla con un Steward - COIREA",
    description:
      "Comparte dónde tu organización siente fricción y solicita una conversación con un Steward de COIREA.",
  },
  "/insights/what-is-a-people-operating-system": {
    title: "¿Qué es un People Operating System? - COIREA",
    description:
      "Un People Operating System es la infraestructura humana detrás de cómo una organización decide, colabora, ejecuta estrategia y sostiene energía.",
  },
};

const defaultShareImage = "https://www.coirea.com/assets/coirea-social-card.png";

function absolutePublicUrl(url = defaultShareImage) {
  if (!url) return defaultShareImage;
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("/")) return `https://www.coirea.com${url}`;
  return `https://www.coirea.com/${url}`;
}

function ensureMeta(selector, createAttrs) {
  let node = document.head.querySelector(selector);
  if (!node) {
    node = document.createElement("meta");
    Object.entries(createAttrs).forEach(([key, value]) => node.setAttribute(key, value));
    document.head.appendChild(node);
  }
  return node;
}

// Al llegar desde otra página con un #ancla (ej. /stewards#consultoras), la página se dibuja
// después de que el navegador intenta hacer scroll, así que lo hacemos cuando el elemento ya existe.
function HashScroller() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return undefined;
    let tries = 0;
    let timer;
    const go = () => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ block: "start" });
        // Segundo ajuste por si imágenes o animaciones cambian la altura de arriba.
        timer = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 600);
        return;
      }
      if (tries++ < 40) timer = window.setTimeout(go, 100);
    };
    timer = window.setTimeout(go, 50);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
}

function SEOManager() {
  useEffect(() => {
    const path = getCurrentPathname();
    const isEs = isSpanishPath(path);
    const route = routeFromPath(path);
    const seo = isEs ? (spanishSeoByRoute[route] || spanishSeoByRoute["/"]) : (seoByRoute[route] || seoByRoute["/"]);
    const canonicalPath = isEs ? path : route;
    const canonicalHref = `https://www.coirea.com${canonicalPath === "/" ? "/" : canonicalPath}`;

    document.title = seo.title;
    ensureMeta('meta[name="description"]', { name: "description" }).setAttribute("content", seo.description);
    ensureMeta('meta[property="og:title"]', { property: "og:title" }).setAttribute("content", seo.title);
    ensureMeta('meta[property="og:description"]', { property: "og:description" }).setAttribute("content", seo.description);
    ensureMeta('meta[property="og:url"]', { property: "og:url" }).setAttribute("content", canonicalHref);
    ensureMeta('meta[property="og:image"]', { property: "og:image" }).setAttribute("content", defaultShareImage);
    ensureMeta('meta[property="og:image:secure_url"]', { property: "og:image:secure_url" }).setAttribute("content", defaultShareImage);
    ensureMeta('meta[property="og:image:type"]', { property: "og:image:type" }).setAttribute("content", "image/png");
    ensureMeta('meta[property="og:image:width"]', { property: "og:image:width" }).setAttribute("content", "1200");
    ensureMeta('meta[property="og:image:height"]', { property: "og:image:height" }).setAttribute("content", "630");
    ensureMeta('meta[property="og:image:alt"]', { property: "og:image:alt" }).setAttribute("content", "COIREA - The people system behind performance.");
    ensureMeta('meta[name="twitter:title"]', { name: "twitter:title" }).setAttribute("content", seo.title);
    ensureMeta('meta[name="twitter:description"]', { name: "twitter:description" }).setAttribute("content", seo.description);
    ensureMeta('meta[name="twitter:image"]', { name: "twitter:image" }).setAttribute("content", defaultShareImage);
    ensureMeta('meta[name="twitter:image:alt"]', { name: "twitter:image:alt" }).setAttribute("content", "COIREA - The people system behind performance.");

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", canonicalHref);

    const enHref = `https://www.coirea.com${route === "/" ? "/" : route}`;
    const esHref = `https://www.coirea.com/es${route === "/" ? "" : route}`;
    const alternates = [
      ["en", enHref],
      ["es", esHref],
      ["x-default", enHref],
    ];
    alternates.forEach(([hreflang, href]) => {
      let link = document.head.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`);
      if (!link) {
        link = document.createElement("link");
        link.setAttribute("rel", "alternate");
        link.setAttribute("hreflang", hreflang);
        document.head.appendChild(link);
      }
      link.setAttribute("href", href);
    });
  }, []);

  return null;
}

function AnimatedNumber({ value, delay = 0, className = "", replayKey = "", play = true }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.6 });

  useEffect(() => {
    if (!inView) return undefined;
    if (!play) {
      setDisplay(value);
      return undefined;
    }
    if (reduced) {
      setDisplay(value);
      return undefined;
    }

    let controls;
    const timeout = window.setTimeout(() => {
      controls = animate(0, value, {
        duration: 1.15,
        ease: [0.16, 1, 0.3, 1],
        onUpdate: (latest) => setDisplay(Math.round(latest)),
      });
    }, delay * 1000);

    return () => {
      window.clearTimeout(timeout);
      controls?.stop();
    };
  }, [delay, inView, play, reduced, replayKey, value]);

  return <strong ref={ref} className={className}>{display}</strong>;
}

function AnimatedBar({ value, delay = 0, replayKey = "", play = true }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.6 });

  return (
    <div className="mini-track" ref={ref}>
      <motion.span
        style={{ width: `${value}%`, transformOrigin: "0 50%" }}
        initial={reduced || !play ? { scaleX: 1 } : { scaleX: 0 }}
        animate={inView || reduced || !play ? { scaleX: 1 } : { scaleX: 0 }}
        key={replayKey}
        transition={{ duration: 1.05, delay, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
}

function AnimatedFocusBar({ value, delay = 0, active = true }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: false, amount: 0.6 });
  const shouldAnimate = active && (inView || reduced);

  return (
    <div ref={ref}>
      <motion.i
        style={{ width: `${value}%`, transformOrigin: "0 50%" }}
        initial={reduced ? { scaleX: 1 } : { scaleX: 0 }}
        animate={shouldAnimate ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
}

function RadarTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const value = payload[0]?.value;
  return (
    <div className="radar-tooltip">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ActiveRadarDot(props) {
  const { cx, cy, index, activeIndex } = props;
  if (index !== activeIndex || cx == null || cy == null) return null;

  return (
    <g className="radar-active-dot-svg">
      <circle cx={cx} cy={cy} r="9" className="radar-active-dot-svg__halo" />
      <circle cx={cx} cy={cy} r="5.5" className="radar-active-dot-svg__ring" />
      <circle cx={cx} cy={cy} r="3.2" className="radar-active-dot-svg__core" />
    </g>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const currentPath = getCurrentPathname();
  const isEs = isSpanishPath(currentPath);
  const languageHref = alternateLanguagePath(currentPath);
  const closeAll = () => {
    setOpen(false);
  };
  return (
    <header className="site-header">
      <ScrollProgress />
      <BrandMark isEs={isEs} />
      <nav className={open ? "nav nav--open" : "nav"} aria-label="Primary navigation">
        <a href={localizedPath("/", isEs)} onClick={closeAll}>{isEs ? "Inicio" : "Home"}</a>
        <a href={`${localizedPath("/", isEs)}#methodology`} onClick={closeAll}>{isEs ? "Cómo funciona" : "How it works"}</a>
        <a href={localizedPath("/stewards", isEs)} onClick={closeAll}>Stewards</a>
        <a href={localizedPath("/insights", isEs)} onClick={closeAll}>{isEs ? "Blog y podcast" : "Blog & podcast"}</a>
        <a href={localizedPath("/about", isEs)} onClick={closeAll}>{isEs ? "Sobre COIREA" : "About COIREA"}</a>
        <a className="language-link" href={languageHref} hrefLang={isEs ? "en" : "es"} onClick={closeAll}>{isEs ? "EN" : "ES"}</a>
      </nav>
      <a className="button button--primary header-cta" href={localizedPath("/conversation", isEs)}>
        {isEs ? "Habla con un Steward" : "Talk to a Steward"}
      </a>
      <button
        className="menu-button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="Toggle navigation"
      >
        {open ? <X size={22} /> : <List size={22} />}
      </button>
    </header>
  );
}

function HealthDashboard() {
  const reduced = useReducedMotion();
  const spanish = isSpanishPath();
  const [activeIndex, setActiveIndex] = useState(0);
  const activeDimension = dimensions[activeIndex];
  const activeInsight = dashboardInsights[activeDimension.name];
  const localizedRadarData = useMemo(() => radarData.map((item) => ({
    ...item,
    subject: t(item.subject, spanish),
  })), [spanish]);

  useEffect(() => {
    if (reduced) return undefined;

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % dimensions.length);
    }, 3000);

    return () => window.clearInterval(interval);
  }, [reduced]);

  return (
    <motion.div
      className="health-dashboard"
      initial={reduced ? false : { opacity: 0, x: 48, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 1, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="dashboard-topline">
        <div>
          <span className="eyebrow">{t("Live system view", spanish)}</span>
          <h2>{spanish ? "Tu organización hoy" : "Your organization today"}</h2>
        </div>
        <div className="live-status"><span /> {t("Updated now", spanish)}</div>
      </div>
      <div className="dashboard-grid">
        <div className="radar-wrap">
          <ResponsiveContainer width="100%" height="100%" minWidth={220} minHeight={260}>
            <RadarChart data={localizedRadarData} outerRadius="70%">
              <PolarGrid stroke="rgba(245,241,229,.22)" radialLines={false} />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fill: "#f4f0e5", fontSize: 11, fontFamily: "Manrope" }}
              />
              <Radar
                key={activeDimension.name}
                dataKey="value"
                stroke="#B56D4E"
                fill="#9BA987"
                fillOpacity={0.58}
                strokeWidth={2}
                dot={(props) => <ActiveRadarDot {...props} activeIndex={activeIndex} />}
                isAnimationActive={!reduced}
              />
              <Tooltip
                content={<RadarTooltip />}
                cursor={false}
                wrapperStyle={{ zIndex: 8, pointerEvents: "none" }}
                position={{ x: 18, y: 18 }}
              />
            </RadarChart>
          </ResponsiveContainer>
          <div className="health-score">
            <strong>62</strong>
            <span>{t("system score", spanish)}</span>
          </div>
          <div key={activeDimension.name} className="radar-tooltip radar-tooltip--auto">
            <span>{t(activeDimension.name, spanish)}</span>
            <AnimatedNumber
              value={activeDimension.value}
              replayKey={`active-tooltip-${activeDimension.name}-${activeIndex}`}
            />
          </div>
        </div>
        <div className="dimension-list">
          {dimensions.map(({ name, value, icon: Icon }, index) => (
            <div className={`dimension-row ${activeIndex === index ? "dimension-row--active" : ""}`} key={name}>
              <Icon size={18} weight="light" />
              <span>{t(name, spanish)}</span>
              <AnimatedBar value={value} delay={0} replayKey={`${name}-${activeIndex}`} play={activeIndex === index} />
              <AnimatedNumber value={value} delay={0} replayKey={`${name}-${activeIndex}`} play={activeIndex === index} />
            </div>
          ))}
        </div>
      </div>
      <p className="score-disclaimer">{t("Scores shown are illustrative. In your live platform, these update continuously.", spanish)}</p>
      <div className="gia-insight">
        <div className="gia-badge"><Brain size={18} /> {t("GiA insight", spanish)}</div>
        <div key={activeDimension.name} className="gia-insight-copy">
          <strong>{t(activeInsight.title, spanish)}</strong>
          <p>{t(activeInsight.text, spanish)}</p>
        </div>
        <button type="button">{t("View insight", spanish)} <ArrowUpRight size={16} /></button>
      </div>
    </motion.div>
  );
}

// Video del hero, uno por idioma (archivos en public/assets/video).
const HOME_VIDEO = {
  es: { src: "/assets/video/coirea-video-es.mp4", poster: "/assets/video/coirea-video-es-poster.jpg" },
  en: { src: "/assets/video/coirea-video-en.mp4", poster: "/assets/video/coirea-video-en-poster.jpg" },
};

const stewardCountries = {
  en: ["Chile", "Peru", "Colombia", "Mexico", "United States"],
  es: ["Chile", "Perú", "Colombia", "México", "Estados Unidos"],
};

function HeroVideo({ spanish }) {
  const [playing, setPlaying] = useState(false);
  const video = HOME_VIDEO[spanish ? "es" : "en"];
  const videoRef = useRef(null);
  const play = () => {
    setPlaying(true);
    videoRef.current?.play().catch(() => {});
  };
  return (
    <motion.div
      className="hero-video"
      initial={{ opacity: 0, x: 40, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="hero-video-top">
        <span>{spanish ? "De qué va COIREA" : "What COIREA is about"}</span>
        <small>Video · 1 min</small>
      </div>
      <div className="hero-video-frame">
        <video
          key={video.src}
          ref={videoRef}
          src={video.src}
          poster={video.poster}
          preload="none"
          playsInline
          controls={playing}
          title={spanish ? "De qué va COIREA" : "What COIREA is about"}
        />
        {!playing && (
          <button
            type="button"
            className="hero-video-play"
            onClick={play}
            aria-label={spanish ? "Reproducir video" : "Play video"}
          >
            <span className="hero-video-play-icon"><Play size={22} weight="fill" /></span>
          </button>
        )}
      </div>
      <p>{spanish
        ? "En un minuto: la plataforma, el Steward y los cinco pilares, y cómo trabajan juntos en tu organización."
        : "In one minute: the platform, the Steward and the five pillars, and how they work together in your organization."}</p>
    </motion.div>
  );
}

function Hero() {
  const spanish = isSpanishPath();
  const pains = spanish
    ? ["La estrategia está clara, pero no llega a la operación.", "Las mismas decisiones se postergan una y otra vez.", "Buenas personas se desconectan en silencio."]
    : ["The strategy is clear, but it doesn't reach day-to-day work.", "The same decisions get postponed again and again.", "Good people quietly disconnect."];
  return (
    <section className="hero hero--v2" id="top">
      <div className="hero-image" aria-hidden="true" />
      <div className="hero-scrim" aria-hidden="true" />
      <div className="hero-content">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="eyebrow">{spanish ? "COIREA · El sistema operativo de las organizaciones con propósito" : "COIREA · The operating system for purpose-driven organizations"}</span>
          <h1>{spanish ? "Haz visible el sistema humano detrás de tus resultados." : "Make the human system behind your results visible."}</h1>
          <p>
            {spanish ? <>COIREA une una <strong>plataforma</strong> y un <strong>Steward certificado</strong> que acompañan a organizaciones con propósito de 15 a 300 personas a alinear su estrategia con las personas que la sostienen.</>
              : <>COIREA brings together a <strong>platform</strong> and a <strong>certified Steward</strong> who help purpose-driven organizations of 15 to 300 people align their strategy with the people who sustain it.</>}
          </p>
          <ul className="hero-pains">
            {pains.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <div className="hero-actions">
            <a className="button button--primary" href={localizedPath("/conversation", spanish)}>
              {spanish ? "Habla con un Steward" : "Talk to a Steward"} <ArrowRight size={18} />
            </a>
            <a className="button button--light" href="#methodology">
              {spanish ? "Ver cómo funciona" : "See how it works"}
            </a>
          </div>
          <small className="hero-countries">{stewardCountries[spanish ? "es" : "en"].join(" · ")}</small>
        </motion.div>
        <HeroVideo spanish={spanish} />
      </div>
    </section>
  );
}

function TrustStrip() {
  const spanish = isSpanishPath();
  // Logos del ecosistema (PNG sin fondo en public/assets/partners). `height` ajusta el tamaño visual de cada uno.
  const logos = [
    { name: "Camun", src: "/assets/partners/camun.png", height: 36 },
    { name: "BeSpark", src: "/assets/partners/bespark.png", height: 54 },
    { name: "Southern Cross School", src: "/assets/partners/southerncross.png", height: 56 },
    { name: "Estuary", src: "/assets/partners/estuary.png", height: 30 },
    { name: "Ivonne Zucco", src: "/assets/partners/ivonne.png", height: 38 },
    { name: "Mariana Jaramillo", src: "/assets/partners/mariana.png", height: 32 },
    { name: "Coherencia Organizacional", src: "/assets/partners/coherencia.png", height: 54 },
  ];
  // The list is rendered twice so the strip can scroll in a seamless loop; the copy is hidden from screen readers.
  return (
    <section className="trust-strip" aria-label={spanish ? "Ecosistema COIREA" : "COIREA ecosystem"}>
      <span>{spanish ? "Ecosistema COIREA" : "COIREA ecosystem"}</span>
      <div className="trust-marquee">
        <div className="trust-track">
          {[0, 1].map((copy) => (
            <div className="trust-set" key={copy} aria-hidden={copy === 1 ? "true" : undefined}>
              {logos.map(({ name, src, height }) => (
                <div className="trust-logo trust-logo--partner" key={name}>
                  <img src={src} alt={copy === 1 ? "" : name} decoding="async" style={{ height }} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ResultsSection() {
  const spanish = isSpanishPath();
  const stats = spanish
    ? [
        ["9 de 10", "organizaciones llegan a COIREA porque su estrategia no está llegando a la operación."],
        ["30–45 días", "para tener el diagnóstico completo y saber qué fortalecer primero."],
        ["100%", "de las organizaciones terminan el diagnóstico con un plan priorizado por pilar."],
      ]
    : [
        ["9 in 10", "organizations come to COIREA because their strategy isn't reaching day-to-day work."],
        ["30–45 days", "to complete the diagnostic and know what to strengthen first."],
        ["100%", "of organizations finish the diagnostic with a plan prioritized by pillar."],
      ];
  return (
    <section className="results-section section">
      <Reveal className="results-copy">
        <span className="eyebrow">{spanish ? "Resultados" : "Results"}</span>
        <h2>{spanish ? "Lo que ya vimos en las organizaciones COIREA." : "What we have already seen in COIREA organizations."}</h2>
        <a className="text-button" href={localizedPath("/insights/caso-camun-etapa-soil", spanish)}>
          {spanish ? "Leer el caso Camun" : "Read the Camun case"} <ArrowRight />
        </a>
      </Reveal>
      <div className="results-stats">
        {stats.map(([value, text], index) => (
          <Reveal className="results-stat" delay={index * 0.08} key={value}>
            <strong>{value}</strong>
            <p>{text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function StewardsSection() {
  const spanish = isSpanishPath();
  return (
    <section className="stewards-home section" id="stewards">
      <Reveal className="stewards-home-card">
        <div className="stewards-home-copy">
          <span className="eyebrow">{spanish ? "Los Stewards" : "The Stewards"}</span>
          <h2>{spanish ? "Cada organización trabaja con un Steward de su país." : "Every organization works with a Steward from its own country."}</h2>
          <p>{spanish
            ? "Consultores, coaches y facilitadores certificados en el marco COIREA, con experiencia real acompañando organizaciones."
            : "Consultants, coaches and facilitators certified in the COIREA framework, with real experience accompanying organizations."}</p>
          <div className="stewards-home-actions">
            <a className="button button--primary" href={localizedPath("/stewards", spanish)}>
              {spanish ? "Conoce a los Stewards" : "Meet the Stewards"} <ArrowRight size={17} />
            </a>
            <a className="button button--light" href={localizedPath("/stewards/academia", spanish)}>
              {spanish ? "Quiero ser Steward" : "Become a Steward"}
            </a>
          </div>
        </div>
        <ul className="stewards-home-countries">
          {stewardCountries[spanish ? "es" : "en"].map((country) => <li key={country}>{country}</li>)}
        </ul>
      </Reveal>
    </section>
  );
}

function PlatformShowcase() {
  const spanish = isSpanishPath();
  const benefits = spanish
    ? [
        ["Escuchar antes de que la fricción se vuelva visible", "Encuestas, reflexión y contexto revelan lo que los líderes suelen escuchar tarde."],
        ["Ver el patrón detrás del síntoma", "GiA conecta las señales entre visión, liderazgo, estrategia, colaboración y bienestar."],
        ["Avanzar con acompañamiento humano", "Un Steward te ayuda a interpretar la señal y elegir el siguiente paso."],
        ["Medir si el sistema está cambiando", "El OVI muestra si la alineación, la confianza y la ejecución están mejorando."],
      ]
    : platformBenefits.map(({ title, text }) => [title, text]);
  const steps = spanish
    ? [["Señal", "La tensión oculta se hace visible."], ["Lectura", "El síntoma se vuelve un patrón."], ["Acción", "Los líderes eligen el siguiente paso."]]
    : [["Signal", "The hidden tension becomes visible."], ["Insight", "The symptom becomes a pattern."], ["Action", "Leaders choose the next move."]];
  return (
    <section className="platform-showcase section" id="platform">
      <Reveal className="platform-showcase-copy">
        <span className="eyebrow">{spanish ? "La plataforma" : "The platform"}</span>
        <h2>{spanish ? "Una plataforma que lee las señales que tu organización ya está enviando." : "A platform that reads the signals your organization is already sending."}</h2>
        <p>{spanish
          ? <><strong>GiA</strong>, la inteligencia de COIREA, lee las respuestas de tu equipo y detecta patrones. Tu Steward te ayuda a convertirlos en decisiones. Tú y tu equipo deciden qué hacer con ellos.</>
          : <><strong>GiA</strong>, COIREA's intelligence, reads your team's responses and detects patterns. Your Steward helps you turn them into decisions. You and your team decide what to do with them.</>}</p>
        <a className="button button--light" href={localizedPath("/conversation", spanish)}>{spanish ? "Verla en vivo" : "See it live"} <ArrowRight size={17} /></a>
        <small className="platform-showcase-label">{spanish ? "Qué vas a lograr" : "What you will achieve"}</small>
        <ul className="platform-showcase-benefits">
          {benefits.map(([title, text]) => (
            <li key={title}><strong>{title}</strong><span>{text}</span></li>
          ))}
        </ul>
      </Reveal>
      <Reveal className="platform-showcase-visual" delay={0.1}>
        <div className="platform-showcase-frame">
          <img src="/assets/coirea-platform-soil-preview.jpeg" alt={spanish ? "Plataforma COIREA: salud organizacional SOIL, evaluación OVI e insights de GiA" : "COIREA platform dashboard showing SOIL organizational health, OVI evaluation, and GiA insights"} loading="lazy" />
          <div className="platform-showcase-steps">
            {steps.map(([title, text], index) => (
              <div key={title} className={`platform-showcase-step platform-showcase-step--${index + 1}`}>
                <strong>{title}</strong>
                <small>{text}</small>
              </div>
            ))}
          </div>
        </div>
        <p>{spanish
          ? "Dashboard con capturas reales de SOIL: el OVI, las señales por pilar y las preguntas de GiA."
          : "Dashboard with real SOIL captures: the OVI, the pillar signals and GiA questions."}</p>
      </Reveal>
    </section>
  );
}

function Methodology() {
  const [active, setActive] = useState(dimensions[0]);
  const [hasUserSelectedPillar, setHasUserSelectedPillar] = useState(false);
  const ActiveIcon = active.icon;
  const spanish = isSpanishPath();

  useEffect(() => {
    if (hasUserSelectedPillar) return undefined;

    const interval = window.setInterval(() => {
      setActive((current) => {
        const currentIndex = dimensions.findIndex((item) => item.name === current.name);
        const nextIndex = (currentIndex + 1) % dimensions.length;
        return dimensions[nextIndex];
      });
    }, 5000);

    return () => window.clearInterval(interval);
  }, [hasUserSelectedPillar]);

  const handlePillarSelect = (index) => {
    setHasUserSelectedPillar(true);
    setActive(dimensions[index]);
  };

  return (
    <section className="methodology section" id="methodology">
      <Reveal className="methodology-copy">
        <span className="eyebrow">{spanish ? "El marco" : "The framework"}</span>
        <h2>{t("Five dimensions that determine if your organization can grow without breaking.", spanish)}</h2>
        <p>{spanish
          ? "COIREA es una estructura viva para medir, alinear y fortalecer tu organización en el tiempo: Visión, Liderazgo, Estrategia, Colaboración y Bienestar."
          : "COIREA is a living structure to measure, align and strengthen your organization over time: Vision, Leadership, Strategy, Collaboration and Well-Being."}</p>
        <div className="methodology-measure">
          <small>{spanish ? "Cómo se mide" : "How it is measured"}</small>
          <ol>
            {(spanish
              ? ["Una encuesta breve a tu equipo, por pilar.", "Conversaciones con tu Steward para leer los resultados.", "El resultado: tu OVI, un índice de 0 a 100 por pilar y en total."]
              : ["A short survey for your team, by pillar.", "Conversations with your Steward to read the results.", "The result: your OVI, an index from 0 to 100 by pillar and overall."]
            ).map((item, index) => <li key={item}><b>0{index + 1}</b>{item}</li>)}
          </ol>
        </div>
      </Reveal>
      <Reveal className="pillar-system" delay={0.1}>
        <div className="pillar-orbit">
          <div className="pillar-instruction">
            <span>{t("Explore the system", spanish)}</span>
            <small>{t("Watch the system move, or select a dimension to explore.", spanish)}</small>
          </div>
          {dimensions.map(({ name, accent }, index) => (
            <button
              className={`pillar-node pillar-node--${accent} ${active.name === name ? "pillar-node--active" : ""}`}
              key={name}
              onClick={() => handlePillarSelect(index)}
              aria-pressed={active.name === name}
              type="button"
              style={{ "--i": index }}
            >
              <span>{t(name, spanish)}</span>
              <small>{t("Explore", spanish)}</small>
            </button>
          ))}
          <div className="core-pulse"><img src="/assets/coirea-symbol.png" alt="" className="core-pulse-icon" /><span>{spanish ? <>Tu sistema<br />humano</> : <>Your human<br />system</>}</span></div>
        </div>
        <div className="pillar-detail">
          <AnimatePresence mode="wait">
            <motion.div
              className="pillar-detail-content"
              key={active.name}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <ActiveIcon size={34} weight="light" />
              <span>{t(active.name, spanish)} {t("signal", spanish)}</span>
              <AnimatedNumber key={active.name} value={active.value} className="pillar-score" />
              <p>{t(active.signal, spanish)}</p>
              <div className="pillar-symptoms">
                <small>{t("What this affects", spanish)}</small>
                <div>
                  {active.affects.map((item) => <b key={item}>{t(item, spanish)}</b>)}
                </div>
              </div>
              <div className="pillar-question">
                <small>{t("Reflection question", spanish)}</small>
                <p>{t(active.question, spanish)}</p>
              </div>
              <em>{t("Scores are illustrative. In the live platform, they update as the organization evolves.", spanish)}</em>
            </motion.div>
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
}

function Platform() {
  const platformRef = useRef(null);
  const lastScrollYRef = useRef(0);
  const maxPlatformProgressRef = useRef(0);
  const [activeStep, setActiveStep] = useState(0);
  const [showPlatformDetails, setShowPlatformDetails] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      setActiveStep(2);
      setShowPlatformDetails(true);
      return undefined;
    }

    let frame = 0;
    const updatePlatformState = () => {
      frame = 0;
      const node = platformRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const viewport = window.innerHeight || 1;
      const currentScrollY = window.scrollY || window.pageYOffset || 0;
      const isScrollingDown = currentScrollY >= lastScrollYRef.current;
      lastScrollYRef.current = currentScrollY;

      if (rect.top > viewport * 0.16) {
        maxPlatformProgressRef.current = 0;
        setActiveStep(0);
        setShowPlatformDetails(false);
        return;
      }

      const scrollable = Math.max(1, rect.height - viewport * 0.4);
      const progress = Math.min(1, Math.max(0, (viewport * 0.16 - rect.top) / scrollable));

      if (isScrollingDown) {
        maxPlatformProgressRef.current = Math.max(maxPlatformProgressRef.current, progress);
      }

      const lockedProgress = maxPlatformProgressRef.current;
      const nextStep = lockedProgress < 0.3 ? 0 : lockedProgress < 0.58 ? 1 : 2;
      setActiveStep((current) => (current === nextStep ? current : nextStep));
      setShowPlatformDetails(lockedProgress >= 0.78);
    };

    const requestUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(updatePlatformState);
    };

    updatePlatformState();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, [reduced]);

  return (
    <section className="platform section" id="platform" ref={platformRef}>
      <Reveal className="platform-copy">
        <span className="eyebrow">The platform</span>
        <h2>A platform that reads the signals your organization is already sending.</h2>
        <p>Real scores. Real patterns. Real action. COIREA follows the path from what people feel, to what the system is signaling, to what leaders can do next.</p>
        <a className="button button--outline" href="/conversation">Book a call to see it live <ArrowRight /></a>
        <ul className="benefit-list">
          {platformBenefits.map(({ icon: Icon, title, text }, index) => (
            <motion.li
              initial={reduced ? false : { opacity: 0, y: 14 }}
              whileInView={reduced ? {} : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.42, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
              key={title}
              className={activeStep === index ? "is-active" : activeStep > index ? "is-complete" : ""}
            >
              <Icon />
              <strong>{title}</strong>
              <span>{text}</span>
            </motion.li>
          ))}
        </ul>
      </Reveal>
      <Reveal className="signal-board" delay={0.08}>
        <div className="signal-board-inner">
          <DashboardTour activeStep={activeStep} />
          <div className="signal-flow signal-flow--animated">
            {platformJourney.map(({ stage, title, text, outcome, icon: Icon }, index) => (
              <Fragment key={stage}>
                <motion.div
                  className={`flow-step flow-step--story flow-step--${index === 0 ? "signal" : index === 1 ? "insight" : "action"} ${activeStep === index ? "flow-step--active" : ""} ${activeStep > index ? "flow-step--complete" : ""}`}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="flow-icon"><Icon size={21} /></div>
                  <span>{stage}</span>
                  <strong>{title}</strong>
                  <p>{text}</p>
                  <small>{outcome}</small>
                </motion.div>
                {index < platformJourney.length - 1 && (
                  <motion.div className={`flow-arrow-wrap ${activeStep > index ? "flow-arrow-wrap--lit" : ""}`} aria-hidden="true">
                    <ArrowRight className="flow-arrow" />
                  </motion.div>
                )}
              </Fragment>
            ))}
          </div>
        </div>
        <motion.div
          className={`focus-board platform-details ${showPlatformDetails ? "is-visible" : ""}`}
          initial={false}
          animate={showPlatformDetails ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          aria-hidden={!showPlatformDetails}
        >
          <div className="platform-details-content">
            <div className="focus-header">
              <div><Brain size={20} /> <strong>GiA</strong></div>
              <button type="button">View full analysis <ArrowRight /></button>
            </div>
            {[
              ["Collaboration", 54, "High"], ["Leadership", 63, "Medium"],
              ["Well-Being", 58, "Medium"], ["Strategy", 64, "Low"], ["Vision", 72, "Low"],
            ].map(([label, value, impact], index) => (
              <div className={`focus-row ${showPlatformDetails && index < 2 ? "is-reading" : ""}`} key={label}>
                <span>{label}</span>
                <AnimatedFocusBar value={value} delay={showPlatformDetails ? 0.15 + index * 0.08 : 0} active={showPlatformDetails} />
                <small className={`impact impact--${impact.toLowerCase()}`}>{impact}</small>
              </div>
            ))}
            <div className={`actions-board ${showPlatformDetails ? "is-active" : ""}`}>
              <span>Suggested actions</span>
              <div><Check /> Manager listening ritual <b>High impact</b></div>
              <div><Check /> Leadership calibration <b>Medium impact</b></div>
              <div><Check /> Team norms reset <b>Medium impact</b></div>
            </div>
          </div>
        </motion.div>
      </Reveal>
    </section>
  );
}

function DashboardTour({ activeStep = 0 }) {
  const tourSteps = [
    ["01", "Sense", "Survey signals arrive"],
    ["02", "Read", "GiA detects patterns"],
    ["03", "Act", "Leaders align next moves"],
  ];

  return (
    <div className="dashboard-tour" aria-label="Twenty second dashboard tour concept">
      <div className="tour-frame">
        <div className="tour-topbar">
          <span />
          <strong>COIREA system tour</strong>
          <small>20 sec loop</small>
        </div>
        <div className="tour-body">
          <div className={`tour-screenshot tour-screenshot--step-${activeStep}`}>
            <img src="/assets/coirea-platform-soil-preview.jpeg" alt="COIREA platform dashboard showing SOIL organizational health, OVI evaluation, and GiA qualitative insights" loading="lazy" />
            <span className="tour-scanline" />
            <span className="tour-hotspot tour-hotspot--signal" />
            <span className="tour-hotspot tour-hotspot--insight" />
            <span className="tour-hotspot tour-hotspot--action" />
            <div className="tour-screenshot-badge">
              <strong>SOIL</strong>
              <small>Real platform preview</small>
            </div>
          </div>
          <div className="tour-panel">
            {tourSteps.map(([number, title, text], index) => (
              <div
                key={title}
                className={activeStep === index ? "is-active" : activeStep > index ? "is-complete" : ""}
                style={{ "--delay": `${index * 1.2}s` }}
              >
                <span>{number}</span>
                <strong>{title}</strong>
                <small>{text}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p>Preview the dashboard flow: OVI score, pillar signals, and GiA prompts moving from signal to insight to action.</p>
    </div>
  );
}

function ImpactShift({ compact = false }) {
  const reduced = useReducedMotion();
  return (
    <section className={`impact-shift section ${compact ? "impact-shift--compact" : ""}`} id="impact">
      <Reveal className="impact-heading">
        <span className="eyebrow">The business impact</span>
        <h2>Turn hidden friction into visible momentum.</h2>
        {!compact && <p>Before COIREA, the company may still be moving, but energy leaks through miscommunication, rework, bottlenecks, and invisible capacity strain. COIREA makes those patterns visible, then helps leaders convert them into aligned action.</p>}
      </Reveal>

      <Reveal className="transformation-board" delay={0.08}>
        <div className="state-panel state-panel--before">
          <span className="state-label">Before COIREA</span>
          <h3>The system is working, but leaking energy.</h3>
          <div className="fragment-map" aria-hidden="true">
            <div className="broken-hub">
              <strong>?</strong>
              <small>unclear center</small>
            </div>
            {frictionSignals.map((item, index) => (
              <motion.i
                key={item}
                className={`fragment fragment--${index + 1}`}
                initial={reduced ? false : { opacity: 0, scale: 0.88 }}
                whileInView={reduced ? {} : { opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.48, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
              >
                {item}
              </motion.i>
            ))}
            <span className="fault-line fault-line--1" />
            <span className="fault-line fault-line--2" />
            <span className="fault-line fault-line--3" />
          </div>
          <ul>
            <li>The same decision, postponed again</li>
            <li>The same meeting, every other week</li>
            <li>Good people who quietly disengage</li>
          </ul>
        </div>

        <div className="coirea-bridge" aria-hidden="true">
          <motion.div
            initial={reduced ? false : { scale: 0.82, opacity: 0 }}
            whileInView={reduced ? {} : { scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          >
            <Leaf size={26} weight="light" />
            <span>The system</span>
            <small>sees itself</small>
          </motion.div>
        </div>

        <div className="state-panel state-panel--after">
          <span className="state-label">With COIREA</span>
          <h3>The system connects and starts moving in rhythm.</h3>
          <div className="coherence-map" aria-hidden="true">
            <div className="coherence-core">
              <strong>OVI</strong>
              <small>living signal</small>
            </div>
            <div className="coherence-orbit">
              {harmonySignals.map((item, index) => (
                <motion.i
                  key={item}
                  className={`coherence-node coherence-node--${index + 1}`}
                  initial={reduced ? false : { opacity: 0 }}
                  whileInView={reduced ? {} : { opacity: 1 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.48, delay: 0.35 + index * 0.07, ease: [0.16, 1, 0.3, 1] }}
                >
                  <span className="coherence-node__pill">{item}</span>
                </motion.i>
              ))}
            </div>
          </div>
          <ul>
            <li>Leadership aligned on the same signal</li>
            <li>Issues visible before they become crises</li>
            <li>Teams that move without constant realignment</li>
          </ul>
        </div>
      </Reveal>

      {!compact && <div className="impact-evidence">
        {impactSignals.map((item, index) => (
          <Reveal className="impact-row" delay={index * 0.08} key={item.before}>
            <span>0{index + 1}</span>
            <p>{item.before}</p>
            <ArrowRight size={18} />
            <strong>{item.after}</strong>
          </Reveal>
        ))}
      </div>}

      {false && (
      <Reveal className="testimonial-section" delay={0.12}>
        <div className="testimonial-intro">
          <span className="eyebrow">Testimonials paused</span>
          <p>Verified client quotes will be added when provided.</p>
        </div>
        <div className="testimonial-grid">
          {[].map((item, index) => (
            <motion.figure
              key={item.quote}
              className="testimonial-card"
              whileHover={{ y: -7 }}
              transition={{ duration: 0.22 }}
            >
              <blockquote>“{item.quote}”</blockquote>
              <figcaption>{item.role} 0{index + 1}</figcaption>
            </motion.figure>
          ))}
        </div>
      </Reveal>
      )}
    </section>
  );
}

function Approach() {
  const stages = [
    { number: "01", name: "SOIL", title: "Diagnose", text: "The OVI maps the current state of your organization across all five pillars. This is the SOIL phase, where GiA surfaces the first signals and tensions.", icon: Pulse },
    { number: "02", name: "Grow", title: "Align and execute", text: "The five pillars are implemented step by step. A certified Steward accompanies the work.", icon: Lightbulb },
    { number: "03", name: "Flourish", title: "Evolve and regenerate", text: "The organization keeps learning. Capacity grows alongside performance.", icon: Leaf },
  ];
  return (
    <section className="approach section" id="approach">
      <Reveal className="section-heading">
        <span className="eyebrow">The process</span>
        <h2>Three phases. One continuous system.</h2>
      </Reveal>
      <div className="stage-line" aria-hidden="true" />
      <div className="stages">
        {stages.map(({ number, name, title, text, icon: Icon }, index) => (
          <Reveal className="stage" delay={index * 0.12} key={name}>
            <motion.div className="stage-icon" whileHover={{ rotate: 4, scale: 1.04 }} transition={{ duration: 0.25 }}>
              <Icon size={34} weight="light" />
            </motion.div>
            <div className="stage-number">{number} · {name}</div>
            <strong>{title}</strong>
            <p>{text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function GiaSection() {
  const giaExampleSteps = [
    ["Signal", "Difficulty speaking up with managers is appearing across multiple responses."],
    ["Insight", "Psychological safety is fragile at the leadership interface. This is a structural gap, not a personal issue."],
    ["Question", "What environment could you create so people feel safe enough to tell the truth early?"],
  ];

  return (
    <section className="gia-section section" id="gia">
      <Reveal className="gia-card-large">
        <div className="gia-card-header">
          <div className="gia-avatar"><Leaf size={20} weight="fill" /></div>
          <div><strong>GiA</strong><span>AI + Human Wisdom</span></div>
        </div>
        <h2>GiA does not give generic answers. It reads your organization and helps you reflect.</h2>
        <p>GiA means Guided Intelligence for Alignment. Instead of external models, it learns from your organization's own signals and turns them into specific, contextual guidance.</p>
      </Reveal>
      <Reveal className="gia-example" delay={0.1}>
        {giaExampleSteps.map(([label, text], index) => (
          <motion.div
            className={`gia-example-step gia-example-step--${index + 1}`}
            key={label}
            initial={{ opacity: 0, x: 28 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.45 }}
            whileHover={{ x: 8 }}
            transition={{ duration: 0.54, delay: index * 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            <i>0{index + 1}</i>
            <span>{label}</span>
            <p>{text}</p>
          </motion.div>
        ))}
      </Reveal>
    </section>
  );
}

function FitCheck() {
  const spanish = isSpanishPath();
  const [question, setQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selectedValue, setSelectedValue] = useState(null);
  const score = useMemo(() => {
    if (!answers.length) return 68;
    return Math.round((answers.reduce((sum, item) => sum + item, 0) / answers.length) * 10 + 48);
  }, [answers]);
  const current = fitQuestions[question];
  const complete = question >= fitQuestions.length;
  const signalScore = Math.min(score, 92);
  const journeyState = complete
    ? t("Starting system signal", spanish)
    : answers.length >= 3
      ? t("Pattern emerging", spanish)
      : answers.length > 0
        ? t("Early signal", spanish)
        : t("Awaiting first signal", spanish);
  const result = signalScore < 60
      ? {
        title: t("Your system may be carrying hidden friction.", spanish),
        text: t("A full COIREA diagnostic would help identify where energy is leaking and which dimension needs attention first.", spanish),
      }
    : signalScore < 80
      ? {
          title: t("Your system shows potential, but alignment may be inconsistent.", spanish),
          text: t("There are useful signals here. COIREA can help connect them across the five dimensions before friction becomes structural.", spanish),
        }
      : {
          title: t("Your system may already have strong coherence.", spanish),
          text: t("COIREA can help protect that coherence as the organization grows, adds complexity, or enters a new strategic phase.", spanish),
        };

  const choose = (value) => {
    if (selectedValue !== null || complete) return;
    setSelectedValue(value);
    setAnswers((items) => [...items, value]);
    window.setTimeout(() => {
      setQuestion((index) => index + 1);
      setSelectedValue(null);
    }, 320);
  };

  const restart = () => {
    setAnswers([]);
    setQuestion(0);
    setSelectedValue(null);
  };

  return (
    <section className="diagnostic diagnostic--journey section" id="diagnostic">
      <Reveal className="diagnostic-intro">
        <span className="eyebrow">{t("60-second system signal check", spanish)}</span>
        <h2>{t("Is COIREA for you?", spanish)}</h2>
        <p>{t("Answer honestly. This is not a scorecard. It is a first signal of how your organization behaves under pressure.", spanish)}</p>
        <div className="diagnostic-guide">
          <span><Check size={15} weight="bold" /> {t("Five dimensions", spanish)}</span>
          <span><Check size={15} weight="bold" /> {t("One starting signal", spanish)}</span>
          <span><Check size={15} weight="bold" /> {t("Clear next step", spanish)}</span>
        </div>
        <div className="ovi-tiers" aria-label={t("OVI scoring tiers", spanish)}>
          <span>{t("OVI tiers", spanish)}</span>
          <small>80-100 {t("Systemic Coherence", spanish)}</small>
          <small>60-79 {t("Emerging Alignment", spanish)}</small>
          <small>40-59 {t("Fragile Stability", spanish)}</small>
          <small>0-39 {t("Structural Risk", spanish)}</small>
        </div>
      </Reveal>
      <Reveal className="diagnostic-panel" delay={0.1}>
        <div className="diagnostic-steps" aria-label={t("Diagnostic progress", spanish)}>
          {fitQuestions.map((item, index) => (
            <span
              className={`${index < answers.length ? "is-complete" : ""} ${index === question && !complete ? "is-current" : ""}`}
              key={item.dimension}
            >
              {t(item.dimension, spanish)}
            </span>
          ))}
        </div>
        <AnimatePresence mode="wait">
          {!complete ? (
            <motion.div
              key={question}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24 }}
            >
              <div className="question-meta">
                <span>{t("Question", spanish)} {question + 1} {spanish ? "de" : "of"} {fitQuestions.length}</span>
                <strong>{t(current.dimension, spanish)}</strong>
              </div>
              <h3>{t(current.prompt, spanish)}</h3>
              <p className="question-helper">{t("Choose the number that feels most true today.", spanish)}</p>
              <div className="rating-row" role="group" aria-label={t("Rate from strongly disagree to strongly agree", spanish)}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    className={selectedValue === value ? "is-selected" : ""}
                    disabled={selectedValue !== null}
                    key={value}
                    onClick={() => choose(value)}
                    type="button"
                  >
                    {value}
                  </button>
                ))}
              </div>
              <AnimatePresence>
                {selectedValue !== null && (
                  <motion.div
                    className="signal-captured"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                  >
                    <Check size={15} weight="bold" /> {t("Signal captured", spanish)}
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="rating-labels"><span>{t("Strongly disagree", spanish)}</span><span>{t("Strongly agree", spanish)}</span></div>
              <div className="progress-track"><span style={{ width: `${(answers.length / fitQuestions.length) * 100}%` }} /></div>
            </motion.div>
          ) : (
            <motion.div
              className="result-state"
              key="result"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="result-check"><Check size={25} weight="bold" /></div>
              <span className="eyebrow">{t("Starting signal", spanish)}</span>
              <h3>{result.title}</h3>
              <p>{result.text}</p>
              <div className="result-actions">
                <a className="button button--primary" href={localizedPath("/conversation", spanish)}>{spanish ? "Habla con un Steward" : "Talk to a Steward"} <ArrowRight size={17} /></a>
                <button className="text-button" onClick={restart} type="button">{t("Try again", spanish)} <ArrowRight /></button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Reveal>
      <Reveal className="score-orbit" delay={0.2}>
        <span>{journeyState}</span>
        <AnimatedNumber value={signalScore} />
        <small>{complete ? t("Ready for next step", spanish) : t("Keep going", spanish)}</small>
      </Reveal>
    </section>
  );
}

const homeFaqs = {
  en: [
    ["What is COIREA?", "COIREA is the operating system for purpose-driven organizations: it makes the human system behind your results visible so your organization can grow without breaking. It combines a platform (OVI and GiA) with the guidance of a certified Steward."],
    ["Is COIREA just a platform?", "No. COIREA is a systematized framework: a platform (OVI and GiA) that measures the health of your organization, plus a certified Steward who helps leaders interpret the signals and turn them into action."],
    ["Who is COIREA for?", "Purpose-driven organizations of 15 to 300 people, often founder-led, that are growing, feel misaligned or are going through a leadership transition."],
    ["How does the process start?", "With SOIL, the entry phase: a diagnostic conversation and an OVI measurement across the five pillars. Within 30 days you have a clear picture of where your system is strong, where it loses energy, and what to strengthen first."],
    ["What does COIREA measure?", "Five pillars: Vision, Leadership, Strategy, Collaboration and Well-Being. Together they show whether the organization is coherent, aligned and able to perform sustainably."],
    ["What are OVI and GiA?", "OVI (Organizational Vitality Index) is an index from 0 to 100 of how healthy and coherent your organization is across the five pillars. GiA (Guided Intelligence for Alignment) turns those signals into questions, insights and suggested next steps."],
    ["Where do you work?", "Chile, Peru, Colombia, Mexico and the United States, in Spanish and English. Accompaniment can also be 100% online, and Stewards in each country can complement it with in-person workshops if the organization wishes."],
    ["How much does it cost?", "It depends on the size of your organization and the stage you start with. In the first conversation, your Steward gives you a clear proposal."],
  ],
  es: [
    ["¿Qué es COIREA?", "COIREA es el sistema operativo de las organizaciones con propósito: hace visible el sistema humano detrás de tus resultados para que tu organización pueda crecer sin romperse. Combina una plataforma (OVI y GiA) con el acompañamiento de un Steward certificado."],
    ["¿COIREA es solo una plataforma?", "No. COIREA es un marco sistematizado: una plataforma (OVI y GiA) que mide la salud de tu organización, más un Steward certificado que ayuda a los líderes a interpretar las señales y convertirlas en acción."],
    ["¿Para quién es COIREA?", "Para organizaciones con propósito de 15 a 300 personas, muchas veces lideradas por sus fundadores, que están creciendo, sienten desalineación o atraviesan una transición de liderazgo."],
    ["¿Cómo empieza el proceso?", "Con SOIL, la etapa de entrada: una conversación de diagnóstico y una medición OVI en los cinco pilares. En 30 días tienes una imagen clara de dónde tu sistema es fuerte, dónde pierde energía y qué fortalecer primero."],
    ["¿Qué mide COIREA?", "Cinco pilares: Visión, Liderazgo, Estrategia, Colaboración y Bienestar. Juntos muestran si la organización es coherente, está alineada y puede sostener su desempeño."],
    ["¿Qué son OVI y GiA?", "El OVI (Índice de Vitalidad Organizacional) es un índice de 0 a 100 de qué tan sana y coherente está tu organización en los cinco pilares. GiA (Inteligencia Guiada para la Alineación) convierte esas señales en preguntas, aprendizajes y próximos pasos sugeridos."],
    ["¿En qué países trabajan?", "Chile, Perú, Colombia, México y Estados Unidos, en español e inglés. También hacemos acompañamientos 100% online, y los Stewards de cada país pueden complementar el proceso con workshops presenciales si la organización lo desea."],
    ["¿Cuánto cuesta?", "Depende del tamaño de tu organización y de la etapa con la que empiezas. En la primera conversación, tu Steward te entrega una propuesta clara."],
  ],
};

function AnswerEngineFaq() {
  const spanish = isSpanishPath();
  const faqs = homeFaqs[spanish ? "es" : "en"];
  useEffect(() => {
    upsertJsonLd("coirea-faqpage", {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": "https://www.coirea.com/#faq",
      mainEntity: faqs.map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: {
          "@type": "Answer",
          text: answer,
        },
      })),
    });
    return () => removeJsonLd("coirea-faqpage");
  }, [faqs]);

  return (
    <section className="answer-faq section" id="faq">
      <Reveal className="answer-faq-intro">
        <span className="eyebrow">{spanish ? "Preguntas que hacen los líderes" : "Questions leaders ask"}</span>
        <h2>{spanish ? "Respuestas claras sobre COIREA." : "Clear answers about COIREA."}</h2>
      </Reveal>
      <div className="answer-faq-grid">
        {faqs.map(([question, answer], index) => (
          <Reveal className="answer-faq-card" delay={index * 0.05} key={question}>
            <h3>{question}</h3>
            <p>{answer}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const PODCAST_YOUTUBE_URL = "https://www.youtube.com/@coirea";
// Pega aquí el enlace del podcast en Spotify; mientras esté vacío, el botón no aparece.
const PODCAST_SPOTIFY_URL = "";

function Closing() {
  const spanish = isSpanishPath();
  return (
    <section className="closing conversation-cta" id="conversation">
      <span className="anchor-target" id="about" aria-hidden="true" />
      <div className="closing-image" aria-hidden="true" />
      <Reveal className="conversation-cta-copy">
        <span className="eyebrow">{spanish ? "Habla con un Steward" : "Talk to a Steward"}</span>
        <h2>{spanish ? "¿Está tu organización lista para verse con claridad?" : "Is your organization ready to see itself clearly?"}</h2>
        <p>{spanish
          ? "COIREA es para organizaciones con propósito de 15 a 300 personas que están creciendo, desalineadas o en transición de liderazgo."
          : "COIREA is for purpose-driven organizations of 15 to 300 people that are growing, misaligned or in a leadership transition."}</p>
        <a className="button button--primary" href={localizedPath("/conversation", spanish)}>{spanish ? "Habla con un Steward" : "Talk to a Steward"} <ArrowRight size={17} /></a>
      </Reveal>
    </section>
  );
}

// If /api/apply fails, the forms offer a pre-written email with everything the person typed, so no application is lost.
const FORM_FALLBACK_EMAIL = "hello@coirea.com";

function buildFallbackMailto(subject, rows) {
  const body = rows
    .filter(([, value]) => value && String(value).trim())
    .map(([label, value]) => `${label}:\n${value}`)
    .join("\n\n");
  return `mailto:${FORM_FALLBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function FormFallback({ href, spanish }) {
  if (!href) return null;
  return (
    <div className="application-fallback">
      <p>{spanish
        ? "No te preocupes, no perdiste lo que escribiste. Ábrelo como correo ya redactado y envíalo desde tu email:"
        : "Don't worry, nothing you wrote is lost. Open it as a ready-to-send email and send it from your inbox:"}</p>
      <a className="button button--primary" href={href}>
        {spanish ? "Enviar por correo" : "Send by email"} <ArrowRight />
      </a>
      <small>{spanish ? `o escríbenos a ${FORM_FALLBACK_EMAIL}` : `or write to ${FORM_FALLBACK_EMAIL}`}</small>
    </div>
  );
}

function ApplicationForm() {
  const spanish = isSpanishPath();
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [fallbackHref, setFallbackHref] = useState("");
  const frictionRef = useRef(null);

  // At least one friction checkbox is required; the browser shows this message on the first box.
  const updateFrictionValidity = () => {
    const boxes = frictionRef.current?.querySelectorAll('input[name="friction"]');
    if (!boxes?.length) return;
    const anyChecked = [...boxes].some((box) => box.checked);
    boxes[0].setCustomValidity(anyChecked ? "" : (spanish ? "Elige al menos una opción." : "Select at least one option."));
  };
  useEffect(updateFrictionValidity, [spanish]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: formData.get("name")?.toString().trim(),
      email: formData.get("email")?.toString().trim(),
      organization: formData.get("organization")?.toString().trim(),
      role: formData.get("role")?.toString().trim(),
      friction: formData.getAll("friction").map((item) => item.toString()),
      desired_shift: formData.get("desired_shift")?.toString().trim(),
      team_size: formData.get("team_size")?.toString(),
      website: formData.get("website")?.toString(),
    };

    setStatus("submitting");
    setMessage("");
    setFallbackHref("");

    try {
      const response = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        // A 400 means the person must fix a field; anything else is our side failing.
        const error = new Error(response.status === 400 && result.error ? t(result.error, spanish) : "");
        error.serverSide = response.status !== 400;
        throw error;
      }
      form.reset();
      updateFrictionValidity();
      setStatus("success");
      setMessage(t("Thank you. Your application was sent to COIREA. A Steward will review it personally.", spanish));
    } catch (error) {
      setStatus("error");
      if (error.serverSide !== false) {
        setMessage(spanish ? "No pudimos enviar el formulario en este momento." : "We couldn't send the form right now.");
        setFallbackHref(buildFallbackMailto(
          spanish ? `Habla con un Steward - ${payload.organization || payload.name}` : `Talk to a Steward - ${payload.organization || payload.name}`,
          [
            [spanish ? "Nombre" : "Name", payload.name],
            ["Email", payload.email],
            [spanish ? "Organización" : "Organization", payload.organization],
            [spanish ? "Rol" : "Role", payload.role],
            [spanish ? "Tamaño del equipo" : "Team size", payload.team_size],
            [spanish ? "Fricciones" : "Friction areas", payload.friction.join(", ")],
            [spanish ? "Qué les gustaría que cambiara" : "What would shift", payload.desired_shift],
          ],
        ));
      } else {
        setMessage(error.message);
      }
    }
  };

  return (
    <Reveal className="application-form" delay={0.1}>
      <form onSubmit={handleSubmit}>
        <label className="application-honeypot" aria-hidden="true">
          <span>Website</span>
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        <p className="form-required-note">{spanish ? "Los campos marcados con * son obligatorios." : "Fields marked with * are required."}</p>
        <fieldset>
          <legend>{t("Who you are", spanish)}</legend>
          <div className="application-field-grid">
            <label>
              <span>{t("Your name", spanish)}</span>
              <input name="name" type="text" required />
            </label>
            <label>
              <span>{t("Email address", spanish)}</span>
              <input name="email" type="email" required />
            </label>
            <label>
              <span>{t("Organization name", spanish)}</span>
              <input name="organization" type="text" required />
            </label>
            <label>
              <span>{t("Your role", spanish)}</span>
              <input name="role" type="text" required />
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend>{t("Your system", spanish)}</legend>
          <p className="field-help field-help--required">{t("Where does your organization feel the most friction right now? Select what resonates.", spanish)}</p>
          <div className="friction-options" ref={frictionRef} onChange={updateFrictionValidity}>
            {applicationFrictionOptions.map((option) => (
              <label className="choice-card" key={option}>
                <input name="friction" type="checkbox" value={option} />
                <span>{t(option, spanish)}</span>
              </label>
            ))}
          </div>
          <label className="contact-message">
            <span>{t("What would shift in your organization if this changed?", spanish)}</span>
            <textarea name="desired_shift" rows={4} placeholder={t("2-3 sentences is enough", spanish)} required />
          </label>
        </fieldset>

        <fieldset>
          <legend>{t("Context", spanish)}</legend>
          <label>
            <span>{t("Team size", spanish)}</span>
            <select name="team_size" required defaultValue="">
              <option value="" disabled>{t("Select one", spanish)}</option>
              {teamSizeOptions.map((size) => <option value={size} key={size}>{size}</option>)}
            </select>
          </label>
        </fieldset>

        <button className="button button--primary" type="submit" disabled={status === "submitting"}>
          {status === "submitting" ? t("Sending...", spanish) : t("Send my application", spanish)} <ArrowRight size={17} />
        </button>
        {message && <p className={`application-status application-status--${status}`}>{message}</p>}
        <FormFallback href={fallbackHref} spanish={spanish} />
        <p className="application-note">{t("A Steward reads every application personally. If there is a genuine fit, we will reach out within 5 business days.", spanish)}</p>
      </form>
    </Reveal>
  );
}

function ConversationPage() {
  const spanish = isSpanishPath();
  return (
    <main>
      <PageHero
        eyebrow={spanish ? "Habla con un Steward" : "Talk to a Steward"}
        title={spanish ? "¿Está tu organización lista para verse con claridad?" : "Is your organization ready to see itself clearly?"}
        text="Every organization enters with a Steward. This is not a software subscription. It is an accompanied transformation. Applications are reviewed personally."
        variant="conversation"
      />
      <section className="application-section application-section--page section">
        <Reveal className="application-copy">
          <span className="eyebrow">{spanish ? "Habla con un Steward" : "Talk to a Steward"}</span>
          <h2>Start with fit.</h2>
          <p>COIREA is for organizations that sense something needs to shift, and are ready to look at it honestly with the right support alongside them.</p>
          <p>Complete the application below. If there is a genuine fit, COIREA will reach out within 5 business days.</p>
        </Reveal>
        <ApplicationForm />
      </section>
    </main>
  );
}

function PageHero({ eyebrow, title, text, variant = "" }) {
  return (
    <section className={`subpage-hero ${variant ? `subpage-hero--${variant}` : ""}`}>
      <div className="hero-image" aria-hidden="true" />
      <div className="subpage-scrim" aria-hidden="true" />
      <Reveal className="subpage-hero-copy">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{text}</p>
      </Reveal>
    </section>
  );
}

function InsightsPage() {
  const { posts, loading, error } = useMigratedBlogPosts();
  const spanish = isSpanishPath();
  const visiblePosts = useMemo(() => localizedPosts(posts, spanish), [posts, spanish]);
  const [activeCluster, setActiveCluster] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [visibleCount, setVisibleCount] = useState(9);

  const filteredPosts = useMemo(() => {
    return visiblePosts.filter((post) => {
      const visibleCluster = displayCluster(post.cluster, post.title);
      const matchesCluster = activeCluster === "All" || visibleCluster === activeCluster;
      const search = searchTerm.trim().toLowerCase();
      if (!search) return matchesCluster;
      const haystack = `${post.title} ${post.preview_snippet} ${visibleCluster} ${post.cluster} ${(post.tags || []).join(" ")}`.toLowerCase();
      return matchesCluster && haystack.includes(search);
    });
  }, [activeCluster, searchTerm, visiblePosts]);

  useEffect(() => {
    setVisibleCount(9);
  }, [activeCluster, searchTerm]);

  const cardPosts = filteredPosts.slice(0, visibleCount);
  const hasMorePosts = filteredPosts.length > visibleCount;
  const featuredSlug = "caso-camun-etapa-soil";
  const featuredPost = visiblePosts.find((post) => post.slug === featuredSlug);
  const voicesPosts = useMemo(() => {
    return visiblePosts
      .filter((post) => post.cluster === "COIREA Voices")
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }, [visiblePosts]);

  useEffect(() => {
    if (loading || error || visiblePosts.length === 0) {
      removeJsonLd("coirea-insights-itemlist");
      return;
    }
    upsertJsonLd("coirea-insights-itemlist", {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: spanish ? "COIREA Insights en español" : "COIREA Insights",
      url: spanish ? "https://www.coirea.com/es/insights" : "https://www.coirea.com/insights",
      numberOfItems: visiblePosts.length,
      itemListElement: visiblePosts.slice(0, 25).map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `https://www.coirea.com${localizedPath(`/insights/${post.slug}`, spanish)}`,
        name: post.title,
      })),
    });
    return () => removeJsonLd("coirea-insights-itemlist");
  }, [error, loading, spanish, visiblePosts]);

  return (
    <main>
      <PageHero
        eyebrow={spanish ? "Casos · Conversaciones · Artículos" : "Cases · Conversations · Articles"}
        title={spanish ? "Blog y podcast" : "Blog & podcast"}
        text={spanish ? "Casos reales, conversaciones con Stewards e ideas para organizaciones listas para evolucionar." : "Real cases, conversations with Stewards and ideas for organizations ready to evolve."}
        variant="insights"
      />
      <section className="insights-page section">
        {featuredPost && (
          <Reveal className="featured-insight">
            <div className="featured-insight-copy">
              <span className="eyebrow">{t("Featured", spanish)}</span>
              <div className="article-meta">
                <span className={`category-tag ${clusterClass(featuredPost.cluster)}`}>{localizedCluster(featuredPost.cluster, featuredPost.title, spanish)}</span>
                <small>{featuredPost.author}</small>
              </div>
              <h2>{featuredPost.title}</h2>
              <p>{featuredPost.preview_snippet}</p>
              <a className="text-button" href={localizedPath(`/insights/${featuredSlug}`, spanish)}>{spanish ? "Leer el caso" : "Read the case"} <ArrowRight /></a>
            </div>
            <a className="featured-insight-image" href={localizedPath(`/insights/${featuredSlug}`, spanish)} aria-label={`${t("Read more", spanish)} ${featuredPost.title}`}>
              <img src="/assets/insights/camun-coherence-node-meeting.jpg" alt="" />
            </a>
          </Reveal>
        )}
        {voicesPosts.length > 0 && (
          <Reveal className="voices-podcast" id="podcast">
            <div className="voices-podcast-head">
              <div className="voices-podcast-intro">
                <span className="eyebrow">{spanish ? "Podcast · Voces de la comunidad" : "Podcast · Community Voices"}</span>
                <h2>{spanish ? "Agentes de transición" : "Transition Agents"}</h2>
                <p>{spanish ? "Historias y aprendizajes en el camino hacia la regeneración." : "Stories and lessons from the path toward regeneration."}</p>
              </div>
              <div className="voices-podcast-host">
                <img src="/assets/insights/natalia-pena.jpg" alt="" loading="lazy" />
                <div>
                  <strong>Natalia Peña</strong>
                  <span>{spanish ? "Conduce" : "Host"}</span>
                </div>
                <div className="voices-podcast-listen">
                  <a className="button button--light" href={PODCAST_YOUTUBE_URL} target="_blank" rel="noreferrer">{spanish ? "Escuchar en YouTube" : "Listen on YouTube"}</a>
                  {PODCAST_SPOTIFY_URL && <a className="button button--outline" href={PODCAST_SPOTIFY_URL} target="_blank" rel="noreferrer">Spotify</a>}
                </div>
              </div>
            </div>
            <div className="voices-podcast-grid">
              {voicesPosts.map((post, index) => {
                const photo = extractFirstImage(post.body_content);
                const guestName = post.title.includes(": ") ? post.title.split(": ").slice(1).join(": ") : post.title;
                return (
                  <a className="voices-podcast-card" href={localizedPath(`/insights/${post.slug}`, spanish)} key={post.id}>
                    {photo && <img src={photo} alt="" loading="lazy" />}
                    <div>
                      <span className="voices-podcast-episode">{spanish ? "Episodio" : "Episode"} {index + 1}</span>
                      <h3>{guestName}</h3>
                    </div>
                  </a>
                );
              })}
            </div>
          </Reveal>
        )}
        <div className="insight-grid">
          <Reveal className="resource-filter">
            <span className="eyebrow">{t("Explore by theme", spanish)}</span>
            <label className="search-shell search-shell--active">
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder={spanish ? "Buscar artículos..." : "Search articles..."}
                aria-label={t("Search insights", spanish)}
              />
            </label>
            <div>
              {migratedBlogClusters.map((item) => (
                <button
                  className={activeCluster === item ? "is-active" : ""}
                  type="button"
                  key={item}
                  onClick={() => setActiveCluster(item)}
                >
                  {spanish ? spanishClusterLabels[item] || item : englishClusterLabels[item] || item}
                </button>
              ))}
            </div>
            <p>{loading ? t("Loading posts...", spanish) : `${filteredPosts.length} ${spanish ? "artículos" : "articles"}`}</p>
          </Reveal>
          {error && (
            <Reveal className="insights-status">
              <p>{error}</p>
            </Reveal>
          )}
          {loading && Array.from({ length: 6 }).map((_, index) => (
            <Reveal className="insight-card-wrap" delay={index * 0.04} key={`insight-skeleton-${index}`}>
              <div className="insight-card insight-card--loading" aria-hidden="true">
                <span className="insight-card-image insight-card-image--placeholder">
                  <i />
                  <i />
                  <i />
                </span>
                <span />
                <h3 />
                <p />
                <div className="card-footer"><small /></div>
              </div>
            </Reveal>
          ))}
          {!loading && !error && filteredPosts.length === 0 && (
            <Reveal className="insights-status">
              <p>{t("No insights match that search yet. Try another theme or keyword.", spanish)}</p>
            </Reveal>
          )}
          {!loading && !error && cardPosts.map((item, index) => {
            const image = item.featured_image || extractFirstImage(item.body_content);
            return (
              <Reveal className="insight-card-wrap" delay={(index % 9) * 0.04} key={item.id}>
                <a className="insight-card" href={localizedPath(`/insights/${item.slug}`, spanish)} aria-label={`${t("Read more", spanish)} ${item.title}`}>
                  {image ? (
                    <span className="insight-card-image">
                      <img src={image} alt="" loading="lazy" />
                    </span>
                  ) : (
                    <span className="insight-card-image insight-card-image--placeholder" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                  <span className={`category-tag ${clusterClass(displayCluster(item.cluster, item.title))}`}>{localizedCluster(item.cluster, item.title, spanish)}</span>
                  <h3>{item.title}</h3>
                  <p>{item.preview_snippet}</p>
                  <div className="card-footer">
                    <small><span>{formatPostDate(item.created_at, false, spanish ? "es-ES" : "en-US")}</span><span>{estimateReadingTime(item.body_content)} {t("min read", spanish)}</span></small>
                    <span className="card-read-more">{item.cluster === "COIREA Voices" ? (spanish ? "Escuchar" : "Listen") : (spanish ? "Leer más" : "Read more")} <ArrowRight size={14} /></span>
                  </div>
                </a>
              </Reveal>
            );
          })}
          {hasMorePosts && (
            <Reveal className="insights-load-more">
              <button className="button button--outline" type="button" onClick={() => setVisibleCount((count) => count + 9)}>
                {spanish ? "Mostrar más artículos" : "Show more articles"} <ArrowRight />
              </button>
            </Reveal>
          )}
        </div>
      </section>
      <Closing />
    </main>
  );
}

function InsightArticlePage() {
  useEffect(() => {
    upsertJsonLd("coirea-guide-article", {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: peopleOperatingSystemArticle.title,
      description: peopleOperatingSystemArticle.intro,
      author: {
        "@type": "Person",
        name: peopleOperatingSystemArticle.author,
      },
      publisher: {
        "@type": "Organization",
        name: "COIREA",
        logo: {
          "@type": "ImageObject",
          url: "https://www.coirea.com/assets/coirea-logo.png",
        },
      },
      dateModified: "2026-07-01",
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": "https://www.coirea.com/insights/what-is-a-people-operating-system",
      },
      articleSection: "People Operating System",
    });
    return () => removeJsonLd("coirea-guide-article");
  }, []);

  return (
    <main>
      <PageHero
        eyebrow="Insight"
        title={peopleOperatingSystemArticle.title}
        text="A practical definition for leaders who want to understand the human system behind performance."
        variant="insights"
      />
      <article className="article-page section">
        <Reveal className="article-shell">
          <div className="article-kicker">
            <span className="category-tag category-tag--people-operating-system">People Operating System</span>
            <small>{peopleOperatingSystemArticle.updated}</small>
          </div>
          <p className="article-lede">{peopleOperatingSystemArticle.intro}</p>
          <div className="article-definition">
            <strong>Definition</strong>
            <p>A People Operating System is the human infrastructure of an organization: the way purpose, leadership, decisions, collaboration, strategy, and well-being work together in daily practice.</p>
          </div>
          {peopleOperatingSystemArticle.sections.map((section, index) => (
            <Reveal className="article-section" delay={index * 0.06} key={section.heading}>
              <h2>{section.heading}</h2>
              <p>{section.body}</p>
            </Reveal>
          ))}
          <div className="article-takeaways">
            <h2>Key takeaways</h2>
            <ul>
              <li>A People Operating System makes the invisible human patterns of work visible.</li>
              <li>COIREA measures organizational health across Vision, Leadership, Strategy, Collaboration, and Well-Being.</li>
              <li>OVI diagnoses the system; GiA helps leaders ask better questions and choose better next actions.</li>
              <li>The goal is not more control. The goal is more coherence.</li>
            </ul>
          </div>
          <a className="button button--primary" href={localizedPath("/conversation")}>{isSpanishPath() ? "Habla con un Steward" : "Talk to a Steward"} <ArrowRight /></a>
        </Reveal>
      </article>
      <AnswerEngineFaq />
      <Closing />
    </main>
  );
}

function MigratedBlogPostPage({ slug }) {
  const { post: rawPost, posts: rawPosts, loading, error } = useMigratedBlogPost(slug);
  const spanish = isSpanishPath();
  const post = useMemo(() => localizedPost(rawPost, spanish), [rawPost, spanish]);
  const posts = useMemo(() => localizedPosts(rawPosts, spanish), [rawPosts, spanish]);

  useEffect(() => {
    if (!post) return;
    const title = post.seo_title || `${post.title} | COIREA Insights`;
    const description = post.meta_description || post.preview_snippet || stripHtml(post.body_content).slice(0, 155);
    const postUrl = `https://www.coirea.com${localizedPath(`/insights/${post.slug}`, spanish)}`;
    const postImage = absolutePublicUrl(post.featured_image || extractFirstImage(post.body_content) || defaultShareImage);
    document.title = title;
    ensureMeta('meta[name="description"]', { name: "description" }).setAttribute("content", description);
    ensureMeta('meta[property="og:title"]', { property: "og:title" }).setAttribute("content", title);
    ensureMeta('meta[property="og:description"]', { property: "og:description" }).setAttribute("content", description);
    ensureMeta('meta[property="og:url"]', { property: "og:url" }).setAttribute("content", postUrl);
    ensureMeta('meta[property="og:image"]', { property: "og:image" }).setAttribute("content", postImage);
    ensureMeta('meta[property="og:image:secure_url"]', { property: "og:image:secure_url" }).setAttribute("content", postImage);
    ensureMeta('meta[property="og:image:alt"]', { property: "og:image:alt" }).setAttribute("content", `${post.title} - COIREA Insights`);
    ensureMeta('meta[name="twitter:title"]', { name: "twitter:title" }).setAttribute("content", title);
    ensureMeta('meta[name="twitter:description"]', { name: "twitter:description" }).setAttribute("content", description);
    ensureMeta('meta[name="twitter:image"]', { name: "twitter:image" }).setAttribute("content", postImage);
    ensureMeta('meta[name="twitter:image:alt"]', { name: "twitter:image:alt" }).setAttribute("content", `${post.title} - COIREA Insights`);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", postUrl);

    upsertJsonLd("coirea-blogposting", {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description,
      image: postImage,
      author: {
        "@type": "Person",
        name: normalizeAuthor(post.author),
        url: "https://www.linkedin.com/in/mariajosefigueroaaadaros/",
      },
      publisher: {
        "@type": "Organization",
        name: "COIREA",
        logo: {
          "@type": "ImageObject",
          url: "https://www.coirea.com/assets/coirea-logo.png",
        },
      },
      datePublished: post.created_at,
      dateModified: post.updated_at || post.created_at,
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": postUrl,
      },
      articleSection: localizedCluster(post.cluster, post.title, spanish),
      keywords: (post.tags || []).join(", "),
      ...(post.direct_answer ? { abstract: post.direct_answer } : {}),
      mentions: getArticleConceptLinks(post).map((item) => ({
        "@type": "Thing",
        name: item.label,
        url: absolutePublicUrl(item.href),
      })),
      wordCount: stripHtml(post.body_content).split(/\s+/).filter(Boolean).length,
    });

    return () => removeJsonLd("coirea-blogposting");
  }, [post, spanish]);

  const relatedPosts = useMemo(() => {
    if (!post) return [];
    const postCluster = displayCluster(post.cluster, post.title);
    const postTags = new Set(post.tags || []);
    return posts
      .filter((item) => item.slug !== post.slug)
      .map((item) => {
        const sameCluster = displayCluster(item.cluster, item.title) === postCluster ? 3 : 0;
        const tagOverlap = (item.tags || []).filter((tag) => postTags.has(tag)).length;
        return { ...item, relatedScore: sameCluster + tagOverlap };
      })
      .filter((item) => item.relatedScore > 0)
      .sort((a, b) => b.relatedScore - a.relatedScore || new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 3);
  }, [post, posts]);

  const conceptLinks = useMemo(() => getArticleConceptLinks(post).map((item) => ({
    ...item,
    label: t(item.label, spanish),
    text: t(item.text, spanish),
    href: localizedPath(item.href, spanish),
  })), [post, spanish]);

  const articleHtml = useMemo(() => sanitizeBlogHtml(post?.body_content || rawPost?.body_content || ""), [post?.body_content, rawPost?.body_content]);
  const articleText = useMemo(() => stripHtml(articleHtml).trim(), [articleHtml]);
  const articleContentKey = post ? `${post.slug}-${spanish ? "es" : "en"}` : "article";

  if (loading) {
    return (
      <main>
        <PageHero eyebrow={t("Insights", spanish)} title={t("Loading article...", spanish)} text={t("Preparing this COIREA insight.", spanish)} variant="insights" />
        <section className="article-page section">
          <Reveal className="article-shell"><p className="article-lede">{t("Loading the article...", spanish)}</p></Reveal>
        </section>
      </main>
    );
  }

  if (error || !post) {
    return (
      <main>
        <PageHero eyebrow={t("Insights", spanish)} title={t("Post not found", spanish)} text={t("This article could not be found.", spanish)} variant="insights" />
        <section className="article-page section">
          <Reveal className="article-shell">
            <p className="article-lede">{error ? t(error, spanish) : t("The post may have moved or may not be published.", spanish)}</p>
            <a className="button button--primary" href={localizedPath("/insights", spanish)}>{t("Back to Insights", spanish)} <ArrowRight /></a>
          </Reveal>
        </section>
      </main>
    );
  }

  return (
    <main>
      <article className="article-page article-page--post section">
        <div className="article-shell">
          <div className="article-post-heading">
            <span className="eyebrow">{t("COIREA insight", spanish)}</span>
            <h1>{post.title}</h1>
            <p>{post.preview_snippet}</p>
          </div>
          <div className="article-kicker">
            <span className={`category-tag ${clusterClass(displayCluster(post.cluster, post.title))}`}>{localizedCluster(post.cluster, post.title, spanish)}</span>
            <small>{formatPostDate(post.created_at, true, spanish ? "es-ES" : "en-US")}</small>
          </div>
          <div className="migrated-post-meta">
            <span>{t("By", spanish)} {normalizeAuthor(post.author)}</span>
            <span>{estimateReadingTime(articleHtml)} {t("min read", spanish)}</span>
          </div>
          {articleText ? (
            <div
              key={articleContentKey}
              className="legacy-article-content"
              lang={spanish && post.body_content_es ? "es" : "en"}
              dangerouslySetInnerHTML={{ __html: articleHtml }}
            />
          ) : (
            <div className="article-definition article-definition--warning">
              <strong>{spanish ? "Contenido pendiente" : "Content pending"}</strong>
              <p>{spanish ? "Este artículo existe, pero el cuerpo del texto no se cargó correctamente. Por favor vuelve a Insights e inténtalo nuevamente." : "This article exists, but the body text did not load correctly. Please go back to Insights and try again."}</p>
            </div>
          )}
          {post.featured_image && (
            <img className="migrated-featured-image migrated-featured-image--after" src={post.featured_image} alt={`${post.title} ${spanish ? "imagen destacada" : "featured image"}`} />
          )}
          {post.direct_answer && (
            <div className="article-definition article-definition--after">
              <strong>{t("Direct answer", spanish)}</strong>
              <p>{post.direct_answer}</p>
            </div>
          )}
          {post.tags?.length > 0 && (
            <div className="article-tags" aria-label={spanish ? "Etiquetas del articulo" : "Article tags"}>
              {post.tags.map((tag) => <span key={tag}>{tag}</span>)}
            </div>
          )}
          {conceptLinks.length > 0 && (
            <nav className="article-concept-links" aria-labelledby="article-concepts-title">
              <div>
                <span className="eyebrow">{t("COIREA context", spanish)}</span>
                <h2 id="article-concepts-title">{t("Connect this insight to the system", spanish)}</h2>
              </div>
              <div className="article-concept-grid">
                {conceptLinks.map((item) => (
                  <a href={item.href} key={item.label}>
                    <strong>{item.label}</strong>
                    <span>{item.text}</span>
                  </a>
                ))}
              </div>
            </nav>
          )}
          {relatedPosts.length > 0 && (
            <section className="related-insights" aria-labelledby="related-insights-title">
              <div className="related-insights-header">
                <span className="eyebrow">{t("Keep reading", spanish)}</span>
                <h2 id="related-insights-title">{t("Related insights", spanish)}</h2>
              </div>
              <div className="related-insights-grid">
                {relatedPosts.map((item) => (
                  <a className="related-insight-card" href={localizedPath(`/insights/${item.slug}`, spanish)} key={item.id}>
                    <span className={`category-tag ${clusterClass(displayCluster(item.cluster, item.title))}`}>{localizedCluster(item.cluster, item.title, spanish)}</span>
                    <h3>{item.title}</h3>
                    <small>{estimateReadingTime(item.body_content)} {t("min read", spanish)}</small>
                  </a>
                ))}
              </div>
            </section>
          )}
          <a className="button button--primary" href={localizedPath("/insights", spanish)}>{t("Back to Insights", spanish)} <ArrowRight /></a>
        </div>
      </article>
      <Closing />
    </main>
  );
}

function AboutPage() {
  const spanish = isSpanishPath();
  const nature = spanish
    ? [
        ["Sistemas vivos", "La naturaleza no separa la inteligencia de la relación. COIREA lee a las organizaciones de la misma forma: como sistemas conectados donde cada señal afecta al conjunto."],
        ["Regeneración", "Una organización sana no es solo eficiente. Renueva energía, confianza, claridad y capacidad a medida que crece."],
        ["Inteligencia distribuida", "Como un bosque, una organización ya guarda información en todas partes. COIREA ayuda a los líderes a escucharla sin reducir a las personas a datos."],
      ]
    : naturePrinciples;
  const model = spanish
    ? [
        ["Sistema operativo", "Visión, Liderazgo, Estrategia, Colaboración y Bienestar en un mapa vivo.", "Cómo funciona", `${localizedPath("/", true)}#methodology`],
        ["Plataforma", "OVI y GiA escuchan las señales del equipo y detectan la fricción a tiempo.", "Ver la plataforma", `${localizedPath("/", true)}#platform`],
        ["Red Steward", "Personas certificadas que acompañan a cada organización en su país.", "Conoce a los Stewards", localizedPath("/stewards", true)],
        ["Comunidad", "Encuentros abiertos para aprender entre organizaciones con propósito.", "Próximos encuentros", "https://luma.com/coirea"],
      ]
    : [
        ["Operating system", "Vision, Leadership, Strategy, Collaboration and Well-Being in one living map.", "How it works", "/#methodology"],
        ["Platform", "OVI and GiA listen to your team's signals and detect friction in time.", "See the platform", "/#platform"],
        ["Steward network", "Certified people who accompany each organization in its own country.", "Meet the Stewards", "/stewards"],
        ["Community", "Open gatherings to learn among purpose-driven organizations.", "Upcoming events", "https://luma.com/coirea"],
      ];
  const beliefs = spanish
    ? [
        ["Claridad de propósito", "Diseñar desde adentro hacia afuera, anclado en una visión estratégica y una dirección de largo plazo."],
        ["Coherencia en cada nivel", "Alinear propósito, liderazgo, cultura, equipos y decisiones en todo el sistema."],
        ["Sistemas centrados en las personas", "Las personas no están separadas del rendimiento. Son el sistema."],
        ["Reciprocidad como estrategia", "La regeneración empieza por cómo nos relacionamos con nosotros mismos, con los demás y con el sistema."],
      ]
    : visionValues;
  const faqs = spanish
    ? [
        ["¿Qué es COIREA?", "El sistema operativo de las organizaciones con propósito: una plataforma de inteligencia organizacional más el acompañamiento de un Steward, para medir la salud de tu organización en cinco pilares: Visión, Liderazgo, Estrategia, Colaboración y Bienestar."],
        ["¿Qué es OVI?", "El Índice de Vitalidad Organizacional es un puntaje de 0 a 100 que muestra el estado de tu organización: Coherencia sistémica (80-100), Alineación emergente (60-79), Estabilidad frágil (40-59) o Riesgo estructural (0-39). Se actualiza a medida que tu organización evoluciona."],
        ["¿Qué es GiA?", "GiA significa Inteligencia Guiada para la Alineación: la IA organizacional de COIREA. A diferencia de herramientas genéricas, aprende de las señales de tu propia organización y las presenta en formato Señal, Insight y Pregunta, pensado para reflexionar y actuar, no solo para reportar."],
        ["¿Qué hace COIREA con nuestros datos?", "La inteligencia se genera desde dentro de tu propio sistema. Tus datos no se comparten, no se venden ni se usan para comparar organizaciones por defecto. Las señales de tu organización le pertenecen a tu organización."],
        ["¿Para quién está pensado COIREA?", "COIREA funciona mejor con organizaciones lideradas por sus fundadores o con propósito, de entre 15 y 300 personas, que atraviesan crecimiento, desalineación de equipos o una transición de liderazgo. Si no sabes si calza, el primer paso es una conversación breve y honesta."],
        ["¿Cómo funciona la etapa SOIL?", "SOIL es la fase de entrada de COIREA. Empieza con una conversación de diagnóstico y una medición OVI en los cinco pilares. En 30 días tienes una imagen clara de dónde tu sistema es fuerte, dónde pierde energía y una hoja de ruta concreta de qué fortalecer primero."],
      ]
    : aboutFaqs;

  return (
    <main className="about-v2">
      <PageHero
        eyebrow={spanish ? "Sobre COIREA" : "About COIREA"}
        title={spanish ? "Las organizaciones no fallan por falta de estrategia. Fallan cuando las personas no pueden sostenerla." : "Organizations don't fail from lack of strategy. They fail when people can't sustain it."}
        text={spanish ? "COIREA nace para cerrar la brecha entre cómo se diseñan las organizaciones y cómo las personas realmente las viven. No a través de reestructuración. A través de coherencia." : "COIREA was founded to close the gap between how organizations are designed and how people actually experience them. Not through restructuring. Through coherence."}
        variant="about"
      />

      <section className="about-founder section">
        <Reveal className="about-founder-photo">
          <img src="/assets/maria-jose-figueroa-hd.jpg" alt={spanish ? "María José Figueroa, fundadora de COIREA" : "María José Figueroa, founder of COIREA"} loading="lazy" />
        </Reveal>
        <Reveal className="about-founder-copy" delay={0.08}>
          <span className="eyebrow">{spanish ? "La historia detrás de COIREA" : "The story behind COIREA"}</span>
          <h2>{spanish ? "Construí el sistema que me habría gustado tener cuando lideraba una empresa." : "I built the system I wish I'd had when I was leading a company."}</h2>
          <p>{spanish
            ? "Tras más de diez años liderando y acompañando organizaciones en Europa y Latinoamérica, María José vio una y otra vez cómo la estrategia y las personas se desalineaban. Su experiencia la llevó a entender que los sistemas actuales se inspiraban en máquinas para producir. Construyó COIREA pensando que podía existir otro camino: sistemas en donde la vida florece. Así nace la pregunta que la mueve: ¿cómo hacer visible el sistema humano detrás de los resultados, y cómo este puede florecer en lugar de extraer?"
            : "After more than ten years leading and accompanying organizations in Europe and Latin America, María José saw again and again how strategy and people drifted apart. Her experience led her to understand that today's systems were inspired by machines built to produce. She built COIREA believing another path was possible: systems where life flourishes. That is where the question that moves her comes from: how do you make the human system behind results visible, and how can it flourish instead of extract?"}</p>
          <div className="about-founder-sign">
            <strong>María José Figueroa</strong>
            <span>{spanish ? "Fundadora y arquitecta del sistema" : "Founder & System Architect"}</span>
          </div>
        </Reveal>
      </section>

      <section className="about-nature section">
        <Reveal className="about-nature-intro">
          <span className="eyebrow">{spanish ? "Inspirado en la naturaleza" : "Inspired by nature"}</span>
          <h2>{spanish ? "COIREA se inspira en la inteligencia de los sistemas vivos." : "COIREA is inspired by the intelligence of living systems."}</h2>
          <p>{spanish
            ? "Bosques, micelio, ríos y ecosistemas nos muestran que la resiliencia es relacional. Nada evoluciona solo. Lo mismo ocurre dentro de las organizaciones."
            : "Forests, mycelium, rivers, and ecosystems show us that resilience is relational. Nothing evolves alone. The same is true inside organizations."}</p>
        </Reveal>
        <div className="about-nature-cards">
          {nature.map(([title, text], index) => (
            <Reveal className="about-nature-card" delay={index * 0.08} key={title}>
              <span>0{index + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="about-why section">
        <div className="about-why-head">
          <Reveal>
            <span className="eyebrow">{spanish ? "Por qué existimos" : "Why we exist"}</span>
            <h2>{spanish ? "Las organizaciones son sistemas vivos. Cuando están bien diseñadas, las personas no solo trabajan: crecen." : "Organizations are living systems. When they're well designed, people don't just work: they grow."}</h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p>{spanish
              ? "Nuestra misión es ayudar a organizaciones con propósito a medir y fortalecer las condiciones que permiten que el negocio y las personas se regeneren. Lo hacemos con el sistema operativo COIREA: cinco pilares que determinan si una organización puede crecer sin romperse."
              : "Our mission is to help purpose-driven organizations measure and strengthen the conditions that allow both business and people to regenerate. We do it with the COIREA operating system: five pillars that determine whether an organization can grow without breaking."}</p>
          </Reveal>
        </div>
        <small className="about-why-label">{spanish ? "El modelo COIREA, en cuatro partes" : "The COIREA model, in four parts"}</small>
        <div className="about-model">
          {model.map(([title, text, cta, href], index) => (
            <Reveal className="about-model-card" delay={index * 0.06} key={title}>
              <span>0{index + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
              <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>{cta} <ArrowRight size={13} /></a>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="about-beliefs section">
        <Reveal>
          <span className="eyebrow">{spanish ? "Lo que creemos" : "What we believe"}</span>
        </Reveal>
        <Reveal className="about-beliefs-row" delay={0.06}>
          {beliefs.map(([title, text], index) => (
            <div className="about-belief" key={title}>
              <i aria-hidden="true">0{index + 1}</i>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="about-quote">
        <div className="about-quote-image" aria-hidden="true" />
        <Reveal className="about-quote-copy">
          <p>{spanish ? "El futuro del trabajo no es una tendencia: es una transformación." : "The future of work isn't a trend: it's a transformation."}</p>
          <span>María José Figueroa</span>
        </Reveal>
      </section>

      <section className="about-faq section">
        <Reveal className="about-faq-intro">
          <span className="eyebrow">{spanish ? "Preguntas frecuentes" : "Frequently asked questions"}</span>
          <h2>{spanish ? "Los conceptos detrás de COIREA, aclarados." : "The concepts behind COIREA, clarified."}</h2>
        </Reveal>
        <Reveal className="about-faq-list" delay={0.08}>
          {faqs.map(([question, answer], index) => (
            <details key={question} open={index === 0}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </Reveal>
      </section>

      <AboutContact />
    </main>
  );
}

function AboutContact() {
  const spanish = isSpanishPath();
  return (
    <section className="about-contact section" id="conversation">
      <Reveal className="about-contact-copy">
        <span className="eyebrow">{spanish ? "Trabajar con COIREA" : "Work with COIREA"}</span>
        <h2>{spanish ? "Empieza por conocernos." : "Start by getting to know us."}</h2>
        <p>{spanish
          ? "Cada organización entra con un Steward. Las solicitudes se revisan personalmente para que la primera conversación comience con contexto, cuidado y honestidad."
          : "Every organization enters with a Steward. Applications are reviewed personally so the first conversation begins with context, care, and honesty."}</p>
        <a className="button button--primary" href={localizedPath("/conversation", spanish)}>{spanish ? "Habla con un Steward" : "Talk to a Steward"} <ArrowRight size={17} /></a>
      </Reveal>
      <Reveal className="about-contact-card" delay={0.1}>
        <span>01</span>
        <h3>{spanish ? "Un Steward lee cada solicitud personalmente." : "A Steward reads every application personally."}</h3>
        <p>{spanish ? "Si vemos que COIREA es para tu organización, te responderemos dentro de 5 días hábiles." : "If there is a genuine fit, COIREA will reach out within 5 business days."}</p>
      </Reveal>
    </section>
  );
}

// Datos que faltan confirmar en la página Stewards: reemplaza los textos entre corchetes.
const stewardPagePending = {
  nextCertificationEs: "2 de febrero de 2027",
  nextCertificationEn: "February 2, 2027",
};

// Cuando los Stewards terminen su certificación y tengas foto y descripción de cada uno,
// cambia esto a true para mostrar el directorio individual (con filtro por país).
const SHOW_STEWARD_DIRECTORY = false;

// Directorio de Stewards. Agrega aquí nuevos Stewards (con foto en /public/assets/stewards/).
const stewardDirectory = [
  {
    name: "Gabriela Alarcón",
    firstName: "Gabriela",
    country: { es: "Perú", en: "Peru" },
    city: "Lima",
    photo: "/assets/stewards/gabriela.jpg",
    text: {
      es: "Bióloga y consultora ambiental. Organizaciones que trabajan con la naturaleza y con comunidades.",
      en: "Biologist and environmental consultant. Organizations that work with nature and communities.",
    },
  },
  {
    name: "Juan Carlos Guzmán",
    firstName: "Juan Carlos",
    country: { es: "Ecuador", en: "Ecuador" },
    city: "",
    photo: "/assets/stewards/juan_carlos.jpg",
    text: {
      es: "Economista y consultor en sostenibilidad y regeneración. Territorios, instituciones y modelos regenerativos.",
      en: "Economist and consultant in sustainability and regeneration. Territories, institutions and regenerative models.",
    },
  },
  // Espacios reservados: completa country, city, photo y text cuando tengas los datos.
  ...["Mariana", "Ivonne", "Nadia"].map((name) => ({
    name,
    firstName: name,
    country: { es: "", en: "" },
    city: "",
    photo: "",
    text: {
      es: "[Profesión] · [Con qué organizaciones trabaja]",
      en: "[Profession] · [Organizations she works with]",
    },
  })),
];

function StewardApplicationForm() {
  const spanish = isSpanishPath();
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [fallbackHref, setFallbackHref] = useState("");
  const countries = [...stewardCountries[spanish ? "es" : "en"], "Argentina", "Ecuador", spanish ? "Otro" : "Other"];

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const value = (key) => formData.get(key)?.toString().trim() || "";
    const payload = {
      form_type: "steward",
      name: value("name"),
      email: value("email"),
      country: value("country"),
      city: value("city"),
      linkedin: value("linkedin"),
      current_role: value("current_role"),
      years: value("years"),
      motivation: value("motivation"),
      experience: value("experience"),
      availability: value("availability"),
      referral: value("referral"),
      website: value("website"),
    };
    setStatus("submitting");
    setMessage("");
    setFallbackHref("");
    try {
      const response = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setFallbackHref(buildFallbackMailto(
          spanish ? `Postulación Steward - ${payload.name}` : `Steward application - ${payload.name}`,
          [
            [spanish ? "Nombre" : "Name", payload.name],
            ["Email", payload.email],
            [spanish ? "País / ciudad" : "Country / city", [payload.country, payload.city].filter(Boolean).join(" · ")],
            ["LinkedIn", payload.linkedin],
            [spanish ? "Profesión / rol" : "Profession / role", payload.current_role],
            [spanish ? "Años acompañando organizaciones" : "Years accompanying organizations", payload.years],
            [spanish ? "Experiencia" : "Experience", payload.experience],
            [spanish ? "Por qué quiero ser Steward de COIREA" : "Why I want to be a COIREA Steward", payload.motivation],
            [spanish ? "Disponibilidad para la próxima formación" : "Available for the next training", payload.availability],
            [spanish ? "Cómo conocí COIREA" : "How I heard about COIREA", payload.referral],
          ],
        ));
        throw new Error(result.error || "error");
      }
      form.reset();
      setStatus("success");
      setMessage(spanish ? "Gracias. Recibimos tu postulación y te escribiremos personalmente." : "Thank you. We received your application and will reach out personally.");
    } catch {
      setStatus("error");
      setMessage(spanish ? "No pudimos enviar la postulación en este momento." : "We couldn't send your application right now.");
    }
  };

  return (
    <form className="quick-form steward-form" onSubmit={handleSubmit}>
      <label className="application-honeypot" aria-hidden="true">
        <span>Website</span>
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <p className="form-required-note">{spanish ? "Los campos marcados con * son obligatorios." : "Fields marked with * are required."}</p>
      <p className="steward-form-step">{spanish ? "1 · Sobre ti" : "1 · About you"}</p>
      <div className="quick-form-grid">
        <label><span>{spanish ? "Nombre completo" : "Full name"}</span><input name="name" type="text" autoComplete="name" required /></label>
        <label><span>Email</span><input name="email" type="email" autoComplete="email" required /></label>
        <label>
          <span>{spanish ? "País" : "Country"}</span>
          <select name="country" required defaultValue={countries[0]}>
            {countries.map((country) => <option key={country} value={country}>{country}</option>)}
          </select>
        </label>
        <label><span>{spanish ? "Ciudad" : "City"}</span><input name="city" type="text" autoComplete="address-level2" /></label>
        <label className="quick-form-wide"><span>{spanish ? "Perfil de LinkedIn" : "LinkedIn profile"}</span><input name="linkedin" type="url" placeholder="https://linkedin.com/in/..." /></label>
      </div>

      <p className="steward-form-step">{spanish ? "2 · Tu experiencia" : "2 · Your experience"}</p>
      <div className="quick-form-grid">
        <label><span>{spanish ? "Profesión o rol actual" : "Profession or current role"}</span><input name="current_role" type="text" placeholder={spanish ? "Ej: consultora, coach, facilitador..." : "e.g. consultant, coach, facilitator..."} required /></label>
        <label>
          <span>{spanish ? "Años acompañando organizaciones" : "Years accompanying organizations"}</span>
          <select name="years" required defaultValue="">
            <option value="" disabled>{spanish ? "Elige una" : "Select one"}</option>
            {(spanish ? ["Menos de 3", "3 a 5", "6 a 10", "Más de 10"] : ["Less than 3", "3 to 5", "6 to 10", "More than 10"]).map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="quick-form-wide">
          <span>{spanish ? "Cuéntanos tu experiencia" : "Tell us about your experience"}</span>
          <small className="quick-form-help">{spanish ? "Con qué organizaciones has trabajado (empresas, sector público u ONG), qué tipo de procesos has acompañado y qué resultados lograron." : "Which organizations you have worked with (companies, public sector or NGOs), what kind of processes you have accompanied and what they achieved."}</small>
          <textarea name="experience" rows={5} required />
        </label>
      </div>

      <p className="steward-form-step">{spanish ? "3 · Por qué COIREA" : "3 · Why COIREA"}</p>
      <div className="quick-form-grid">
        <label className="quick-form-wide">
          <span>{spanish ? "¿Por qué te gustaría ser Steward de COIREA?" : "Why would you like to become a COIREA Steward?"}</span>
          <textarea name="motivation" rows={4} required />
        </label>
        <label>
          <span>{spanish ? `¿Puedes participar en la formación del ${stewardPagePending.nextCertificationEs}?` : `Can you join the ${stewardPagePending.nextCertificationEn} training?`}</span>
          <select name="availability" required defaultValue="">
            <option value="" disabled>{spanish ? "Elige una" : "Select one"}</option>
            {(spanish ? ["Sí", "No, prefiero una próxima fecha", "Aún no lo sé"] : ["Yes", "No, I'd prefer a later date", "Not sure yet"]).map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label><span>{spanish ? "¿Cómo conociste COIREA?" : "How did you hear about COIREA?"}</span><input name="referral" type="text" /></label>
      </div>
      <button className="button button--primary" type="submit" disabled={status === "submitting"}>
        {status === "submitting" ? (spanish ? "Enviando..." : "Sending...") : (spanish ? "Enviar postulación" : "Send application")} <ArrowRight size={17} />
      </button>
      {message && <p className={`application-status application-status--${status}`}>{message}</p>}
      <FormFallback href={fallbackHref} spanish={spanish} />
    </form>
  );
}

function StewardsPage() {
  const spanish = isSpanishPath();
  const lang = spanish ? "es" : "en";
  const [country, setCountry] = useState("all");
  const countryList = useMemo(() => [...new Set(stewardDirectory.map((s) => s.country[lang]).filter(Boolean))], [lang]);
  const visibleStewards = country === "all" ? stewardDirectory : stewardDirectory.filter((s) => s.country[lang] === country);
  const { posts } = useMigratedBlogPosts();
  const podcastEpisodes = useMemo(() => localizedPosts(posts, spanish)
    .filter((post) => post.cluster === "COIREA Voices")
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()), [posts, spanish]);
  const academiaHref = localizedPath("/stewards/academia", spanish);

  return (
    <main className="stewards-v2">
      <StewardsSubnav active="red" />
      <section className="stewards-hero">
        <div className="stewards-hero-image" aria-hidden="true" />
        <div className="stewards-hero-inner">
          <Reveal className="stewards-hero-copy">
            <span className="eyebrow">{spanish ? "La red Steward" : "The Steward network"}</span>
            <h1>{spanish ? "Personas que acompañan a las organizaciones a verse con claridad." : "People who help organizations see themselves clearly."}</h1>
            <p>{spanish
              ? "Los Stewards están certificados en el marco COIREA y trabajan con organizaciones de su país. Encuentra a tu Steward o súmate a la red."
              : "Stewards are certified in the COIREA framework and work with organizations in their own country. Find your Steward or join the network."}</p>
            <div className="hero-actions">
              <a className="button button--primary" href="#directorio">{spanish ? "Encuentra un Steward" : "Find a Steward"} <ArrowRight size={17} /></a>
              <a className="button button--light" href={academiaHref}>{spanish ? "Quiero ser Steward" : "Become a Steward"}</a>
            </div>
          </Reveal>
          <Reveal className="stewards-podcast" delay={0.1}>
            <span className="stewards-podcast-eyebrow">{spanish ? "Podcast · Voces de la comunidad" : "Podcast · Community Voices"}</span>
            <h2>{spanish ? "Agentes de transición" : "Transition Agents"}</h2>
            <p>{spanish ? "Conversaciones con Stewards de COIREA sobre cómo acompañan a las organizaciones y lo que han aprendido en el camino." : "Conversations with COIREA Stewards about how they accompany organizations and what they have learned along the way."}</p>
            <div className="stewards-podcast-episodes">
              {podcastEpisodes.map((post, index) => {
                if (index === 0) return null;
                const photo = extractFirstImage(post.body_content);
                const guest = post.title.includes(": ") ? post.title.split(": ").slice(1).join(": ") : post.title;
                return (
                  <a href={localizedPath(`/insights/${post.slug}`, spanish)} key={post.id}>
                    {photo && <img src={photo} alt="" loading="lazy" />}
                    <span>
                      <small>{spanish ? "Episodio" : "Episode"} {index + 1}</small>
                      <strong>{guest}</strong>
                    </span>
                    <ArrowRight size={15} />
                  </a>
                );
              })}
            </div>
            <div className="stewards-podcast-actions">
              <a className="button button--light" href={PODCAST_YOUTUBE_URL} target="_blank" rel="noreferrer">{spanish ? "Escuchar en YouTube" : "Listen on YouTube"}</a>
              <a className="stewards-podcast-all" href={`${localizedPath("/insights", spanish)}#podcast`}>{spanish ? "Ver la serie" : "See the series"} <ArrowRight size={13} /></a>
            </div>
          </Reveal>
        </div>
      </section>

      {!SHOW_STEWARD_DIRECTORY ? (
      <section className="stewards-directory section" id="directorio">
        <div className="stewards-cohort">
          <Reveal className="stewards-cohort-copy">
            <span className="eyebrow">{spanish ? "Para organizaciones" : "For organizations"}</span>
            <h2>{spanish ? "Encuentra a tu Steward." : "Find your Steward."}</h2>
            <p>{spanish
              ? "Nuestra primera cohorte de Stewards está terminando su certificación en el marco COIREA. Acompañan a organizaciones desde distintos países de Latinoamérica y Estados Unidos."
              : "Our first cohort of Stewards is completing its certification in the COIREA framework. They accompany organizations from different countries across Latin America and the United States."}</p>
            <ul className="stewards-cohort-countries">
              {(spanish ? ["Perú", "Colombia", "Chile", "Estados Unidos"] : ["Peru", "Colombia", "Chile", "United States"]).map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p className="stewards-cohort-note">{spanish
              ? "Muy pronto podrás conocer el perfil de cada Steward. Mientras tanto, cuéntanos sobre tu organización y te conectamos con quien mejor la acompañe."
              : "Soon you'll be able to meet each Steward's profile. In the meantime, tell us about your organization and we'll connect you with the right Steward."}</p>
            <a className="button button--primary" href={localizedPath("/conversation", spanish)}>{spanish ? "Habla con un Steward" : "Talk to a Steward"} <ArrowRight size={17} /></a>
          </Reveal>
          <Reveal className="stewards-cohort-photo" delay={0.08}>
            <img src="/assets/stewards/cohorte-1.jpg" alt={spanish ? "Primera cohorte de Stewards COIREA en una sesión de formación" : "First cohort of COIREA Stewards in a training session"} loading="lazy" />
            <span>{spanish ? "Primera cohorte · Formación COIREA 2026" : "First cohort · COIREA training 2026"}</span>
          </Reveal>
        </div>
      </section>
      ) : (
      <section className="stewards-directory section" id="directorio">
        <div className="stewards-directory-head">
          <Reveal>
            <span className="eyebrow">{spanish ? "Para organizaciones" : "For organizations"}</span>
            <h2>{spanish ? "Encuentra a tu Steward." : "Find your Steward."}</h2>
          </Reveal>
          <div className="stewards-filter" role="group" aria-label={spanish ? "Filtrar por país" : "Filter by country"}>
            <button type="button" className={country === "all" ? "is-active" : ""} onClick={() => setCountry("all")}>{spanish ? "Todos" : "All"}</button>
            {countryList.map((item) => (
              <button type="button" key={item} className={country === item ? "is-active" : ""} onClick={() => setCountry(item)}>{item}</button>
            ))}
          </div>
        </div>
        <div className="stewards-grid">
          {visibleStewards.map((steward, index) => (
            <Reveal className="steward-card" delay={index * 0.05} key={steward.name}>
              <div className={`steward-card-photo ${steward.photo ? "" : "steward-card-photo--empty"}`}>
                {steward.photo ? <img src={steward.photo} alt={steward.name} loading="lazy" /> : <span aria-hidden="true">{steward.name.charAt(0)}</span>}
              </div>
              <div className="steward-card-body">
                <span>{steward.country[lang] || (spanish ? "[País]" : "[Country]")}{steward.city ? ` · ${steward.city}` : ""}</span>
                <h3>{steward.name}</h3>
                <p>{steward.text[lang]}</p>
                <a href={localizedPath("/conversation", spanish)}>{spanish ? `Conversar con ${steward.firstName}` : `Talk with ${steward.firstName}`} <ArrowRight size={13} /></a>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="stewards-directory-note">{spanish
          ? "Cada conversación pasa primero por COIREA, para conectarte con el Steward que mejor calza con tu organización."
          : "Every conversation goes through COIREA first, so we can connect you with the Steward who best fits your organization."}</p>
      </section>
      )}

      <section className="stewards-join section">
        <div className="stewards-join-head">
          <Reveal>
            <span className="eyebrow">{spanish ? "Para consultores, coaches y facilitadores" : "For consultants, coaches and facilitators"}</span>
            <h2>{spanish ? "Acompaña organizaciones con un sistema que ya funciona." : "Accompany organizations with a system that already works."}</h2>
            <p>{spanish
              ? "Como Steward trabajas de forma independiente, con un marco probado, una plataforma con IA y una red que te respalda en Latinoamérica."
              : "As a Steward you work independently, with a proven framework, an AI platform and a network that backs you across Latin America."}</p>
          </Reveal>
          <Reveal className="stewards-join-quote" delay={0.08}>
            <blockquote>{spanish
              ? "“Construí el sistema operativo que me habría gustado tener cuando lideraba una empresa. La red existe para que más personas acompañen ese cambio desde su propio país.”"
              : "“I built the operating system I wish I'd had when I was leading a company. The network exists so more people can accompany that change from their own country.”"}</blockquote>
            <span>María José Figueroa · {spanish ? "Fundadora de COIREA" : "Founder of COIREA"}</span>
          </Reveal>
        </div>
        <Reveal className="stewards-academia-teaser">
          <div>
            <small>{spanish ? "COIREA Academia · Cohorte 2" : "COIREA Academy · Cohort 2"}</small>
            <h3>{spanish ? "La formación Steward comienza el " : "Steward training starts "}{spanish ? academiaInfo.startEs : academiaInfo.startEn}.</h3>
            <p>{spanish
              ? "Tres meses de formación en vivo, 11 semanas en 7 bloques y práctica en una organización real. Todo el detalle del programa y la postulación está en Academia."
              : "Three months of live training, 11 weeks in 7 blocks and practice in a real organization. The full program and application are on the Academy page."}</p>
          </div>
          <div className="stewards-academia-actions">
            <a className="button academia-button--clay" href={academiaHref}>{spanish ? "Conoce la formación" : "See the training"} <ArrowRight size={16} /></a>
            <a className="button academia-button--ghost" href={`${academiaHref}#postula`}>{spanish ? "Postular" : "Apply"}</a>
          </div>
        </Reveal>
      </section>

      <section className="stewards-partners section" id="consultoras">
        <Reveal className="stewards-partners-head">
          <span className="eyebrow">{spanish ? "Stewards con equipo" : "Stewards with a team"}</span>
          <h2>{spanish ? "Consultoras aliadas que llevan COIREA a su sector." : "Partner consultancies that bring COIREA to their sector."}</h2>
          <p>{spanish
            ? "Además de Stewards independientes, trabajamos con consultoras que llevan COIREA con su propio equipo a sectores específicos."
            : "Besides independent Stewards, we work with consultancies that bring COIREA, with their own team, to specific sectors."}</p>
        </Reveal>
        <div className="stewards-partners-grid">
          {stewardPartners.map((partner, index) => (
            <Reveal className="stewards-partner" delay={index * 0.06} key={partner.name}>
              <div className="stewards-partner-top">
                {partner.logo ? <img src={partner.logo} alt={partner.name} loading="lazy" /> : <strong>{partner.name}</strong>}
                <span>{partner.sector[lang]}</span>
              </div>
              <p>{partner.text[lang]}</p>
              {partner.url && (
                <a href={partner.url} target="_blank" rel="noreferrer">{partner.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")} <ArrowUpRight size={13} /></a>
              )}
            </Reveal>
          ))}
        </div>
        <Reveal className="stewards-partners-cta">
          <p>{spanish ? "¿Tu consultora quiere llevar COIREA a su sector?" : "Does your consultancy want to bring COIREA to its sector?"}</p>
          <a className="button button--light" href={`mailto:${academiaInfo.contactEmail}?subject=${encodeURIComponent(spanish ? "Consultora aliada COIREA" : "COIREA partner consultancy")}`}>{spanish ? "Escríbenos" : "Write to us"} <ArrowRight size={16} /></a>
        </Reveal>
      </section>
    </main>
  );
}

// Pestañas internas de Stewards (La red Steward · Academia · Consultoras aliadas · Postular).
function StewardsSubnav({ active }) {
  const spanish = isSpanishPath();
  const stewards = localizedPath("/stewards", spanish);
  const academia = localizedPath("/stewards/academia", spanish);
  const tabs = [
    // [clave, nombre largo, nombre corto (celular), enlace]
    ["red", spanish ? "La red Steward" : "The Steward network", spanish ? "La red" : "Network", stewards],
    ["academia", spanish ? "Academia" : "Academy", spanish ? "Academia" : "Academy", academia],
    ["consultoras", spanish ? "Consultoras aliadas" : "Partner consultancies", spanish ? "Consultoras" : "Partners", `${stewards}#consultoras`],
    ["postular", spanish ? "Postular" : "Apply", spanish ? "Postular" : "Apply", `${academia}#postula`],
  ];
  return (
    <nav className="stewards-subnav" aria-label={spanish ? "Secciones de Stewards" : "Stewards sections"}>
      <div className="stewards-subnav-tabs">
        {tabs.map(([key, label, short, href]) => (
          <a key={key} href={href} className={active === key ? "is-active" : ""} aria-current={active === key ? "page" : undefined}>
            <span className="tab-long">{label}</span><span className="tab-short">{short}</span>
          </a>
        ))}
      </div>
      <a className="stewards-subnav-note" href={`${academia}#postula`}>
        <span>{spanish ? `Formación Steward · Cohorte 2 · Comienza el ${academiaInfo.startEs}` : `Steward training · Cohort 2 · Starts ${academiaInfo.startEn}`}</span>
        <strong>{spanish ? "Postular" : "Apply"} <ArrowRight size={13} /></strong>
      </a>
    </nav>
  );
}

// Datos de la formación Steward (COIREA Academia). Reemplaza los textos entre corchetes cuando los tengas.
const academiaInfo = {
  startEs: "2 de febrero de 2027",
  startEn: "February 2, 2027",
  closeEs: "22 de enero de 2027",
  closeEn: "January 22, 2027",
  conversationLengthEs: "45 min",
  conversationLengthEn: "45 min",
  contactEmail: "hello@coirea.com",
  // Grupo de WhatsApp de la comunidad COIREA (botones de Comunidad y Retiro presencial).
  whatsappCommunity: "https://chat.whatsapp.com/BL4hwlx4u8iG3rOl6upSQE",
};

const academiaCopy = {
  es: {
    heroEyebrow: `Cohorte 2 · Inicio ${academiaInfo.startEs}`,
    heroTitle: ["Formación ", "Steward", " COIREA"],
    heroText: "Aprende a acompañar organizaciones vivas en su camino SOIL · GROW · FLOURISH, con profundidad interior, marcos sistémicos y la plataforma COIREA. Aprendes aplicándolo en una organización real.",
    heroApply: "Postular a la Cohorte 2",
    heroProgram: "Ver el programa",
    factsLabel: "En pocas palabras",
    facts: [["2 feb", "2027 · inicio"], ["3 meses", "de formación en vivo"], ["11 semanas", "7 bloques, un solo arco"], ["Español", "online, en vivo"]],
    factsNote: `Postulaciones abiertas hasta el ${academiaInfo.closeEs}`,
    introTitle: ["COIREA Academia forma a quienes acompañan organizaciones con ", "marco, plataforma y comunidad", "."],
    introLabel: "Es para ti si sientes que:",
    intro: [
      "Las herramientas sueltas ya no alcanzan. Las organizaciones no colapsan por falta de estrategia: colapsan cuando el sistema pierde coherencia.",
      "Hay una forma más viva de acompañar, y quieres convertirla en un oficio, sin dejar de lado tu propio trabajo interior.",
    ],
    pathsEyebrow: "Encuentra tu camino",
    pathsTitle: "Hay un lugar para ti, estés donde estés",
    pathsText: "De la comunidad abierta a la certificación Steward. Elige lo que calza con tu momento.",
    paths: [
      { label: "Estoy empezando", title: "Comunidad COIREA", meta: "Gratis · encuentros mensuales", text: "Contenido, charlas y workshops abiertos para explorar el marco COIREA y conocer a quienes ya lo practican.", cta: "Únete por WhatsApp", href: academiaInfo.whatsappCommunity, external: true },
      { label: "Quiero acompañar organizaciones", title: "Formación Steward", meta: `Cohorte 2 · desde el ${academiaInfo.startEs}`, text: "Tres meses de formación en vivo y práctica en una organización real. Marco, plataforma y proceso vivencial.", cta: "Ver cómo postular", href: "#como-postular", featured: true },
      { label: "Quiero vivirlo en presencia", title: "Retiro presencial", meta: "Segundo semestre de 2027", text: "El trabajo interior propio y la conexión con la comunidad, fuera de la pantalla. Se inscribe aparte del curso.", cta: "Entérate por WhatsApp", href: academiaInfo.whatsappCommunity, external: true },
    ],
    whoEyebrow: "Para quién es la formación",
    whoTitle: "Practitioners en camino regenerativo propio",
    who: [
      "Consultores y coaches organizacionales que quieren un sistema completo, no herramientas sueltas.",
      "Facilitadores con práctica interior que buscan traducirla a estructura y negocio.",
      "Líderes y fractional COOs que acompañan equipos en crecimiento.",
      "Practitioners regenerativos que quieren aterrizar su vocación en un oficio con plataforma, marco y comunidad.",
      "Consultores y pensadores sistémicos que quieren contribuir a transformar los sistemas organizacionales.",
    ],
    expectTitle: "Lo que se espera de ti",
    expect: [
      ["", "Disposición al trabajo interior, no solo al aprendizaje conceptual."],
      ["Una organización real", " donde aplicar el SOIL."],
      ["", "Compromiso con la cadencia semanal y tu dúo de práctica."],
      ["", "Resonancia con la pregunta: ¿quién soy cuando acompaño?"],
    ],
    stepsEyebrow: "Cómo postular",
    stepsTitle: "Cuatro pasos hasta el 2 de febrero",
    stepsText: "Leemos cada postulación y respondemos personalmente.",
    steps: [
      ["Envía tu postulación", "Un formulario corto: tu experiencia acompañando organizaciones y por qué COIREA.", "5 minutos"],
      ["Conversación de resonancia", "Exploramos el calce, tus intenciones, y revisamos la organización real donde aplicarás el SOIL.", `Online · ${academiaInfo.conversationLengthEs}`],
      ["Confirma tu cupo", "Si hay calce, te enviamos los detalles para inscribirte y tu asignación a un dúo de práctica.", `Hasta el ${academiaInfo.closeEs}`],
      ["Comienza la formación", "Te sumas a la Cohorte 2, con acceso a la plataforma COIREA desde tu primera semana.", academiaInfo.startEs],
    ],
    stepsCta: "Quiero postular",
    formatEyebrow: "El formato",
    formatTitle: ["Tres meses de formación, ", "seis de práctica"],
    formatText: "Learning by doing: aprendes aplicando COIREA en una organización real.",
    format: [
      ["Meses 1 a 3", "Formación", "Una sesión teórica de 2 horas cada semana y una sesión viva de 1 hora cada 3 semanas."],
      ["Durante la formación", "SOIL en tu organización", "Aplicas al menos el SOIL en una organización real."],
      ["3 meses después", "Comunidad de práctica", "Círculos de calibración y consulta de casos cada 2 semanas. Dejas de trabajar solo."],
    ],
    formatBandLabel: "Capa energética",
    formatBandTitle: "Un curso sostenido también desde el campo",
    formatBand: [
      ["Meditación guiada · cada 2 semanas", "Con una experta certificada en mindfulness, para sostener tu práctica interior mientras acompañas a otros."],
      ["Sesiones vivas · cada 3 semanas", "1 hora en vivo. Llegamos sin agenda para ver qué está vivo."],
    ],
    programEyebrow: "El programa · 7 bloques",
    programTitle: ["11 semanas", ", un solo arco"],
    program: [
      ["S1–2", "Raíces", "Por qué regeneración · sensing, leer el sistema y el eje de profundidad."],
      ["S3–5", "Marco COIREA: journey y norte", "SOIL, OVI y onboarding · pilares Visión y Estrategia, proyectos de 90 días."],
      ["S6", "Marco COIREA: poder y estructura", "Pilar Liderazgo: roles, gobernanza, Mapa Evolutivo y Distribución de Tareas."],
      ["S7", "Marco COIREA: vitalidad", "Pilar Bienestar: sistemas nerviosos, ventana de tolerancia, capacidad real."],
      ["S8", "Marco COIREA: relación", "Pilar Colaboración: confianza, acuerdos de equipo y conflicto."],
      ["S9", "Resiliencia organizacional", "Profundidad: afrontar, adaptarse y transformarse frente al cambio."],
      ["S10–11", "Agentes de transición", "Ser Steward: los pilares en la práctica · cómo comunicar y ofrecer COIREA."],
    ],
    programNote: "Cada semana: sesión en vivo · práctica con tu caso real · lectura · soporte en la plataforma.",
    quote: "“Acompañar en profundidad empieza por recorrer tu propio camino.”",
    quoteText: "Por eso la formación une marcos sistémicos y plataforma con meditación, sesiones vivas y comunidad. Tu transformación interior y el impacto en las organizaciones crecen juntos.",
    getEyebrow: "Al certificarte",
    getTitle: ["Lo que ", "recibes"],
    getText: "Marco, herramientas y comunidad son la base. Los clientes son el diferencial.",
    get: [
      ["El marco completo", "Marco COIREA y marcos sistémicos: cinco pilares, arco de trabajo y workshops recomendados."],
      ["Plataforma y GiA", "Diagnóstico, dashboard e informes para leer causas sistémicas, no solo síntomas."],
      ["Marca y certificación", "Legitimidad frente a clientes nuevos. Te evalúan tus pares, no COIREA sola."],
      ["Clientes", "Presencia en el directorio y organizaciones que COIREA te recomienda. Estamos construyendo este sistema de forma orgánica."],
      ["Comunidad de práctica", "Círculos de calibración y consulta de casos con otros Stewards."],
      ["Comunidad COIREA", "Acceso a personas como tú y a encuentros mensuales."],
    ],
    voicesEyebrow: "Lo que dicen los Stewards",
    voicesTitle: "Voces de la cohorte fundacional",
    voices: [
      ["Gabriela Alarcón", "/assets/stewards/gabriela-alarcon.jpg", "La formación de Steward en COIREA ha sido una experiencia profundamente enriquecedora. Más allá de conocer y dominar una plataforma innovadora, me permitió llevar la teoría sobre regeneración y pensamiento sistémico a la práctica directa en empresas reales. Su mayor diferencial —y algo que no encontré en otros programas— es cómo articula la inteligencia artificial, el criterio y la interpretación humana, y la inteligencia del propio sistema organizacional. A esto se suma la extraordinaria calidad humana y profesional tanto del equipo que lidera y acompaña el recorrido como de los compañeros que participan en la formación, un valor que agradezco enormemente."],
      ["Ivonne Zucco", "/assets/stewards/ivonne-zucco.jpg", "Antes de conocer COIREA, venía de una estructura tradicional de gestión de personas. La formación me abrió los ojos a una perspectiva completamente distinta: una manera más orgánica y adaptable de trabajar, en la que los recursos y la estrategia están alineados con las personas. Siento que COIREA me permitirá apoyar mucho mejor a las organizaciones que buscan transformar su cultura y adaptarse a un mundo laboral en constante evolución."],
    ],
    voiceRole: "Steward · cohorte fundacional",
    voicesPodcast: "Escucha Agentes de transición, el podcast con nuestros Stewards",
    faqEyebrow: "Preguntas frecuentes",
    faqTitle: "Antes de postular",
    faqs: [
      ["¿Necesito tener una organización para postular?", "Sí. Aplicas al menos el SOIL en una organización real durante la formación. Lo conversamos en la conversación de resonancia."],
      ["¿Cuánto tiempo a la semana requiere?", "Una sesión teórica de 2 horas cada semana, más el tiempo de práctica en tu organización. Cada 2 semanas hay meditación guiada y cada 3 semanas una sesión viva de 1 hora."],
      ["¿Cómo me certifico?", "Completas los 7 bloques y aplicas el SOIL en tu organización real. La certificación la evalúan tus pares junto a COIREA."],
      ["¿El retiro presencial está incluido?", "No. El retiro presencial es una experiencia aparte, planificada para el segundo semestre de 2027. Súmate al grupo de WhatsApp de la comunidad para enterarte cuando abra."],
      ["¿Qué pasa si no puedo en esta cohorte?", "Postula igual o escríbenos: te avisamos cuando abra la próxima cohorte y puedes sumarte a la comunidad COIREA mientras tanto."],
    ],
    applyEyebrow: `Cohorte 2 · Inicio ${academiaInfo.startEs}`,
    applyTitle: "Postula a la formación Steward.",
    applyText: "Te respondemos personalmente para agendar la conversación de resonancia.",
  },
  en: {
    heroEyebrow: `Cohort 2 · Starts ${academiaInfo.startEn}`,
    heroTitle: ["COIREA ", "Steward", " Training"],
    heroText: "Learn to accompany living organizations along their SOIL · GROW · FLOURISH path, with inner depth, systemic frameworks and the COIREA platform. You learn by applying it in a real organization.",
    heroApply: "Apply to Cohort 2",
    heroProgram: "See the program",
    factsLabel: "At a glance",
    facts: [["Feb 2", "2027 · start"], ["3 months", "of live training"], ["11 weeks", "7 blocks, one arc"], ["Spanish", "online, live"]],
    factsNote: `Applications open until ${academiaInfo.closeEn}`,
    introTitle: ["COIREA Academy trains people who accompany organizations with ", "a framework, a platform and a community", "."],
    introLabel: "It's for you if you feel that:",
    intro: [
      "Loose tools are no longer enough. Organizations don't collapse for lack of strategy: they collapse when the system loses coherence.",
      "There is a more alive way to accompany, and you want to turn it into a craft without setting aside your own inner work.",
    ],
    pathsEyebrow: "Find your path",
    pathsTitle: "There's a place for you, wherever you are",
    pathsText: "From the open community to Steward certification. Choose what fits your moment.",
    paths: [
      { label: "I'm getting started", title: "COIREA Community", meta: "Free · monthly gatherings", text: "Open content, talks and workshops to explore the COIREA framework and meet the people who already practice it.", cta: "Join on WhatsApp", href: academiaInfo.whatsappCommunity, external: true },
      { label: "I want to accompany organizations", title: "Steward Training", meta: `Cohort 2 · from ${academiaInfo.startEn}`, text: "Three months of live training and practice in a real organization. Framework, platform and experiential process.", cta: "See how to apply", href: "#como-postular", featured: true },
      { label: "I want to live it in person", title: "In-person retreat", meta: "Second half of 2027", text: "Your own inner work and connection with the community, away from the screen. Booked separately from the course.", cta: "Stay posted on WhatsApp", href: academiaInfo.whatsappCommunity, external: true },
    ],
    whoEyebrow: "Who the training is for",
    whoTitle: "Practitioners on their own regenerative path",
    who: [
      "Organizational consultants and coaches who want a complete system, not loose tools.",
      "Facilitators with an inner practice who want to translate it into structure and business.",
      "Leaders and fractional COOs who accompany growing teams.",
      "Regenerative practitioners who want to ground their calling in a craft with a platform, a framework and a community.",
      "Systemic consultants and thinkers who want to help transform organizational systems.",
    ],
    expectTitle: "What we expect from you",
    expect: [
      ["", "Willingness to do inner work, not only conceptual learning."],
      ["A real organization", " where you can apply SOIL."],
      ["", "Commitment to the weekly rhythm and your practice pair."],
      ["", "Resonance with the question: who am I when I accompany?"],
    ],
    stepsEyebrow: "How to apply",
    stepsTitle: "Four steps to February 2",
    stepsText: "We read every application and reply personally.",
    steps: [
      ["Send your application", "A short form: your experience accompanying organizations and why COIREA.", "5 minutes"],
      ["Resonance conversation", "We explore the fit, your intentions, and the real organization where you will apply SOIL.", `Online · ${academiaInfo.conversationLengthEn}`],
      ["Confirm your spot", "If there's a fit, we send you the enrollment details and your practice pair.", `By ${academiaInfo.closeEn}`],
      ["Start the training", "You join Cohort 2, with access to the COIREA platform from your first week.", academiaInfo.startEn],
    ],
    stepsCta: "I want to apply",
    formatEyebrow: "The format",
    formatTitle: ["Three months of training, ", "six of practice"],
    formatText: "Learning by doing: you learn by applying COIREA in a real organization.",
    format: [
      ["Months 1 to 3", "Training", "A 2-hour theory session every week and a 1-hour live session every 3 weeks."],
      ["During the training", "SOIL in your organization", "You apply at least SOIL in a real organization."],
      ["The 3 months after", "Community of practice", "Calibration circles and case consultation every 2 weeks. You stop working alone."],
    ],
    formatBandLabel: "Energetic layer",
    formatBandTitle: "A course sustained from the field as well",
    formatBand: [
      ["Guided meditation · every 2 weeks", "With a certified mindfulness expert, to sustain your inner practice while you accompany others."],
      ["Live sessions · every 3 weeks", "1 hour live. We arrive without an agenda to see what is alive."],
    ],
    programEyebrow: "The program · 7 blocks",
    programTitle: ["11 weeks", ", one arc"],
    program: [
      ["W1–2", "Roots", "Why regeneration · sensing, reading the system and the depth axis."],
      ["W3–5", "COIREA Framework: journey and north", "SOIL, OVI and onboarding · Vision and Strategy pillars, 90-day projects."],
      ["W6", "COIREA Framework: power and structure", "Leadership pillar: roles, governance, Evolutionary Map and Task Distribution."],
      ["W7", "COIREA Framework: vitality", "Well-Being pillar: nervous systems, window of tolerance, real capacity."],
      ["W8", "COIREA Framework: relationship", "Collaboration pillar: trust, team agreements and conflict."],
      ["W9", "Organizational resilience", "Depth: facing, adapting and transforming in the face of change."],
      ["W10–11", "Transition agents", "Being a Steward: the pillars in practice · how to communicate and offer COIREA."],
    ],
    programNote: "Every week: live session · practice with your real case · reading · platform support.",
    quote: "“Accompanying in depth begins with walking your own path.”",
    quoteText: "That's why the training brings together systemic frameworks and the platform with meditation, live sessions and community. Your inner transformation and your impact on organizations grow together.",
    getEyebrow: "When you get certified",
    getTitle: ["What you ", "get"],
    getText: "Framework, tools and community are the base. Clients are the differentiator.",
    get: [
      ["The full framework", "The COIREA framework and systemic frameworks: five pillars, a working arc and recommended workshops."],
      ["Platform and GiA", "Diagnostic, dashboard and reports to read systemic causes, not just symptoms."],
      ["Brand and certification", "Legitimacy with new clients. You are assessed by your peers, not by COIREA alone."],
      ["Clients", "A place in the directory and organizations COIREA recommends to you. We are building this system organically."],
      ["Community of practice", "Calibration circles and case consultation with other Stewards."],
      ["COIREA Community", "Access to people like you and monthly gatherings."],
    ],
    voicesEyebrow: "What Stewards say",
    voicesTitle: "Voices from the founding cohort",
    voices: [
      ["Gabriela Alarcón", "/assets/stewards/gabriela-alarcon.jpg", "The COIREA Steward training has been a deeply enriching experience. Beyond learning and mastering an innovative platform, it let me take the theory of regeneration and systems thinking into direct practice with real companies. Its greatest differentiator, and something I didn't find in other programs, is how it brings together artificial intelligence, human judgment and interpretation, and the intelligence of the organizational system itself. Added to this is the extraordinary human and professional quality of both the team that leads and accompanies the journey and the peers taking part in the training, something I am deeply grateful for."],
      ["Ivonne Zucco", "/assets/stewards/ivonne-zucco.jpg", "Before COIREA, I came from a traditional people-management structure. The training opened my eyes to a completely different perspective: a more organic and adaptable way of working, where resources and strategy are aligned with people. I feel COIREA will let me support organizations much better as they seek to transform their culture and adapt to an ever-evolving world of work."],
    ],
    voiceRole: "Steward · founding cohort",
    voicesPodcast: "Listen to Transition Agents, the podcast with our Stewards",
    faqEyebrow: "Frequently asked questions",
    faqTitle: "Before you apply",
    faqs: [
      ["Do I need an organization to apply?", "Yes. You apply at least SOIL in a real organization during the training. We talk about it in the resonance conversation."],
      ["How much time does it take each week?", "A 2-hour theory session every week, plus practice time in your organization. Every 2 weeks there is guided meditation and every 3 weeks a 1-hour live session."],
      ["How do I get certified?", "You complete the 7 blocks and apply SOIL in your real organization. Certification is assessed by your peers together with COIREA."],
      ["Is the in-person retreat included?", "No. The in-person retreat is a separate experience, planned for the second half of 2027. Join the community WhatsApp group to hear when it opens."],
      ["What if I can't join this cohort?", "Apply anyway or write to us: we'll let you know when the next cohort opens, and you can join the COIREA community in the meantime."],
    ],
    applyEyebrow: `Cohort 2 · Starts ${academiaInfo.startEn}`,
    applyTitle: "Apply to the Steward training.",
    applyText: "We reply personally to schedule the resonance conversation.",
  },
};

function AcademiaPage() {
  const spanish = isSpanishPath();
  const c = academiaCopy[spanish ? "es" : "en"];

  return (
    <main className="stewards-v2 academia">
      <StewardsSubnav active="academia" />

      <section className="academia-hero">
        <div className="academia-hero-inner">
          <Reveal className="academia-hero-copy">
            <img className="academia-logo" src="/assets/brand/coirea-academia-oscuro.png" alt="COIREA Academia" width="460" height="123" />
            <span className="eyebrow">{c.heroEyebrow}</span>
            <h1>{c.heroTitle[0]}<em>{c.heroTitle[1]}</em>{c.heroTitle[2]}</h1>
            <p>{c.heroText}</p>
            <div className="hero-actions">
              <a className="button academia-button--clay" href="#postula">{c.heroApply} <ArrowRight size={17} /></a>
              <a className="button academia-button--ghost" href="#programa">{c.heroProgram}</a>
            </div>
          </Reveal>
          <Reveal className="academia-facts" delay={0.1}>
            <small>{c.factsLabel}</small>
            <div className="academia-facts-grid">
              {c.facts.map(([value, label]) => (
                <div key={value}><strong>{value}</strong><span>{label}</span></div>
              ))}
            </div>
            <p>{c.factsNote}</p>
          </Reveal>
        </div>
      </section>

      <section className="academia-intro section">
        <Reveal>
          <h2>{c.introTitle[0]}<em>{c.introTitle[1]}</em>{c.introTitle[2]}</h2>
        </Reveal>
        <Reveal className="academia-intro-points" delay={0.08}>
          <small>{c.introLabel}</small>
          <div>
            {c.intro.map((text, index) => (
              <p key={text}><b>{index + 1}</b>{text}</p>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="academia-paths section">
        <Reveal className="academia-head">
          <span className="eyebrow">{c.pathsEyebrow}</span>
          <h2>{c.pathsTitle}</h2>
          <p>{c.pathsText}</p>
        </Reveal>
        <div className="academia-paths-grid">
          {c.paths.map((path, index) => (
            <Reveal className={`academia-path ${path.featured ? "is-featured" : ""}`} delay={index * 0.06} key={path.title}>
              <small>{path.label}</small>
              <h3>{path.title}</h3>
              <span className="academia-path-meta">{path.meta}</span>
              <p>{path.text}</p>
              <a className={`button ${path.featured ? "academia-button--clay" : "button--light"}`} href={path.href} {...(path.external ? { target: "_blank", rel: "noreferrer" } : {})}>{path.cta}</a>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="academia-who section">
        <Reveal>
          <span className="eyebrow">{c.whoEyebrow}</span>
          <h2>{c.whoTitle}</h2>
          <ul className="academia-dot-list">
            {c.who.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </Reveal>
        <Reveal className="academia-card" delay={0.08}>
          <h3>{c.expectTitle}</h3>
          <ul className="academia-dot-list academia-dot-list--small">
            {c.expect.map(([strong, text]) => <li key={text}>{strong && <strong>{strong}</strong>}{text}</li>)}
          </ul>
        </Reveal>
      </section>

      <section className="academia-steps section" id="como-postular">
        <Reveal className="academia-head">
          <span className="eyebrow">{c.stepsEyebrow}</span>
          <h2>{c.stepsTitle}</h2>
          <p>{c.stepsText}</p>
        </Reveal>
        <ol className="academia-steps-grid">
          {c.steps.map(([title, text, meta], index) => (
            <Reveal className="academia-step" delay={index * 0.06} key={title}>
              <b className={index % 2 ? "is-clay" : ""}>{index + 1}</b>
              <h3>{title}</h3>
              <p>{text}</p>
              <span className={index === 2 ? "is-clay" : ""}>{meta}</span>
            </Reveal>
          ))}
        </ol>
        <div className="academia-steps-cta">
          <a className="button academia-button--deep" href="#postula">{c.stepsCta}</a>
        </div>
      </section>

      <section className="academia-format section">
        <Reveal className="academia-head">
          <span className="eyebrow">{c.formatEyebrow}</span>
          <h2>{c.formatTitle[0]}<em>{c.formatTitle[1]}</em></h2>
          <p className="academia-italic">{c.formatText}</p>
        </Reveal>
        <div className="academia-format-grid">
          {c.format.map(([label, title, text], index) => (
            <Reveal className="academia-format-card" delay={index * 0.06} key={title}>
              <small>{label}</small>
              <h3>{title}</h3>
              <p>{text}</p>
            </Reveal>
          ))}
        </div>
        <Reveal className="academia-band">
          <div className="academia-band-head">
            <small>{c.formatBandLabel}</small>
            <h3>{c.formatBandTitle}</h3>
          </div>
          {c.formatBand.map(([strong, text]) => <p key={strong}><strong>{strong}</strong>{text}</p>)}
        </Reveal>
      </section>

      <section className="academia-program section" id="programa">
        <Reveal className="academia-head">
          <span className="eyebrow">{c.programEyebrow}</span>
          <h2><em>{c.programTitle[0]}</em>{c.programTitle[1]}</h2>
        </Reveal>
        <Reveal className="academia-program-list" delay={0.06}>
          {c.program.map(([week, title, text]) => (
            <div className="academia-program-row" key={week}>
              <span>{week}</span>
              <strong>{title}</strong>
              <p>{text}</p>
            </div>
          ))}
        </Reveal>
        <p className="academia-program-note">{c.programNote}</p>
      </section>

      <section className="academia-quote section">
        <Reveal>
          <blockquote>{c.quote}</blockquote>
          <p>{c.quoteText}</p>
        </Reveal>
      </section>

      <section className="academia-get section">
        <Reveal className="academia-head">
          <span className="eyebrow">{c.getEyebrow}</span>
          <h2>{c.getTitle[0]}<em>{c.getTitle[1]}</em></h2>
          <p className="academia-italic">{c.getText}</p>
        </Reveal>
        <div className="academia-get-grid">
          {c.get.map(([title, text], index) => (
            <Reveal className="academia-card" delay={(index % 3) * 0.05} key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="academia-voices section">
        <Reveal className="academia-head">
          <span className="eyebrow">{c.voicesEyebrow}</span>
          <h2>{c.voicesTitle}</h2>
        </Reveal>
        <div className="academia-voices-grid">
          {c.voices.map(([name, photo, text], index) => (
            <Reveal className="academia-voice" delay={index * 0.06} key={name}>
              <blockquote>«{text}»</blockquote>
              <div className="academia-voice-person">
                <img src={photo} alt={name} loading="lazy" width="56" height="56" />
                <div><strong>{name}</strong><small>{c.voiceRole}</small></div>
              </div>
            </Reveal>
          ))}
        </div>
        <a className="academia-voices-link" href={`${localizedPath("/insights", spanish)}#podcast`}>{c.voicesPodcast} <ArrowRight size={14} /></a>
      </section>

      <section className="academia-faq section">
        <Reveal className="academia-faq-inner">
          <span className="eyebrow">{c.faqEyebrow}</span>
          <h2>{c.faqTitle}</h2>
          <div className="about-faq-list">
            {c.faqs.map(([question, answer], index) => (
              <details key={question} open={index === 0}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="closing-contact stewards-apply section" id="postula">
        <div className="closing-image" aria-hidden="true" />
        <Reveal className="closing-contact-copy">
          <span className="eyebrow">{c.applyEyebrow}</span>
          <h2>{c.applyTitle}</h2>
          <p>{c.applyText}</p>
        </Reveal>
        <Reveal className="closing-contact-form" delay={0.1}>
          <StewardApplicationForm />
        </Reveal>
      </section>

    </main>
  );
}

// Consultoras aliadas (Stewards con equipo). Para agregar un logo, súbelo a /public/assets/partners/ y pon su ruta en "logo".
const stewardPartners = [
  {
    name: "BeSpark",
    logo: "",
    url: "https://bespark.cl/",
    sector: { es: "Educación", en: "Education" },
    text: {
      es: "Transformamos las comunidades educativas desde su dimensión humana. Creamos COIREA EdTech, una plataforma especializada que permite a los colegios comprender, medir y fortalecer las dinámicas de sus comunidades.",
      en: "We transform school communities through their human dimension. We created COIREA EdTech, a specialized platform that helps schools understand, measure and strengthen the dynamics of their communities.",
    },
  },
  {
    name: "Estuary",
    logo: "",
    url: "",
    sector: { es: "Marketing y comunicación regenerativa", en: "Regenerative marketing & communication" },
    text: {
      es: "Alianza para organizaciones que, junto al diagnóstico COIREA, quieren un diagnóstico de su marketing y comunicación desde una mirada regenerativa.",
      en: "A partnership for organizations that want a regenerative marketing and communication diagnostic alongside the COIREA diagnostic.",
    },
  },
  {
    name: "Camun",
    logo: "",
    url: "https://www.camun.org/",
    sector: { es: "Sector público", en: "Public sector" },
    text: {
      es: "Lleva COIREA a municipios y organismos públicos: diagnóstico organizacional más workshops y talleres especializados. Juntos diseñamos C4, una nueva forma de trabajar en la gestión municipal.",
      en: "Brings COIREA to municipalities and public bodies: organizational diagnostic plus specialized workshops. Together we designed C4, a new way of working in municipal management.",
    },
  },
];

function Chatbox() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      from: "gia",
      text: "Hi, I'm GiA. Think of me as a friendly guide inside COIREA. I can clarify doubts, help you explore what your organization may be sensing, and point you toward a Steward when a real conversation would be better.",
      prompts: chatQuickPrompts,
    },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const messagesRef = useRef(null);

  useEffect(() => {
    const node = messagesRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
  }, [messages, thinking, open]);

  const ask = (text) => {
    const clean = text.trim();
    if (!clean || thinking) return;
    setMessages((items) => [...items, { from: "user", text: clean }]);
    setInput("");
    setThinking(true);
    window.setTimeout(() => {
      const answer = chatAnswer(clean);
      setMessages((items) => [...items, { from: "gia", ...answer }]);
      setThinking(false);
    }, 520);
  };

  const lastGiaPrompts = messages
    .slice()
    .reverse()
    .find((item) => item.from === "gia" && item.prompts?.length)?.prompts || chatFollowUpPrompts;

  return (
    <div className="chat-shell">
      <AnimatePresence>
        {open && (
          <motion.section
            className="chat-panel"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            aria-label="GiA chat"
          >
            <header>
              <div className="gia-avatar"><Leaf size={19} weight="fill" /></div>
              <div><strong>GiA</strong><span>Friendly guide, not a replacement for a human</span></div>
              <button onClick={() => setOpen(false)} aria-label="Close chat"><X /></button>
            </header>
            <div className="chat-messages" aria-live="polite" ref={messagesRef}>
              {messages.map((message, index) => (
                <div className={`message message--${message.from}`} key={`${message.from}-${index}`}>
                  <p>{message.text}</p>
                  {message.actions?.length > 0 && (
                    <div className="message-actions">
                      {message.actions.map((action) => (
                        <a href={localizedPath(action.href)} key={action.label}>{action.label}<ArrowRight size={12} /></a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {thinking && <div className="typing"><span /><span /><span /></div>}
            </div>
            <div className="suggestions">
              {lastGiaPrompts.slice(0, 3).map((prompt) => (
                <button key={prompt} onClick={() => ask(prompt)} disabled={thinking}>{prompt}<ArrowRight /></button>
              ))}
            </div>
            <form onSubmit={(event) => { event.preventDefault(); ask(input); }}>
              <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about COIREA, OVI, GiA..." aria-label="Message GiA" />
              <button type="submit" aria-label="Send message" disabled={thinking}><ArrowUpRight /></button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
      <motion.button className="chat-launcher" onClick={() => setOpen((value) => !value)} whileTap={{ scale: 0.96 }} aria-expanded={open}>
        <span className="gia-avatar"><ChatCircleDots size={21} weight="fill" /></span>
        <span><strong>Ask GiA</strong><small>Questions, clarity, or a human next step</small></span>
        {open ? <X size={20} /> : <ArrowUpRight size={20} />}
      </motion.button>
    </div>
  );
}

function footerSitemap(spanish) {
  const p = (route) => localizedPath(route, spanish);
  return [
    ["COIREA", [
      [spanish ? "Inicio" : "Home", p("/")],
      [spanish ? "Cómo funciona" : "How it works", `${p("/")}#methodology`],
      [spanish ? "Sobre COIREA" : "About COIREA", p("/about")],
      [spanish ? "Habla con un Steward" : "Talk to a Steward", p("/conversation")],
    ]],
    ["Stewards", [
      [spanish ? "La red Steward" : "The Steward network", p("/stewards")],
      [spanish ? "COIREA Academia" : "COIREA Academy", p("/stewards/academia")],
      [spanish ? "Consultoras aliadas" : "Partner consultancies", `${p("/stewards")}#consultoras`],
      [spanish ? "Postular a la formación" : "Apply to the training", `${p("/stewards/academia")}#postula`],
    ]],
    [spanish ? "Recursos" : "Resources", [
      [spanish ? "Blog y podcast" : "Blog & podcast", p("/insights")],
      ["Podcast", `${p("/insights")}#podcast`],
      [spanish ? "Eventos" : "Events", "https://luma.com/coirea"],
      ["YouTube", "https://www.youtube.com/@coirea"],
    ]],
    [spanish ? "Contacto" : "Contact", [
      ["LinkedIn", "https://cl.linkedin.com/company/coirea"],
      ["hello@coirea.com", "mailto:hello@coirea.com"],
    ]],
  ];
}

function Footer() {
  const spanish = isSpanishPath();
  return (
    <footer id="resources" className="site-footer">
      <div className="site-footer-brand">
        <BrandMark compact />
        <p>{spanish ? "El sistema operativo de las organizaciones con propósito." : "The operating system for purpose-driven organizations."}</p>
      </div>
      {/* Mapa del sitio: agrega aquí nuevas páginas para que aparezcan en el pie de página. */}
      <nav className="site-footer-map" aria-label={spanish ? "Mapa del sitio" : "Site map"}>
        {footerSitemap(spanish).map(([title, links]) => (
          <div key={title}>
            <h2>{title}</h2>
            <ul>
              {links.map(([label, href]) => {
                const external = /^https?:/.test(href);
                return (
                  <li key={label}>
                    <a href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>{label}</a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="site-footer-bottom">
        <span>© {new Date().getFullYear()} COIREA</span>
        <a href={alternateLanguagePath()} hrefLang={spanish ? "en" : "es"}>{spanish ? "English" : "Español"}</a>
      </div>
    </footer>
  );
}

function HomePage() {
  return (
    <main className="home-v2">
      <Hero />
      <TrustStrip />
      <ResultsSection />
      <Methodology />
      <PlatformShowcase />
      <ImpactShift compact />
      <Approach />
      <StewardsSection />
      <FitCheck />
      <AnswerEngineFaq />
      <Closing />
    </main>
  );
}

function CurrentPage() {
  const route = routeFromPath(getCurrentPathname());
  if (route === "/insights/what-is-a-people-operating-system") return <InsightArticlePage />;
  if (route.startsWith("/insights/")) {
    const slug = decodeURIComponent(route.replace("/insights/", ""));
    return <MigratedBlogPostPage slug={slug} />;
  }
  if (route === "/insights") return <InsightsPage />;
  if (route === "/conversation" || route === "/offerings") return <ConversationPage />;
  if (route === "/about") return <AboutPage />;
  if (route === "/stewards") return <StewardsPage />;
  if (route === "/stewards/academia") return <AcademiaPage />;
  return <HomePage />;
}

export function App() {
  return (
    <>
      <SEOManager />
      <HashScroller />
      <SpanishCopyLayer />
      <Header />
      <CurrentPage />
      <Footer />
      <Chatbox />
    </>
  );
}
