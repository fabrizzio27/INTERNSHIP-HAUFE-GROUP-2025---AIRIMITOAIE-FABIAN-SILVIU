export default function Header({ llmStatus }) {
  const isAvailable = llmStatus?.llm_available;

  return (
    <header className="bg-gradient-to-r from-indigo-600 to-blue-600 shadow-md">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">aiJunior Reviewer</h1>
          <p className="text-sm text-indigo-100">Powered by Llama 3.2</p>
        </div>
        <div
          className={`px-4 py-2 rounded-lg text-sm font-semibold ${
            isAvailable ? "bg-green-500 text-white" : "bg-red-500 text-white"
          }`}
        >
          {isAvailable ? "● Online" : "● Offline"}
        </div>
      </div>
    </header>
  );
}
