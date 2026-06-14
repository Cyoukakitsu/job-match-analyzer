'use client';

import { useState, useTransition } from 'react';
import { Button, Textarea, Input, Tabs, Tab, addToast } from '@heroui/react';
import { analyzeJob } from '@/actions/analyze';
import AnalysisResultCard from '@/components/AnalysisResult';
import type { AnalysisResult } from '@/types';

export default function AnalyzeForm() {
  const [mode, setMode] = useState<'url' | 'text'>('url');
  const [urlValue, setUrlValue] = useState('');
  const [textValue, setTextValue] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [jdText, setJdText] = useState('');
  const [isPending, startTransition] = useTransition();

  function handleAnalyze() {
    const value = mode === 'url' ? urlValue : textValue;
    startTransition(async () => {
      try {
        const res = await analyzeJob({ mode, value });
        setResult(res);
        setJdText(value);
      } catch (e) {
        addToast({ title: '分析に失敗しました', description: String(e), color: 'danger' });
      }
    });
  }

  const canSubmit =
    mode === 'url' ? urlValue.trim().startsWith('http') : textValue.trim().length >= 50;

  return (
    <div className="space-y-6">
      <Tabs
        selectedKey={mode}
        onSelectionChange={(k) => setMode(k as 'url' | 'text')}
      >
        <Tab key="url" title="🔗 URL を貼る">
          <Input
            value={urlValue}
            onValueChange={setUrlValue}
            placeholder="https://recruit.example.co.jp/jobs/12345"
            type="url"
            className="mt-2"
          />
        </Tab>
        <Tab key="text" title="📝 テキストを貼る">
          <Textarea
            value={textValue}
            onValueChange={setTextValue}
            placeholder="求人票のテキストをここに貼り付けてください..."
            minRows={6}
            className="mt-2"
          />
        </Tab>
      </Tabs>

      <Button
        color="primary"
        size="lg"
        className="w-full"
        onPress={handleAnalyze}
        isLoading={isPending}
        isDisabled={!canSubmit}
      >
        🤖 AI でマッチ度を分析
      </Button>

      {isPending && (
        <p className="text-center text-default-400 text-sm animate-pulse">
          AI が分析中です。少々お待ちください...
        </p>
      )}

      {result && !isPending && (
        <AnalysisResultCard
          result={result}
          jdText={jdText}
          jdUrl={mode === 'url' ? urlValue : undefined}
        />
      )}
    </div>
  );
}
