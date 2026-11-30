import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { CtaBand, MarketingIntro } from "@/components/marketing/cta-band";
import { Breadcrumbs } from "@/components/marketing/seo/breadcrumbs";
import { FaqSection } from "@/components/marketing/seo/faq-section";
import { JsonLd } from "@/components/marketing/seo/json-ld";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/primitives";
import { ENGLISH_CLASSES_PATH, englishLessonPath, englishLessons } from "@/lib/english-lessons";
import { migrationGuidePath } from "@/lib/migration-guides";
import { plans } from "@/lib/plans";
import { pageMetadata } from "@/lib/seo-metadata";
import { signUpHref } from "@/lib/seo-pages";
import { itemListJsonLd, webPageJsonLd } from "@/lib/structured-data";

/*
 * Free English classes for migrants (docs/seo.md): free speaking lessons anyone can
 * read, print and run (lib/english-lessons.ts), plus the Free plan's one-time
 * practice minutes for speaking out loud with an AI examiner. XINGO isn't the AMEP;
 * the AMEP guide is linked for the government program.
 */

const PATH = ENGLISH_CLASSES_PATH;
const TITLE = "Free English Classes for Migrants in Australia";
const FREE_MINUTES = plans.free.monthlyMinutes;
const DESCRIPTION = `Free English speaking lessons for migrants: the doctor, renting, jobs and school. Use them in class or with a friend, then speak with ${FREE_MINUTES} free minutes.`;
const SIGN_UP = signUpHref("ielts");
const AMEP_GUIDE = migrationGuidePath("free-english-classes-amep");

export const metadata: Metadata = {
  ...pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH }),
  keywords: [
    "free english classes for migrants",
    "free english classes australia",
    "free english lessons for adults",
    "english speaking practice for migrants",
    "esl conversation lessons",
  ],
};

const runSteps = [
  { title: "Warm up", body: "Talk about the two warm-up questions. Nobody needs perfect English yet.", minutes: "3 min" },
  { title: "Learn the phrases", body: "Read the useful phrases and words aloud together. Ask what each one is for.", minutes: "5 min" },
  { title: "Read the dialogue", body: "Read it in pairs, then swap roles. Try it again without looking.", minutes: "5 min" },
  { title: "Role-play", body: "Partner A and B each take a card. Do the role-play, then swap cards.", minutes: "8 min" },
  { title: "Speak on your own", body: "Answer the speaking questions out loud. Try to talk for 30 seconds each.", minutes: "5 min" },
];

const audiences = [
  { title: "Learners", body: "Read a lesson, say the phrases out loud and answer the questions on your own or with a friend." },
  { title: "Volunteer tutors", body: "Each lesson fits a 20–35 minute session, with role-play cards ready to go." },
  { title: "Community groups and teachers", body: "Print a lesson for a conversation class, library group or settlement program." },
];

const faqs = [
  {
    q: "Are these English lessons really free?",
    a: "Yes. Every lesson on this page is free to read and print, and you don't need an account. You can use them in a class, with a volunteer tutor or with a friend.",
  },
  {
    q: "What are the free practice minutes?",
    a: `When you create a free XINGO account you get ${FREE_MINUTES} practice minutes, once, with no card needed. You can use them to speak out loud with an AI examiner in a short IELTS-style speaking practice about everyday topics, like your neighbourhood. If you want more practice later, you can buy more minutes.`,
  },
  {
    q: "What level are the lessons?",
    a: "They're for adults from beginner to intermediate. Each lesson shows its level. Beginner lessons use short, simple sentences; intermediate lessons ask you to give longer answers with examples.",
  },
  {
    q: "Can I use these lessons in my class or community group?",
    a: "Yes. Each lesson has a warm-up, useful phrases, a model dialogue, role-play cards for two people and speaking questions, so you can run it as it is. Use your browser's print button to print a lesson.",
  },
  {
    q: "Is XINGO the Adult Migrant English Program (AMEP)?",
    a: "No. XINGO is independent and isn't part of the AMEP or the Australian Government. The AMEP offers free English classes for eligible migrants. Our AMEP guide explains who can join and the time limits.",
  },
  {
    q: "Where can I find free English classes near me?",
    a: "Start with the AMEP, which runs free classes around Australia for eligible migrants, and AMEPOnline, a free website and app anyone can use. Local libraries, community centres and settlement services also often run free conversation groups, so ask at your nearest one.",
  },
];

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Free English classes", path: PATH },
];

