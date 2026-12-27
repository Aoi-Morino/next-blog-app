"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation"; // ◀ 注目
import { cn } from "cn";
import type { Post } from "@/app/_types/Post";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import Image from "next/image";

import DOMPurify from "isomorphic-dompurify";

// 投稿記事の詳細表示 /posts/[id]
const Page: React.FC = () => {
  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [imageSize, setImageSize] = useState<{
    width: number;
    height: number;
  } | null>(null);

  // 動的ルートパラメータから 記事id を取得 （URL:/posts/[id]）
  const { id } = useParams() as { id: string };

  // コンポーネントが読み込まれたときに「1回だけ」実行する処理
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        // microCMS から記事データを取得
        const requestUrl = `/api/posts/${id}`;
        const response = await fetch(requestUrl, {
          method: "GET",
          cache: "no-store",
        });
        if (response.ok) {
          console.log("ウェブAPIからデータを取得しました");
        } else {
          throw new Error("記事の取得に失敗しました");
        }
        const data = await response.json();
        console.log("取得した記事データ:", data);
        console.log("画像URL:", data.coverImageURL);
        setPost(data as Post);
      } catch (e) {
        console.error(
          e instanceof Error ? e.message : "予期せぬエラーが発生しました",
        );
      }
      setIsLoading(false);
    };
    fetchPosts();
  }, [id]);

  // 投稿データの取得中は「Loading...」を表示
  if (isLoading) {
    return (
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  // 投稿データが取得できなかったらエラーメッセージを表示
  if (!post) {
    return <div>指定idの投稿の取得に失敗しました。</div>;
  }

  // HTMLコンテンツのサニタイズ
  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "br", "p"],
  });

  return (
    <main>
      <div className="space-y-2">
        <div className="mb-2 flex items-start justify-between gap-2">
          <h1 className="min-w-0 flex-1 text-2xl font-bold whitespace-nowrap">
            {post.title}
          </h1>
          <div className="flex max-h-20 shrink-0 flex-col items-end gap-1 overflow-y-auto">
            {post.categories.map((category) => (
              <div
                key={category.category.id}
                className={cn(
                  "rounded-md px-2 py-0.5",
                  "text-xs font-bold",
                  "border border-slate-400 text-slate-500",
                )}
              >
                {category.category.name}
              </div>
            ))}
          </div>
        </div>
        <div className="w-full">
          <Image
            src={post.coverImageURL}
            alt="Example Image"
            width={imageSize?.width ?? 1200}
            height={imageSize?.height ?? 800}
            onLoad={(event) => {
              const img = event.currentTarget;
              setImageSize({
                width: img.naturalWidth,
                height: img.naturalHeight,
              });
            }}
            onError={() => {
              setImageSize({
                width: 0,
                height: 0,
              });
            }}
            preload
            className="h-auto max-h-64 w-full rounded-xl object-contain"
          />
        </div>
        <div dangerouslySetInnerHTML={{ __html: safeHTML }} />
      </div>
    </main>
  );
};

export default Page;
