import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Problem } from "@/components/landing/Problem";
import { Features } from "@/components/landing/Features";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { ProductPreview } from "@/components/landing/ProductPreview";
import { Trust } from "@/components/landing/Trust";
import { Impact } from "@/components/landing/Impact";
import { TestimonialCTA } from "@/components/landing/TestimonialCTA";
import { Footer } from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[hsl(var(--background))]">
      <Navbar />
      <Hero />
      <Problem />
      <Features />
      <HowItWorks />
      <ProductPreview />
      <Trust />
      <Impact />
      <TestimonialCTA />
      <Footer />
    </main>
  );
}
