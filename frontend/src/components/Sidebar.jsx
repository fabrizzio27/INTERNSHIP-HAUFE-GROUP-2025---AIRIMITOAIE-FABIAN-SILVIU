import { Upload, Github } from "lucide-react";
import { useState } from "react";

export default function Sidebar({
  filename,
  setFilename,
  onFileUpload,
  onGitHubRepo,
}) {
  const [repoUrl, setRepoUrl] = useState("");
  const [loadingRepo, setLoadingRepo] = useState(false);

  const handleGitHubSubmit = async () => {
    if (!repoUrl.trim()) return;
    setLoadingRepo(true);
    await onGitHubRepo(repoUrl);
    setLoadingRepo(false);
  };

  return (
    <aside className="w-72 bg-white border-r border-gray-200 p-5">
      <div className="space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-3">
            File Settings
          </h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Filename
              </label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                placeholder="example.py"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <label className="block">
              <input type="file" onChange={onFileUpload} className="hidden" />
              <span className="flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium cursor-pointer transition-colors">
                <Upload className="h-4 w-4" />
                Upload File
              </span>
            </label>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">
            GitHub Repository
          </h3>
          <div className="space-y-2">
            <input
              type="text"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/user/repo"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <button
              onClick={handleGitHubSubmit}
              disabled={loadingRepo || !repoUrl.trim()}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg text-sm font-medium transition-colors"
            >
              <Github className="h-4 w-4" />
              {loadingRepo ? "Analyzing..." : "Review Repo"}
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-gray-900 mb-2">
            Supported Languages
          </h3>
          <div className="flex flex-wrap gap-2">
            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
              Python
            </span>
            <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-medium">
              JavaScript
            </span>
            <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-medium">
              Java
            </span>
            <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium">
              C/C++
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
