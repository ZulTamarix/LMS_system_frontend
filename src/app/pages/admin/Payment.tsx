import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router";
import { User_type } from "../../interfaces/user";

import Table, { type Column } from "../../components/ui_2nd/Table";
import { Enrollment_type } from "../../interfaces/enrollment";
import SplitPanel from "../../components/ui_2nd/SplitPanel";
import Grid from "../../components/ui_2nd/Grid";
import Searchbar from "../../components/ui_2nd/Searchbar";
import PageHeader from "../../components/ui_2nd/PageHeader";

export default function Payment() {

    // #region 1) --> useState
        // searchbar
        const [searchDatabase, setSearchDatabase] = useState('')
      // navigate
      const navigate = useNavigate();
      // spinner
      const [spinner, setSpinner] = useState(false)

    // #endregion


    // #region 4) --> database

        // fetch payment
        const [databasePayment, setDatabase_payment] = useState<Enrollment_type[]>([])
        const fetchData_payment = useCallback((signal?: AbortSignal) => {

            // loading
            setSpinner(true)

            api.get(`/payment`, {
              params: {
                switch: 'admin',
              },
              signal: signal
            })
            .then((response) => {
                // console.log('response  = ',response.data.data)
                setDatabase_payment(response.data.data);
            })
            .catch((error) => {
                console.error('Error fetching:', error);
            })
            .finally(() => {
              setSpinner(false)
            })
        }, []);

        useEffect(() => {
            const controller = new AbortController();
            fetchData_payment(controller.signal)
            
            return () => controller.abort();
        }, [])

      // tableTitle
      const tableTitle_payment: Column<Enrollment_type>[] = [
            {
                key: "1",
                header: "Learner",
                render: (row) => 
                    <span>{row.user?.usr_name}</span>
            },
            {
                key: "2",
                header: "Course",
                render: (row) => 
                    <span>{row.course?.crs_title}</span>
            },
            {
                key: "3",
                header: "Amount Due",
                render: (row) => 
                    <span>{row.course?.crs_price}</span>
            },
            {
                key: "4",
                header: "Amount Paid",
                render: (row) => 
                    <span>{row.payment?.pym_price}</span>
            },
            {
                key: "5",
                header: "Reason",
                render: (row) => (
                  <>
                      {row.payment?.pym_reason == 'Course enrollment' ? (
                          <span className="py-1 px-2 rounded-full bg-amber-100 text-amber-600">Enrollment</span>
                      ) : (
                          <span className="py-1 px-2 rounded-full bg-purple-100 text-purple-600">Retake</span>
                      )} 
                  </>
                )
            },
            {
                key: "6",
                header: "Status",
                render: (row) => (
                  <>
                      {row.payment?.pym_status == 'paid' ? (
                          <span className="py-1 px-2 rounded-full bg-green-100 text-green-600">Completed</span>
                      ) : 
                      row.payment?.pym_status == 'pending' ? (
                          <span className="py-1 px-2 rounded-full bg-amber-100 text-amber-600">Pending</span>
                      ) : 
                      row.payment?.pym_status == 'cancelled' ? (
                          <span className="py-1 px-2 rounded-full bg-red-100 text-red-600">Cancelled</span>
                      ) : (
                        <>
                        </>
                      )} 
                  </>
                )
            },
      ];

    //#endregion


    // #region 5) --> searchbar
        const filteredPayment = databasePayment.filter((data) => {
            const search = searchDatabase.toLowerCase().trim()

            return (
                data.course?.crs_title.toLowerCase().includes(search) ||
                data.payment?.pym_reason.toLowerCase().includes(search) ||
                String(data.payment?.pym_price).toLowerCase().includes(search) ||
                String(data.course?.crs_price).toLowerCase().includes(search) ||
                data.payment?.pym_reason.toLowerCase().includes(search) ||
                data.user?.usr_name.toLowerCase().includes(search)
            )
        })
    //#endregion


    return (
        <div className="space-y-6">

            <div className="flex items-center justify-between">
                {/* Page header */}
                <div className="-mb-6">
                    <PageHeader title="Payments" description="Display payment history made by learner"/>
                </div>
            </div>

            {/* Table */}
            <SplitPanel
                content_1={
                    <>
                    {/* Searchbar */}
                    <Grid>
                        <Searchbar value={searchDatabase} onChange={(e: any) => setSearchDatabase(e.target.value)} placeholder="Search by course, reason, ...."/>
                    </Grid>
                    </>
                }
                content_2={
                    <>
                        {/* Table */}
                        <Grid>
                            <Table fieldName={tableTitle_payment} data={filteredPayment} loading={spinner}/>
                        </Grid>
                    </>
                }
            />
        </div>
    )
}