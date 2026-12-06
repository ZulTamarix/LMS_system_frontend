import { ArrowRight, Calendar, FileSpreadsheet, FileText, LucideIcon } from "lucide-react";
import { Report_type } from "../../../interfaces/report";

interface Props {
    loading: boolean;
    report: Report_type;
    date: { start: string, end: string}
    onExcel?: () => void;
    onPDF?: () => void;
}

export function Report_Card({ loading, report, date, onExcel, onPDF }: Props) {
    
    const Icon: LucideIcon = report.icon;

    return (
      <div className="p-6 hover:bg-gray-50">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-yellow-50 border border-yellow-300 rounded-lg flex items-center justify-center">
              <Icon className="w-6 h-6 text-yellow-700" />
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
                          <p className="font-medium text-gray-800">{date.start}</p>
                      </div>
                  </div>

                  <ArrowRight className="w-4 h-4 text-gray-400" />

                  <div className="flex items-center gap-2 px-3 py-2 bg-green-50 border border-green-300 rounded-lg">
                      <Calendar className="w-4 h-4 text-green-700" />
                      <div>
                          <p className="text-xs text-gray-500">End Date</p>
                          <p className="font-medium text-gray-800">{date.end}</p>
                      </div>
                  </div>
              </div>

            </div>
          </div>

            <div className="flex items-center gap-2">
              <button onClick={onExcel} disabled={loading} className={`${loading? 'cursor-not-allowed bg-slate-400' : 'cursor-pointer bg-green-600 hover:bg-green-700'}  flex items-center gap-2 px-4 py-2 text-white rounded-lg`}>
                  <FileSpreadsheet className="w-4 h-4" />
                  Excel
              </button>

              <button onClick={onPDF} disabled={loading} className={`${loading? 'cursor-not-allowed bg-slate-400'     : 'cursor-pointer bg-red-600 hover:bg-gray-100'}    flex items-center gap-2 px-4 py-2 text-white rounded-lg`}>
                  <FileText className="w-4 h-4" />
                  PDF
              </button>
          </div>
        </div>
      </div>
    );
}

