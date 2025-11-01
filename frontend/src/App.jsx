import { useState, useEffect } from "react";
import axios from "axios";
import CodeEditor from "./components/CodeEditor";
import ReviewResults from "./components/ReviewResults";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import CommunityFeed from "./components/CommunityFeed";
import { Loader2 } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

function App() {
  const [code, setCode] = useState("");
  const [filename, setFilename] = useState("example.py");
  const [reviewResults, setReviewResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [llmStatus, setLlmStatus] = useState(null);
  const [showCommunity, setShowCommunity] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  useEffect(() => {
    axios
      .get(`${API_BASE}/health`)
      .then((res) => setLlmStatus(res.data))
      .catch(() => {});
  }, []);

  const handleReview = async () => {
    if (!code.trim()) {
      setError("Please enter some code to review");
      return;
    }

    setLoading(true);
    setError(null);
    setReviewResults(null);

    try {
      const response = await axios.post(`${API_BASE}/api/review`, {
        code,
        filename,
      });
      setReviewResults(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Review failed");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      const text = await file.text();
      setCode(text);
      setFilename(file.name);
    }
  };

  const handleGitHubRepo = async (repoUrl) => {
    setLoading(true);
    setError(null);
    setReviewResults(null);

    try {
      const response = await axios.post(`${API_BASE}/api/review/github`, {
        repo_url: repoUrl,
        branch: "main",
      });

      // Combine all code from files into editor
      const allCode = response.data.results
        .map((r) => `# File: ${r.file}\n${r.code}\n\n`)
        .join("\n");

      setCode(allCode);
      setFilename(`${response.data.files_reviewed} files from repo`);

      // Show results for all files
      setReviewResults({
        isMultiFile: true,
        repo_url: response.data.repo_url,
        files_reviewed: response.data.files_reviewed,
        results: response.data.results,
      });
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to review GitHub repo");
    } finally {
      setLoading(false);
    }
  };

  const handleShareToCommunity = async () => {
    if (!reviewResults) return;
    const author = prompt("Enter your name (or leave blank for Anonymous):");

    try {
      await axios.post(`${API_BASE}/api/posts`, {
        code,
        filename,
        review_result: reviewResults,
        author: author || "Anonymous",
      });
      setShareSuccess(true);
      setTimeout(() => setShareSuccess(false), 3000);
    } catch (err) {
      setError("Failed to share code");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header llmStatus={llmStatus} />

      <div className="flex">
        <Sidebar
          filename={filename}
          setFilename={setFilename}
          onFileUpload={handleFileUpload}
          onGitHubRepo={handleGitHubRepo}
        />

        <main className="flex-1 p-6 bg-gradient-to-br from-gray-50 to-blue-50">
          <div className="max-w-5xl mx-auto">
            <div className="mb-5">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Get AI-Powered Code Feedback
              </h2>
              <p className="text-gray-600">
                Paste your code below and let our AI find bugs, security issues,
                and improvements
              </p>
            </div>

            <div className="mb-4">
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <CodeEditor
                  code={code}
                  onChange={setCode}
                  filename={filename}
                  language={filename.split(".").pop() || "python"}
                />
              </div>
            </div>

            <div className="mb-5">
              <button
                onClick={handleReview}
                disabled={loading || !code.trim()}
                className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white rounded-lg font-semibold text-lg disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="animate-spin h-5 w-5" />
                    Analyzing with AI...
                  </span>
                ) : (
                  "🔍 Review Code"
                )}
              </button>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg">
                <p className="text-sm font-medium text-red-900">Error</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            )}

            {reviewResults && (
              <>
                <div className="mb-4 flex gap-2">
                  <button
                    onClick={handleShareToCommunity}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    Share
                  </button>
                  <button
                    onClick={() => setShowCommunity(!showCommunity)}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    {showCommunity ? "Hide" : "View"} Community
                  </button>
                </div>
                {shareSuccess && (
                  <div className="mb-3 p-2 bg-green-50 border-l-4 border-green-500 rounded">
                    <p className="text-sm text-green-800">
                      Shared successfully!
                    </p>
                  </div>
                )}
                <ReviewResults results={reviewResults} />
              </>
            )}

            {showCommunity && <CommunityFeed apiBase={API_BASE} />}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
