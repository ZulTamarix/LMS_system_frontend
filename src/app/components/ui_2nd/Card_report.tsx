import { FileText, Download, Calendar, ArrowRight } from "lucide-react";
import { Report_type } from "../../interfaces/report";

interface Props {
  report: Report_type;
  onDownload?: () => void;
}

export default function CardReport({ report, onDownload }: Props) {
  return (
    <div className="p-6 hover:bg-gray-50">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-blue-50 border border-blue-300 rounded-lg flex items-center justify-center">
            <FileText className="w-6 h-6 text-blue-700" />
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-1">
              {report.title}
            </h4>

            <p className="text-sm text-gray-600 mb-2">
              {report.description}
            </p>

            <div className="flex items-center gap-3 text-sm mt-3">
                <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-300 rounded-lg">
                    <Calendar className="w-4 h-4 text-blue-700" />
                    <div>
                        <p className="text-xs text-gray-500">Start Date</p>
                        <p className="font-medium text-gray-800">{report.date_start}</p>
                    </div>
                </div>

                <ArrowRight className="w-4 h-4 text-gray-400" />

                <div className="flex items-center gap-2 px-3 py-2 bg-green-50 border border-green-300 rounded-lg">
                    <Calendar className="w-4 h-4 text-green-700" />
                    <div>
                        <p className="text-xs text-gray-500">End Date</p>
                        <p className="font-medium text-gray-800">{report.date_end}</p>
                    </div>
                </div>
            </div>

          </div>
        </div>

        <button
          onClick={onDownload}
          className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-[#1e3a8a] text-white rounded-lg hover:bg-[#1e293b]"
        >
          <Download className="w-4 h-4" />
          Download
        </button>
      </div>
    </div>
  );
}