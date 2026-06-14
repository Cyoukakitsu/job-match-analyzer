'use client';

import { Card, CardBody, CardHeader, Button, Chip, addToast } from '@heroui/react';
import { useTransition } from 'react';
import { saveAnalysis } from '@/actions/history';
import type { AnalysisResult } from '@/types';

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
  result: AnalysisResult;
  jdText: string;
  jdUrl?: string;
}

export default function AnalysisResultCard({ result, jdText, jdUrl }: Props) {
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    startTransition(async () => {
      try {
        await saveAnalysis(result, jdText, jdUrl);
        addToast({ title: '履歴に保存しました', color: 'success' });
      } catch (e) {
        addToast({ title: '保存に失敗しました', description: String(e), color: 'danger' });
      }
    });
  }

  return (
    <Card
      className="border-l-4"
      style={{ borderLeftColor: BORDER_COLOR[result.priority] ?? '#94a3b8' }}
    >
      <CardHeader className="flex justify-between items-start">
        <div>
          <p className="font-bold text-lg">{result.company_name}</p>
          <p className="text-default-500 text-sm">{result.job_title}</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-extrabold text-primary">
            {result.match_score}<span className="text-sm font-normal">点</span>
          </p>
          <Chip
            color={PRIORITY_COLOR[result.priority] ?? 'default'}
            size="sm"
            variant="flat"
          >
            {PRIORITY_ICON[result.priority]} {result.priority}
          </Chip>
        </div>
      </CardHeader>
      <CardBody className="gap-3">
        <p className="text-sm text-default-700 bg-default-50 p-3 rounded-lg leading-relaxed">
          {result.analysis}
        </p>
        <Button
          color="success"
          variant="bordered"
          size="sm"
          onPress={handleSave}
          isLoading={isPending}
        >
          履歴に保存
        </Button>
      </CardBody>
    </Card>
  );
}
