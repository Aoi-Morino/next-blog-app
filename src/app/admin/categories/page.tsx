"use client";
import { useState, useEffect } from "react";
import type { Category } from "@/app/_types/Category";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

const Page: React.FC = () => {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("このカテゴリを削除しますか？")) return;

    try {
      const response = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("カテゴリの削除に失敗しました");
      }

      setCategories((prev) =>
        prev ? prev.filter((category) => category.id !== id) : prev,
      );
    } catch (e) {
      alert(e instanceof Error ? e.message : "予期せぬエラーが発生しました");
    }
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const requestUrl = "/api/categories";
        const response = await fetch(requestUrl, {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("カテゴリの取得に失敗しました");
        }

        const data = await response.json();
        setCategories(data as Category[]);
      } catch (e) {
        setFetchError(
          e instanceof Error ? e.message : "予期せぬエラーが発生しました",
        );
      }
    };

    fetchCategories();
  }, []);

  if (fetchError) {
    return <div className="text-red-500">{fetchError}</div>;
  }

  if (!categories) {
    return (
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  return (
    <main>
      <div className="mb-4 text-2xl font-bold">カテゴリの管理</div>

      <div className="mb-4 flex justify-end">
        <Link
          href="/admin/categories/new"
          className="rounded-md bg-indigo-500 px-4 py-1 font-bold text-white hover:bg-indigo-600"
        >
          カテゴリを新規作成
        </Link>
      </div>

      <div className="mb-3 text-gray-600">
        編集したいカテゴリを選択してください。
      </div>

      {categories.length === 0 ? (
        <div className="text-gray-500">
          （カテゴリは1個も作成されていません）
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex items-center overflow-hidden rounded-md border border-slate-400"
            >
              <Link
                href={`/admin/categories/${category.id}`}
                className="px-3 py-1 text-slate-600 hover:bg-slate-100"
              >
                {category.name}
              </Link>

              <button
                type="button"
                onClick={() => handleDelete(category.id)}
                className="border-l border-slate-400 bg-red-500 px-3 py-1 text-red-50 hover:bg-red-700"
              >
                削除
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default Page;
