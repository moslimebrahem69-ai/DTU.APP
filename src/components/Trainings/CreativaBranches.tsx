import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { arDigits } from '../../lib/trainings';
import {
  ExternalLink,
  Facebook,
  Instagram,
  Linkedin,
  MapPin,
  Megaphone,
  Phone,
  Search,
  Send,
  Users,
  X,
} from 'lucide-react';
import { CREATIVA_BRANCHES, type CreativaBranch } from '../../data/creativa';
import { Stagger } from '../Common/Stagger';
import { enterState, enterDone, enterTransition } from '../../lib/motion';

/** القاهرة الكبرى والدلتا الأول (ترتيب المستخدم)، وبعدهم باقي الجمهورية. */
const NEAR_COUNT = 7;

interface Chip {
  label: string;
  url: string;
  Icon: typeof ExternalLink;
  primary?: boolean;
}

/** كل نوع قناة ليه شيبته واسمه: قناة واتساب مش جروب واتساب، ومجموعة
 *  فيسبوك مش صفحة فيسبوك. */
function chipsFor(branch: CreativaBranch): Chip[] {
  const chips: Chip[] = [];
  if (branch.page) chips.push({ label: 'صفحة الفرع', url: branch.page, Icon: ExternalLink, primary: true });
  // التليفون تاني واحد: أقصر طريق للتواصل، وبيخلي صفوف الشيبس تتقفل من غيره لوحده.
  if (branch.phone) chips.push({ label: branch.phone, url: `tel:${branch.phone}`, Icon: Phone });
  if (branch.telegram) chips.push({ label: 'تيليجرام', url: branch.telegram, Icon: Send });
  if (branch.whatsappChannel) chips.push({ label: 'قناة واتساب', url: branch.whatsappChannel, Icon: Megaphone });
  if (branch.whatsappGroup) chips.push({ label: 'مجتمع واتساب', url: branch.whatsappGroup, Icon: Users });
  if (branch.facebookPage) chips.push({ label: 'فيسبوك', url: branch.facebookPage, Icon: Facebook });
  if (branch.facebookGroup) chips.push({ label: 'مجموعة فيسبوك', url: branch.facebookGroup, Icon: Users });
  if (branch.instagram) chips.push({ label: 'إنستجرام', url: branch.instagram, Icon: Instagram });
  if (branch.linkedin) chips.push({ label: 'لينكدإن', url: branch.linkedin, Icon: Linkedin });
  return chips;
}

/** سطر واحد بس يوضح درجة الثقة، ومكتوب على حسب اللي معروض فعلاً. */
function tierLine(branch: CreativaBranch): string {
  const socials = [
    branch.telegram,
    branch.whatsappChannel,
    branch.whatsappGroup,
    branch.facebookPage,
    branch.facebookGroup,
    branch.instagram,
    branch.linkedin,
  ].filter(Boolean);

  if (branch.tier === 3) return 'مفيش صفحة أو حساب رسمي منشور للفرع ده';
  if (socials.length === 0) return 'الصفحة الرسمية للفرع — مفيش حسابات تانية منشورة';
  if (branch.tier === 1) return 'الحسابات دي منشورة من مصدر رسمي';
  if (branch.page) return 'الصفحة الرسمية، وباقي الحسابات متأكدين منها من محتواها';
  return 'الحسابات دي متأكدين منها من محتواها';
}

