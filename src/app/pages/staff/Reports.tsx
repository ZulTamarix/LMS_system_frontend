import { Users, Wallet, BookOpen } from "lucide-react";
import PageHeader from "../../components/ui_2nd/PageHeader";
import { Report_type } from "../../interfaces/report";
import { useCallback, useState } from "react";

import api from "../../api/axios";
import { Report_DateRange } from "../../components/ui_2nd/Report/Report_DateRange";
import { Report_Card } from "../../components/ui_2nd/Report/Report_Card";

export default function Reports() {
  
  const reports: Report_type[] = [
    {
      id: 1,
      title: "Enrollment Report",
      description: "View learner enrollment records, course progress, and completion status.",
      type: 'enrollment',
      icon: Users,
    },
    {
      id: 2,
      title: "Revenue Report",
      description: "Track payment transactions, total revenue, and payment status.",
      type: 'revenue',
      icon: Wallet,
    },
    {
      id: 3,
      title: "Course Report",
      description: "Analyze course performance, total enrollments, and learner completion rates.",
      type: 'course',
      icon: BookOpen,
    },
  ];

  // #region 1) --> useState
    // spinner
    const [spinner, setSpinner] = useState(false)
    // change date
    const [date, setDate] = useState({
        start: new Date(new Date().setDate(new Date().getDate() - 7)).toLocaleDateString('en-CA'), // today
        end: new Date().toLocaleDateString('en-CA') // 7 day before
    });

  //#endregion


  // #region 3) --> method
    const handleExcel = (data: Report_type) => {
      console.log('type = ',data.type)
      fetchData_report(date, data)
    }
    const handlePdf = (data: Report_type) => {
      console.log('type = ',data.type)
      fetchData_report(date, data)
    }
  // #endregion
  

  // #region 4) --> database
        const fetchData_report = useCallback((date: any, data: Report_type) => {
            
            // loading
            setSpinner(true)

            api.get(`/report`, {
                params: {
                    switch: 'staff',
                    feature: data.type,
                    start: date.start,
                    end: date.end
                }
            })
            .then((response) => {
                console.log('report = ',response.data.data)
            })
            .catch((error) => {
                console.error('Error fetching data:', error.data);
            })
            .finally(() => {
                setSpinner(false)
            })
        }, [])

    //#endregion


  return (
    <div className="space-y-6">
      
      <div className="flex items-center justify-between">
          {/* Page header */}
          <div className="-mb-6">
              <PageHeader title="Reports" description="Generate and download data reports"/>
          </div>

          {/* Date */}
          <div className="flex items-center gap-2">
            <Report_DateRange date={date} setDate={setDate}/>
          </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-400">
        <div className="p-6 border-b border-gray-400">
          <h3 className="text-lg font-semibold text-gray-900">Available Reports</h3>
        </div>
        <div className="divide-y divide-gray-300">
          {reports.map((report) => (
            <Report_Card
              loading={spinner}
              key={report.id}
              report={report}
              date={date}
              onExcel={() => handleExcel(report)}
              onPDF={() => handlePdf(report)}
            />
          ))}
        </div>
      </div>


    </div>
  );
}