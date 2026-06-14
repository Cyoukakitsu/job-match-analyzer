'use client';

import { useState, useTransition } from 'react';
import { Button, Textarea, Card, CardBody, Divider, addToast } from '@heroui/react';
import { saveResumeText, saveResumePdf } from '@/actions/resume';

interface Props {
  initialContent: string;
  updatedAt: string | null;
}

export default function ResumeForm({ initialContent, updatedAt }: Props) {
  const [text, setText] = useState(initialContent);
  const [isPending, startTransition] = useTransition();

  function handleSaveText() {
    startTransition(async () => {
      try {
        await saveResumeText(text);
        addToast({ title: '保存しました', color: 'success' });
      } catch (e) {
        addToast({ title: '保存に失敗しました', description: String(e), color: 'danger' });
      }
    });
  }

  function handleUploadPdf(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    startTransition(async () => {
      try {
        await saveResumePdf(formData);
        addToast({ title: 'PDF をアップロードしました', color: 'success' });
      } catch (err) {
        addToast({ title: 'アップロードに失敗しました', description: String(err), color: 'danger' });
      }
    });
  }

  return (
    <Card>
      <CardBody className="gap-4">
        {updatedAt && (
          <p className="text-sm text-default-400">
            最終更新: {new Date(updatedAt).toLocaleString('ja-JP')}
          </p>
        )}

        <div>
          <p className="text-sm font-medium mb-2">PDF をアップロード</p>
          <input
            type="file"
            accept=".pdf"
            onChange={handleUploadPdf}
            disabled={isPending}
            className="block w-full text-sm text-default-500"
          />
        </div>

        <Divider />
        <p className="text-sm text-default-400 text-center">または</p>
        <Divider />

        <div>
          <p className="text-sm font-medium mb-2">テキストで貼り付け</p>
          <Textarea
            value={text}
            onValueChange={setText}
            placeholder="履歴書・職務経歴書の内容をここに貼り付けてください..."
            minRows={10}
            isDisabled={isPending}
          />
        </div>

        <Button
          color="primary"
          onPress={handleSaveText}
          isLoading={isPending}
          isDisabled={!text.trim()}
        >
          テキストを保存
        </Button>
      </CardBody>
    </Card>
  );
}
