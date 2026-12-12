import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Event Management",
    description:
      "Create events, manage essential details, and control your event from one dashboard.",
  },
  {
    number: "02",
    title: "Custom Event Pages",
    description:
      "Build a dedicated event page with editable sections, themes, and content.",
  },
  {
    number: "03",
    title: "Registration Forms",
    description:
      "Create registration forms with custom fields to collect the information you need.",
  },
  {
    number: "04",
    title: "Tickets & Capacity",
    description:
      "Organize ticket categories, manage quantities, and monitor registration capacity.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#171717]">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-black/5 bg-[#faf9f6]/90 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Link href="/" className="text-2xl font-black tracking-tight">
            event<span className="text-[#e65b42]">flow</span>
            <span className="text-[#e65b42]">.</span>
          </Link>

          <div className="hidden items-center gap-9 text-sm font-medium text-neutral-600 md:flex">
            <a href="#about" className="transition hover:text-[#e65b42]">
              About
            </a>
            <a href="#features" className="transition hover:text-[#e65b42]">
              Features
            </a>
            <a href="#organizers" className="transition hover:text-[#e65b42]">
              For Organizers
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden rounded-full px-5 py-2.5 text-sm font-semibold transition hover:bg-black/5 sm:block"
            >
              Log in
            </Link>

            <Link
              href="/signup"
              className="rounded-full bg-[#e65b42] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#cf4932]"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 -top-32 h-[550px] w-[550px] rounded-full bg-[#f4c5a9]/30 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 lg:grid-cols-2 lg:px-10 lg:py-32">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#e65b42]/20 bg-[#e65b42]/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#d6533c]">
              <span className="h-2 w-2 rounded-full bg-[#e65b42]" />
              Your events, your way
            </div>

            <h1 className="max-w-2xl text-5xl font-bold leading-[1.08] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
              Bring your
              <br />
              events to
              <span className="text-[#e65b42]"> life.</span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-neutral-600 sm:text-lg">
              Everything you need to create, customize, and manage events.
              Build your event experience from the first detail to the final
              registration.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/signup"
                className="rounded-full bg-[#e65b42] px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-[#e65b42]/20 transition hover:-translate-y-1 hover:bg-[#cf4932]"
              >
                Create Your Event
                <span className="ml-3">↗</span>
              </Link>

              <a
                href="#features"
                className="rounded-full border border-black/10 px-8 py-4 text-sm font-semibold transition hover:border-black/30 hover:bg-white"
              >
                Discover Features
              </a>
            </div>

            <div className="mt-12 flex items-center gap-3 text-sm text-neutral-500">
              <div className="flex -space-x-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#e65b42]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#e8a77f]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#272727]" />
              </div>
              <span>A simpler way to manage your events.</span>
            </div>
          </div>

          {/* Abstract visual — no fake event listings */}
          <div className="relative mx-auto flex min-h-[390px] w-full max-w-[540px] items-center justify-center sm:min-h-[480px]">
            <div className="absolute h-[340px] w-[340px] rounded-full border border-[#e65b42]/20 sm:h-[420px] sm:w-[420px]" />

            <div className="absolute h-[280px] w-[280px] rounded-full border border-[#e65b42]/20 sm:h-[350px] sm:w-[350px]" />

            <div className="absolute h-[220px] w-[220px] rounded-full bg-[#f2d1bd] sm:h-[280px] sm:w-[280px]" />

            <div className="relative flex h-[190px] w-[190px] rotate-[-8deg] items-center justify-center rounded-[42px] bg-[#e65b42] shadow-2xl shadow-[#e65b42]/25 sm:h-[240px] sm:w-[240px] sm:rounded-[55px]">
              <div className="text-center text-white">
                <div className="text-6xl font-black tracking-tighter sm:text-8xl">
                  E
                </div>
                <div className="mt-1 text-xs font-semibold uppercase tracking-[0.3em] sm:text-sm">
                  EventFlow
                </div>
              </div>
            </div>

            <div className="absolute right-2 top-10 h-14 w-14 rotate-12 rounded-2xl bg-[#272727] sm:right-8 sm:top-8 sm:h-20 sm:w-20" />

            <div className="absolute bottom-10 left-2 h-12 w-12 rounded-full bg-[#e8a77f] sm:bottom-12 sm:left-8 sm:h-16 sm:w-16" />

            <div className="absolute bottom-16 right-5 h-7 w-7 rounded-full border-[6px] border-[#e65b42] sm:right-10" />

            <div className="absolute left-5 top-16 text-3xl text-[#e65b42] sm:left-12 sm:top-12 sm:text-5xl">
              ✳
            </div>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section id="about" className="border-y border-black/5 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-20 lg:grid-cols-2 lg:px-10 lg:py-28">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e65b42]">
              About EventFlow
            </p>

            <h2 className="mt-5 max-w-xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Less complexity.
              <br />
              More possibilities.
            </h2>
          </div>

          <div className="flex items-center">
            <p className="max-w-xl text-lg leading-9 text-neutral-600">
              EventFlow is an event management platform designed to make
              organizing events easier. Create dedicated event pages, collect
              registrations, configure tickets, and manage everything through
              one place.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e65b42]">
            What you can do
          </p>

          <h2 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
            Everything starts
            <br />
            with a better workflow.
          </h2>

          <p className="mt-5 leading-8 text-neutral-600">
            Useful tools for the complete event management process, without
            unnecessary complexity.
          </p>
        </div>

        <div className="mt-16 grid gap-px overflow-hidden rounded-3xl border border-black/10 bg-black/10 sm:grid-cols-2">
          {features.map((feature) => (
            <div
              key={feature.number}
              className="group bg-[#faf9f6] p-8 transition hover:bg-white sm:p-10 lg:p-12"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#e65b42]">
                  {feature.number}
                </span>

                <span className="text-2xl transition group-hover:translate-x-1 group-hover:text-[#e65b42]">
                  ↗
                </span>
              </div>

              <h3 className="mt-12 text-2xl font-bold tracking-tight">
                {feature.title}
              </h3>

              <p className="mt-4 max-w-sm leading-7 text-neutral-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Organizers */}
      <section
        id="organizers"
        className="overflow-hidden bg-[#202020] text-white"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 lg:grid-cols-2 lg:px-10 lg:py-28">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f28b72]">
              Built for organizers
            </p>

            <h2 className="mt-6 max-w-xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Your event deserves a platform that works.
            </h2>

            <p className="mt-6 max-w-lg leading-8 text-neutral-400">
              Manage your events from a dedicated dashboard. Update event
              information, customize the event page, configure registrations,
              and keep track of participants.
            </p>

            <Link
              href="/signup"
              className="mt-9 inline-flex items-center rounded-full bg-[#e65b42] px-8 py-4 text-sm font-semibold text-white transition hover:-translate-y-1 hover:bg-[#cf4932]"
            >
              Start Organizing <span className="ml-3">↗</span>
            </Link>
          </div>

          <div className="relative flex min-h-[300px] items-center justify-center">
            <div className="absolute h-64 w-64 rounded-full bg-[#e65b42]/20 blur-3xl" />

            <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur">
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <span className="text-lg font-bold tracking-tight">
                  event<span className="text-[#f28b72]">flow.</span>
                </span>

                <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-neutral-300">
                  Workspace
                </span>
              </div>

              <div className="mt-8 space-y-4">
                <div className="h-3 w-2/3 rounded-full bg-white/20" />
                <div className="h-3 w-1/2 rounded-full bg-white/10" />

                <div className="grid grid-cols-3 gap-3 pt-5">
                  <div className="h-20 rounded-xl bg-[#e65b42]/80" />
                  <div className="h-20 rounded-xl bg-white/10" />
                  <div className="h-20 rounded-xl bg-white/10" />
                </div>

                <div className="mt-4 h-24 rounded-xl border border-white/10 bg-white/[0.04]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-6 py-24 text-center lg:py-32">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e65b42]">
          Get started with EventFlow
        </p>

        <h2 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
          Ready to create something meaningful?
        </h2>

        <p className="mx-auto mt-6 max-w-xl leading-8 text-neutral-600">
          Set up your workspace and start building your next event with
          EventFlow.
        </p>

        <Link
          href="/signup"
          className="mt-9 inline-flex rounded-full bg-[#e65b42] px-9 py-4 text-sm font-semibold text-white transition hover:-translate-y-1 hover:bg-[#cf4932]"
        >
          Create Your Account <span className="ml-3">↗</span>
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-black/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-6 py-9 sm:flex-row sm:items-center lg:px-10">
          <Link href="/" className="text-xl font-black tracking-tight">
            event<span className="text-[#e65b42]">flow</span>.
          </Link>

          <p className="text-sm text-neutral-500">
            Event management, made simpler.
          </p>

          <div className="flex gap-6 text-sm font-medium text-neutral-600">
            <Link href="/login" className="transition hover:text-[#e65b42]">
              Login
            </Link>

            <Link href="/signup" className="transition hover:text-[#e65b42]">
              Sign Up
            </Link>
          </div>
        </div>

        <div className="border-t border-black/5 px-6 py-5 text-center text-xs text-neutral-400">
          © {new Date().getFullYear()} EventFlow. All rights reserved.
        </div>
      </footer>
    </main>
  );
}