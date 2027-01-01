import type { MotivationPost } from '../../data/motivation';

/* صورة صاحب البوست لو في صورة مصرّح بيها، وإلا الاسم بحروفه الأولى.
   ما بناخدش صورة حد من النت من غير إذنه. */
export function AuthorAvatar({
  post,
  size = 44,
  className = '',
}: {
  post: MotivationPost;
  size?: number;
  className?: string;
}) {
  const style = { width: size, height: size };
  if (post.author.avatar) {
    return (
      <img
        src={post.author.avatar}
        alt={post.author.nameAr}
        width={size}
        height={size}
        style={style}
        className={`shrink-0 rounded-full border border-hair object-cover ${className}`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      dir="ltr"
      style={style}
      className={`grid shrink-0 place-items-center rounded-full border border-brand/25 bg-brand-tint text-micro font-bold tracking-wide text-brand ${className}`}
    >
      {post.author.initials}
    </span>
  );
}
