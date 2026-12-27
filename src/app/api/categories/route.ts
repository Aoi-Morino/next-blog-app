import { prisma } from "@/lib/prisma";
import { NextResponse, NextRequest } from "next/server";
import type { Category } from "@/generated/prisma/client"; // ◀ 型をインポート

// [GET] /api/categories カテゴリ一覧の取得
export const GET = async (req: NextRequest) => {
  try {
    // ▼ 型を明示している
    const categories: Category[] = await prisma.category.findMany({
      orderBy: {
        createdAt: "desc", // 降順 (新しい順)
      },
    });

    // const categories: Category[] = await prisma.category.findMany({
    //   select: {
    //     id: true,
    //     name: true,
    //     posts: {
    //       select: {
    //         post: {
    //           select: {
    //             id: true,
    //             title: true,
    //           },
    //         },
    //       },
    //     },
    //   },
    //   orderBy: {
    //     createdAt: "desc",
    //   },
    // });

    return NextResponse.json(categories, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "カテゴリの取得に失敗しました" },
      { status: 500 }, // 500: Internal Server Error
    );
  }
};
