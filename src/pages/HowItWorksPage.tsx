import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useT } from "@/context/LanguageContext";

export function HowItWorksPage() {
  const t = useT();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const steps = [
    { n: "01", title: t.how_step1_title, desc: t.how_step1_desc },
    { n: "02", title: t.how_step2_title, desc: t.how_step2_desc },
    { n: "03", title: t.how_step3_title, desc: t.how_step3_desc }
  ];

  const faqs = [
    { q: t.faq_q1, a: t.faq_a1 },
    { q: t.faq_q2, a: t.faq_a2 },
    { q: t.faq_q3, a: t.faq_a3 },
    { q: t.faq_q4, a: t.faq_a4 }
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f2f7f2] py-16">
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#14a800]/5 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-[#14a800]/5 blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-4">
        <h1 className="text-center text-4xl font-bold text-[#001e00] lg:text-5xl">{t.how_title}</h1>
        <p className="mt-3 text-center text-lg text-[#5e6d55]">{t.how_subtitle}</p>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <article
              key={step.n}
              className="relative rounded-2xl border border-[#d5e0d5] bg-white p-8 shadow-[0_1px_3px_rgba(0,0,0,0.06)] transition hover:border-[#14a800] hover:shadow-md"
            >
              <p className="text-5xl font-black text-[#14a800]/10">{step.n}</p>
              <h2 className="mt-4 text-xl font-bold text-[#001e00]">{step.title}</h2>
              <p className="mt-2 leading-relaxed text-[#5e6d55]">{step.desc}</p>
              {i < 2 && <div className="absolute -right-3 top-1/2 hidden h-px w-6 border-t-2 border-dashed border-[#d5e0d5] md:block" />}
            </article>
          ))}
        </div>

        <section className="mt-20">
          <h2 className="text-center text-3xl font-bold text-[#001e00]">{t.faq_title}</h2>
          <div className="mx-auto mt-8 max-w-3xl space-y-3">
            {faqs.map((faq, i) => (
              <button
                key={faq.q}
                type="button"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full rounded-2xl border border-[#d5e0d5] bg-white text-left transition hover:bg-[#f2f7f2]"
              >
                <div className="flex items-center justify-between px-6 py-4">
                  <span className="text-sm font-semibold text-[#001e00]">{faq.q}</span>
                  <ChevronDown className={`h-4 w-4 text-[#9aaa97] transition-transform duration-200 ${openFaq === i ? "rotate-180" : ""}`} />
                </div>
                {openFaq === i && <p className="px-6 pb-4 text-sm leading-relaxed text-[#5e6d55]">{faq.a}</p>}
              </button>
            ))}
          </div>
        </section>

        <div className="mt-16 text-center">
          <Link
            to="/register"
            className="rounded-full bg-[#14a800] px-10 py-4 text-lg font-semibold text-white transition hover:bg-[#108a00] active:scale-[0.98]"
          >
            {t.how_start}
          </Link>
        </div>
      </div>
    </div>
  );
}
