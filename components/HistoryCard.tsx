'use client';

import { Card, CardBody, Chip, Button, addToast } from '@heroui/react';
import { useTransition } from 'react';
import { deleteAnalysis } from '@/actions/history';
import type { Analysis } from '@/types';

const PRIORITY_COLOR = {
  首选: 'success',
  次选: 'warning',
  备选: 'secondary',
  试试: 'default',
} as const;

const PRIORITY_ICON = { 首选: '⭐', 次选: '🥈', 备选: '🔖', 试试: '🎯' } as const;

const BORDER_COLOR: Record<string, string> = {
  首选: '#22c55e',
  次选: '#f59e0b',
  备选: '#a78bfa',
  试试: '#94a3b8',
};

interface Props {
  analysis: Analysis;
  onDeleted: (id: string) => void;
}

export default function HistoryCard({ analysis, onDeleted }: Props) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!confirm(`「${analysis.company_name}」の記録を削除しますか？`)) return;
    startTransition(async () => {
      try {
        await deleteAnalysis(analysis.id);
        onDeleted(analysis.id);
        addToast({ title: '削除しました', color: 'default' });
      } catch (e) {
        addToast({ title: '削除に失敗しました', description: String(e), color: 'danger' });
      }
    });
  }

  return (
    <Card
      className="border-l-4"
      style={{ borderLeftColor: BORDER_COLOR[analysis.priority] ?? '#94a3b8' }}
    >
      <CardBody className="flex flex-row items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="font-semibold truncate">{analysis.company_name}</p>
          <p className="text-sm text-default-500 truncate">{analysis.job_title}</p>
          <p className="text-xs text-default-400 mt-1 line-clamp-2">{analysis.ai_analysis}</p>
        </div>
        <div className="text-right shrink-0 space-y-1">
          <p className="text-2xl font-bold text-primary">
            {analysis.match_score}<span className="text-xs font-normal">点</span>
          </p>
          <Chip
            color={PRIORITY_COLOR[analysis.priority] ?? 'default'}
            size="sm"
            variant="flat"
          >
            {PRIORITY_ICON[analysis.priority]} {analysis.priority}
          </Chip>
          <p className="text-xs text-default-400">
            {new Date(analysis.created_at).toLocaleDateString('ja-JP')}
          </p>
          <Button
            size="sm"
            variant="light"
            color="danger"
            onPress={handleDelete}
            isLoading={isPending}
          >
            削除
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}
