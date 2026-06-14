import AnalyzeForm from '@/components/AnalyzeForm';

export default function HomePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">求人票を分析する</h1>
        <p className="text-default-500 text-sm mt-1">
          URL またはテキストを貼り付けると、AI が履歴書とのマッチ度を評価します。
        </p>
      </div>
      <AnalyzeForm />
    </div>
  );
}
