import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Lightbulb,
  XCircle,
} from "lucide-react";

export default function ReviewResults({ results }) {
  const [expandedFindings, setExpandedFindings] = useState(new Set());

  const isMultiFile = results.isMultiFile || false;

  const toggleFinding = (id) => {
    const newExpanded = new Set(expandedFindings);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedFindings(newExpanded);
  };

  const getSeverityIcon = (severity) => {
    switch (severity?.toLowerCase()) {
      case "critical":
        return <XCircle className="h-5 w-5 text-red-600" />;
      case "high":
        return <AlertCircle className="h-5 w-5 text-orange-600" />;
      case "medium":
        return <Info className="h-5 w-5 text-yellow-600" />;
      case "low":
        return <CheckCircle2 className="h-5 w-5 text-blue-600" />;
      default:
        return <Info className="h-5 w-5 text-gray-600" />;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case "critical":
        return "bg-red-50 border-red-200";
      case "high":
        return "bg-orange-50 border-orange-200";
      case "medium":
        return "bg-yellow-50 border-yellow-200";
      case "low":
        return "bg-blue-50 border-blue-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  // Handle multi-file GitHub reviews
  if (isMultiFile) {
    // Calculate total summary
    let totalCritical = 0,
      totalHigh = 0,
      totalMedium = 0,
      totalLow = 0,
      totalFindings = 0;
    results.results.forEach((fileResult) => {
      const s = fileResult.review.summary || {};
      totalCritical += s.critical || 0;
      totalHigh += s.high || 0;
      totalMedium += s.medium || 0;
      totalLow += s.low || 0;
      totalFindings += s.total_findings || 0;
    });
    const avgScore =
      results.results.length > 0
        ? Math.round(
            results.results.reduce(
              (sum, r) => sum + (r.review.summary?.overall_score || 0),
              0
            ) / results.results.length
          )
        : 0;

    return (
      <div className="space-y-6">
        {/* Repository Summary */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Repository Summary
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            {results.repo_url} • {results.files_reviewed} files analyzed
          </p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-3xl font-bold text-gray-900">
                {totalFindings}
              </div>
              <div className="text-sm text-gray-600">Total Issues</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-3xl font-bold text-red-600">
                {totalCritical}
              </div>
              <div className="text-sm text-red-600">Critical</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-3xl font-bold text-orange-600">
                {totalHigh}
              </div>
              <div className="text-sm text-orange-600">High</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-3xl font-bold text-yellow-600">
                {totalMedium}
              </div>
              <div className="text-sm text-yellow-600">Medium</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-3xl font-bold text-green-600">
                {avgScore}
              </div>
              <div className="text-sm text-green-600">Avg Score</div>
            </div>
          </div>
        </div>

        {/* Individual Files */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Files Reviewed
          </h2>

          <div className="space-y-4">
            {results.results.map((fileResult, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">
                  {fileResult.file}
                </h3>
                <div className="text-sm">
                  <span className="text-gray-600">Issues: </span>
                  <span className="font-medium text-red-600">
                    {fileResult.review.summary?.critical || 0} critical,{" "}
                  </span>
                  <span className="font-medium text-orange-600">
                    {fileResult.review.summary?.high || 0} high,{" "}
                  </span>
                  <span className="font-medium text-yellow-600">
                    {fileResult.review.summary?.medium || 0} medium
                  </span>
                </div>
                {fileResult.review.findings &&
                  fileResult.review.findings.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {fileResult.review.findings.map((finding, fidx) => (
                        <div
                          key={fidx}
                          className="text-sm bg-red-50 p-2 rounded border-l-4 border-red-500"
                        >
                          <p className="font-medium text-red-900">
                            {finding.message}
                          </p>
                          {finding.code_snippet && (
                            <pre className="mt-1 text-xs bg-gray-900 text-gray-100 p-2 rounded overflow-x-auto">
                              <code>{finding.code_snippet}</code>
                            </pre>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const findings = results.findings || [];
  const summary = results.summary || {};
  const suggestions = results.suggestions || [];
  const documentationNeeds = results.documentation_needs || [];

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Review Summary</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-3xl font-bold text-gray-900">
              {summary.total_findings || 0}
            </div>
            <div className="text-sm text-gray-600">Total Findings</div>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <div className="text-3xl font-bold text-red-600">
              {summary.critical || 0}
            </div>
            <div className="text-sm text-red-600">Critical</div>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="text-3xl font-bold text-orange-600">
              {summary.high || 0}
            </div>
            <div className="text-sm text-orange-600">High</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-3xl font-bold text-green-600">
              {summary.overall_score || "N/A"}
            </div>
            <div className="text-sm text-green-600">Score</div>
          </div>
        </div>
      </div>

      {/* Findings */}
      {findings.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Findings</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {findings.map((finding) => (
              <div
                key={finding.id}
                className={`p-4 ${getSeverityColor(
                  finding.severity
                )} border-l-4 ${
                  finding.severity === "critical"
                    ? "border-red-500"
                    : finding.severity === "high"
                    ? "border-orange-500"
                    : finding.severity === "medium"
                    ? "border-yellow-500"
                    : "border-blue-500"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    {getSeverityIcon(finding.severity)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-900">
                          {finding.message}
                        </span>
                        {finding.line && (
                          <span className="text-xs text-gray-500">
                            Line {finding.line}
                            {finding.column && `, Col ${finding.column}`}
                          </span>
                        )}
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            finding.severity === "critical"
                              ? "bg-red-100 text-red-700"
                              : finding.severity === "high"
                              ? "bg-orange-100 text-orange-700"
                              : finding.severity === "medium"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {finding.severity}
                        </span>
                        {finding.category && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                            {finding.category}
                          </span>
                        )}
                      </div>

                      {expandedFindings.has(finding.id) && (
                        <div className="mt-3 space-y-2 text-sm text-gray-700">
                          {finding.code_snippet && (
                            <div>
                              <strong>Problematic Code:</strong>
                              <pre className="mt-1 text-xs bg-gray-900 text-gray-100 p-2 rounded overflow-x-auto">
                                <code>{finding.code_snippet}</code>
                              </pre>
                            </div>
                          )}
                          {finding.details && (
                            <div>
                              <strong>Details:</strong> {finding.details}
                            </div>
                          )}
                          {finding.recommendation && (
                            <div>
                              <strong>Recommendation:</strong>{" "}
                              {finding.recommendation}
                            </div>
                          )}
                          {finding.effort && (
                            <div>
                              <strong>Estimated Effort:</strong>{" "}
                              {finding.effort}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => toggleFinding(finding.id)}
                    className="text-gray-500 hover:text-gray-700 ml-2"
                  >
                    {expandedFindings.has(finding.id) ? "▼" : "▶"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-4 border-b border-gray-200 flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-500" />
            <h2 className="text-xl font-bold text-gray-900">Suggestions</h2>
          </div>
          <div className="p-4 space-y-4">
            {suggestions.map((suggestion, idx) => (
              <div
                key={idx}
                className="p-4 bg-yellow-50 rounded-lg border border-yellow-200"
              >
                <h3 className="font-semibold text-gray-900 mb-1">
                  {suggestion.title}
                </h3>
                <p className="text-sm text-gray-700 mb-2">
                  {suggestion.description}
                </p>
                {suggestion.applies_to && (
                  <p className="text-xs text-gray-600">
                    Applies to: {suggestion.applies_to}
                  </p>
                )}
                {suggestion.estimated_effort && (
                  <p className="text-xs text-gray-600">
                    Effort: {suggestion.estimated_effort}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Documentation Needs */}
      {documentationNeeds.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">
              Documentation Suggestions
            </h2>
          </div>
          <div className="p-4 space-y-3">
            {documentationNeeds.map((doc, idx) => (
              <div
                key={idx}
                className="p-3 bg-blue-50 rounded-lg border border-blue-200"
              >
                <h3 className="font-medium text-gray-900 mb-1">
                  {doc.section}
                </h3>
                <p className="text-sm text-gray-700 mb-1">{doc.reason}</p>
                <p className="text-xs text-gray-600">{doc.suggestion}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
