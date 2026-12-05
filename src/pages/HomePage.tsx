import { HeroBanner } from '../components/dashboard/HeroBanner';
import { LiveCameraCard } from '../components/dashboard/LiveCameraCard';
import { DetectedSignCard } from '../components/dashboard/DetectedSignCard';
import { ActionsCard } from '../components/dashboard/ActionsCard';
import { LiveTranscriptCard } from '../components/dashboard/LiveTranscriptCard';
import { CommonSignsSection } from '../components/dashboard/CommonSignsSection';

export function HomePage() {
  return (
    <div className="space-y-5">
      <HeroBanner />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Live Camera Card */}
        <div className="lg:col-span-7 xl:col-span-7 flex flex-col">
          <LiveCameraCard />
        </div>

        {/* Right: Detected Sign, Actions, Live Transcript */}
        <div className="lg:col-span-5 xl:col-span-5 flex flex-col gap-4">
          <DetectedSignCard />
          <ActionsCard />
          <LiveTranscriptCard />
        </div>
      </div>

      <CommonSignsSection />
    </div>
  );
}
