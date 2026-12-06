import Layout from "@/components/Layout";
import { ShieldCheck, Heart, HandHeart, Leaf, Users, Smile, Sparkles } from "lucide-react";

const scoutLaws = [
  { number: "1", text: "شرف الكشاف يوتق به ويعتمد عليه", icon: ShieldCheck },
  { number: "2", text: "الكشاف مخلص لله ولوطنه والملك", icon: Heart },
  { number: "3", text: "الكشاف أخ لكل كشاف وصديق للجميع", icon: Users },
  { number: "4", text: "الكشاف ينفع غيره ويسدي المعروف إليه", icon: HandHeart },
  { number: "6", text: "الكشاف عامل مقتصد يحافظ على مال غيره", icon: Sparkles },
  { number: "7", text: "الكشاف محب للحيوانات والنباتات والطبيعة", icon: Leaf },
  { number: "8", text: "الكشاف يمتثل لأوامر آبائه ورؤسائه", icon: Users },
  { number: "9", text: "الكشاف يبتسم في وجه الشدائد", icon: Smile },
  { number: "10", text: "الكشاف طاهر في أقواله وأفعاله وأعماله", icon: ShieldCheck },
];

export default function ScoutLaw() {
  return (
    <Layout currentPage="scout-law">
      <div dir="rtl" className="space-y-8 pb-10">
        <header className="relative overflow-hidden rounded-2xl bg-gradient-to-l from-scout-purple to-purple-700 px-6 py-8 text-white shadow-md md:px-8">
          <div className="relative z-10 flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <div>
              <p className="mb-1 text-sm font-medium text-white/80">القيم والمبادئ الكشفية</p>
              <h1 className="text-2xl font-bold md:text-3xl">قانون الكشاف</h1>
            </div>
          </div>
          <p className="relative z-10 mt-5 max-w-2xl leading-7 text-white/90">
            مبادئ نسترشد بها في سلوكنا اليومي، ونجعلها أساسًا لخدمتنا وتعاوننا واحترامنا للآخرين والطبيعة.
          </p>
          <ShieldCheck className="absolute -left-5 -bottom-8 h-40 w-40 text-white/10" />
        </header>

        <section aria-label="قانون الكشاف" className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {scoutLaws.map(({ number, text, icon: Icon }) => (
            <article
              key={number}
              className="flex min-h-28 items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-scout-purple/10 text-scout-purple">
                <Icon className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="mb-1 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-scout-purple px-2 text-xs font-bold text-white">
                  {number}
                </span>
                <p className="text-base font-semibold leading-7 text-gray-800">{text}</p>
              </div>
            </article>
          ))}
        </section>
      </div>
    </Layout>
  );
}
