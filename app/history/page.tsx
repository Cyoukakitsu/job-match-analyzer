'use client';

import { useEffect, useState } from 'react';
import { getAnalyses } from '@/actions/history';
import HistoryCard from '@/components/HistoryCard';
import type { Analysis } from '@/types';

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getAnalyses().then((data) => {
      setAnalyses(data);
      setIsLoading(false);
    });
  }, []);

  function handleDeleted(id: string) {
    setAnalyses((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">分析履歴</h1>
        <p className="text-default-500 text-sm mt-1">
          過去に分析した求人票の結果一覧です。
        </p>
      </div>

      {isLoading && (
        <p className="text-default-400 text-center py-8">読み込み中...</p>
      )}

      {!isLoading && analyses.length === 0 && (
        <p className="text-default-400 text-center py-8">
          まだ分析記録がありません。トップページから求人票を分析してみましょう。
        </p>
      )}

      <div className="space-y-3">
        {analyses.map((a) => (
          <HistoryCard key={a.id} analysis={a} onDeleted={handleDeleted} />
        ))}
      </div>
    </div>
  );
}
