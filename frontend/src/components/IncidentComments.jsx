
import { useState } from "react";
import { Send } from "lucide-react";

export default function IncidentComments({
  comments = [],
  onAddComment,
}) {
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const value = comment.trim();

    if (!value) return;

    setSubmitting(true);

    try {
      await onAddComment(value);
      setComment("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="max-h-56 space-y-3 overflow-y-auto">
        {comments.length === 0 ? (
          <p className="text-sm text-slate-500">
            No comments yet.
          </p>
        ) : (
          comments.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-slate-800 bg-slate-900 p-3"
            >
              <p className="text-sm text-white">
                {item.comment}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                User ID: {item.user_id}
                {" · "}
                {item.created_at
                  ? new Date(item.created_at).toLocaleString()
                  : ""}
              </p>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="Write an incident comment..."
          className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-sky-500"
        />

        <button
          type="submit"
          disabled={submitting || !comment.trim()}
          className="rounded-lg bg-sky-600 px-4 text-white hover:bg-sky-500 disabled:opacity-50"
        >
          <Send size={17} />
        </button>
      </form>
    </div>
  );
}
