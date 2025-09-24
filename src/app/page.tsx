import { RoboFaceLiveClient } from '@/components/robo-face-live-client';

export default function Home() {
  return (
    <main className="flex h-svh flex-col items-center bg-background">
      <RoboFaceLiveClient />
    </main>
  );
}
