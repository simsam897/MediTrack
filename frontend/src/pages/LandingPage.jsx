import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  Activity,
  ArrowRight,
  Users,
  ClipboardList,
  ChartNoAxesCombined,
  ShieldCheck,
  HeartPulse,
  Stethoscope,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Patient Records",
    description: "Keep patient details and medical history organized.",
  },
  {
    icon: ClipboardList,
    title: "Visit Management",
    description: "Manage consultations, diagnoses, and treatments.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Reports & Analytics",
    description: "Track clinic activity and financial performance.",
  },
];

function LandingPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#F3F6F3] text-[#23483F]">
      {/* Navbar */}
      <nav className="relative z-20 border-b border-[#DCE7DF] bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#23483F] text-white shadow-md">
              <Activity size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight">MediTrack</h1>
              <p className="text-[10px] font-medium tracking-widest text-[#82968A]">
                CLINIC MANAGEMENT
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-[#718078] sm:block">
              Welcome to MediTrack
            </span>

            <Link
              to="/signin"
              className="flex items-center gap-2 rounded-xl bg-[#23483F] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#23483F]/10 transition hover:-translate-y-0.5 hover:bg-[#476457]"
            >
              Sign In
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Hero */}
      <main className="relative">
        {/* Background decorations */}
        <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-[#DCE7DF] opacity-70 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 top-40 h-80 w-80 rounded-full bg-[#DCE7DF] opacity-60 blur-3xl" />

        <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:py-24">
          {/* Hero content */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="relative z-10"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D1DFD5] bg-white px-4 py-2 text-xs font-semibold text-[#476457] shadow-sm">
              <HeartPulse size={16} />
              SMARTER CLINIC MANAGEMENT
            </div>

            <h2 className="max-w-xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-[58px]">
              Your Clinic.
              <span className="block text-[#71917F]">One Platform.</span>
            </h2>

            <p className="mt-6 max-w-lg text-sm leading-7 text-[#718078] sm:text-base">
              Simplify patient records, doctor visits, and clinic operations
              with MediTrack — a smarter way to manage your healthcare
              workspace.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/signin"
                className="group flex items-center gap-3 rounded-xl bg-[#23483F] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#23483F]/15 transition hover:-translate-y-1 hover:bg-[#476457]"
              >
                Access Your Workspace
                <ArrowRight
                  size={17}
                  className="transition group-hover:translate-x-1"
                />
              </Link>

              <div className="flex items-center gap-2 text-xs font-medium text-[#718078]">
                <ShieldCheck size={17} className="text-[#71917F]" />
                Secure Staff Access
              </div>
            </div>

            {/* Small highlights */}
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-[#DCE7DF] pt-6">
              {["Patient Management", "Visit Tracking", "Analytics"].map(
                (item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 text-xs font-medium text-[#60766A]"
                  >
                    <CheckCircle2 size={15} className="text-[#71917F]" />
                    {item}
                  </div>
                ),
              )}
            </div>
          </motion.div>

          {/* Dashboard preview */}
          <motion.div
            initial={{ opacity: 0, x: 35 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="relative mx-auto w-full max-w-lg"
          >
            <div className="absolute -inset-5 rounded-[35px] bg-[#DCE7DF]/70 blur-2xl" />

            <div className="relative overflow-hidden rounded-3xl border border-[#DFE9E1] bg-white p-5 shadow-2xl shadow-[#23483F]/10 sm:p-7">
              {/* Preview header */}
              <div className="flex items-center justify-between border-b border-[#EDF1EE] pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#23483F] text-white">
                    <Activity size={23} />
                  </div>

                  <div>
                    <h3 className="text-base font-bold">MediTrack</h3>
                    <p className="text-xs text-[#8A9990]">Clinic Workspace</p>
                  </div>
                </div>

                <div className="rounded-full bg-[#EAF2EC] px-3 py-1.5 text-[10px] font-semibold text-[#476457]">
                  OVERVIEW
                </div>
              </div>

              {/* Welcome section */}
              <div className="mt-6 rounded-2xl bg-[#23483F] p-5 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-white/65">
                      Healthcare Workspace
                    </p>
                    <h3 className="mt-2 text-xl font-bold">
                      Manage with Confidence.
                    </h3>
                    <p className="mt-2 text-xs text-white/65">
                      Everything organized in one place.
                    </p>
                  </div>

                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                    <Stethoscope size={30} className="text-[#DCE7DF]" />
                  </div>
                </div>
              </div>

              {/* Preview statistics */}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[#E7EEE8] bg-[#F8FAF8] p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[#829087]">Patients</p>
                    <Users size={18} className="text-[#71917F]" />
                  </div>
                  <p className="mt-3 text-lg font-bold text-[#23483F]">
                    Patient Records
                  </p>
                  <p className="mt-1 text-[10px] text-[#829087]">
                    Organized information
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E7EEE8] bg-[#F8FAF8] p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[#829087]">Visits</p>
                    <CalendarDays size={18} className="text-[#71917F]" />
                  </div>
                  <p className="mt-3 text-lg font-bold text-[#23483F]">
                    Visit History
                  </p>
                  <p className="mt-1 text-[10px] text-[#829087]">
                    Clinical information
                  </p>
                </div>
              </div>

              {/* Bottom analytics card */}
              <div className="mt-4 flex items-center gap-4 rounded-2xl border border-[#E7EEE8] p-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DCE7DF] text-[#23483F]">
                  <ChartNoAxesCombined size={23} />
                </div>

                <div>
                  <p className="text-sm font-bold text-[#23483F]">
                    Clinic Analytics
                  </p>
                  <p className="mt-1 text-xs text-[#829087]">
                    Monitor clinic performance and reports.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-center gap-2 text-[10px] font-medium text-[#829087]">
                <ShieldCheck size={13} className="text-[#71917F]" />
                Secure and organized clinic management
              </div>
            </div>
          </motion.div>
        </section>

        {/* Compact Features */}
        <section className="relative border-t border-[#DCE7DF] bg-white px-5 py-14 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#71917F]">
                  Everything in one place
                </p>
                <h2 className="mt-2 text-2xl font-bold text-[#23483F] sm:text-3xl">
                  Built for Better Management.
                </h2>
              </div>

              <p className="max-w-sm text-sm leading-6 text-[#829087]">
                Simple tools that support your clinic's everyday workflow.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.12 }}
                    className="group rounded-2xl border border-[#E4ECE6] bg-[#F8FAF8] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#B9D0C0] hover:bg-white hover:shadow-lg hover:shadow-[#23483F]/5"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCE7DF] text-[#23483F] transition group-hover:bg-[#23483F] group-hover:text-white">
                      <Icon size={21} />
                    </div>

                    <h3 className="mt-4 text-base font-bold text-[#23483F]">
                      {feature.title}
                    </h3>

                    <p className="mt-2 text-xs leading-6 text-[#829087]">
                      {feature.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#DCE7DF] bg-[#F3F6F3] px-5 py-5 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
          <div className="flex items-center gap-2">
            <Activity size={17} className="text-[#476457]" />
            <span className="text-sm font-bold text-[#23483F]">MediTrack</span>
          </div>

          <p className="text-xs text-[#829087]">
            © {new Date().getFullYear()} MediTrack. All rights reserved.
          </p>

          <Link
            to="/signin"
            className="text-xs font-semibold text-[#476457] transition hover:text-[#23483F]"
          >
            Staff Sign In <ArrowRight size={13} className="ml-1 inline" />
          </Link>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
