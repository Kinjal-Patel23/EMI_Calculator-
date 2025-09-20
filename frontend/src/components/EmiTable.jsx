import axios from "axios";
import { useEffect, useState } from "react";

export default function EmiTable() {
  const [loans, setLoans] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Loans
  const fetchLoans = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/loantable");
      setLoans(res.data);

      const schedulesData = await Promise.all(
        res.data.map(async (loan) => {
          const resp = await axios.get(
            `http://localhost:5000/emi-schedule/${loan.id}`
          );
          return { id: loan.id, schedule: resp.data.schedule };
        })
      );

      setSchedules(schedulesData);
    } catch (err) {
      console.error("Error fetching loans:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  // Delete Loan
  const deleteLoan = async (id) => {
    if (window.confirm("Are you sure you want to delete this loan?")) {
      try {
        await axios.delete(`http://localhost:5000/loan/${id}`);
        fetchLoans();
      } catch (err) {
        console.error("Error deleting loan:", err);
      }
    }
  };

  const downloadPDF = (id) => {
    window.open(`http://localhost:5000/download-pdf/${id}`, "_blank");
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading EMI schedules...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            EMI Schedules
          </h2>
          <p className="text-gray-600">
            Manage your loan schedules and download reports
          </p>
        </div>

        {loans.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No loans found
            </h3>
            <p className="text-gray-600">
              Create your first loan to see EMI schedules here.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {loans.map((loan) => {
              const scheduleItem = schedules.find((s) => s.id === loan.id);
              return (
                <div
                  key={loan.id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden"
                >
                  {/* Loan Summary Header */}
                  <div className="bg-gradient-to-r from-blue-50 to-green-50 px-8 py-6 border-b">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap gap-8">
                        <div className="text-center">
                          <p className="text-sm text-gray-600 mb-1">
                            Principal Amount
                          </p>
                          <p className="text-xl font-bold text-gray-900">
                            {formatCurrency(loan.principal)}
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-gray-600 mb-1">
                            Interest Rate
                          </p>
                          <p className="text-xl font-bold text-green-600">
                            {loan.interest_rate}%
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-gray-600 mb-1">Tenure</p>
                          <p className="text-xl font-bold text-blue-600">
                            {loan.emi_months} months
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => downloadPDF(loan.id)}
                          className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                          Download PDF
                        </button>
                        <button
                          onClick={() => deleteLoan(loan.id)}
                          className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* EMI Schedule Table */}
                  {scheduleItem && (
                    <div className="p-8">
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b-2 border-gray-200">
                              <th className="text-left py-4 px-4 font-semibold text-gray-900">
                                Sr. No.
                              </th>
                              <th className="text-left py-4 px-4 font-semibold text-gray-900">
                                Date
                              </th>
                              <th className="text-left py-4 px-4 font-semibold text-gray-900">
                                EMI Amount
                              </th>
                              <th className="text-left py-4 px-4 font-semibold text-gray-900">
                                Balance Amount
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {scheduleItem.schedule.map((row, index) => (
                              <tr
                                key={row.srNo}
                                className={`border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150 ${
                                  index % 2 === 0 ? "bg-white" : "bg-gray-50"
                                }`}
                              >
                                <td className="py-4 px-4 text-gray-900 font-medium">
                                  {row.srNo}
                                </td>
                                <td className="py-4 px-4 text-gray-700">
                                  {row.date}
                                </td>
                                <td className="py-4 px-4 text-green-600 font-semibold">
                                  {formatCurrency(row.emi)}
                                </td>
                                <td className="py-4 px-4 text-blue-600 font-semibold">
                                  {formatCurrency(row.balance)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
