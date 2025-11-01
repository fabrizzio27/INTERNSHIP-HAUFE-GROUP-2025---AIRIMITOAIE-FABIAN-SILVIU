import { useState } from "react";
import axios from "axios";

export default function CommunityPost({ post, apiBase }) {
  const [showCode, setShowCode] = useState(false);
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [commentAuthor, setCommentAuthor] = useState("");

  const loadComments = async () => {
    if (showComments) {
      setShowComments(false);
      return;
    }

    try {
      const response = await axios.get(`${apiBase}/api/posts/${post.id}`);
      setComments(response.data.comments);
      setShowComments(true);
    } catch (err) {
      console.error("Failed to load comments", err);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const response = await axios.post(
        `${apiBase}/api/posts/${post.id}/comments`,
        {
          post_id: post.id,
          author: commentAuthor || "Anonymous",
          content: newComment,
        }
      );
      setComments([...comments, response.data.comment]);
      setNewComment("");
      setCommentAuthor("");
    } catch (err) {
      console.error("Failed to add comment", err);
    }
  };

  const summary = post.review_result.summary || {};
  const timestamp = new Date(post.timestamp).toLocaleString();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {post.filename}
          </h3>
          <p className="text-sm text-gray-600">
            by {post.author} • {timestamp}
          </p>
        </div>
        <div className="flex gap-2">
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            Score: {summary.overall_score || "N/A"}
          </span>
          <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium">
            {summary.total_findings || 0} Issues
          </span>
        </div>
      </div>

      {summary.critical > 0 && (
        <div className="mb-3 p-2 bg-red-50 border-l-4 border-red-500 rounded">
          <p className="text-sm text-red-800 font-medium">
            {summary.critical} Critical Issue{summary.critical > 1 ? "s" : ""}{" "}
            Found
          </p>
        </div>
      )}

      <button
        onClick={() => setShowCode(!showCode)}
        className="text-sm text-indigo-600 hover:text-indigo-800 font-medium mb-3"
      >
        {showCode ? "Hide" : "View"} Code
      </button>

      {showCode && (
        <div className="mb-3">
          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm overflow-x-auto">
            <code>{post.code}</code>
          </pre>

          {post.review_result.findings &&
            post.review_result.findings.length > 0 && (
              <div className="mt-3">
                <p className="text-sm font-semibold text-gray-900 mb-2">
                  Issues Found:
                </p>
                <div className="space-y-2">
                  {post.review_result.findings.map((finding, idx) => (
                    <div
                      key={idx}
                      className="bg-red-50 p-2 rounded border-l-4 border-red-500"
                    >
                      <p className="text-sm font-medium text-red-900">
                        {finding.message}
                      </p>
                      {finding.line && (
                        <p className="text-xs text-red-700">
                          Line {finding.line}
                        </p>
                      )}
                      {finding.code_snippet && (
                        <pre className="mt-1 text-xs bg-gray-900 text-gray-100 p-2 rounded overflow-x-auto">
                          <code>{finding.code_snippet}</code>
                        </pre>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
        </div>
      )}

      <div className="border-t pt-3 mt-3">
        <button
          onClick={loadComments}
          className="text-sm text-gray-600 hover:text-gray-800 font-medium"
        >
          {showComments ? "Hide" : "Show"} Comments ({post.comments_count})
        </button>

        {showComments && (
          <div className="mt-4 space-y-3">
            {comments.map((comment) => (
              <div key={comment.id} className="bg-gray-50 p-3 rounded-lg">
                <div className="flex justify-between items-start mb-1">
                  <p className="font-medium text-sm text-gray-900">
                    {comment.author}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(comment.timestamp).toLocaleString()}
                  </p>
                </div>
                <p className="text-sm text-gray-700">{comment.content}</p>
              </div>
            ))}

            <form onSubmit={handleAddComment} className="mt-4">
              <input
                type="text"
                placeholder="Your name (optional)"
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm mb-2"
              />
              <textarea
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm mb-2"
                rows="3"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Post Comment
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
