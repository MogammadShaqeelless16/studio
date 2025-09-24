import { RoboFaceLiveClient } from '@/components/robo-face-live-client';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-5xl mx-auto flex flex-col items-center">
        <header className="text-center mb-6 md:mb-8">
          <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
            RoboFace Live
          </h1>
          <p className="text-muted-foreground mt-2 text-base sm:text-lg max-w-2xl mx-auto">
            Your face, but robotic. An AI-powered real-time expression mirror.
          </p>
        </header>
        <RoboFaceLiveClient />
      </div>
    </main>
  );
}
