import { Download, FileText, TrendingUp, Calendar } from "lucide-react";
import PageHeader from "../../components/ui_2nd/PageHeader";
import CardReport from "../../components/ui_2nd/Card_report";
import { Report_type } from "../../interfaces/report";

export default function Reports() {
 
  const reports: Report_type[] = [
    {
      id: 1,
      title: "Monthly Training Report",
      description: "Complete overview of training activities",
      date_start: "2024-02-01",
      date_end: "2024-02-29",
    },
    {
      id: 2,
      title: "Certification Expiry Report",
      description: "List of expiring certifications",
      date_start: "2024-02-01",
      date_end: "2024-02-15",
    },
    {
      id: 3,
      title: "Employee Progress Report",
      description: "Individual employee training progress",
      date_start: "2024-02-01",
      date_end: "2024-02-10",
    },
    {
      id: 4,
      title: "Compliance Audit Report",
      description: "Regulatory compliance status",
      date_start: "2024-02-01",
      date_end: "2024-02-20",
    },
  ];

  return (
    <div className="space-y-6">
      
      <div className="flex items-center justify-between">
          {/* Page header */}
          <div className="-mb-6">
              <PageHeader title="Reports" description="Generate and download training reports"/>
          </div>
      </div>

      {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-[#1e3a8a]" />
            </div>
            <span className="text-sm text-gray-600">Total Reports</span>
          </div>
          <p className="text-3xl font-semibold text-gray-900">48</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-600">This Month</span>
          </div>
          <p className="text-3xl font-semibold text-gray-900">12</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Download className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-600">Downloads</span>
          </div>
          <p className="text-3xl font-semibold text-gray-900">156</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-orange-600" />
            </div>
            <span className="text-sm text-gray-600">Scheduled</span>
          </div>
          <p className="text-3xl font-semibold text-gray-900">8</p>
        </div>
      </div> */}

      <div className="bg-white rounded-xl border border-gray-400">
        <div className="p-6 border-b border-gray-400">
          <h3 className="text-lg font-semibold text-gray-900">Available Reports</h3>
        </div>
        <div className="divide-y divide-gray-300">
          {reports.map((report) => (
            <CardReport
              key={report.id}
              report={report}
              // onDownload={() => handleDownload(report)}
            />
          ))}
        </div>
      </div>


    </div>
  );
}