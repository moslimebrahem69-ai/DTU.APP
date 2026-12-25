import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, SearchX } from "lucide-react";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-5">
          <SearchX className="w-8 h-8" />
        </div>
        <p className="text-xs font-bold text-muted-foreground tracking-widest mb-2">404</p>
        <h1 className="text-xl font-black mb-2">الصفحة دي مش موجودة</h1>
        <p className="text-sm text-muted-foreground leading-relaxed mb-6">
          اللينك اللي فتحته قديم أو مكتوب غلط. مفيش حاجة اتلغت من عندنا، الصفحة ببساطة مش هنا.
        </p>
        <div className="flex items-center justify-center gap-2.5">
          <button
            onClick={() => navigate("/")}
            className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            <Home className="w-4 h-4" />
            الرئيسية
          </button>
          <button
            onClick={() => navigate(-1)}
            className="px-5 py-2.5 rounded-xl bg-accent/40 text-foreground text-sm font-bold hover:bg-accent transition-colors"
          >
            ارجع للي كنت فيه
          </button>
        </div>
      </motion.div>
    </div>
  );
}
