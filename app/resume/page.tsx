import { getResume } from '@/actions/resume';
import ResumeForm from '@/components/ResumeForm';

export default async function ResumePage() {
  const resume = await getResume();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">私の履歴書</h1>
        <p className="text-default-500 text-sm mt-1">
          AI 分析時に使用する履歴書を登録してください。一度だけ設定すれば OK です。
        </p>
      </div>
      <ResumeForm
        initialContent={resume?.content ?? ''}
        updatedAt={resume?.updated_at ?? null}
      />
    </div>
  );
}
