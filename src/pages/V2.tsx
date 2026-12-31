import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import AnimatedStars from '@/components/AnimatedStars';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ArrowRight, Sparkles, Telescope, Star, Atom, MessageCircle } from 'lucide-react';

const V2 = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="relative overflow-hidden">
        <AnimatedStars />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(251,191,36,0.16),transparent_40%),radial-gradient(circle_at_85%_25%,rgba(59,130,246,0.14),transparent_45%),radial-gradient(circle_at_50%_85%,rgba(168,85,247,0.12),transparent_45%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/60" />

        <Navigation />

        <main className="relative">
          <section className="pt-32 md:pt-36 pb-16 md:pb-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-4xl text-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-muted-foreground backdrop-blur-sm">
                  <Sparkles className="h-4 w-4 text-cosmic-amber" />
                  <span className="text-foreground/90">Celestial Code v2</span>
                  <span className="text-muted-foreground">— redesigned experience</span>
                </div>

                <h1 className="mt-8 text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight">
                  <span className="bg-gradient-to-r from-white via-cosmic-amber to-white bg-clip-text text-transparent">
                    A modern way to read the sky
                  </span>
                </h1>

                <p className="mt-6 text-lg md:text-xl text-muted-foreground leading-relaxed">
                  Daily horoscopes, kundali insights, and guidance—designed with a cleaner, faster, more premium feel.
                </p>

                <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
                  <Link to="/horoscope">
                    <Button size="lg" className="px-8 py-6 text-base font-semibold rounded-xl bg-gradient-to-r from-cosmic-purple to-cosmic-blue hover:from-cosmic-purple/80 hover:to-cosmic-blue/80">
                      Open Daily Horoscope
                      <ArrowRight className="h-5 w-5 ml-2" />
                    </Button>
                  </Link>

                  <a href="#contact-v2">
                    <Button variant="outline" size="lg" className="px-8 py-6 text-base font-semibold rounded-xl glass border-cosmic-amber/30 hover:border-cosmic-amber/60">
                      Talk to an astrologer
                      <MessageCircle className="h-5 w-5 ml-2" />
                    </Button>
                  </a>
                </div>

                <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                    <div className="flex items-center justify-center gap-2">
                      <Telescope className="h-5 w-5 text-cosmic-amber" />
                      <p className="text-sm font-medium">Clarity</p>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">Less noise, more meaning.</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                    <div className="flex items-center justify-center gap-2">
                      <Atom className="h-5 w-5 text-cosmic-blue" />
                      <p className="text-sm font-medium">Precision</p>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">Data-aware interpretations.</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                    <div className="flex items-center justify-center gap-2">
                      <Star className="h-5 w-5 text-cosmic-purple" />
                      <p className="text-sm font-medium">Guidance</p>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">Actionable next steps.</p>
                  </div>
                </div>
              </div>

              <div className="mt-16">
                <Separator className="bg-gradient-to-r from-transparent via-cosmic-amber/50 to-transparent" />
              </div>
            </div>
          </section>

          <section className="pb-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="glass border-cosmic-amber/25">
                  <CardHeader>
                    <CardTitle className="text-xl">Daily Horoscope</CardTitle>
                    <CardDescription>Fast, clean, and focused guidance for today.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Link to="/horoscope">
                      <Button className="w-full rounded-xl">Try it now</Button>
                    </Link>
                  </CardContent>
                </Card>

                <Card className="glass border-cosmic-purple/25">
                  <CardHeader>
                    <CardTitle className="text-xl">Kundali (Coming soon)</CardTitle>
                    <CardDescription>A redesigned workflow for birth-chart insights.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" className="w-full rounded-xl" disabled>
                      Available soon
                    </Button>
                  </CardContent>
                </Card>

                <Card className="glass border-cosmic-blue/25">
                  <CardHeader>
                    <CardTitle className="text-xl">Consultations</CardTitle>
                    <CardDescription>Speak directly on WhatsApp for guidance.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <a href="#contact-v2">
                      <Button variant="outline" className="w-full rounded-xl glass border-white/15">
                        Contact
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </a>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>

          <section id="contact-v2" className="pb-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-3xl">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-8 md:p-10 backdrop-blur-sm">
                  <h2 className="text-2xl md:text-3xl font-bold">Want a personalized reading?</h2>
                  <p className="mt-3 text-muted-foreground">
                    Send your question on WhatsApp and we’ll guide you through the next steps.
                  </p>

                  <div className="mt-6 flex flex-col sm:flex-row gap-4">
                    <a
                      href="https://wa.me/919036544997?text=We%27re%20here%20to%20guide%20you%20through%20your%20astrological%20journey!"
                      target="_blank"
                      rel="noreferrer"
                      className="sm:flex-1"
                    >
                      <Button size="lg" className="w-full rounded-xl">
                        WhatsApp +91 9036544997
                        <MessageCircle className="h-5 w-5 ml-2" />
                      </Button>
                    </a>
                    <Link to="/" className="sm:flex-1">
                      <Button variant="outline" size="lg" className="w-full rounded-xl glass border-cosmic-amber/25">
                        Back to current site
                        <ArrowRight className="h-5 w-5 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default V2;
