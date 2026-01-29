import Head from "next/head";
import dynamic from "next/dynamic";
import { Card } from "@/components/ui/8bit/card";

const AppWithoutSSR = dynamic(() => import("@/App"), { ssr: false });

export default function Home() {
    return (
        <>
            <Head>
                <title>🍄 AdTech Quest - The 100ms Hero | 8-Bit Adventure</title>
                <meta name="description" content="Jump into the Programmatic Kingdom! A retro 8-bit Mario-style adventure where you learn AdTech concepts like RTB, DSPs, and SSPs through epic quiz battles!" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <meta name="theme-color" content="#5C94FC" />
                <meta property="og:title" content="🍄 AdTech Quest - The 100ms Hero" />
                <meta property="og:description" content="Power up your AdTech knowledge in this retro 8-bit platformer adventure!" />
                <meta property="og:type" content="website" />
                <link rel="icon" href="/favicon.png" />
            </Head>
            <main className="min-h-screen w-full flex items-center justify-center bg-[var(--mario-sky)]">
                <Card className="w-full min-h-screen bg-transparent border-0 shadow-none">
                    <AppWithoutSSR />
                </Card>
            </main>
        </>
    );
}
