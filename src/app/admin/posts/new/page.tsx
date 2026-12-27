"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";
import type { Post } from "@/app/_types/Post";
import type { Category } from "@/app/_types/Category";

// 投稿記事の新規作成 (追加) のページ
const Page: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newTitleError, setNewTitleError] = useState("");

  const [newContent, setNewContent] = useState("");
  const [newContentError, setNewContentError] = useState("");

  const [newCoverImageURL, setNewCoverImageURL] = useState("");
  const [newCoverImageURLError, setNewCoverImageURLError] = useState("");

  const router = useRouter();

  // 投稿記事の配列 (State)。取得中と取得失敗時は null、既存カテゴリが0個なら []
  const [posts, setPosts] = useState<Post[] | null>(null);

  // カテゴリ配列 (State)。取得中と取得失敗時は null、既存カテゴリが0個なら []
  const [categories, setCategories] = useState<Category[] | null>(null);

  // ONになっているカテゴリーのIDだけを保持する配列
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);

  // チェックボックスの切り替え処理
  const handleCheckboxChange = (categoryId: string) => {
    setSelectedCategoryIds(
      (prev) =>
        prev.includes(categoryId)
          ? prev.filter((id) => id !== categoryId) // すでに含まれていれば除外（OFFにする）
          : [...prev, categoryId], // 含まれていなければ追加（ONにする）
    );
  };

  // ウェブAPI (/api/categories) からカテゴリの一覧をフェッチする関数の定義
  const fetchCategories = useCallback(async (): Promise<Category[]> => {
    const requestUrl = `/api/categories`;
    const response = await fetch(requestUrl, {
      method: "GET",
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error("カテゴリの取得に失敗しました");
    }
    const data = await response.json();
    return data;
  }, []);

  const fetchPosts = useCallback(async (): Promise<Post[]> => {
    const requestUrl = `/api/posts`;
    const response = await fetch(requestUrl, {
      method: "GET",
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error("投稿記事の取得に失敗しました");
    }
    const data = await response.json();
    return data;
  }, []);

  // コンポーネントがマウントされたとき (初回レンダリングのとき) に1回だけ実行
  useEffect(() => {
    const firstLoad = async () => {
      try {
        const [categoriesData, postsData] = await Promise.all([
          fetchCategories(),
          fetchPosts(),
        ]);
        setCategories(categoriesData);
        setPosts(postsData);
      } catch (e) {
        setFetchErrorMsg(
          e instanceof Error ? e.message : "予期せぬエラーが発生しました",
        );
      } finally {
        setIsLoading(false);
      }
    };
    firstLoad();
  }, [fetchPosts, fetchCategories]);

  // タイトルのバリデーション
  const isValidTitle = (newTitle: string): string => {
    if (newTitle.trim().length < 2 || newTitle.trim().length > 16) {
      return "2文字以上16文字以内で入力してください。";
    }
    if (posts && posts.some((p) => p.title === newTitle.trim())) {
      return "同じ名前の記事が既に存在します。";
    }
    return "";
  };

  // 本文のバリデーション
  const isValidContent = (newContent: string): string => {
    if (newContent.trim().length <= 0) {
      return "本文が記入されていません。";
    }
    return "";
  };

  // カバー画像URLのバリデーション
  const isValidCoverImageURL = (newCoverImageURL: string): string => {
    try {
      const url = new URL(newCoverImageURL);
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        return "URLはhttpまたはhttpsで始まる必要があります。";
      }
      return "";
    } catch {
      return "正しいURLを入力してください。";
    }
  };

  // テキストボックスの値が変更されたときにコールされる関数
  const updateTextbox = (
    setTextboxError: React.Dispatch<React.SetStateAction<string>>,
    setTextbox: React.Dispatch<React.SetStateAction<string>>,
    isValidFunc: (value: string) => string,
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setTextboxError(isValidFunc(e.target.value));
    setTextbox(e.target.value);
  };

  // フォームのボタン (type="submit") がクリックされたときにコールされる関数
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // これを実行しないと意図せずページがリロードされるので注意
    setIsSubmitting(true);

    // ウェブAPI (/api/admin/posts) にPOSTリクエストを送信する処理
    try {
      const requestUrl = "/api/admin/posts";
      const res = await fetch(requestUrl, {
        method: "POST",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: newTitle,
          content: newContent,
          coverImageURL: newCoverImageURL,
          categoryIds: selectedCategoryIds,
        }),
      });

      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`); // -> catch節に移動
      }

      const postResponse = await res.json();
      router.push(`/posts/${postResponse.id}`); // 投稿記事の詳細ページに移動
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `記事のPOSTリクエストに失敗しました\n${error.message}`
          : `予期せぬエラーが発生しました\n${error}`;
      console.error(errorMsg);
      window.alert(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 記事をウェブAPIから取得中の画面
  if (isLoading) {
    return (
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  // ウェブAPIから取得することに失敗したときの画面
  if (!posts || !categories) {
    return <div className="text-red-500">{fetchErrorMsg}</div>;
  }

  // 投稿記事とカテゴリの取得完了後の画面
  return (
    <main>
      <div className="mb-4 text-2xl font-bold">投稿記事の新規作成</div>

      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="flex items-center rounded-lg bg-white px-8 py-4 shadow-lg">
            <FontAwesomeIcon
              icon={faSpinner}
              className="mr-2 animate-spin text-gray-500"
            />
            <div className="flex items-center text-gray-500">処理中...</div>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className={cn("mb-4 space-y-4", isSubmitting && "opacity-50")}
      >
        {/* タイトルの入力欄 */}
        <div className="space-y-1">
          <label htmlFor="title" className="block font-bold">
            タイトル
          </label>
          <input
            type="text"
            id="title"
            name="title"
            className="w-full rounded-md border-2 px-2 py-1"
            placeholder="タイトルを記入してください"
            value={newTitle}
            onChange={updateTextbox.bind(
              null,
              setNewTitleError,
              setNewTitle,
              isValidTitle,
            )}
            autoComplete="off"
            required
          />
          {newTitleError && (
            <div className="flex items-center space-x-1 text-sm font-bold text-red-500">
              <FontAwesomeIcon
                icon={faTriangleExclamation}
                className="mr-0.5"
              />
              <div>{newTitleError}</div>
            </div>
          )}
        </div>

        {/* 本文の入力欄 */}
        <div className="space-y-1">
          <label htmlFor="content" className="block font-bold">
            本文
          </label>
          <textarea
            id="content"
            name="content"
            className="w-full rounded-md border-2 px-2 py-1"
            placeholder="本文を記入してください"
            value={newContent}
            onChange={updateTextbox.bind(
              null,
              setNewContentError,
              setNewContent,
              isValidContent,
            )}
            rows={5}
            autoComplete="off"
            required
          />
          {newContentError && (
            <div className="flex items-center space-x-1 text-sm font-bold text-red-500">
              <FontAwesomeIcon
                icon={faTriangleExclamation}
                className="mr-0.5"
              />
              <div>{newContentError}</div>
            </div>
          )}
        </div>

        {/* カバーイメージ (URL)の入力欄 */}
        <div className="space-y-1">
          <label htmlFor="coverImageURL" className="block font-bold">
            カバーイメージ (URL)
          </label>
          <input
            type="text"
            id="coverImageURL"
            name="coverImageURL"
            className="w-full rounded-md border-2 px-2 py-1"
            placeholder="カバーイメージのURLを記入してください"
            value={newCoverImageURL}
            onChange={updateTextbox.bind(
              null,
              setNewCoverImageURLError,
              setNewCoverImageURL,
              isValidCoverImageURL,
            )}
            autoComplete="off"
            required
          />
          {newCoverImageURLError && (
            <div className="flex items-center space-x-1 text-sm font-bold text-red-500">
              <FontAwesomeIcon
                icon={faTriangleExclamation}
                className="mr-0.5"
              />
              <div>{newCoverImageURLError}</div>
            </div>
          )}
        </div>

        {/* タグの選択欄 */}
        <div className="space-y-1">
          {categories.length === 0 ? (
            <div className="text-gray-500">
              （カテゴリは1個も作成されていません）
            </div>
          ) : (
            <div>
              <label htmlFor="tags" className="block font-bold">
                タグ
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <label key={category.id}>
                    <input
                      type="checkbox"
                      name="tags"
                      checked={selectedCategoryIds.includes(category.id)}
                      onChange={() => handleCheckboxChange(category.id)}

                      className={cn(
                        "rounded-md px-2 py-0.5",
                        "border border-slate-400 text-slate-500",
                      )}
                    />
                    {category.name}
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className={cn(
              "rounded-md px-5 py-1 font-bold",
              "bg-indigo-500 text-white hover:bg-indigo-600",
              "disabled:cursor-not-allowed disabled:opacity-50",
            )}
            disabled={
              isSubmitting ||
              newTitleError !== "" ||
              newTitle === "" ||
              newContentError !== "" ||
              newContent === "" ||
              newCoverImageURLError !== "" ||
              newCoverImageURL === ""
            }
          >
            記事を投稿
          </button>
        </div>
      </form>
    </main>
  );
};

export default Page;
