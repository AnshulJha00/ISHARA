import { Camera, Cpu, HeartHandshake, Languages, ShieldCheck, Volume2 } from 'lucide-react';
import { IsharaLogo } from '../components/layout/IsharaLogo';

const PIPELINE_STEPS = [
  {
    icon: Camera,
    title: '1. Hand Landmark Capture',
    description:
      'Captures 21 anatomical hand keypoints per frame from standard laptop or phone cameras.',
  },
  {
    icon: Cpu,
    title: '2. AI Gesture Classification',
    description:
      'Classifies spatial hand postures and motion trajectories into recognized sign tokens with confidence scores.',
  },
  {
    icon: Volume2,
    title: '3. Bilingual Text & Speech',
    description:
      'Outputs instant English and Hindi translations along with natural text-to-speech playback.',
  },
];

const TECH_STACK = [
  'React 19',
  'TypeScript',
  'Vite',
  'Tailwind CSS',
  'React Router',
  'Web Speech API',
  'Lucide Icons',
];

export function AboutPage() {
  return (
    <div className="space-y-6 max-w-5xl">
      {/* Mission Card */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 sm:p-8">
        <IsharaLogo />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-5">
          Making Everyday Conversations Effortless &amp; Inclusive
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-3 leading-relaxed max-w-3xl">
          <strong>ISHARA</strong> is a college major project designed as an AI-powered sign
          language communication platform. Built with a focus on accessibility across India,
          Ishara bridges signers and non-signers by translating hand gestures into real-time
          English and Hindi text and spoken audio.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50">
            <Languages className="w-5 h-5 text-[#2F6FED] mb-2" />
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              Bilingual Output
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Supports English and Hindi (Devanagari) captions and audio side-by-side.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50">
            <HeartHandshake className="w-5 h-5 text-[#1B8A6B] mb-2" />
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              Accessibility First
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              High-contrast typography, light/dark modes, and low-friction controls.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700">
            <ShieldCheck className="w-5 h-5 text-slate-700 dark:text-slate-300 mb-2" />
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              Privacy Aware
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Designed for lightweight on-device landmark inference without storing video.
            </p>
          </div>
        </div>
      </section>

      {/* Recognition Pipeline */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
          How Ishara Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PIPELINE_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70"
              >
                <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#2F6FED] mb-3">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Technology Stack */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
          Frontend Architecture
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
          Currently running in standalone frontend mode with mock recognition data before
          integrating the backend sign-recognition inference service.
        </p>
        <div className="flex flex-wrap gap-2">
          {TECH_STACK.map((tech) => (
            <span
              key={tech}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              {tech}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
