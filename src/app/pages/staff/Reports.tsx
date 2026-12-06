import { CreditCard, NotebookText, Award, BookOpen } from "lucide-react";
import PageHeader from "../../components/ui_2nd/PageHeader";
import { Report_type } from "../../interfaces/report";
import { useCallback, useState } from "react";

import api from "../../api/axios";
import { Report_DateRange } from "../../components/ui_2nd/Report/Report_DateRange";
import { Report_Card } from "../../components/ui_2nd/Report/Report_Card";
import { generateExcel } from "../../components/export/excel.service";
import { generatePDF_simple } from "../../components/export/pdf.service";
import Form from "../../components/ui_2nd/Form";
import { User_type } from "../../interfaces/user";

const reports: Report_type[] = [
  {
    id: 1,
    title: "Course",
    description: "View enrolled courses, learning progress, and course completion status.",
    type: 'course',
    icon: BookOpen,
  },
  {
    id: 2,
    title: "Assessment",
    description: "Review assessment attempts, scores, and completion results.",
    type: 'assessment',
    icon: NotebookText,
  },
  {
    id: 3,
    title: "Certificate",
    description: "View certificates earned from successfully completed courses.",
    type: 'certificate',
    icon: Award,
  },
  {
    id: 4,
    title: "Payment",
    description: "Track payment transactions, purchased courses, and payment status.",
    type: 'payment',
    icon: CreditCard,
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
    // user
    const [user] = useState<User_type | null>(() => {
      return JSON.parse(localStorage.getItem("user") || "null");
    });

  //#endregion


  // #region 3) --> method
    const handleExcel = (data: Report_type) => {
      setType('excel')
      fetchData_report(date, data)
    }
    const handlePdf = (data: Report_type) => {
      console.log('type = ',data.type)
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
                usr_id: user?.id,

                switch: 'staff',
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

              if(data.type == 'course') {
                title = 'COURSE REPORT'
                pdfTitle = [
                    { key: 'title', label: 'TITLE' },
                    { key: 'category', label: 'CATEGORY' },
                    { key: 'date_enrollment', label: 'ENROLLMENT DATE' },
                    { key: 'progress', label: 'PROGRESS' },
                    { key: 'status', label: 'STATUS' },
                ];
              }
              else if(data.type == 'assessment') {
                title = 'ASSESSMENT REPORT'
                pdfTitle = [
                    { key: 'course', label: 'SCORE' },
                    { key: 'assessment', label: 'ASSESSMENT' },
                    { key: 'attempt', label: 'ATTEMPT' },
                    { key: 'score', label: 'SCORE' },
                    { key: 'result', label: 'RESULT' },
                    { key: 'date_completed', label: 'COMPLETION DATE' },
                ];
              }
              else if(data.type == 'certificate') {
                title = 'CERTIFICATE REPORT'
                pdfTitle = [
                    { key: 'certificateID', label: 'CERTIFICATE ID' },
                    { key: 'course', label: 'COURSE' },
                    { key: 'date_issued', label: 'ISSUED DATE' },
                ];
              }
              else if(data.type == 'payment') {
                title = 'PAYMENT REPORT'
                pdfTitle = [
                    { key: 'paymentId', label: ' PAYMENT ID' },
                    { key: 'type', label: ' TYPE' },
                    { key: 'course', label: ' COURSE' },
                    { key: 'amount', label: ' AMOUNT' },
                    { key: 'date_payment', label: ' PAYMENT DATE' },
                    { key: 'status', label: ' STATUS' },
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