function BranchCard({ branch, index }: { branch: CreativaBranch; index: number }) {
  const chips = chipsFor(branch);

  return (
    <motion.div
      initial={enterState}
      animate={enterDone}
      transition={enterTransition(index)}
      className="rounded-2xl border border-hair bg-card p-3.5"
    >
      <h3 className="text-body font-bold leading-snug text-ink">{branch.nameAr}</h3>
      <p className="mt-0.5 flex items-center gap-1 text-micro text-muted-ink">
        <MapPin className="h-3 w-3 shrink-0" />
        <span className="truncate">
          {branch.govAr} · {branch.cityAr}
        </span>
      </p>

      {branch.address && <p className="mt-1 text-micro leading-relaxed text-sub">{branch.address}</p>}
      {branch.note && <p className="mt-1 text-micro leading-relaxed text-muted-ink">{branch.note}</p>}

      <div>
        {chips.length > 0 ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {chips.map(({ label, url, Icon, primary }) => (
              <a
                key={label}
                href={url}
                target={url.startsWith('tel:') ? undefined : '_blank'}
                rel={url.startsWith('tel:') ? undefined : 'noopener noreferrer'}
                className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2 tap-44 text-micro font-semibold transition-colors ${
                  primary
                    ? 'border-brand-hair bg-brand-tint text-brand hover:border-brand/50'
                    : 'border-hair text-sub hover:border-brand/40 hover:text-ink'
                }`}
              >
                <Icon className="h-3 w-3 shrink-0" />
                <span className="tnum">{label}</span>
              </a>
            ))}
          </div>
        ) : null}

        <p className={`mt-2 text-micro ${branch.tier === 3 ? 'text-muted-ink' : 'text-muted-ink/80'}`}>
          {tierLine(branch)}
        </p>
      </div>
    </motion.div>
  );
}

/**
 * فروع كريتيفا — مراكز إبداع مصر الرقمية التابعة لوزارة الاتصالات.
 * الترتيب من البيانات، والبحث بيفلتر بالاسم أو المحافظة أو المدينة.
 */
export function CreativaBranches() {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return CREATIVA_BRANCHES;
    return CREATIVA_BRANCHES.filter((b) =>
      [b.nameAr, b.govAr, b.cityAr, b.govEn, b.cityEn].some(
        (v) => v.includes(q) || v.toLowerCase().includes(q.toLowerCase())
      )
    );
  }, [query]);

  const near = filtered.filter((b) => CREATIVA_BRANCHES.indexOf(b) < NEAR_COUNT);
  const rest = filtered.filter((b) => CREATIVA_BRANCHES.indexOf(b) >= NEAR_COUNT);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="دوّر على فرع أو محافظة..."
          className="h-10 w-full rounded-xl border border-hair bg-card pe-9 ps-3 text-body text-ink placeholder:text-muted-ink focus:border-brand/50 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="مسح البحث"
            className="absolute start-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-muted-ink hover:text-ink cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="px-1 py-6 text-center text-body-sm text-muted-ink">
          مفيش فرع بالاسم ده. جرّب اسم المحافظة.
        </p>
      ) : (
        <>
          {near.length > 0 && (
            <section className="space-y-2">
              <h2 className="px-0.5 text-micro font-semibold text-muted-ink">
                القاهرة الكبرى والدلتا <span className="tnum">({arDigits(near.length)})</span>
              </h2>
              <Stagger name="creativa-near" className="grid items-start gap-2 lg:grid-cols-2">
                {near.map((branch, i) => (
                  <BranchCard key={branch.id} branch={branch} index={i} />
                ))}
              </Stagger>
            </section>
          )}

          {rest.length > 0 && (
            <section className="space-y-2 pt-1">
              <h2 className="px-0.5 text-micro font-semibold text-muted-ink">
                باقي الجمهورية <span className="tnum">({arDigits(rest.length)})</span>
              </h2>
              <Stagger name="creativa-rest" className="grid items-start gap-2 lg:grid-cols-2">
                {rest.map((branch, i) => (
                  <BranchCard key={branch.id} branch={branch} index={i} />
                ))}
              </Stagger>
            </section>
          )}

          <p className="px-1 pt-1 text-center text-micro leading-relaxed text-muted-ink">
            الحسابات اللي مش ظاهرة مش منشورة رسمياً. المصادر: موقع كريتيفا، صفحات الفروع نفسها، وقوائم معهد الاتصالات.
          </p>
        </>
      )}
    </div>
  );
}
