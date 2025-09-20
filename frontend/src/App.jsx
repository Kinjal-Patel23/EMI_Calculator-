import { useState } from "react";
import LoanForm from "./components/LoanForm";
import EmiTable from "./components/EmiTable";

function App() {
  const [loanId, setLoanId] = useState(null);
  const goBackToForm = () => setLoanId(null);

  return (
    <div className="min-h-screen bg-gray-50">
      {!loanId ? (
        <LoanForm onSchedule={(id) => setLoanId(id)} />
      ) : (
        <>
          <EmiTable loanId={loanId} />
          <div className="fixed bottom-8 right-8">
            <button
              onClick={goBackToForm}
              className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-8 py-4 rounded-full font-semibold hover:from-purple-600 hover:to-purple-700 transition-all duration-200 shadow-2xl hover:shadow-3xl flex items-center gap-3"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
              Add New Loan
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
