interface Props {
  message: string;
  onRetry?: () => void;
}

export default function ErrorMessage({ message, onRetry }: Props) {
  return (
    <div className="center">
      <p className="error" style={{ fontWeight: 600 }}>{message}</p>
      <p className="muted">ネットワーク接続を確認してください</p>
      {onRetry && (
        <button className="btn" onClick={onRetry}>
          再読み込み
        </button>
      )}
    </div>
  );
}
