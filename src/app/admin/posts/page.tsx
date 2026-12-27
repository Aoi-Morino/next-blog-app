"use client";
import { useState, useEffect } from "react";
import type { Post } from "@/app/_types/Post";
import Link from "next/link";
import AdminPostSummary from "@/app/_components/AdminPostSummary";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

const Page: React.FC = () => {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("この投稿を削除しますか？")) return;

    try {
      const response = await fetch(`/api/admin/posts/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("投稿の削除に失敗しました");
      }

      setPosts((prev) => (prev ? prev.filter((post) => post.id !== id) : prev));
    } catch (e) {
      alert(e instanceof Error ? e.message : "予期せぬエラーが発生しました");
    }
  };

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        // microCMS から記事データを取得
        const requestUrl = `/api/posts`;
        const response = await fetch(requestUrl, {
          method: "GET",
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error("データの取得に失敗しました");
        }
        const data = await response.json();
        setPosts(data as Post[]);
      } catch (e) {
        setFetchError(
          e instanceof Error ? e.message : "予期せぬエラーが発生しました",
        );
      }
    };
    fetchPosts();
  }, []);

  if (fetchError) {
    return <div>{fetchError}</div>;
  }

  if (!posts) {
    return (
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  return (
    <main>
      <div className="mb-2 text-2xl font-bold">投稿記事の管理</div>

      <div className="mb-4 flex justify-end">
        <Link
          href="/admin/categories/new"
          className="rounded-md bg-indigo-500 px-4 py-1 font-bold text-white hover:bg-indigo-600"
        >
          投稿記事を新規作成
        </Link>
      </div>

      <div className="mb-3 text-gray-600">
        編集したい投稿記事を選択してください。
      </div>

      <div className="space-y-6">
        {posts.map((post) => (
          <div key={post.id}>
            <AdminPostSummary post={post} />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleDelete(post.id)}
                className="rounded-md border bg-red-500 px-5 py-1 text-red-50 hover:bg-red-700"
              >
                削除
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
};

export default Page;
