"use client";
import type { Post } from "@/app/_types/Post";
import { useState } from "react";
import dayjs from "dayjs";
import { cn } from "cn";
import DOMPurify from "isomorphic-dompurify";
import Link from "next/link";
import Image from "next/image";

type Props = {
  post: Post;
};

const AdminPostSummary: React.FC<Props> = (props) => {
  const [expanded, setExpanded] = useState(false);
  const { post } = props;
  const dtFmt = "YYYY-MM-DD";
  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "br", "p"],
  });
  const categoryMax = 3;

  // 本文表示の行数管理
  const categoryCount = post.categories.length;
  const contentMaxLines = expanded ? Math.max(3, categoryCount - 2) : 3;

  return (
    <div className="border border-slate-400 p-3">
      <div className="flex justify-between">
        <Link href={`/admin/posts/${post.id}`} className="flex justify-between">
          <div className="mr-3 shrink-0">
            <Image
              src={post.coverImageURL}
              alt="Example Image"
              width={100}
              height={100}
              preload
              className="hidden size-25 object-cover sm:block"
            />
          </div>
          <div className="min-w-0 flex-1">
            {dayjs(post.createdAt).format(dtFmt)}
            <div className="mb-1 text-lg font-semibold">{post.title}</div>
            <div
              style={{
                display: "-webkit-box",
                WebkitLineClamp: contentMaxLines,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
              dangerouslySetInnerHTML={{ __html: safeHTML }}
            />
          </div>
        </Link>
        <div className="flex shrink-0 flex-col items-end space-y-0.5">
          {post.categories
            .slice(0, expanded ? undefined : categoryMax)
            .map((category) => (
              <div
                key={category.category.id}
                className={cn(
                  "wrap-break-words max-w-35",
                  "rounded-md px-2 py-0.5",
                  "text-xs font-bold",
                  "border border-slate-400 text-slate-500",
                )}
              >
                {category.category.name}
              </div>
            ))}

          {post.categories.length > categoryMax && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-xs text-slate-500"
            >
              {expanded
                ? "− 閉じる"
                : `+${post.categories.length - categoryMax}`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPostSummary;