export default function FreeEnglishClassesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-8 sm:px-6">
      <MarketingIntro
        breadcrumbs={<Breadcrumbs crumbs={crumbs} className="mb-6 sm:mb-8" />}
        eyebrow="Free English for migrants"
        title="Free English classes for migrants"
        description={`Free speaking lessons for everyday life in Australia: the doctor, renting, phone calls, job interviews and your child's school. Use them on your own, with a friend or in a class. Then speak out loud with an AI partner: ${FREE_MINUTES} minutes free, no card needed.`}
        media={
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gray-100">
            <Image
              src="/images/scenes/tutor-session.webp"
              alt="A tutor and an adult student sit side by side at a table looking at a tablet together."
              fill
              priority
              sizes="(min-width: 1024px) 480px, calc(100vw - 32px)"
              className="object-cover"
            />
          </div>
        }
        footnote={
          <ul className="mt-6 space-y-2 text-sm text-gray-500">
            {[`${englishLessons.length} free lessons, no account needed`, `${FREE_MINUTES} free speaking minutes when you sign up`, "Printable for classes and tutors"].map(
              (point) => (
                <li key={point} className="flex items-center gap-2">
                  <Check size={16} strokeWidth={2.5} className="shrink-0 text-success" aria-hidden />
                  {point}
                </li>
              ),
            )}
          </ul>
        }
      >
        <Button asChild variant="accent" size="lg">
          <Link href="#lessons">
            Start a free lesson <ArrowRight size={18} />
          </Link>
        </Button>
      </MarketingIntro>

      <section id="lessons" aria-labelledby="lessons-heading" className="mt-20 scroll-mt-24">
        <p className="eyebrow">Free lessons</p>
        <h2 id="lessons-heading" className="mt-3 max-w-2xl text-3xl font-bold tracking-[-0.03em] text-balance sm:text-4xl">
          English for everyday life in Australia
        </h2>
        <p className="mt-3 max-w-2xl text-[15px] leading-6 text-gray-500">
          Each lesson has useful phrases, a model conversation, role-play cards for two people and questions to answer out loud.
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {englishLessons.map((lesson) => (
            <li key={lesson.slug}>
              <Link
                href={englishLessonPath(lesson.slug)}
                className="mk-lift group flex h-full flex-col rounded-xl border border-gray-200 p-5 hover:border-ink"
              >
                <span className="flex flex-wrap gap-1.5">
                  <Badge>{lesson.level}</Badge>
                  <Badge>{lesson.minutes} min</Badge>
                </span>
                <span className="mt-3 font-bold leading-6">{lesson.title}</span>
                <span className="mt-2 text-sm leading-6 text-gray-500">{lesson.excerpt}</span>
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold">
                  Open lesson <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="run-heading" className="mt-20">
        <p className="eyebrow">For classes and tutors</p>
        <h2 id="run-heading" className="mt-3 max-w-2xl text-3xl font-bold tracking-[-0.03em] text-balance sm:text-4xl">
          How to run a lesson
        </h2>
        <p className="mt-3 max-w-2xl text-[15px] leading-6 text-gray-500">
          Every lesson follows the same five steps, so after the first one your group knows what to do. You only need two people.
        </p>
        <ol className="mt-8 grid gap-3 md:grid-cols-5">
          {runSteps.map((step, index) => (
            <li key={step.title} className="rounded-xl bg-gray-50 p-5">
              <span className="text-sm font-semibold text-gray-500">
                {index + 1} · {step.minutes}
              </span>
              <p className="mt-2 font-bold">{step.title}</p>
              <p className="mt-1 text-sm leading-6 text-gray-600">{step.body}</p>
            </li>
          ))}
        </ol>
        <ul className="mt-6 grid gap-3 md:grid-cols-3">
          {audiences.map((item) => (
            <li key={item.title} className="rounded-xl border border-gray-200 p-5">
              <p className="font-bold">{item.title}</p>
              <p className="mt-1 text-sm leading-6 text-gray-600">{item.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="speak-heading" className="mt-20 grid gap-8 rounded-2xl border border-gray-200 p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="eyebrow">{FREE_MINUTES} free minutes</p>
          <h2 id="speak-heading" className="mt-3 text-3xl font-bold tracking-[-0.03em] text-balance">
            Speak English out loud with an AI partner
          </h2>
          <p className="mt-3 text-[15px] leading-7 text-gray-600">
            Classes give you only a little time to talk. With a free XINGO account you get {FREE_MINUTES} practice minutes to speak with an
            AI examiner who listens and answers in real time, in a short IELTS-style speaking practice about everyday topics like your
            neighbourhood. No card needed.
          </p>
          <div className="mt-6">
            <Button asChild variant="primary" size="md">
              <Link href={SIGN_UP}>
                Get {FREE_MINUTES} free minutes <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
        <ul className="space-y-3 self-center">
          {[
            "Use a phone or computer with a microphone",
            "Speak in a quiet place, with headphones if you have them",
            "Answer in full sentences, like in the lessons",
            "The free minutes are given once, when you sign up",
          ].map((point) => (
            <li key={point} className="flex gap-3 text-[15px] leading-6 text-gray-700">
              <Check size={18} strokeWidth={2.5} className="mt-0.5 shrink-0 text-success" aria-hidden />
              {point}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="classes-heading" className="mt-20 max-w-3xl">
        <p className="eyebrow">Classes near you</p>
        <h2 id="classes-heading" className="mt-3 text-3xl font-bold tracking-[-0.03em] text-balance sm:text-4xl">
          Free English classes in Australia
        </h2>
        <div className="mt-4 space-y-4 text-[16px] leading-7 text-gray-700">
          <p>
            The Australian Government&apos;s <strong>Adult Migrant English Program (AMEP)</strong> offers free English classes for
            eligible migrants and humanitarian entrants, in class, online, by distance or with a volunteer tutor. There are time limits to
            register, so check them early.
          </p>
          <p>
            <strong>AMEPOnline</strong> is a free English website and app anyone can use. Local libraries, community centres and
            settlement services also often run free conversation groups. The lessons on this page work well alongside any of them.
          </p>
        </div>
        <Link href={AMEP_GUIDE} className="group mt-5 inline-flex items-center gap-2 text-[15px] font-semibold">
          Who can join the AMEP, and the time limits
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </section>

      <div className="mt-20">
        <FaqSection title="Questions" faqs={faqs} />
      </div>

      <div className="mt-20">
        <CtaBand
          title="Ready to speak English out loud?"
          description={`Create a free account and get ${FREE_MINUTES} practice minutes with an AI examiner. No card needed.`}
          href={SIGN_UP}
          label={`Get ${FREE_MINUTES} free minutes`}
        />
      </div>

      <p className="mt-6 text-xs leading-5 text-gray-500">
        XINGO is independent and isn&apos;t part of the AMEP, Home Affairs or any English test provider.
      </p>

      <JsonLd
        data={[
          webPageJsonLd({ path: PATH, name: TITLE, description: DESCRIPTION, about: "Free English speaking lessons for migrants" }),
          itemListJsonLd(englishLessons.map((lesson) => ({ name: lesson.title, path: englishLessonPath(lesson.slug) }))),
        ]}
      />
    </main>
  );
}
