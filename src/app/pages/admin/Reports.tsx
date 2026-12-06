import { Users, Wallet, BookOpen } from "lucide-react";
import PageHeader from "../../components/ui_2nd/PageHeader";
import { Report_type } from "../../interfaces/report";
import { useCallback, useState } from "react";

import api from "../../api/axios";
import { Report_DateRange } from "../../components/ui_2nd/Report/Report_DateRange";
import { Report_Card } from "../../components/ui_2nd/Report/Report_Card";
import Form from "../../components/ui_2nd/Form";
import { generateExcel } from "../../components/export/excel.service";
import { generatePDF_simple } from "../../components/export/pdf.service";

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
  
export default function Reports() {
  

  // #region 1) --> useState
    // spinner
    const [spinner, setSpinner] = useState(false)
    // form
    const [form, setForm] = useState(false)
    // type
    const [type, setType] = useState<'excel' | 'pdf'>('excel')
    // change date
    const [date, setDate] = useState({
        start: new Date(new Date().setDate(new Date().getDate() - 7)).toLocaleDateString('en-CA'), // today
        end: new Date().toLocaleDateString('en-CA') // 7 day before
    });

  //#endregion


  // #region 3) --> method
    const handleExcel = (data: Report_type) => {
      setType('excel')
      fetchData_report(date, data)
    }
    const handlePdf = (data: Report_type) => {
      setType('pdf')
      fetchData_report(date, data)
    }
  // #endregion
  

  // #region 4) --> database
    const fetchData_report = useCallback((date: any, data: Report_type) => {
        
        // loading
        setSpinner(true)
        setForm(true)

        api.get(`/report`, {
            params: {
                switch: 'admin',
                feature: data.type,
                start: date.start,
                end: date.end
            }
        })
        
        .then((response) => {
            // console.log('report = ',response.data.data)

            if(type == 'excel') {
              generateExcel(`report-${data.type}.xlsx`, response.data.data);
            }
            else if(type == 'pdf') {
              let pdfTitle:any = []
              let title = ''

              if(data.type == 'enrollment') {
                title = 'ENROLLMENT REPORT'
                pdfTitle = [
                    { key: 'learner', label: 'LEARNER' },
                    { key: 'title', label: 'TITLE' },
                    { key: 'payment', label: 'PAYMENT' },
                    { key: 'date_enrollment', label: 'ENROLLMENT DATE' },
                    { key: 'progress', label: 'PROGRESS' },
                    { key: 'status', label: 'STATUS' },
                ];
              }
              else if(data.type == 'revenue') {
                title = 'REVENUE REPORT'
                pdfTitle = [
                    { key: 'learner', label: 'LEARNER' },
                    { key: 'course', label: 'COURSE' },
                    { key: 'amount', label: 'AMOUNT' },
                    { key: 'date_payment', label: 'PAYMENT DATE' },
                    { key: 'status', label: 'STATUS' },
                ];
              }
              else if(data.type == 'course') {
                title = 'COURSE REPORT'
                pdfTitle = [
                    { key: 'title', label: 'TITLE' },
                    { key: 'type', label: 'TYPE' },
                    { key: 'total_learner', label: 'TOTAL LEARNER' },
                    { key: 'completed', label: 'COMPLETED' },
                    { key: 'in_progress', label: 'IN PROGRESS' },
                    { key: 'rate_completion', label: 'COMPLETION RATE' },
                ];
              }

              generatePDF_simple(response.data.data, title, pdfTitle, 'landscape', 'A4');
            }
            

        })
        .catch((error) => {
            console.error('Error fetching data:', error.data);
        })
        .finally(() => {
            setSpinner(false)
            setForm(false)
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

      {/* Loading state */}
      <Form title="Generating Report" isOpen={form}  width="max-w-2xl">
      {/* <Form title="Generating Report" isOpen={form} onClose={() => setForm(false)} width="max-w-2xl" disableClose={spinner}> */}
        <div className="flex flex-col items-center justify-center py-12 gap-4">

          <div className="w-12 h-12 border-4 border-gray-300 border-t-primary rounded-full animate-spin" />

          <div className="text-center">
            <p className="font-semibold text-gray-800">Fetching Report Data</p>
            <p className="text-sm text-gray-500 mt-1">Please wait while we prepare your report...</p>
          </div>

        </div>
      </Form>


    </div>
  );
}