import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/primitives";
import { ArticleBlock } from "@/components/marketing/seo/article-blocks";
import { Breadcrumbs } from "@/components/marketing/seo/breadcrumbs";
import { JsonLd } from "@/components/marketing/seo/json-ld";
import { PrintButton } from "@/components/marketing/print-button";
import {
  ENGLISH_CLASSES_PATH,
  englishLessonPath,
  englishLessons,
  getEnglishLesson,
  nextEnglishLesson,
} from "@/lib/english-lessons";
import { plans } from "@/lib/plans";
import { pageMetadata } from "@/lib/seo-metadata";
import { signUpHref } from "@/lib/seo-pages";
import { webPageJsonLd } from "@/lib/structured-data";

/*
 * One free English speaking lesson (lib/english-lessons.ts), laid out so a learner,
 * tutor or class can run it top to bottom, on screen or printed.
 */

export const dynamicParams = false;

export function generateStaticParams() {
  return englishLessons.map((lesson) => ({ lesson: lesson.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ lesson: string }> }): Promise<Metadata> {
  const { lesson: slug } = await params;
  const lesson = getEnglishLesson(slug);
  if (!lesson) return {};
  return {
    ...pageMetadata({ title: lesson.metaTitle, description: lesson.description, path: englishLessonPath(lesson.slug) }),
    keywords: lesson.keywords,
  };
}

function Step({ number, title, minutes, children }: { number: number; title: string; minutes?: string; children: ReactNode }) {
  return (
    <section className="mt-10 break-inside-avoid-page">
      <h2 className="flex items-baseline gap-3 text-2xl font-bold tracking-[-0.03em]">
        <span className="text-base font-semibold text-gray-500">{number}</span>
        {title}
        {minutes ? <span className="text-sm font-normal text-gray-500">{minutes}</span> : null}
      </h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

/** Phrase or word list: stacked on phones, two columns from `sm`, no sideways scrolling. */
function TermList({ label, items }: { label: string; items: Array<{ term: string; note: string }> }) {
  return (
    <div className="rounded-xl border border-gray-200">
      <p className="eyebrow px-5 pt-4">{label}</p>
      <dl className="mt-2 divide-y divide-gray-200">
        {items.map((item) => (
          <div key={item.term} className="grid gap-x-4 gap-y-0.5 px-5 py-3 sm:grid-cols-[1.2fr_1fr]">
            <dt className="font-semibold leading-6">{item.term}</dt>
            <dd className="text-[15px] leading-6 text-gray-600">{item.note}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default async function EnglishLessonPage({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson: slug } = await params;
  const lesson = getEnglishLesson(slug);
  if (!lesson) notFound();

  const path = englishLessonPath(lesson.slug);
  const next = nextEnglishLesson(lesson.slug);
  const freeMinutes = plans.free.monthlyMinutes;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-8 sm:px-6">
      <Breadcrumbs
        className="pt-8 sm:pt-10 print:hidden"
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Free English classes", path: ENGLISH_CLASSES_PATH },
          { name: lesson.title, path },
        ]}
      />

      <article className="mx-auto mt-6 max-w-[42rem]">
        <header>
          <p className="eyebrow">Free English lesson</p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.035em] text-balance sm:text-[2.6rem] sm:leading-[1.1]">{lesson.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge>{lesson.level}</Badge>
            <Badge>About {lesson.minutes} minutes</Badge>
            <Badge>For 1–2 people or a class</Badge>
          </div>
          <div className="mt-5">
            <PrintButton />
          </div>
        </header>

        <section aria-labelledby="goals" className="mt-8 rounded-xl border border-gray-200 p-5 sm:p-6">
          <h2 id="goals" className="text-sm font-bold uppercase tracking-[0.08em]">
            By the end, you can
          </h2>
          <ul className="mt-3 space-y-2.5">
            {lesson.goals.map((goal) => (
              <li key={goal} className="flex gap-3 text-[15px] leading-6 text-gray-700">
                <Check size={18} strokeWidth={2.5} className="mt-0.5 shrink-0 text-success" aria-hidden />
                {goal}
              </li>
            ))}
          </ul>
        </section>

        <Step number={1} title="Warm up" minutes="3 min">
          <ArticleBlock block={{ type: "ul", items: lesson.warmUp }} />
        </Step>

        <Step number={2} title="Useful phrases" minutes="5 min">
          <p className="text-[16px] leading-7 text-gray-700">Read each phrase out loud. Then say it again with your own words in the gap.</p>
          <TermList label="Phrases" items={lesson.phrases.map((p) => ({ term: p.phrase, note: p.use }))} />
          <TermList label="Words" items={lesson.words.map((w) => ({ term: w.word, note: w.meaning }))} />
        </Step>

        <Step number={3} title="Read the conversation" minutes="5 min">
          <p className="text-[16px] leading-7 text-gray-700">
            Read it with a partner, then swap roles. Next, try it again, covering the words and using only the phrases above.
          </p>
          <ArticleBlock block={{ type: "example", label: lesson.dialogue.title, lines: lesson.dialogue.lines }} />
        </Step>

        <Step number={4} title="Role-play" minutes="8 min">
          <p className="text-[16px] leading-7 text-gray-700">{lesson.rolePlay.setting} Each partner takes one card. When you finish, swap cards and do it again.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { label: "Partner A", card: lesson.rolePlay.a },
              { label: "Partner B", card: lesson.rolePlay.b },
            ].map(({ label, card }) => (
              <div key={label} className="break-inside-avoid rounded-xl border border-dashed border-gray-300 p-5">
                <p className="eyebrow">{label}</p>
                <p className="mt-2 font-bold leading-6">{card.role}</p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-6 text-gray-700 marker:text-gray-500">
                  {card.tasks.map((task) => (
                    <li key={task}>{task}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Step>

        <Step number={5} title="Speak on your own" minutes="5 min">
          <p className="text-[16px] leading-7 text-gray-700">Answer each question out loud. Try to keep talking for about 30 seconds.</p>
          <ArticleBlock block={{ type: "ol", items: lesson.speaking }} />
        </Step>

        <div className="mt-10">
          <ArticleBlock block={{ type: "callout", title: lesson.tip.title, text: lesson.tip.text }} />
        </div>

        <aside aria-label="Practise speaking" className="mt-12 rounded-xl bg-ink p-6 text-paper sm:p-8 print:hidden">
          <p className="text-xl font-bold tracking-[-0.02em]">Keep talking with an AI partner</p>
          <p className="mt-2 text-[15px] leading-6 text-gray-300">
            Create a free account and get {freeMinutes} practice minutes to speak English out loud with an AI examiner about everyday
            topics. No card needed.
          </p>
          <div className="mt-5">
            <Button asChild variant="accent" size="md">
              <Link href={signUpHref("ielts")}>
                Get {freeMinutes} free minutes <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </aside>

        <nav aria-label="More lessons" className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <Link href={ENGLISH_CLASSES_PATH} className="group inline-flex items-center gap-2 text-[15px] font-semibold">
            <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5" aria-hidden />
            All free lessons
          </Link>
          <Link href={englishLessonPath(next.slug)} className="group inline-flex items-center gap-2 text-[15px] font-semibold">
            Next: {next.title}
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </nav>
      </article>

      <JsonLd data={webPageJsonLd({ path, name: lesson.title, description: lesson.description, about: "English speaking practice" })} />
    </main>
  );
}
