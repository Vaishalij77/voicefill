# 🎙️ VoiceFill — Fill Forms. Just Speak.

> **VoiceFill** turns natural continuous speech into structured multi-page forms — making long inspection, medical, and survey reports faster, easier, and truly accessible without requiring rigid commands or typing.

---

## 🌟 Key Highlights

* **Speak Naturally**: Talk normally instead of filling fields one-by-one. Natural sentences are interpreted and mapped into corresponding form fields.
* **Dual Voice Modes**:
  * **Free Speech Mode**: Speak entire paragraphs at once; the deterministic AI engine extracts all details simultaneously.
  * **Guided Mode**: The conversational assistant prompts for missing information step-by-step.
* **Conversational Corrections**: Say *"Change the severity to high"* or *"Actually, my phone number is 202-555-0199"* to update existing fields instantly without duplicate records.
* **Voice Read-Back**: VoiceFill reads the completed inspection report aloud via browser SpeechSynthesis before submission, highlighting each spoken sentence in real time.
* **2-Minute Interactive Demo**: Self-contained simulated walkthrough with live teleprompter, speed scrubber (1x, 1.5x, 2x), and automated form mapping.
* **First-Class Accessibility**: WCAG 2.1 AA compliant, High Contrast mode, dynamic typography scaling (Normal, Large, Extra Large), Reduce Motion mode, and ARIA screen reader announcements.
* **Zero External API Dependency**: 100% client-side execution using browser Web Speech & SpeechSynthesis APIs alongside a modular deterministic NLP parsing layer. No API keys needed.

---

## 🚀 Getting Started

### Prerequisites

* [Node.js](https://nodejs.org/) (version 18+ or 20+ recommended)
* npm (bundled with Node.js)

### Installation & Run

1. **Clone or open the repository folder**:
   ```bash
   cd "VoiceFill"
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the local development server**:
   ```bash
   npm run dev
   ```

4. **Open in browser**:
   Visit [http://localhost:5173](http://localhost:5173) (Google Chrome or Microsoft Edge recommended for native Web Speech API support).

### Production Build

To build and validate the optimized production bundle:
```bash
npm run build
npm run preview
```

---

## 🗺️ Application Routes

| Route | Page | Description |
| :--- | :--- | :--- |
| `/` | **Landing Page** | Product overview, interactive live voice sandbox, workflow pipeline, and accessibility use cases. |
| `/#/form` | **Field Inspection Report** | 3-step structured form (Page 1: Person, Page 2: Location, Page 3: Findings) + Step 4 Review & Read-back. |
| `/#/demo` | **2-Minute Interactive Demo** | Interactive guided simulation of Sarah Johnson's inspection flow with teleprompter and speed controls. |
| `/#/how-it-works` | **How It Works** | Deep dive into the 6-stage semantic pipeline, privacy model, and clean service abstractions. |
| `/#/submitted` | **Submission Success** | Verified submission receipt (`VF-YYYYMMDD-HHMM`), JSON audit trail export, and print preview. |

---

## 🎙️ Master Demo Script

You can test VoiceFill with this exact natural speech paragraph:

> *"My name is Sarah Johnson. My phone number is 202-555-0147. I'm with Community Housing Services. I'm doing a property inspection today at 1600 Pennsylvania Avenue in Washington DC. I found minor water damage in the basement. The severity is medium and I recommend scheduling a repair."*

### What VoiceFill Extracts:
* **Full Name**: Sarah Johnson
* **Phone**: 202-555-0147
* **Organization**: Community Housing Services
* **Street Address**: 1600 Pennsylvania Avenue
* **City**: Washington
* **State**: DC
* **Inspection Date**: Current local date
* **Inspection Type**: Property Inspection
* **Finding Type**: Water Damage
* **Severity**: Medium
* **Description**: Minor water damage was found in the basement.
* **Recommended Action**: Schedule Repair

*(Unsupported fields like Email or ZIP remain null and are not hallucinated).*

---

## ⌨️ Keyboard & Voice Shortcuts

* <kbd>Space</kbd> or <kbd>Alt</kbd> + <kbd>V</kbd> — Toggle Voice Recording Microphone
* <kbd>Alt</kbd> + <kbd>N</kbd> — Continue to Next Form Page
* <kbd>Alt</kbd> + <kbd>R</kbd> — Read Form Aloud (Text-to-Speech)
* <kbd>Tab</kbd> / <kbd>Shift</kbd> + <kbd>Tab</kbd> — Accessible Keyboard Focus Navigation

---

## 🏗️ Architecture & Service Layer

```
src/
├── components/          # Reusable UI, accessibility, and voice components
│   ├── AccessibilityControls.tsx
│   ├── ConfidenceIndicator.tsx
│   ├── ConfirmationSummary.tsx
│   ├── CorrectionDialog.tsx
│   ├── ExtractionResults.tsx
│   ├── FormField.tsx
│   ├── FormProgress.tsx
│   ├── LiveTranscript.tsx
│   ├── MissingFields.tsx
│   ├── Navbar.tsx
│   ├── SubmissionSuccess.tsx
│   ├── VoiceAssistant.tsx
│   ├── VoiceButton.tsx
│   └── WaveformVisualizer.tsx
├── context/             # Centralized state management
│   ├── AccessibilityContext.tsx
│   ├── FormContext.tsx
│   └── VoiceContext.tsx
├── pages/               # Application route views
│   ├── DemoPage.tsx
│   ├── FormPage.tsx
│   ├── HowItWorksPage.tsx
│   ├── LandingPage.tsx
│   └── SubmittedPage.tsx
├── services/            # Pure TypeScript decoupled service layer
│   ├── demoService.ts
│   ├── formExtractionService.ts
│   ├── formValidationService.ts
│   ├── speechService.ts
│   └── textToSpeechService.ts
└── types/               # TypeScript data models and schema definitions
    └── form.ts
```

---

## 🌐 Browser Compatibility

* **Google Chrome / Chromium**: Full support for Web Speech Recognition and SpeechSynthesis.
* **Microsoft Edge**: Full support for Web Speech Recognition and SpeechSynthesis.
* **Safari / Firefox**: Fallback simulation mode and interactive Demo Mode available for browsers without native Web Speech API support.

---

## 📄 License

MIT License — Built for accessible, voice-first productivity.
