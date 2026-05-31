export type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export default function ChatWindow({ messages }: { messages: ChatMessage[] }) {
  if (messages.length === 0) return null;

  return (
    <div className="space-y-4">
      {messages.map((message, index) => (
        <div
          key={`${message.role}-${index}`}
          className={`rounded-2xl border p-4 whitespace-pre-wrap leading-relaxed ${
            message.role === 'user'
              ? 'border-amber-300/20 bg-amber-300/10 text-amber-50'
              : 'border-white/10 bg-white/5 text-slate-100'
          }`}
        >
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-slate-400">
            {message.role === 'user' ? 'You' : 'Mystic Maths'}
          </p>
          {message.content}
        </div>
      ))}
    </div>
  );
}
